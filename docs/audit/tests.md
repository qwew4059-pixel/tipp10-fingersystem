# Teil-Audit D – Tests, Bugs, Performance

- Datum: 21.12.2026
- Prüfumfang: Testabdeckung, Fehlerkorrektur/Eingabelogik, Zustands- und Effekt-Cleanups, Browser-Kernabläufe, Bundle und Laufzeitkosten.
- Methode: Quellcode gelesen, `bun test --coverage` (ohne neue Pakete), gezielte Laufzeit-Checks mit `bun -e`, Browser-Check mit Playwright, Bundle-Größen aus `bun run build`.
- Geprüfte Dateien: `tests/keybr/*.ts` (7 Testdateien + `helpers.ts`), `src/lib/keybr/*.ts`, `src/lib/keybrProgress.ts`, `src/lib/chapters.ts`, `src/lib/router.ts`, `src/lib/events.ts`, `src/lib/glyphs.ts`, `src/components/Trainer.tsx`, `TypingKeyboard.tsx`, `PixelField.tsx`, `ThemePicker.tsx`, `TypewriterTail.tsx`, `AlgorithmSection.tsx`, `Figures.tsx`, `Header.tsx`, `Footer.tsx`, `ThemeShowcase.tsx`, `ThemePreview.tsx`, `PageIntro.tsx`, `PixelWordmark.tsx`, `src/App.tsx`, `src/main.tsx`, `src/themes.ts`, `vite.config.ts`, `package.json`.
- Keine Code-Änderungen. Einzige geschriebene Datei: `docs/audit/tests.md`. Ein gestarteter Dev-Server (Port 3000) wurde wieder beendet; Temp-Dateien in `/tmp` gelöscht.

## 1. Baseline

| Kommando | Exit | Ergebnis | Dauer |
|---|---|---|---|
| `bun run typecheck` | 0 | `tsc --noEmit`, keine Ausgabe | 3.294 ms (inkl. Bun-Start) |
| `bun test` | 0 | 56 pass, 0 fail, 631 `expect()`-Aufrufe, 7 Dateien | 287–415 ms |
| `bun test --coverage` | 0 | 56 pass; nur importierte Module: 90,25 % Funcs / 92,65 % Lines | ca. 340–420 ms |
| `bun run build` | 0 | 72 Module, `built in 1.63s` | ca. 1,6 s (Vite) + Typecheck |

Warnungen: `(!) Some chunks are larger than 500 kB after minification.` (einzige Warnung; `tsc` und Tests ohne Warnungen).

### Bundle (aus `dist/` nach `bun run build`)

| Datei | Größe | gzip |
|---|---|---|
| `dist/index.html` | 1,60 kB | 0,81 kB |
| `dist/assets/index-CWXvjFpN.js` | 522,17 kB (522.170 B) | 176,02 kB (gemessen 177.812 B) |
| `dist/assets/index-BnYX4RUC.css` | 59,17 kB (59.165 B) | 12,69 kB (gemessen 12.744 B) |
| 10 × `*.woff2` (Geist + JetBrains Mono, alle Subsets) | zusammen 160.636 B | – |
| `dist/` gesamt | 743.567 B | – |

Eingebettete Daten im JS-Bundle: `src/lib/keybr/data/model-de.ts` 78.132 B, `src/lib/keybr/data/words-de.ts` 121.042 B (zusammen 199.174 B Quelltext).

## 2. Testabdeckung

### Tests je Testdatei (56 gesamt)

| Testdatei | Tests | Inhalt |
|---|---|---|
| `tests/keybr/guided.test.ts` | 16 + 4 | 7 Konfidenz-Tabellenfälle × 2 (`recoverKeys` aus/an) + `alphabetSize`; 4 Texterzeugungs-Fälle |
| `tests/keybr/words.test.ts` | 12 | Filter 3, Dictionary 2, deutsches Modell 3, geführte Lektion Ende-zu-Ende 4 |
| `tests/keybr/progress.test.ts` | 7 | Lernprofil 5, Kapitelanzeige 2 |
| `tests/keybr/stats.test.ts` | 7 | Statistik 3, Histogramm 3, Result 1 |
| `tests/keybr/textinput.test.ts` | 6 | Eingabe, Leertaste, Garbage/Backspace, Verzeihen |
| `tests/keybr/summary.test.ts` | 2 | Metric, SummaryStats |
| `tests/keybr/keystats.test.ts` | 2 | MutableKeyStatsMap, Target |
| `tests/keybr/helpers.ts` | – | Hilfsfunktionen (Fake-Modell, Fake-RNG, `fakeKeyStatsMap`) |

