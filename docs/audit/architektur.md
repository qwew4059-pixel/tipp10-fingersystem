# Audit A – Architektur und Codequalität

- Datum: 21.12.2026
- Prüfer: Subagent A (nur lesend, keine Code-Änderungen)
- Projekt: TIPP10-Fingersystem-Trainer, React 19 + Vite 7 + TypeScript 5.9, Bun
- Umfang: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `.gitignore`, `README.md`, `src/main.tsx`, `src/App.tsx`, `src/themes.ts`, `src/styles.css`, `src/lib/router.ts`, `src/lib/events.ts`, `src/lib/glyphs.ts`, `src/lib/chapters.ts`, `src/lib/keybrProgress.ts`, alle Dateien in `src/components/`, Struktur/Exporte von `src/lib/keybr/` (Detailprüfung macht Subagent B), Überblick über `tests/keybr/`. `freebuff-sites-build/` nur zur Einordnung des Deploy-Stands.
- Methode: Vollständiges Lesen der genannten Dateien, Export- und CSS-Klassen-Analyse per Skript (temporäre Skripte unter `/tmp`, nicht im Projekt), Benchmark von `prepareLesson` mit Bun auf dieser VM, Abgleich mit dem bereits gelaufenen Baseline-Lauf des Hauptagenten.

## Kennzahlen

### Quelle (ohne Daten- und Testdateien): 11.182 Zeilen

| Datei | Zeilen | Bytes | Zweck |
| --- | ---: | ---: | --- |
| `src/styles.css` | 3838 | 66.423 | Gesamtes Design, 613 Regeln, 324 Klassennamen |
| `src/components/Trainer.tsx` | 1089 | 42.264 | Keybr-Trainer: Eingabe, Timer, Ergebnis, Lernübersicht, Einstellungen |
| `src/themes.ts` | 734 | 19.937 | 22 Paletten (733–633), Token-Mapping, Theme-Wechsel, View Transition |
| `src/components/PixelField.tsx` | 704 | 24.535 | Canvas-Pixelfeld: Noise, Rendering, Pointer, Resize |
| `src/App.tsx` | 642 | 22.912 | Router-Glue, Theme-/Profil-State, alle 8 Seiten, statische Texte |
| `src/lib/keybrProgress.ts` | 267 | 8.323 | localStorage-Profil, Validierung, `prepareLesson`, `recordResult` |
| `src/lib/keybr/textinput.ts` | 283 | 7.318 | Portierte Keybr-Eingabelogik |
| `src/lib/keybr/stats.ts` | 239 | 6.080 | Portierte Statistik/Histogramm/Result |
| `src/components/AlgorithmSection.tsx` | 223 | 9.692 | Erklärseite `/methode` mit Live-Profil |
| `src/components/Icons.tsx` | 200 | 4.468 | 20 SVG-Icons |
| `src/lib/keybr/keystats.ts` | 173 | 4.275 | Portierte Key-Statistik |
| `src/components/TypingKeyboard.tsx` | 168 | 5.651 | QWERTZ-Layout, Fingerzuordnung, Tastaturanzeige |
| `src/lib/keybr/guided.ts` | 170 | 5.376 | Portierte GuidedLesson |
| `src/lib/keybr/phoneticmodel.ts` | 165 | 4.657 | Portiertes phonetisches Modell |
| `src/components/Header.tsx` | 156 | 4.930 | Navigation, Mobile-Menü, Scroll-Zustand |
| `src/components/ThemePreview.tsx` | 152 | 4.897 | CSS-Miniatur-Desktop für Theme-Karten |
| `src/lib/keybr/transitiontable.ts` | 151 | 4.354 | Portierte Übergangstabelle |
| `src/lib/glyphs.ts` | 150 | 2.963 | Pixel-Bitmaps für Wortmarke und Feld |
| `src/lib/chapters.ts` | 139 | 4.480 | Vier Lernstufen als Anzeige |
| `src/lib/keybr/key.ts` | 138 | 3.864 | Portierte LessonKeys |
| `src/lib/keybr/summary.ts` | 136 | 2.746 | Portierte SummaryStats |
| `src/lib/keybr/words.ts` | 134 | 3.177 | Portierter Wortgenerator |
| `src/components/TypewriterTail.tsx` | 129 | 3.581 | Schreibmaschinen-Überschrift auf `/ueber` |
| `src/components/Footer.tsx` | 117 | 4.114 | Footer mit Theme-Liste und Pixel-Feld |
| `src/components/ThemePicker.tsx` | 102 | 3.228 | Theme-Dialog |
| `src/components/Figures.tsx` | 96 | 2.694 | Zähler auf `/zahlen` |
| `src/lib/keybr/settings.ts` | 91 | 3.072 | Portierte Einstellungen und Target |
| `src/lib/keybr/german.ts` | 81 | 2.582 | Deutsches Alphabet, Modell-Cache, wortliste |
| `src/components/ThemeShowcase.tsx` | 79 | 2.619 | Theme-Auswahl auf `/themes` |
| `src/lib/router.ts` | 68 | 2.000 | History-API-Router |
| `src/lib/keybr/dictionary.ts` | 67 | 1.769 | Portiertes Wörterbuch |
| `src/lib/keybr/letter.ts` | 66 | 2.127 | Portierte Buchstabenlogik |
| `src/lib/keybr/rand.ts` | 47 | 1.149 | LCG/PRNG |
| `src/lib/keybr/filter.ts` | 36 | 1.351 | Portierter Wortfilter |
| `src/components/PixelWordmark.tsx` | 31 | 1.041 | Statischer SVG-Fallback |
| `src/components/PageIntro.tsx` | 30 | 961 | Seitenkopf |
| `src/lib/keybr/layout-de.ts` | 24 | 810 | Deutsches Tastaturlayout |
| `src/lib/keybr/index.ts` | 24 | 782 | Re-Exporte der Engine |
| `src/lib/keybr/types.ts` | 20 | 516 | Engine-Typen |
| `src/main.tsx` | 17 | 554 | Einstieg, Fonts, Theme-Token-Injektion |
| `src/lib/events.ts` | 6 | 179 | `START_EVENT` |

### Daten und Tests

| Datei | Zeilen | Bytes | Zweck |
| --- | ---: | ---: | --- |
| `src/lib/keybr/data/words-de.ts` | 1145 | 121.042 | 10.000 deutsche Wörter, im Bundle |
| `src/lib/keybr/data/model-de.ts` | 734 | 78.132 | Phonetisches Modell als Base64, im Bundle |
| `tests/keybr/words.test.ts` | 207 | 7.936 | Filter, Wörterbuch, Modell, End-to-End |
| `tests/keybr/guided.test.ts` | 149 | 5.759 | GuidedLesson |
| `tests/keybr/stats.test.ts` | 145 | 5.598 | Statistik, Histogramm, Result |
| `tests/keybr/progress.test.ts` | 134 | 5.485 | Profil, Parsing, Kapitel |
| `tests/keybr/helpers.ts` | 98 | 2.745 | Test-Hilfen (keine Testdatei) |
| `tests/keybr/textinput.test.ts` | 75 | 3.660 | Eingabelogik |
| `tests/keybr/keystats.test.ts` | 67 | 2.173 | Key-Statistik, Konfidenz |
| `tests/keybr/summary.test.ts` | 35 | 1.455 | SummaryStats |

### Baseline (Hauptagent, in diesem Lauf bestätigt)

| Prüfung | Ergebnis |
| --- | --- |
| `bun run typecheck` | Exit 0, keine Meldungen |
| `bun test` | 56 pass, 0 fail, 631 `expect()`-Aufrufe, 7 Testdateien, 415 ms |
| `bun run build` | Exit 0, 72 Module, 1,63 s; `dist/assets/index-CWXvjFpN.js` 522,17 kB (gzip 176,02 kB), `index-BnYX4RUC.css` 59,17 kB (gzip 12,69 kB); Warnung „Some chunks are larger than 500 kB“ |
| `dist/` gesamt | 756 KB |
| Git | Kein Commit für den aktuellen Stand; `entrypoints/`, `lib/pages.ts`, `wxt.config.ts` sind gelöschte Altdateien einer früheren Erweiterung; `src/`, `tests/keybr/`, `LICENSE` sind untracked |
| Deploy-Paket | `freebuff-sites-build/assets/` enthält den Stand vom 19.12.2026 21:58 (`index-DuRvZmyD.js`, `index-Dj0qJy6F.css`), also **ohne** die neue Lernübersicht; `dist/` ist neuer (21.12.) |