### Abdeckung je Modul (`bun test --coverage`; nicht importierte Dateien erscheinen nicht im Report)

| Modul | Datei | Abdeckung | Bewertung | Lücken |
|---|---|---|---|---|
| Engine-Statistik | `stats.ts` | 94,74 % Funcs / 99,38 % Lines | gut | `maxSpeed`-Filter, `computeSpeed` mit `time = 0` |
| Key-Statistik | `keystats.ts` | 52,17 % / 67,83 % (62–69, 73–77, 94–98, 102–104, 120–135) | teilweise | Getter/Iteration von `MutableKeyStatsMap`, `copy()`, `MutableKeyStats.copy()` |
| Zusammenfassung | `summary.ts` | 43,75 % / 65,59 % (35–46, 89–99, 104–107, 130–134) | teilweise | Getter von `MutableMetric`/`MutableSummaryStats`, `makeSummaryStats` (nur über `copy()` indirekt berührt) |
| Eingabe-Zustandsmaschine | `textinput.ts` | 95,83 % / 61,86 % (35–124) | teilweise | `clearWord`, `appendLineBreak`, `clearChar` ohne Garbage, `completed`-Guard |
| Geführte Lektion | `guided.ts` | 92,86 % / 99,12 % | gut | `alphabetSize`-Zwischenwerte, `keyboardOrder` |
| LessonKeys | `key.ts` | 82,61 % / 89,16 % (67, 85–87, 96–99) | teilweise | `asExcluded`, `exclude`, `LessonKeys.includeAll` |
| Wörter | `words.ts` | 100 % / 94,17 % (27, 41, 70, 100–101) | gut | `uniqueWords`-Wiederholpfad, `mangledWords`-Grenzen |
| Dictionary | `dictionary.ts` | 92,86 % / 97,83 % | gut | doppelte Wörter |
| Phonetik-Modell | `phoneticmodel.ts` | 100 % / 100 % | gut | – |
| Übergangstabelle | `transitiontable.ts` | 93,33 % / 96,30 % (126–129) | gut | Fehlerpfade für kaputte Modelldaten (126–129) |
| Deutsches Modell | `german.ts` | 83,33 % / 96,61 % (52–53) | gut | `letterName`-Sonderfall ẞ (52–53) |
| Buchstaben / Filter / Layout / Settings / Zufall | `letter.ts`, `filter.ts`, `layout-de.ts`, `settings.ts`, `rand.ts` | 83–100 % Funcs / 85–100 % Lines | gut | `letter.ts` 44–49, `rand.ts` Default-RNG-Zweige 7, 20 |
| Lernprofil | `keybrProgress.ts` | 78,26 % / 89,51 % (53, 87, 161–165, 170–172, 228, 241–246) | teilweise | `loadProgress`/`saveProgress` (161–172), `progressSummary` (228), `prepareLesson` (241–246), `MAX_RESULTS`-Kappung |
| Kapitel | `chapters.ts` | 100 % / 97,00 % (109, 120–121) | gut | `firstLocked`-Hinweis (109), aktives Wörter-Kapitel (120–121) |
| UI, Router, Themes | `App.tsx`, `Trainer.tsx`, `PixelField.tsx`, `ThemePicker.tsx`, `TypingKeyboard.tsx`, übrige Komponenten, `router.ts`, `themes.ts`, `events.ts`, `glyphs.ts` | nicht im Report | keine | komplett ungetestet |

### Konkrete Testlücken (12)

1. **Router** (`src/lib/router.ts`): `parseLocation`-Normalisierung, `navigate` (fremde Origin, gleicher Pfad), `useRoute` mit `popstate`/`NAVIGATE_EVENT`.
2. **Themes** (`src/themes.ts`): `buildThemeCss` (22 Themes, 21 Tokens, `color-scheme` hell/dunkel), `getTheme`, `readTheme`, `switchTheme` (View Transition, Reduced Motion, `wipeRun`), `nextThemeId`.
3. **App-Verdrahtung** (`src/App.tsx`): Link-Interception, `T`-Shortcut inkl. Trainer-Sperre, Titel/Scroll je Route, `startTraining` (auch von anderer Seite), `selectThemeFromPicker`.
4. **Trainer-Eingabe** (`src/components/Trainer.tsx`): Esc, Ctrl+←/→, Backspace, Leertaste, Zusammenspiel `stopOnError`/`forgiveErrors`/`spaceSkipsWords`, Fortschritt zurücksetzen, Einstellungen zurücksetzen.
5. **Lernergebnis und Lernübersicht**: `finishLesson` gültig/ungültig, `unlocked`/`focus`, `confidenceFor`, Karten „Im Fokus“/„Noch schwach“/„Freigeschaltet“.
6. **Tastaturhilfe** (`TypingKeyboard.tsx`): `keyForChar`, `shiftNeeded`, `fingerForChar`, `formatKeyLabel`, Vollständigkeit gegen `DE_ALPHABET`.
7. **Effekte/Cleanups**: `PixelField` (Loop, IntersectionObserver, ResizeObserver, Theme-Ereignis), `TypewriterTail`, `Figures`, `Header`, `ThemePicker` (Fokus, Escape, Scroll-Sperre).
8. **Lernprofil-Randfälle** (`keybrProgress.ts`): `loadProgress`/`saveProgress` bei blockiertem `localStorage`, `prepareLesson`, `progressSummary`, `recentLessons`-Limit, 500er-Kappung.
9. **TextInput-Randfälle**: `clearWord`, `appendLineBreak`, `clearChar` ohne Garbage (siehe D2), Aufruf bei abgeschlossener Lektion.
10. **Engine-Kleinkram**: `KeyStatsMap`-Getter/Iteration/copy, `MutableMetric`/`MutableSummaryStats`-Getter, `letter.ts` 44–49, Default-RNG in `rand.ts`, Fehlerpfade in `transitiontable.ts` 126–129.
11. **Kapitel-Randfälle** (`chapters.ts`): `firstLocked`-Text (109), Wörter-Kapitel aktiv (120–121), 100-%-Fall, Zeichen-Kapitel aktiv.
12. **Glyphen/Ereignisse**: `bandForRow`/`wordGlyph` (`glyphs.ts`), `requestStart`/`START_EVENT` (`events.ts`).

## 3. Browser-Check der Kernabläufe

**Einschränkung:** Der aktuelle lokale Stand (inkl. neuer Lernübersicht) war für diesen Subagenten nicht im Browser erreichbar. Der Dev-Server lief auf Port 3000 (`curl 127.0.0.1:3000/trainer` → 200), aber der Preview-Host verlangt eine Freigabe über `cloud_show_dev_server` (nicht verfügbar): `ck74hq4lhy-3000.agent37.app` → 401 „Sign-in required“, `pv-…freebuff.site` → 403, `localhost:3000` → `ERR_BLOCKED_BY_ADMINISTRATOR`. Geprüft wurde deshalb der **live veröffentlichte Build** `https://vokabla-wr3l68.freebuff.site` (Themes + fortlaufender Trainer + Fehlerkorrektur-Hinweise, **ohne** die neue Lernübersicht). Die Lernübersicht ist als „nicht geprüft“ markiert; ihre Rechenlogik wurde direkt mit `bun -e` gegen `prepareLesson` geprüft.