## Architekturüberblick

**Stärken**

- Klare Trennung: `src/lib/keybr/` ist reines TypeScript ohne DOM und wird über `src/lib/keybrProgress.ts` an die UI angebunden. Die Daten (Modell, Wortliste) sind eingebettet; zur Laufzeit gibt es keinen Netzwerkbedarf.
- Kleine, überschaubare Komponenten für Header, Footer, Themes, Icons, Tastatur und Effekte; der Trainer ist die einzige große Ausnahme.
- Typen sind streng (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch` in `tsconfig.json:14-17`); keine `any`, keine `@ts-ignore`, kein `console.*`, keine TODOs in `src/` oder `tests/`.
- Fehlerbehandlung an den Datengrenzen ist sauber: `localStorage` und `sessionStorage` sind überall in `try/catch` (z. B. `keybrProgress.ts:161-177`, `themes.ts:677-698`, `index.html:38-41`), `parseProgress` validiert Schema und Version und fällt sicher zurück (`keybrProgress.ts:134-157`), `makeSettings` klemmt Werte (`settings.ts:57-70`).
- Lifecycle-Hygiene ist überwiegend gut: Timer, Intervalle, Scroll-, Key- und Pointer-Listener sowie Observer werden in Cleanups entfernt (`Trainer.tsx:233-241, 451-461`, `PixelField.tsx:689-700`, `Header.tsx:28-45`, `ThemePicker.tsx:17-37`, `TypewriterTail.tsx:119-127`).
- 22 Themes kommen aus einer Quelle (`themes.ts`), CSS-Variablen werden daraus erzeugt (`buildThemeCss`, `themes.ts:664-671`, eingebunden in `main.tsx:8-12`); `prefers-reduced-motion` wird in CSS und JS beachtet.
- Abhängigkeiten sind minimal und alle benutzt: 4 Runtime-Pakete (React, React DOM, zwei Fontsource-Pakete), 6 Dev-Pakete.

**Schwächen**

- Der Trainer und `App.tsx` sind Monolithen; UI, Zustand, Eingabelogik und teils Datengenerierung liegen in einer Datei.
- `prepareLesson` ist teurer als nötig und wird pro Lektion mehrfach neu aufgerufen.
- Style-Reste der früheren Trainer-Ansichten (Idle-Screen, Ergebnisbildschirm) stehen noch in `styles.css`.
- Theme-Startlogik ist zwischen `index.html`, `themes.ts` und `main.tsx` doppelt gepflegt; das `theme-color`-Meta wird beim Laden nicht gesetzt.
- Alles liegt in einem JS-Bundle; die eingebetteten Daten allein sind rund 199 KB Quelltext.

## Befunde

**P0 (Fehler/Blocker): keine.**

### P1 – fehlende Keybr-Funktionen und wichtige Qualität

#### A1 – `prepareLesson` baut pro Lektion mehrfach ein neues `GuidedLesson` (Messwert: ca. 34 ms pro Aufruf)

- **Beschreibung:** `prepareLesson` erzeugt bei jedem Aufruf `new GuidedLesson(settings)` (`src/lib/keybrProgress.ts:241-248`). Der Konstruktor beschränkt jedes Mal das phonetische Modell und filtert die komplette Wortliste mit 10.000 Wörtern (`src/lib/keybr/guided.ts:31-44`). Gemessen mit Bun auf dieser VM: Median 34,0 ms pro Aufruf (min. 31,9 ms, max. 47,5 ms, 10 Läufe nach Warmup). Beim Abschluss einer Lektion entstehen vier Aufrufe: `finishLesson` (`Trainer.tsx:304`), danach `loadLesson` (`Trainer.tsx:267`), `App`-`useMemo` (`App.tsx:339`) und `previewKeys`-`useMemo` (`Trainer.tsx:214`) – zusammen ca. 130 ms Hauptthread direkt nach dem letzten Tastendruck. Beim ersten Trainer-Aufruf fallen drei Aufrufe an (`Trainer.tsx:175`, `214`, `App.tsx:339`), auf `/methode` kommt ein weiterer hinzu (`AlgorithmSection.tsx:27-37`). Der `App`-`useMemo` läuft außerdem auf jeder Seite, obwohl nur `/lernen` ihn braucht.
- **Datei:Zeile:** `src/lib/keybrProgress.ts:241-248`; `src/lib/keybr/guided.ts:31-44`; `src/components/Trainer.tsx:175, 214, 267, 304`; `src/App.tsx:339`; `src/components/AlgorithmSection.tsx:27-37`
- **Schwere:** P1
- **Aufwand:** M
- **Vorschlag:** `GuidedLesson` (bzw. Wörterbuch und Modell) je Einstellungssatz cachen, z. B. ein `Map`-Cache in `keybrProgress.ts` mit Settings-Schlüssel; `prepareLesson` in `App.tsx` nur für `/lernen` oder als gemeinsamer abgeleiteter Wert an `Trainer`/`AlgorithmSection` weiterreichen. So sinkt die Arbeit pro Lektion auf einen Aufruf und das Wörterbuch wird nur einmal gefiltert.

#### A2 – `/methode` zeigt eine andere Konfidenz als der tatsächliche Fokus-Algorithmus

- **Beschreibung:** Die Karten auf `/methode` sortieren die schwachen Tasten und zeichnen die Balken immer mit `key.confidence` (`src/components/AlgorithmSection.tsx:39-49`). Der portierte Algorithmus wählt den Fokus aber bei `recoverKeys = false` (Standard, `settings.ts:34`) nach `bestConfidence` (`src/lib/keybr/guided.ts:107-109`). Die Lernübersicht im Trainer macht es richtig und nutzt `recoverKeys ? key.confidence : key.bestConfidence` (`src/components/Trainer.tsx:566-573`). Folge: Auf `/methode` kann die angezeigte „schwächste“ Taste eine andere sein als der echte Fokus, und der Satz „Der Fokus liegt immer auf der schwächsten“ (`AlgorithmSection.tsx:71-75`) widerspricht in dem Fall der Anzeige direkt daneben.
- **Datei:Zeile:** `src/components/AlgorithmSection.tsx:39-49, 71-75`; `src/lib/keybr/guided.ts:107-109`; `src/lib/keybr/settings.ts:34`; `src/components/Trainer.tsx:566-573`
- **Schwere:** P1
- **Aufwand:** S
- **Vorschlag:** Gleiche Hilfsfunktion wie im Trainer verwenden (gemeinsam in `keybrProgress.ts` oder `chapters.ts` exportieren), Beschriftung/Doku an „Konfidenz bzw. Bestkonfidenz je nach Einstellung“ anpassen.

### P2 – Politur

#### A3 – Monolitische Dateien und Komplexität

- **Beschreibung:** `Trainer.tsx` (1089 Zeilen) enthält Initialisierung, einen 150-zeiligen Keystroke-Handler (`processRef.current`, `Trainer.tsx:334-392`), zwei Effekte, sechs Render-Funktionen (`renderHistory` 528, `renderLearningOverview` 563, `renderSummary` 689, `renderTypingText` 718, `renderOutcome` 750) und die komplette Einstellungs-UI im JSX. `App.tsx` (642 Zeilen) enthält alle Seitenabschnitte (Hero, CtaBand, LearningSection, AboutSection, PrinciplesGrid), statische Textdaten und den Router-/Theme-/Profil-Glue in einer Datei. `PixelField.tsx` (704 Zeilen) mischt Noise-Erzeugung, Farbparsing, Layoutmessung, Render-Schleife und Pointer-Logik. `styles.css` hat 3838 Zeilen und 613 Regeln ohne Aufteilung; `themes.ts` enthält 22 Paletten (600 Zeilen Daten) und Logik in einer Datei.
- **Datei:Zeile:** `src/components/Trainer.tsx:168-1089`; `src/App.tsx:72-322, 324-642`; `src/components/PixelField.tsx:157-704`; `src/styles.css:1-3838`; `src/themes.ts:33-633`
- **Schwere:** P2
- **Aufwand:** L
- **Vorschlag:** In kleinen Schritten: Seitenabschnitte aus `App.tsx` in `src/pages/` oder eigene Komponenten ziehen; Render-Teile des Trainers in eigene Komponenten (`LessonResult`, `LearningOverview`, `TrainerSettings`, `LessonHistory`) und Eingabe-/Timer-Logik in einen Hook; Paletten nach `src/themes/palettes.ts` verschieben (Import-Pfad bleibt über `themes.ts`), CSS in Abschnitte aufteilen oder Reihenfolge beibehalten. Kein Verhaltenswechsel.

#### A4 – Totes CSS der früheren Trainer-Ansichten

- **Beschreibung:** 11 Klassennamen aus dem entfernten Idle-Screen und dem früheren Ergebnisbildschirm kommen in keiner `.ts`/`.tsx`-Datei und nicht in `index.html` vor (per Token-Abgleich geprüft; dynamische Klassen wie `ch--*` und `td-bar-fill--*` sind ausgenommen): `.about-heading` (846–848), `.trainer-idle` (1160–1163), `.trainer-headline` (1165–1179, 1710–1712), `.trainer-lead` (1181–1188, 1195–1197, 1714–1716), `.trainer-lead--left` (1190–1193), `.trainer-actions--center` (1207–1209), `.trainer-idle-note` (1211 ff.), `.trainer-result` (1671–1673, 1804–1806, 1892 ff.), `.result-head` (1675–1679, 1682–1684), `.result-cell--wide` (1736–1738), `.trainer-key-details` (1871 ff.). `.trainer-actions` selbst wird in `App.tsx:234` noch verwendet.
- **Datei:Zeile:** `src/styles.css:846-848, 1160-1214, 1671-1684, 1710-1716, 1736-1738, 1804-1806, 1871-1874, 1892-1895`
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Blöcke entfernen; danach `bun run build` und eine Sichtprüfung von `/`, `/ueber`, `/trainer` (Ergebnis, Einstellungen) auf unverändertes Aussehen.

#### A5 – Drei ungenutzte exportierte Konstanten in `keybrProgress.ts`

- **Beschreibung:** `TARGET_WPM_STEPS`, `CAPITAL_STEPS` und `PUNCTUATOR_STEPS` werden nirgends in `src/` oder `tests/` referenziert (Export-Scan über alle Dateien). Die Einstellungs-Regler nutzen freie Bereiche (Zieltempo 15–150, Groß/Satzzeichen 0–100 %), nicht diese Stufen.
- **Datei:Zeile:** `src/lib/keybrProgress.ts:27-29`
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Entweder entfernen oder die Regler auf diese Stufen umstellen und mit Test abdecken; nicht beides halb.

#### A6 – Theme-Startlogik doppelt gepflegt (Speicherschlüssel und helle Hintergründe)

- **Beschreibung:** `index.html` legt den Speicherschlüssel `'tipp10-theme'` als Zeichenkette fest (`index.html:39`) und listet die hellen Themes mit Hex-Hintergründen von Hand auf (`index.html:16-35`). Dieselbe Information steht in `themes.ts` (`THEME_KEY` in Zeile 636, `light`-Flag und Farben der Paletten). Zusätzlich werden die CSS-Variablen erst zur Laufzeit per JavaScript eingefügt (`src/main.tsx:8-12`), und der Basis-Hintergrund in `index.html:18` (`#1a1b26`, Tokyo-Night-`bg`) weicht vom Feld-Hintergrund `#0e0e14` in `themes.ts:568` ab. Wird eine Palette geändert oder ein helles Theme ergänzt, muss `index.html` manuell nachgezogen werden, sonst blitzt beim Laden die falsche Farbe auf.
- **Datei:Zeile:** `index.html:16-35, 39`; `src/themes.ts:635-636, 664-671`; `src/main.tsx:8-12`
- **Schwere:** P2
- **Aufwand:** M
- **Vorschlag:** Ein kleines Build-Skript oder Vite-Plugin, das aus `themes.ts` ein statisches CSS (Tokens plus Start-Hintergründe) erzeugt und in `index.html` einbindet; den Speicherschlüssel als Konstante an einer Stelle führen. `index.html:39` kann dann `var THEME_KEY` aus einem generierten Inline-Snippet nutzen.

#### A7 – `meta[name="theme-color"]` bleibt beim Laden auf dem Standardwert

- **Beschreibung:** `applyTheme` setzt `meta[name="theme-color"]` auf `theme.colors.fieldBg` (`src/themes.ts:696-698`), wird aber nur aus `switchTheme` heraus aufgerufen (`themes.ts:711-729`). Beim Laden liest `App` das gespeicherte Theme nur in den State (`src/App.tsx:327`); `readTheme` ändert das DOM nicht. Das Boot-Skript in `index.html:36-43` setzt nur `data-theme`. Wer also mit z. B. White oder Rose Pine neu lädt, behält `content="#0e0e14"` aus `index.html:10`, bis er das Theme wechselt.
- **Datei:Zeile:** `index.html:10, 36-43`; `src/themes.ts:687-699, 711-729`; `src/App.tsx:327`
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Beim Start (in `main.tsx` oder im Boot-Skript) das gespeicherte Theme anwenden bzw. `meta` passend setzen, ohne eine View Transition auszulösen.

#### A8 – Ein einziges JS-Bundle, alle Seiten werden sofort geladen (Build-Warnung)

- **Beschreibung:** `App.tsx` importiert alle Seitenkomponenten und Effekte statisch (`src/App.tsx:2-24`), inklusive `Trainer` und `PixelField`; `vite.config.ts` hat keine Chunk-Aufteilung (`vite.config.ts:4-14`). Ergebnis: `index-CWXvjFpN.js` ist 522,17 kB groß (gzip 176,02 kB) und überschreitet die 500-kB-Warnschwelle von Vite. Ein Teil davon sind die eingebetteten Keybr-Daten: `model-de.ts` 78.132 B und `words-de.ts` 121.042 B Quelltext. Besucher von `/` oder `/themes` laden den Trainer und die Engine mit; Besucher des Trainers laden `ThemePreview`, `ThemePicker`, `AlgorithmSection` und `Figures` mit.
- **Datei:Zeile:** `src/App.tsx:2-24`; `vite.config.ts:4-14`; `src/lib/keybr/data/model-de.ts:1`; `src/lib/keybr/data/words-de.ts:1`; `package.json:8`
- **Schwere:** P2
- **Aufwand:** M
- **Vorschlag:** Routenbezogenes Nachladen (`React.lazy` + `Suspense` je Seite) und/oder `build.rollupOptions.output.manualChunks` für React, Engine/Daten und Pixel-Effekte. Die Warnschwelle nicht einfach hochsetzen, ohne die Aufteilung zu prüfen.

#### A9 – Unbekannte Pfade zeigen stillschweigend die Startseite, die URL bleibt falsch

- **Beschreibung:** `parseLocation` bildet jeden unbekannten Pfad auf `/` ab (`src/lib/router.ts:28-36`). Bei direktem Aufruf von z. B. `/gibtsnicht` rendert `App` die Startseite, setzt aber `document.title` auf den Startseiten-Titel (`src/App.tsx:61-70, 411`), ohne die URL zu korrigieren und ohne Hinweis. Ein Tippfehler in einem geteilten Link fällt so nicht auf; die Adresszeile zeigt weiter den toten Pfad.
- **Datei:Zeile:** `src/lib/router.ts:28-36`; `src/App.tsx:61-70, 411-425`
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Bei unbekanntem Pfad entweder per `history.replaceState` auf `/` normalisieren oder eine kleine 404-Seite mit Link zur Startseite rendern (Route-Tabelle bleibt die Quelle).

#### A10 – Zeitgesteuerte Fenster-Events als versteckte Kopplung

- **Beschreibung:** „Loslegen“ von einer anderen Seite setzt `pendingStart` und wartet nach der Navigation 80 ms, bevor `requestStart()` das globale `START_EVENT` feuert (`src/App.tsx:427-442`, `src/lib/events.ts:2-6`). Die Theme-Auswahl im Picker schließt zuerst und wechselt das Theme 30 ms später per `setTimeout` (`src/App.tsx:451-456`), damit die Schließ-Animation sichtbar bleibt. Beides funktioniert heute, weil Effekte vor Timern laufen; die Kopplung hängt aber an Magic Numbers und globalen Events, die weder typisiert noch getestet sind (`THEME_EVENT` in `themes.ts:637`, `NAVIGATE_EVENT` in `router.ts:21`).
- **Datei:Zeile:** `src/App.tsx:427-442, 451-456`; `src/lib/events.ts:2-6`; `src/themes.ts:637`; `src/lib/router.ts:21`
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Startwunsch als State/Prop an den Trainer geben (z. B. `startToken`-Zähler, den ein Effekt im Trainer konsumiert), Theme-Wechsel nach Picker-Auswahl über `onTransitionEnd`/`requestAnimationFrame` statt fester 30 ms; Event-Namen und `detail`-Typen an einer Stelle dokumentieren.

#### A11 – Keine Fehlergrenze für Renderfehler

- **Beschreibung:** Abgesehen von `localStorage`-Zugriffen gibt es keine Fehlerbehandlung auf UI-Ebene. Ein Fehler beim Rendern (z. B. Canvas-/Kontextproblem in `PixelField`, unerwarteter Zustand im Trainer) lässt React den gesamten Baum entfernen; die Seite bleibt leer. `createRoot(...).render(<App />)` in `src/main.tsx:14-17` hat keinen `ErrorBoundary` und keine Fallback-Anzeige.
- **Datei:Zeile:** `src/main.tsx:14-17`; `src/App.tsx:632-642`
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Kleine `ErrorBoundary`-Komponente um `<App />` mit deutscher Meldung und „Neu laden“-Button; für `PixelField` reicht der vorhandene `if (!ctx) return`-Schutz (`PixelField.tsx:167`), die Grenze fängt den Rest ab.

#### A12 – `PixelField`: Font-Callback kann nach dem Unmount laufen, Reduced-Motion-Änderung wird nicht beobachtet

- **Beschreibung:** `document.fonts.ready.then(onFonts)` (`src/components/PixelField.tsx:686-687`) lässt sich nicht abbrechen; das Cleanup entfernt den Listener, setzt aber kein `cancelled`-Flag. Löst sich das Font-Versprechen erst nach dem Unmount (z. B. schneller Seitenwechsel), ruft `onFonts` → `onResize` → `measure()`/`draw()` auf dem bereits abgehängten Canvas auf. `TypewriterTail` macht das mit `cancelled` korrekt vor (`TypewriterTail.tsx:107-111`). Außerdem wird `prefers-reduced-motion` einmalig gelesen (`PixelField.tsx:170`); eine Änderung der Systemeinstellung bei offener Seite beendet die Animation nicht (in `themes.ts:713` und `Figures.tsx:28` ebenso einmalig, dort aber unkritischer).
- **Datei:Zeile:** `src/components/PixelField.tsx:170-171, 686-701`; `src/components/TypewriterTail.tsx:107-111`
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** `let cancelled = false` im Effekt, im Cleanup setzen und in `onFonts`/`onResize` prüfen; optional `reduceQuery.addEventListener('change', …)` mit Cleanup, um die laufende Schleife sofort zu stoppen.

#### A13 – README beschreibt überholte Trainer-Oberfläche

- **Beschreibung:** `README.md:26-27` nennt „Buchstaben-Set mit Konfidenz und gesperrten Tasten, Fokus-Details (zuletzt/Best)“ und `README.md:30` einen „Ergebnisbildschirm“. Im aktuellen Stand ersetzt die Lernübersicht (Fokus, Noch schwach, Freigeschaltet) das alte Buchstaben-Set, und das Ergebnis erscheint inline über der Tastatur, während die nächste Lektion sofort läuft (`Trainer.tsx:563-687, 750-861`). Auch die Herkunftsangabe nennt nur die Engine; die Themes-Orientierung an omarchy.org ist korrekt beschrieben.
- **Datei:Zeile:** `README.md:26-31`; `src/components/Trainer.tsx:563-687, 750-861`
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Zwei Aufzählungspunkte aktualisieren (Lernübersicht, fortlaufende Lektion mit Inline-Ergebnis, Tastenkürzel) und im Architektur-Abschnitt die neuen Komponenten/Dateien ergänzen.

#### A14 – Typ- und Werkzeug-Lücken: Bun-Typen im Browser-Code, einzelne Casts, kein Lint/Format

- **Beschreibung:** `tsconfig.json:18` lädt `"types": ["bun"]` für den gesamten Code, obwohl `src/` reiner Browser-Code ist; dadurch sind Bun-Globals auch in UI-Dateien sichtbar. `strict` ist an, `noUncheckedIndexedAccess` nicht. Es gibt einzelne unnötige Assertions: `previewFocusChar!` (`Trainer.tsx:502`), `as Partial<KeybrSettings>` (`Trainer.tsx:992`), `as CustomEvent<string>` (`App.tsx:347`). In `package.json:6-12` fehlen Lint- und Format-Skripte; es gibt keine ESLint-/Prettier-/Biome-Konfiguration.
- **Datei:Zeile:** `tsconfig.json:14-18`; `src/App.tsx:347`; `src/components/Trainer.tsx:502, 992`; `package.json:6-12`
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Getrennte `tsconfig`-Typen für Tests (`tests/` mit Bun) und App (nur DOM); Assertions durch lokale Prüfungen ersetzen; optional Biome/ESLint als Dev-Werkzeug ergänzen (nicht Teil dieses Audits, keine neuen Pakete jetzt).

#### A15 – Deploy-Paket ist manuell kopiert, gitignoriert und gegenüber `dist/` veraltet

- **Beschreibung:** `freebuff-sites-build/` ist in `.gitignore:6` ausgeschlossen und wird von Hand aus `dist/` befüllt. Im Paket liegen noch `index-DuRvZmyD.js` (519.192 B) und `index-Dj0qJy6F.css` vom 19.12.2026 21:58; der aktuelle Build erzeugt `index-CWXvjFpN.js` und `index-BnYX4RUC.css` (21.12.). Die Lernübersicht ist damit lokal gebaut, aber nicht im auslieferbaren Paket. Ein vergessener Kopierschritt fällt weder beim Typecheck noch beim Build auf.
- **Datei:Zeile:** `.gitignore:6`; `freebuff-sites-build/assets/index.html`; `dist/index.html`; `freebuff-sites-build/assets/assets/` (Dateinamen)
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Kopierschritt als npm-/Bun-Skript (z. B. `build:site`) dokumentieren oder in den Build aufnehmen; vor jedem Deploy `dist` und `freebuff-sites-build/assets` abgleichen. (Der eigentliche Deploy gehört in einen eigenen Prompt, nicht in dieses Audit.)

## Priorisierungsempfehlung (Top 5)

1. **A1** – `prepareLesson` cachen und mehrfach-Aufrufe pro Lektion zusammenführen. Größter direkter Effekt auf das Tippgefühl (ca. 130 ms pro Lektionsende), Aufwand M.
2. **A2** – `/methode` an die echte Fokus-Logik (`bestConfidence`/`recoverKeys`) angleichen. Kleiner Fix, verhindert eine sachlich falsche Erklärung der Kernfunktion.
3. **A8** – Bundle aufteilen bzw. Routen nachladen; beseitigt die Build-Warnung und verkleinert den Start auf Seiten ohne Trainer.
4. **A3** (zusammen mit **A4**) – Trainer/App schrittweise entflechten und totes CSS entfernen; senkt das Risiko bei den nächsten Keybr-Funktionen.
5. **A6 + A7** – Theme-Start aus einer Quelle erzeugen und `theme-color` beim Laden setzen; beseitigt doppelte Pflege und ein sichtbares Detail auf mobilen Browsern.

Hinweis zur Abgrenzung: Die Keybr-Engine selbst (Lizenz, Verhalten im Vergleich zu Upstream) bewertet Subagent B, Design/Omarchy-Themes Subagent C, Tests/Bugs/Browser Subagent D. Überschneidungen (z. B. Bundle-Größe, tote Styles, Theme-Start) sind dort ggf. ebenfalls genannt und werden vom Hauptagenten zusammengeführt.