| Ablauf | Ergebnis | Beobachtung |
|---|---|---|
| `/` lädt | ok | Titel „TIPP10 – Zehn Finger. Ein System. Dein Tempo.“, H1 vorhanden, kein Überlauf, keine Konsolenfehler |
| Alle Routen direkt laden/neu laden (`/lernen`, `/trainer`, `/methode`, `/themes`, `/ueber`, `/zahlen`, `/prinzipien`) | ok | jeweils richtiger Titel/H1, SPA-Fallback greift, keine Konsolenfehler |
| Unbekannter Pfad `/gibtsnicht` | ok (Hinweis) | zeigt Startseite mit Home-Titel, URL bleibt `/gibtsnicht` (kein Redirect, kein 404) |
| Trainer sofort tippbar | ok | `data-status="running"`, kein Start-Button, erster Tastendruck zählt; Panel „Ziel 35 WPM · 6 Tasten aktiv · 0 Lektionen“ |
| Lernübersicht (aktueller lokaler Stand) | **nicht geprüft** | Im Live-Build nicht enthalten (`.learning-overview` = 0). Logik direkt geprüft: frisches Profil → 6 von 30 freigeschaltet, Fokus E, schwach N, T, I, R, L |
| Falsche Taste | ok | Hinweis „Statt i kam x – nochmal.“, falsches Zeichen rot markiert, richtige Taste danach zählt; Fehler wird als Fehler gewertet |
| Backspace am Lektionsanfang (Position 0), dann richtiges Zeichen | **FEHLER (D2)** | Nach Backspace + korrektem `e`: Statistik `0 %` Genauigkeit, `1` Fehler bei einem einzigen richtigen Zeichen |
| Leertaste am Wortanfang | ok | Hinweis „Leertaste ist aus – tippe den Rest des Wortes.“, Position bleibt 0 |
| Esc (Neu starten) | ok | nach 2 Zeichen → Position 0, Text bleibt, Hinweis auf ersten Buchstaben |
| Ctrl+→ (Überspringen) | ok | neuer Text, Position 0 |
| Gültige Lektion (122 Zeichen, 155 ms/Zeichen) | ok | Inline-Ergebnis ohne Seitenwechsel: „Lektion 1 · geschafft“, „Neu freigeschaltet: H“, Fokus h, 64 WPM, 100 %, 0 Fehler, Score 5479, 00:22; nächster Text (121 Zeichen) sofort bereit, `lektion-02.txt`; `localStorage`: 1 Ergebnis, `lessons: 1`, `bestWpm: 64` |
| Ungültige Lektion (117 Zeichen, delay 0 → 4.052 ms, ca. 35 ms/Zeichen) | ok | Hinweis „zu kurz oder zu schnell … zählt nicht für dein Profil“, Score 0, `lessons: 3`, `results` bleibt 2, nächste Lektion startet |
| Einstellungen (Panel standardmäßig zu) | ok | Panel öffnen, Zieltempo-Slider +1 → „Ziel 36 WPM“, `targetSpeed: 180`, unberührte Lektion wird neu erzeugt, Meta aktualisiert; geschlossenes Panel ignoriert Slider-Tastendruck erwartungsgemäß |
| `T`-Theme-Shortcut | ok | Startseite: `everforest` → `flexoki-light`; im Trainer während der Eingabe bleibt das Theme gleich (`t` wird getippt) |
| `/themes` und Theme-Picker | ok | 22 Namen in Liste und Footer, Klick wechselt auf `everforest` und speichert; Picker: 22 Karten, Fokus auf Schließen-Button, `body`-Scroll gesperrt, Escape schließt und stellt Scroll wieder her |
| Mobile 390 × 844 | ok | kein horizontaler Überlauf auf `/`, `/lernen`, `/trainer`, `/themes`, `/methode`, `/ueber`, `/zahlen`; mobiles Menü öffnet (4 Links), Escape schließt |
| Konsole | ok | keine Fehler oder Warnungen auf allen geprüften Routen (Live-Build) |

## 4. Befunde

Priorisierung: P0 = Fehler/Blocker, P1 = fehlende Keybr-Funktion oder wichtige Qualität, P2 = Politur. Kein P0 gefunden (Build, Typprüfung, Tests und Kernabläufe laufen). Stärken: saubere Trennung von Engine und UI, robuste `localStorage`-Fehlerbehandlung in `loadProgress`/`saveProgress`/`readTheme`, konsequente Cleanups für Timer, Listener und Observer in fast allen Komponenten, Eingabe-Zustandsmaschine nah an Keybr mit guten Tests.

### D1 – P1 – Aufwand M – `prepareLesson` läuft mehrfach pro Lektion und blockiert ~100–165 ms

**Beschreibung:** Jeder Aufruf von `prepareLesson` erzeugt ein neues `GuidedLesson`. Der Konstruktor filtert 10.000 Wörter und baut ein neues `Dictionary` (`filterWordList` + `Word`-Objekte + Map-Indizes). Gemessen mit `bun -e`: `prepareLesson` 32,4–42,9 ms pro Aufruf (Mittel ca. 34 ms), davon `new GuidedLesson` ca. 31–38 ms; erster Modell-Decode zusätzlich ca. 10,6 ms. Beim Abschluss einer Lektion laufen synchron vier Aufrufe: `finishLesson` (`Trainer.tsx:304`), App-`useMemo` (`App.tsx:339`), `previewKeys` (`Trainer.tsx:214`) und `loadLesson` (`Trainer.tsx:267`/`:330`) → ca. 130–165 ms Hauptthread-Blockade pro Lektion. Bei Änderungen an unberührten Einstellungen sind es drei Aufrufe (`Trainer.tsx:481`, `App.tsx:339`, `Trainer.tsx:214`) → ca. 100 ms pro Slider-Schritt. Beim Öffnen des Trainers entstehen zwei Aufrufe (`Trainer.tsx:175` Initialzustand und `:214`), auf `/methode` zusätzlich `prepareLesson` + `generate` (`AlgorithmSection.tsx:27-36`, `:55-58`).

**Datei:Zeile:** `src/components/Trainer.tsx:175`, `:214`, `:267`, `:304`, `:330`, `:471-484`; `src/App.tsx:339`; `src/components/AlgorithmSection.tsx:27-36`, `:55-58`; `src/lib/keybrProgress.ts:241-246`; `src/lib/keybr/guided.ts:34-51`; `src/lib/keybr/dictionary.ts:6-24`.

**Vorschlag:** `Dictionary` (und möglichst das gefilterte `GuidedLesson`) pro Modell/Sprachset einmalig cachen oder in `german.ts` vorhalten; `App` berechnet `prepareLesson(progress)` nur einmal und reicht `lessonKeys` an `Trainer`/`AlgorithmSection` weiter (doppelte `previewKeys`-Berechnung entfernen); `finishLesson` und `loadLesson` zusammenlegen, sodass pro Lektion genau ein `prepareLesson` + `generate` läuft. Danach erneut messen.

### D2 – P1 – Aufwand S – Backspace ohne Garbage erzeugt einen Phantom-Fehler

**Beschreibung:** `TextInput.clearChar()` setzt immer `#typo = true` (`textinput.ts:113-117`), auch wenn nichts zu löschen ist. Der Trainer sendet bei jeder Backspace-Taste `clearChar`/`clearWord` (`Trainer.tsx:415-425`), ohne Garbage zu prüfen. Dadurch wird das nächste korrekte Zeichen als Fehler (`typo: true`, `Miss`) gespeichert: Genauigkeit sinkt, Fehlerzähler steigt, `missCount` im Histogramm wächst, und der Cursor wird rot. Belegt durch `bun -e` (Backspace bei Position 0, dann `e`: Step `typo: true`, Histogramm `missCount: 1`) und im Live-Browser (nach Backspace + korrektem `e`: `0 %` Genauigkeit, `1` Fehler). Auch `clearWord` (`textinput.ts:119-127`) hat dasselbe Verhalten.

**Datei:Zeile:** `src/lib/keybr/textinput.ts:113-127`; `src/components/Trainer.tsx:415-436`.

**Vorschlag:** Im Trainer `clearChar`/`clearWord` nur senden, wenn Garbage vorhanden ist (oder bei `stopOnError = false` und Position > 0); alternativ `clearChar` ohne vorhandenen Garbage als No-op behandeln (kein `#typo`). Test für „Backspace am Anfang, dann richtiges Zeichen → Fehler 0“ ergänzen.

### D3 – P2 – Aufwand S – 200-ms-Intervall rendert den Trainer dauerhaft neu

**Beschreibung:** Ein `setInterval` aktualisiert alle 200 ms `live` (WPM, Genauigkeit, Zeit, Fehler) und löst damit fünf React-Renderdurchläufe pro Sekunde aus – auch bevor der erste Anschlag fällt, nach einer ungültigen Lektion und bei verstecktem Tab. Die komplette TrainerView inkl. Tastatur (ca. 50 Tasten) rendert mit.

**Datei:Zeile:** `src/components/Trainer.tsx:450-466`.

**Vorschlag:** Intervall erst ab dem ersten Anschlag starten, bei `visibilitychange` pausieren und bei abgeschlossener/leerer Lektion keine Werte setzen; alternativ nur bei Eingaben aktualisieren oder Intervall auf 500 ms erhöhen.

### D4 – P2 – Aufwand S – ThemePicker hat keine Fokusfalle

**Beschreibung:** Der Dialog hat `role="dialog"` und `aria-modal="true"` (`ThemePicker.tsx:47`), setzt den Fokus auf den Schließen-Button und schließt mit Escape. Es gibt aber keine Tab-Falle: Mit Tab kann der Fokus aus dem Dialog in die dahinterliegende Seite wandern, obwohl diese visuell verdeckt und gescrollt gesperrt ist. Fokus-Wiederherstellung beim Schließen funktioniert.

**Datei:Zeile:** `src/components/ThemePicker.tsx:19-35`, `:47-56`.

**Vorschlag:** Im `keydown`-Listener Tab abfangen und zwischen erstem und letztem fokussierbarem Element im `.picker` rotieren (oder Hintergrund mit `inert` versehen).

### D5 – P2 – Aufwand S – Übersicht und Ergebnis zeigen bei geänderten Einstellungen bzw. `recoverKeys = false` unterschiedliche Konfidenz

**Beschreibung:** Zwei kleine Abweichungen zwischen Anzeige und laufender Lektion: (a) Ändert man während einer laufenden Lektion eine Einstellung (z. B. Zieltempo), bleibt der Text bewusst alt (`Trainer.tsx:471-484`), aber `previewKeys` und damit Fokus-Karte, „Noch schwach“ und Kapitelanzeige werden sofort aus den neuen Einstellungen berechnet (`Trainer.tsx:214`) – die Übersicht zeigt dann einen Fokus, der im aktuellen Text nicht vorkommt. (b) Das Inline-Ergebnis speichert `confidence: focus.confidence` (`Trainer.tsx:319`), während die Lernübersicht bei `recoverKeys = false` `bestConfidence` verwendet (`Trainer.tsx:569-577`); die angezeigten Prozente für denselben Fokus können auseinanderfallen.

**Datei:Zeile:** `src/components/Trainer.tsx:214`, `:319`, `:471-484`, `:569-577`.

**Vorschlag:** Eine gemeinsame Hilfsfunktion `confidenceFor(key, settings)` für Übersicht, Ergebnis und Kapitel nutzen. Für (a) entweder die Übersicht während einer laufenden Lektion auf Basis der Lektions-Keys einfrieren oder einen Hinweis „gilt ab der nächsten Lektion“ zeigen.

### D6 – P2 – Aufwand S – Asynchrone Callbacks werden beim Unmount nicht abgebrochen

**Beschreibung:** `PixelField` registriert `document.fonts.ready.then(onFonts)` (`PixelField.tsx:686-687`), ohne das Promise im Cleanup zu entwerten. Löst es nach dem Unmount auf (z. B. Seitenwechsel), läuft `onResize()` → `measure()` → `draw()` auf dem bereits abgehängten Canvas. Außerdem werden `prefers-reduced-motion` und `(hover: hover) and (pointer: fine)` nur einmal beim Start gelesen (`PixelField.tsx:170-171`); ändert der Nutzer die Einstellung während der Sitzung, reagiert das Feld nicht. In `App` wird `window.setTimeout(() => switchTheme(id), 30)` (`App.tsx:455`) nicht aufgeräumt; der Timer läuft auch nach einem schnellen Seitenwechsel weiter (geringe Auswirkung).

**Datei:Zeile:** `src/components/PixelField.tsx:170-171`, `:686-700`; `src/App.tsx:452-457`.

**Vorschlag:** `cancelled`-Flag im Effekt-Cleanup für `fonts.ready`; `MediaQueryList`-Listener (`change`) mit Cleanup ergänzen; den Theme-Timer in einem Ref speichern und im Cleanup löschen.

### D7 – P2 – Aufwand M – Ein einziger 522-kB-JS-Chunk, kein Code-Splitting, Daten für alle Seiten geladen

**Beschreibung:** Der Haupt-Chunk enthält React, die komplette App inkl. Trainer und die eingebetteten Keybr-Daten (199 kB Quelltext) und liegt mit 522,17 kB über der Vite-Warnschwelle (500 kB), gzip 176 kB. Auch die Startseite und reine Textseiten laden und parsen die Trainerdaten. `vite.config.ts` setzt nur das React-Plugin; `package.json` baut mit `tsc --noEmit && vite build`. Fonts werden als 10 Subsets (160.636 B) ausgeliefert; der Browser lädt dank `unicode-range` vermutlich nur die benötigten, das Build enthält aber alle.

**Datei:Zeile:** `vite.config.ts:1-13`; `package.json:7-24`; `src/main.tsx:1-10`; `src/components/Trainer.tsx:1-30`; `src/lib/keybr/data/model-de.ts:1`; `src/lib/keybr/data/words-de.ts:1`; `src/lib/keybr/german.ts:1-2`.

**Vorschlag:** Trainer (und `AlgorithmSection`) per `React.lazy`/`import()` nachladen oder `manualChunks` für `keybr`-Daten und React setzen; Modell/Wortliste erst beim Öffnen von `/trainer` bzw. `/methode` dynamisch importieren. Optional `chunkSizeWarningLimit` nicht nur hochsetzen, sondern Ursache beheben.

### D8 – P2 – Aufwand M – UI, Router und Themes haben keine automatisierten Tests

**Beschreibung:** Alle 56 Tests liegen unter `tests/keybr/` und decken nur Engine, Lernprofil und Kapitelanzeige ab. Router, Themes, App-Verdrahtung, Trainer-Eingabelogik, Lernübersicht, Tastaturhilfe und Effekt-Cleanups haben 0 automatisierte Tests (siehe 12 Testlücken in Abschnitt 2). Innerhalb der getesteten Module sind `keystats.ts` (52,17 % Funcs), `summary.ts` (43,75 %), `textinput.ts` (61,86 % Lines) und `keybrProgress.ts` (78,26 %) nur teilweise abgedeckt. Der Fehler D2 wäre mit einem einfachen Test aufgefallen. Coverage lässt sich ohne neue Pakete mit `bun test --coverage` erzeugen.

**Datei:Zeile:** `tests/keybr/` (7 Testdateien), `package.json:13` (`"test": "bun test"`), `src/lib/router.ts:28-68`, `src/themes.ts:664-734`, `src/components/Trainer.tsx:415-436`.

**Vorschlag:** Kleine, DOM-freie Tests für `router.ts`, `themes.ts` (`buildThemeCss`), `TypingKeyboard`-Helfer und die Übersichts-/Ergebnislogik ergänzen; Trainer-Eingabelogik zusätzlich im Browser prüfen. Eine niedrige Coverage-Schwelle für `src/lib/` in `bunfig.toml` wäre optional.

### D9 – P2 – Aufwand S – Kapitelanzeige „sicher“ nutzt ein anderes Konfidenzmaß als die Engine

**Beschreibung:** `chapterStatus` zählt einen Buchstaben als „sicher“, wenn `key.confidence >= 1` (`chapters.ts:108`). Die Engine verwendet bei `recoverKeys = false` aber `bestConfidence` (beste je erreichte Konfidenz) für Fokus und Freischaltung (`guided.ts:104-110`, `:64-77`). Ein Buchstabe, der früher einmal das Zieltempo erreicht hat und aktuell langsamer ist, gilt in der Engine als sicher (und blockiert keine neuen Buchstaben), im Lernpfad aber nicht als „sicher“; das Wörter-Kapitel kann dadurch später aktiv werden. Die Methode-Seite erklärt dagegen ausdrücklich „oder ein Buchstabe schon einmal so schnell war“ (`AlgorithmSection.tsx:110-114`).

**Datei:Zeile:** `src/lib/chapters.ts:104-114`, `:129`; `src/lib/keybr/guided.ts:64-77`, `:104-110`; `src/components/AlgorithmSection.tsx:110-114`.

**Vorschlag:** In `chapterStatus` dasselbe Maß verwenden (`settings.recoverKeys ? key.confidence : key.bestConfidence`) und Tests für beide Modi ergänzen.

### D10 – P2 – Aufwand S – Profil-Parser übernimmt negative oder nicht-ganzzahlige Werte

**Beschreibung:** `parseSample` und `parseStoredResult` prüfen nur auf `typeof number` und `Number.isFinite` (`keybrProgress.ts:80-113`). Negative `hitCount`/`missCount`/`timeToType`, Fließkommazahlen und Ergebnisse mit leerem Histogramm werden akzeptiert; `lessons` wird nicht gerundet (`nonNegative`). `validateSample` lässt negative `timeToType` durch (prüft nur `> 0`). Bei manipuliertem oder beschädigtem `localStorage` gelangen so ungültige Ergebnisse in Verlauf und `progressSummary` (z. B. als 0-WPM-Lektion), obwohl regulär nur validierte Ergebnisse gespeichert werden (`recordResult`, `:255-266`).

**Datei:Zeile:** `src/lib/keybrProgress.ts:80-113`, `:134-158`, `:255-266`; `src/lib/keybr/stats.ts:97-107` (`validateSample`).

**Vorschlag:** Beim Parsen nichtnegative ganze Zahlen erzwingen, `timeToType` auf `0` oder `40–12000` begrenzen (wie `validateSample`), `lessons` runden und Ergebnisse mit leerer/ungültiger Histogramm verwerfen. Tests mit negativen und Float-Werten ergänzen.

## 5. Performance-Bewertung

- **Kritischster Posten:** `prepareLesson` mit ca. 32–42 ms je Aufruf, mehrfach pro Lektion/Einstellungsänderung (D1). Das ist bei jedem Lektionsende und jedem Slider-Schritt als Ruckler messbar.
- **Bundle:** 522 kB JS (176 kB gzip) in einem Chunk; davon ca. 199 kB Quelltext eingebettete Keybr-Daten. Ohne Code-Splitting zahlen alle Seiten den Preis (D7).
- **Laufzeit im Trainer:** 200-ms-Intervall mit vollständigem Re-Render (D3); `typingUnits` ist sinnvoll mit `useMemo` gespeichert, die Tastatur ist leichtgewichtig.
- **Animationen:** `PixelField` drosselt auf 28 ms (ca. 35 fps) und pausiert über `IntersectionObserver`, wenn nicht sichtbar; `requestAnimationFrame`-Loops von `Figures`/`PixelField` werden beendet; `prefers-reduced-motion` wird in `PixelField`, `TypewriterTail`, `Figures` und `themes.ts` beachtet. `PixelField.draw` liest pro Frame mehrfach `getBoundingClientRect()` (Z. 443–446), was bei sichtbarem Hero Layout-Kosten verursachen kann.
- **Themes:** `buildThemeCss()` wird einmal beim Start in ein `<style>` geschrieben (22 Paletten, 21 Tokens); kein Laufzeitproblem.
- **Persistenz:** `localStorage` wird nur bei Fortschritts-/Einstellungsänderungen geschrieben (`App.tsx:331-334`), nicht bei jedem Tastendruck; gut.

### Top-5-Empfehlungen

1. `GuidedLesson`/`Dictionary` cachen und `prepareLesson` pro Lektion nur einmal ausführen (D1) – größter spürbarer Gewinn.
2. Backspace-Phantomfehler beheben und mit Test absichern (D2).
3. Trainer und Keybr-Daten per Code-Splitting nachladen (D7).
4. 200-ms-Intervall und nicht aufgeräumte Callbacks bereinigen (D3, D6).
5. Testlücken bei Router, Themes, Trainer-Eingabe und Übersicht schließen (D8) sowie Konfidenzmaß in Kapiteln vereinheitlichen (D9).
