# Barrierefreiheit, Performance und Stabilität (Prompt 9)

- **Datum:** 22.12.2026
- **Prüfer Bestandsaufnahme:** Nur lesender Subagent „Barrierefreiheit und Performance“ (keine Quellcode-Änderungen; nur diese Datei angelegt)
- **Projekt:** TIPP10-Fingersystem-Trainer, React 19 + Vite 7 + TypeScript 5.9, Bun
- **Grundlage:** `docs/status.md` (Prompt 8), `docs/architektur-review.md`, Quellcode, `docs/theme-contrast.md`
- **Status:** Abschnitte 1–3 enthalten den gemessenen **Vorher**-Stand und die geplanten Korrekturen. Die Abschnitte 4–6 enthalten die **Nachher**-Werte und die Browserprüfung nach der Umsetzung durch den Hauptagenten (22.12.2026).

## 1. Messmethode und Vorher-Werte

### 1.1 Build, Tests und Bundle (gemessen am 22.12.2026, vor Prompt-9-Änderungen)

| Prüfung | Ergebnis |
| --- | --- |
| `bun run build` (inkl. `tsc --noEmit`) | Exit 0, 111 Module, 1,15 s, bekannte Vite-Warnung „Some chunks are larger than 500 kB“ |
| `bun test` | 168 bestanden, 0 fehlgeschlagen, 35.024 `expect()`-Aufrufe, 16 Dateien, 1,41 s |
| JS-Bundle | **eine** Datei `dist/assets/index-C7co9Jk_.js`: 576,98 kB (576.979 Bytes), gzip 192,60 kB |
| CSS-Bundle | `dist/assets/index-BUFzXpqC.css`: 75,08 kB, gzip 14,87 kB |
| Weitere Dateien | `dist/index.html` 3,36 kB, 10 WOFF2-Dateien; `dist/` gesamt 824 KB |
| Code-Splitting | keines: 1 JS-Chunk, keine `React.lazy`-/`Suspense`-Verwendung in `src/` |

### 1.2 Browser-Bestandsaufnahme (Dev-Server, Playwright, eigenes Profil)

Gemessen im laufenden Dev-Server (Vite-Dev-Build, `viewport 736 × 693`, `localStorage` frisch geleert, Route `/trainer`). Die Werte sind Rohmessungen im Dev-Modus; für den Vorher-/Nachher-Vergleich wird dieselbe Methode verwendet.

**DOM-Umfang des Trainers (Ruhezustand, Standardlektion):**

| Messpunkt | Wert |
| --- | ---: |
| Elemente im gesamten Dokument | 1.033 |
| Elemente in `.trainer-shell` | **486** |
| Treffer im Lektionsbereich (`.trainer-top`, `.trainer-stats`, `.trainer-body`, `.trainer-keyboard`) | 321 |
| Elemente in `.trainer-modes` | 9 |
| Elemente in `.learning-overview` | 63 |
| Elemente in `.trainer-panel` (Einstellungen, inkl. geschlossener `<details>`) | 68 |
| Elemente in `.trainer-footer` | 14 |
| Zeichen-Spans `.typing-text .ch` | 118 |
| Tastaturtasten `.keyboard .key` | 49 |
| Fokussierbare Elemente gesamt (`a[href]`, `button`, `input`, `select`, `textarea`, `summary`, `tabindex`) | 70 |
| Eingabefelder in `.trainer-panel` | 14 (6 `range`, 7 `checkbox`, 1 `file`) |
| Pausen-Hinweis-Elemente | 0 (nicht vorhanden) |
| Live-Regionen im Ruhezustand (`[aria-live]`, `[role=status]`, `[role=alert]`) | **0** |

**Renderarbeit pro Tastendruck (Dev-Build, MutationObserver auf `.trainer-shell`, 60–80 ms nach Taste):**

| Taste | MutationObserver-Datensätze | Aufschlüsselung |
| --- | ---: | --- |
| falsche Taste `x` | **184** | 175 Attribute, 8 `childList`, 1 `characterData`; darunter 168 Attribut-Schreibvorgänge auf `INPUT` (112× `name`, 56× `type`), 8 auf `.finger-hint`, u. a. `class`/`role`/`aria-live` |
| richtige Taste `e` | **183** | 175 Attribute, 7 weitere; 168 auf `INPUT` (112× `name`, 56× `type`), 15 auf `SPAN` (u. a. `class`, `title`, `role`, `aria-live`) |

**Statische Renderkette (Begründung der Messwerte):** `Trainer.tsx` rendert fünf Kindkomponenten (`TrainerLesson`, `TrainerModes`, `TrainerOverview`, `TrainerSettings`, `TrainerFooter`), von denen keine mit `React.memo` gekapselt ist. Jeder Tastendruck setzt in `useKeybrSession` mindestens `inputChars`/`pos`, `pressed`, `typoPending` bzw. `lastMistake` neu; dadurch rendert der gesamte Trainer samt geschlossener Einstellungen (`14` Eingabefelder) und der 118 Zeichen bzw. 49 Tasten neu. Zusätzlich setzt der 200-ms-`setInterval` (`useKeybrSession.ts:384-395`) alle 200 ms `live` neu und rendert damit ebenfalls den gesamten Trainer, auch ohne Tastendruck. Das erklärt die 168 `INPUT`-Attributschreibvorgänge pro Taste im Dev-Build.

**Live-Regionen und Ansagen (Vorher):**

- Vor jedem Tastendruck: 0 Live-Regionen im DOM.
- Nach einer falschen Taste erscheint `.finger-hint--mistake` mit `role="status"` und `aria-live="polite"`: „Statt r kam x – nochmal.“ Nach 2 s verschwindet die Rolle wieder und der Text wechselt zurück auf den Fingerhinweis (dadurch weitere Änderung in derselben Region).
- `TrainerResult.tsx:26-30` setzt auf dem Ergebnisblock `role="status"` **und** `aria-live="polite"` (redundant, da `role="status"` bereits implizit `polite` ist); der Ergebnisblock wird erst nach Abschluss eingehängt.
- Nach `Ctrl+→`: Datei wechselt `lektion-01.txt` → `lektion-02.txt`, aber **keine** Live-Region und keine Ansage für die neue Lektion (`activeElement = BODY`).
- `TrainerCustomPanel.tsx:83-89`: Die Zeichen-/Wörter-Zählung hat `role="status"` und ändert sich bei jedem Tastendruck im Textfeld; die Fehlermeldung hat `role="alert"` und keinen `aria-describedby`/`aria-invalid`-Bezug zum Textfeld.
- Es gibt keine zentrale Ansage für neue Lektion, Start, Neustart, Überspringen oder Ergebnis.

**Theme-Auswahl per Tastatur (Vorher, gemessen):**

- Trigger „Theme wechseln“ öffnet `.picker` mit `role="dialog"`, `aria-modal="true"`, `aria-labelledby="picker-title"`; 23 fokussierbare Elemente (Schließen + 22 Karten).
- Fokus startet auf „Theme-Auswahl schließen“; `Shift+Tab` springt auf die letzte `.picker-card`; `Escape` schließt, hebt `inert` von Header/main/Footer auf und setzt den Fokus auf „Theme wechseln“ zurück.
- `header.site-header`, `main`, `footer.site-footer` sind während des Dialogs `inert`; **`.skip-link` ist es nicht** (`skipLinkInert: false`). Die Fokusfalle liegt nur im Theme-Dialog; ein weiteres Overlay mit Fokusfalle existiert nicht.

**Bewegung (Vorher, gemessen mit `prefers-reduced-motion: reduce` auf `/ueber`):**

- `matchMedia('(prefers-reduced-motion: reduce)').matches === true`.
- `.typed-caret`: `animation-name: none`, `animation-duration: 0s`; der Titel bleibt statisch „Wir tippen jedes Problem weg.“.
- CSS-Block `@media (prefers-reduced-motion: reduce)` (`styles.css:4190-4223`) setzt Animationen/Transitions global auf 0,01 ms/1 Iteration und deaktiviert Hero-Stagger, `.typed-caret`, `.td-caret`, Picker-Overlay und Theme-Wipe.
- Kein Cursor-Blinken im Trainer: `.ch--current` (`styles.css:1245-1250`) ist ein statischer Block; nur die Typewriter- und Theme-Vorschau-Caretten animieren (`typed-blink`, 1,06 s `step-end infinite`), unter reduzierter Bewegung statisch.
- JS prüfen `matchMedia` in `PixelField.tsx:170`, `TypewriterTail.tsx:24`, `Figures.tsx:28`, `themes.ts:790`; sie beobachten Änderungen der Systemeinstellung zur Laufzeit nicht.

**Weitere Vorher-Beobachtungen:**

- Keine Error Boundary: `main.tsx` rendert `<App />` direkt in `createRoot`; ein Renderfehler führt zu einer leeren Seite.
- Keine Pausenlogik: kein kumulativer Übungszeit-Timer, kein Threshold, kein Hinweis; `startedAtRef` wird pro Lektion zurückgesetzt.
- Browser-Konsole im Prüflauf: 0 Fehler, 0 Warnungen (normaler Ablauf).
- Kontraste: `docs/theme-contrast.md` dokumentiert die 22 Themes und die Korrekturen aus Prompt 7 (Fokusring ≥ 3:1, Text/Danger angepasst). In der Vorher-Prüfung wurden keine neuen Kontrastverstöße im aktuellen CSS gefunden; Fehlerzustände nutzen zusätzlich Text, Wellenlinie/Icon und `aria-*`, nicht nur Farbe. Offene Punkte sind die fehlende programmatische Verknüpfung der Custom-Text-Fehlermeldung und die rein farbliche `.finger-hint--mistake`-Klasse (der Text selbst ist eindeutig).

### 1.3 Timer-, Listener- und Observer-Bestand

| Ort | Registrierungen | Cleanup |
| --- | --- | --- |
| `App.tsx` | `THEME_EVENT`, `document`-Klick, `requestAnimationFrame` für Hash-Scroll, 80-ms-Start-Timeout, 30-ms-Theme-Timeout (`selectThemeFromPicker`) | alle außer dem 30-ms-Theme-Timeout haben Cleanup |
| `Header.tsx` | `scroll`, `resize`, `keydown` (Menü-Escape) | vorhanden |
| `PixelField.tsx` | `THEME_EVENT`, Pointer-Listener, `resize`, `requestAnimationFrame`-Loop, `ResizeObserver`, `IntersectionObserver`, `fonts.ready`-Promise | Listener/Observer/RAF vorhanden; `fonts.ready.then(onFonts)` nicht abbrechbar |
| `TypewriterTail.tsx` | `setTimeout`-Kette, `IntersectionObserver`, `resize`, `fonts.ready` | vorhanden inkl. `cancelled`-Guard |
| `Figures.tsx` | `IntersectionObserver`, `requestAnimationFrame` | vorhanden |
| `router.ts` | `popstate`, `NAVIGATE_EVENT` | vorhanden |
| `useThemeShortcut.ts` | `keydown` | vorhanden |
| `useTrainerShortcuts.ts` | `keydown`, `keyup` | vorhanden |
| `useKeybrSession.ts` | `pressedTimer`, `mistakeTimer`, `durationTimerRef`, 200-ms-`setInterval`, `START_EVENT` | vorhanden (`clearTimers` + Effekt-Cleanups) |
| `ThemePicker.tsx` | `keydown`, `body.style.overflow`, `inert`, Fokus-Rückgabe | vorhanden |
| `useProgressTransfer.ts` | `setTimeout(URL.revokeObjectURL, 0)` | nicht getrackt (0-ms-Timer) |

## 2. Befunde nach Schwere

### Hoch

1. **Keine Fehlergrenze (Error Boundary).** `src/main.tsx` rendert `<App />` ohne `ErrorBoundary`; ein Fehler beim Rendern oder ein fehlgeschlagener Lazy-Chunk (nach Einführung von Code-Splitting) würde die ganze App ohne Meldung und ohne Neuladen-Option verlassen. Geplant: `ErrorBoundary` mit verständlicher deutscher Meldung, `role="alert"` und „Neu laden“-Button (`window.location.reload()`), um `App` gelegt.
2. **Neue Lektion und Ergebnis werden nicht zentral und nicht doppelt-frei angesagt.** Neue Lektionen (Start, `Esc`, `Ctrl+→`, Abschluss) haben keine Live-Region; das Ergebnis nutzt `role="status"` + `aria-live` doppelt; die Fehlerhinweis-Region wird dynamisch ein-/ausgehängt und ist bei jedem Fehler aktiv; die Zeichenzählung im Custom-Panel ist `role="status"` und würde bei jedem Tastendruck im Textfeld feuern. Geplant: eine zentrale, dauerhaft vorhandene, visuell verborgene `aria-live="polite"`-Region im Trainer mit reinen Textbausteinen und Begrenzung (Dedupe, Mindestabstand, maximales Budget pro Zeitfenster); Ergebnisblock verliert `role`/`aria-live`; Fehlerhinweise bleiben als eigener, stabiler Text (nicht nur Farbe) und werden nicht mit Ergebnis-/Lektionsansagen doppelt gesendet; Ansagen nur bei Lektions-/Ergebnisereignissen, nicht pro Zeichen.
3. **Tippen löst unnötige Renderarbeit im gesamten Trainer aus.** 486 Elemente, 5 nicht memoisierte Kindkomponenten, 183–184 DOM-Mutationen je Taste (davon 168 auf `INPUT`-Attributen) und ein 200-ms-Intervall, das den kompletten Trainer neu rendert. Geplant: `React.memo` für stabile Panels (`TrainerModes`, `TrainerOverview`, `TrainerSettings`, ggf. `TrainerFooter` mit stabilen Props) und/oder Isolation des Live-Zählers; danach erneute Messung mit derselben MutationObserver-Methode. Zusätzlich Code-Splitting per `React.lazy`/`Suspense` für Routen bzw. schwere Teile (mindestens `TrainerPage`/`Trainer`, `StatisticsPage`; optional weitere Seiten), Bundle-Größe und Chunks nachher messen.
4. **Keine Pausenlogik.** Nach langer Übung erscheint kein Hinweis; es gibt keine kumulierte aktive Übungszeit. Geplant: reine Pausenlogik (z. B. 30 Minuten Schwelle, 30–60 s Prüfintervall, sichtbare Zeit nur bei sichtbarem Tab, einmaliger nicht blockierender Hinweis mit Schließen-Option, Reset bei Verlassen/Neustart) plus Hook mit sauberem Timer-Cleanup, Tests und ruhigem Hinweis (kein Modal, keine Fokusfalle, kein Tippstopp).

### Mittel

5. **Fokusfalle nur im Overlay, aber `.skip-link` bleibt im Overlay fokussierbar.** Der Theme-Dialog ist korrekt modalisiert, fokussiert Schließen, fängt `Tab`/`Shift+Tab`, schließt mit `Escape` und gibt den Fokus zurück. `ThemePicker.tsx:30-36` setzt jedoch nur Header, `main` und Footer `inert`; der Skip-Link außerhalb bleibt aktiv. Geplant: Skip-Link mit in die `inert`-Liste aufnehmen (und beim Schließen wiederherstellen) und im Browser prüfen, dass die Fokusfalle ausschließlich im Overlay greift. Zusätzlich: mobiles Menü schließt bei `Escape`, geben den Fokus aber nicht an den Menü-Button zurück (Fokus geht verloren); kleiner Fokus-Fix im Header.
6. **Custom-Text-Validierung ohne programmatische Verknüpfung und zu gesprächige Statuszeile.** `role="status"` auf der Wörter-/Zeichenzählung (`TrainerCustomPanel.tsx:83-89`) feuert bei jedem Tastendruck; die Fehlermeldung ist nicht über `aria-describedby`/`aria-invalid` mit dem Textfeld verbunden. Geplant: Zählung als normale Textausgabe (nicht live), Textfeld bei Fehler mit `aria-invalid="true"` und `aria-describedby` auf die Fehlermeldung; Fehlermeldung weiterhin `role="alert"` und Text (nicht nur Farbe).
7. **Einige Timer/Promises ohne Abbruch.** `App.tsx:141` (`setTimeout(…, 30)` für Theme-Wechsel), `useProgressTransfer.ts:40` (`URL.revokeObjectURL`-Timeout) und `PixelField.tsx:688` (`fonts.ready.then(onFonts)`) sind nicht bzw. nicht vollständig aufräumbar. Geplant: 30-ms-Theme-Timer in Ref + Cleanup, Fonts-Promise mit `cancelled`-Guard, URL-Timeout über Ref/Cleanup oder als unkritisch dokumentieren; Haupt-Listener und -Timer werden bereits beim Seitenwechsel aufgeräumt.
8. **Reduced Motion wird nur beim Mounten gelesen.** CSS und JS respektieren `prefers-reduced-motion` beim Laden (gemessen), aber ein Wechsel der Systemeinstellung bei geöffneter Seite aktualisiert `TypewriterTail`, `Figures`, `PixelField` und `switchTheme` nicht. Geplant: optional `matchMedia`-Change-Listener oder mindestens Dokumentation; Cursor-Blinken ist im Trainer bereits statisch und unter reduzierter Bewegung für Typewriter/Theme-Vorschau aus.

### Niedrig

9. **Redundanz bei `role="status"` + `aria-live="polite"`** in `TrainerResult.tsx:26-30` und implizit in `.finger-hint` (`TrainerFooter.tsx:35-39`); im Zuge der zentralen Ansagen vereinheitlichen.
10. **Fehlende Tests für neue Logik:** Der Bestand hat 168 reine Logiktests, aber keine Tests für Pausenlogik, Ansage-Begrenzung oder Fokus-/DOM-Verhalten. Neue reine Module (Pause, Ansage-Bausteine/Limiter) werden mit `bun:test` getestet; DOM-/Tastaturprüfung erfolgt per Playwright, da keine DOM-Testbibliothek im Projekt ist (keine neuen Pakete).
11. **Kein `aria-atomic`/`role="group"`-Detail am Ergebnisfeld:** Das sichtbare Ergebnis ist strukturell verständlich (`result-grid`, Labels, Text). Mit der zentralen Ansage wird der sichtbare Block auf semantisch schlichtes `aria-live`-freies Markup umgestellt; `aria-atomic="true"` gehört an die zentrale Live-Region.

## 3. Geplante Korrekturen (Umsetzungsliste für den Hauptagenten)

- [ ] **Ansagen:** `src/lib/announcements.ts` (oder vergleichbar) mit `formatLessonAnnouncement`, `formatResultAnnouncement`, Limiter (Dedupe, Mindestabstand, Budget) + Tests; zentrale `aria-live`-Region im Trainer; Ergebnisblock nicht mehr live; Fehlerhinweis stabil und textlich; Custom-Zählung nicht live; `TrainerCustomPanel` `aria-invalid`/`aria-describedby`.
- [ ] **Fokus/Tastatur:** Skip-Link im ThemePicker `inert`; Fokusfalle nur Overlay; Fokusrückgabe nach Schließen prüfen; mobiles Menü-Fokus bei Escape zurück auf Menü-Button; alle Bedienelemente per Tab prüfbar; sichtbarer Fokus bleibt über `:focus-visible` (2 px `--t-focus-ring`, Theme-Kontraste geprüft).
- [ ] **Bewegung:** Reduced-Motion-Verhalten erhalten/prüfen; Cursor-Blinken im Trainer statisch, Typewriter/Theme-Caret unter `reduce` ohne Animation; optional `matchMedia`-Change-Listener.
- [ ] **Pause:** reine `practicePause`-Logik + Hook/Timer mit Cleanup, 30-Minuten-Hinweis, nicht blockierend, ruhig, schließbar; Tests für Schwelle, Sichtbarkeit/Reset, Einmaligkeit; kein Fokus-Diebstahl.
- [ ] **Stabilität:** `ErrorBoundary.tsx` mit deutscher Meldung, `role="alert"`, „Neu laden“; um `App` in `main.tsx`; Lazy-Chunk-Fehler werden ebenfalls abgefangen; 30-ms-Theme-Timer und Fonts-Promise aufräumen; Konsole im Normalbetrieb warnungsfrei.
- [ ] **Performance:** `React.lazy`/`Suspense` für Routen/schwere Teile; `React.memo`/Isolation gegen unnötige Trainer-Rerenders; keine neue Abhängigkeit; Bundle und MutationObserver-Messung nachher mit gleicher Methode wiederholen.
- [ ] **Tests:** neue Tests für Pausenlogik und Ansage-Begrenzung; bestehende 168 Tests grün; `typecheck`, `test`, `build` grün.
- [ ] **Browserprüfung:** Tastaturbedienung (Tab-Reihenfolge, Theme-Picker öffnen/Tab/Shift+Tab/Escape/Fokus-Rückgabe), ARIA-Attribute/Live-Regionen im DOM, reduzierte Bewegung (`emulateMedia`), Pausen-Hinweis (soweit ohne 30-Minuten-Wartezeit möglich, z. B. per Testuhr oder Logik-Test), Konsole ohne JS-Fehler/-Warnungen.

## 4. Nachher-Werte

### 4.1 Build, Tests und Bundle (gemessen am 22.12.2026 nach Prompt-9-Änderungen)

Messmethode wie in Abschnitt 1.1 (`bun run build`, `bun test`, Werkzeugausgaben von Vite).

| Messpunkt | Vorher | Nachher | Veränderung |
| --- | --- | --- | --- |
| `bun run typecheck` | Exit 0 | Exit 0 | unverändert grün |
| `bun test` | 168 bestanden, 0 fehlgeschlagen, 35.024 `expect()`-Aufrufe, 16 Dateien | **179 bestanden, 0 fehlgeschlagen, 35.066 `expect()`-Aufrufe, 17 Dateien**, 1,45 s | +11 Tests / +42 `expect()`-Aufrufe (`tests/keybr/a11y.test.ts`) |
| Module / Build | 111 Module, 1,15 s, Chunk-Warnung >500 kB | **118 Module, 1,33 s, keine Chunk-Warnung** | 15 JS-Chunks statt 1 |
| Initiales JS (Entry) / gzip | 576,98 kB / 192,60 kB | **373,97 kB / 124,83 kB** (`index-C4VE7ZVb.js`) | **−203,01 kB / −67,77 kB (−35,2 %)** |
| CSS / gzip | 75,08 kB / 14,87 kB | 76,68 kB / 15,12 kB (`index-TgyyUQpN.css`) | +1,60 kB / +0,25 kB durch neue Stile |
| Summe aller JS-Chunks / gzip | 576,98 kB / 192,60 kB | 589,61 kB / 203,72 kB (15 Dateien) | +12,63 kB / +11,12 kB durch Chunk-Grenzen; Auslieferung pro Route kleiner |
| DOM-Mutationen pro falscher/richtiger Taste (Dev) | 184 / 183 | **15 / 15** | **−91,8 % / −91,8 %** |
| Attribut-Schreibvorgänge auf `INPUT` pro Taste | 168 | **0** | −100 % |
| Mutationen im Leerlauf (500 ms, 200-ms-Intervall) | nicht separat gemessen; statisch ganzer Trainer neu gerendert | **1 `characterData`**, 0 Attribute, 0 `INPUT` | Live-Uhr aktualisiert nur den Text |
| Live-Regionen im Ruhezustand | 0 | **1** (`p.sr-only[aria-live=polite][aria-atomic=true][data-trainer-announcer]`) | zentrale Ansagen im Trainer |
| Pausen-Hinweis-Elemente | 0 | 0 im Ruhezustand; **1** nach 30 aktiven Minuten | nicht blockierend |
| DOM gesamt / `.trainer-shell` | 1.033 / 486 | 1034 / 487 | +1 Live-Region; 118 Zeichen, 49 Tasten, 14 Panel-Inputs unverändert |
| Sichtbare Bedienelemente (Trainer) | 70 (Selektor) | 71 (Selektor); 65 sichtbare native Bedienelemente, 0 mit negativem, 0 mit positivem `tabIndex`; geöffnete Einstellungen: 18 sichtbare Bedienelemente, keines mit negativem `tabIndex`; Datei-Input `tabIndex=0` | alle per Tab erreichbar |

**Chunks nach dem Build (Auszug, Größen aus `vite build`):**

| Chunk | Größe | gzip | Wann geladen |
| --- | ---: | ---: | --- |
| `index-C4VE7ZVb.js` | 373,97 kB | 124,83 kB | immer (Entry: React, App-Hülle, Themes, Header/Footer) |
| `keybrProgress-DngdMPc8.js` | 120,12 kB | 45,70 kB | `/trainer` und `/lernen` (Engine + Lektionsvorbereitung) |
| `TrainerPage-Cj4E-7kD.js` | 51,69 kB | 15,48 kB | `/trainer` |
| `StatisticsPage-nFaoPCJK.js` | 17,76 kB | 5,91 kB | `/statistik` |
| `MethodPage-Da5oaTo-.js` | 6,42 kB | 2,46 kB | `/methode` |
| `AboutPage-C6VIQeCL.js` | 4,07 kB | 1,94 kB | `/ueber` |
| `HomePage-K02eiLvs.js` | 2,65 kB | 0,96 kB | `/` |
| weitere Routen-/Shared-Chunks | je 0,26–2,58 kB | je 0,19–1,34 kB | je nach Route |

**Tatsächlich geladene JS-Dateien im Produktions-Preview (Playwright, `performance.getEntriesByType('resource')`, dekodierte Bytes):**

- `/`: `index-C4VE7ZVb.js` (373.966 Bytes) + `HomePage-K02eiLvs.js` (2.652 Bytes) = **376.618 Bytes**; kein Trainer-/Engine-/Statistik-Chunk.
- Navigation nach `/trainer`: zusätzlich `TrainerPage` 51.694, `keybrProgress` 120.115, `PageIntro` 585, `Section` 256, `chapters` 2.131, `format` 1.217 Bytes → zusammen **549.964 Bytes** (Entry + Trainer-Route).
- Navigation nach `/statistik`: zusätzlich nur `StatisticsPage` 17.762 Bytes → zusammen **567.726 Bytes**.
- `HomePage`- und `StatisticsPage`-Chunks werden erst bei Bedarf geladen; die Chunk-Warnung >500 kB ist verschwunden.

### 4.2 Renderarbeit und DOM (Dev-Build, gleiche Messmethode wie Abschnitt 1.2)

Gemessen mit `MutationObserver` auf `.trainer-shell` (80 ms nach Taste), frischem Profil, `viewport 736 × 693`:

| Taste | Vorher | Nachher | Aufschlüsselung Nachher |
| --- | ---: | ---: | --- |
| falsche Taste `x` | 184 | **15** | 2 `characterData`, 5 Attribute (`class` 4, `title` 1), 8 `childList`; 0 `INPUT`-Attribute |
| richtige Taste `e` | 183 | **15** | 2 `characterData`, 5 Attribute (`class` 4, `title` 1), 8 `childList`; 0 `INPUT`-Attribute |
| Leerlauf 500 ms | nicht separat gemessen | **1** | 1 `characterData` (Live-Uhr), 0 Attribute, 0 `INPUT` |

Ursache der Verbesserung: `React.memo` für `TrainerModes`, `TrainerOverview`, `TrainerSettings`, `TrainerFooter`, `TrainerResult`, `TypingKeyboard`, `TypingText` und `TrainerPauseHint`; stabile `handleSkip`-Callback in `Trainer.tsx`; die zentrale Ansage ändert sich nur bei Lektions-/Ergebnis-/Fehlerereignissen, nicht bei korrekten Tasten. `TrainerLesson` mit den geänderten Zeichen bleibt pro Taste erwartungsgemäß reaktiv.

## 5. Browserprüfung nach Umsetzung

Dev-Server (Vite) und Produktions-Preview (`dist/`) mit Playwright, eigenes Profil, `localStorage.clear()`. **In allen normalen Abläufen: 0 `pageerror`, 0 `console.error`, 0 `console.warn`.**

### 5.1 Ansagen und Fehlerhinweise

- **Ruhezustand `/trainer`:** genau **1** Live-Region: `<p class="sr-only" aria-live="polite" aria-atomic="true" data-trainer-announcer>Neue Lektion 1 ist bereit. Fokus auf e.</p>`. Kein `role="status"`/`role="alert"` sonst im Trainer-Ruhezustand.
- **Richtige Taste `e`:** 1 `.ch--correct`; Live-Text unverändert (keine Ansage pro Tastendruck), kein Ergebnisblock.
- **Falsche Taste `x`:** sichtbarer Hinweis „Statt i kam x – nochmal.“ mit `finger-hint--mistake`, **ohne** `role`/`aria-live`; nicht nur Farbe: `text-decoration-line: underline`, `text-decoration-style: wavy`, Text eindeutig. Zentrale Ansage: „Falsche Taste: Statt i kam x. Nochmal.“
- **Ctrl+→:** `lektion-02.txt`, kein Ergebnis; Live-Text „Neue Lektion 2 ist bereit. Fokus auf e.“
- **Esc:** `lektion-02.txt` bleibt, 0 korrekt; Live-Text „Lektion 2 neu gestartet. Fokus auf e.“
- **Lektionsabschluss (120 Zeichen, 12 ms/Taste):** sichtbares Ergebnis „Lektion 1 · geschafft“ (77 WPM, 100 %, 0 Fehler) und `lektion-02.txt`; Live-Text **einmal kombiniert**: „Lektion 1 geschafft: 77 WPM, 100 Prozent Genauigkeit, 0 Fehler. Neu freigeschaltet: H. Fokus auf h. Nächste Lektion 2 ist bereit.“ Ergebnisblock: `role=null`, `aria-live=null`; Fingerhinweis: `role=null`, `aria-live=null`; weiterhin genau **1** Live-Region.
- **Eigener Text:** Textarea `aria-describedby="trainer-custom-message"` auf vorhandenes `id`; Zählung „2 Wörter · 10 Zeichen“ ohne `role=status` (keine Ansage pro Tastendruck); Live-Text bleibt „Neue Lektion 1 …“. Ungültiger Text `🍬`: `aria-invalid="true"`, Meldung mit `role="alert"`, ID `trainer-custom-message`, wavy Unterstreichung; Live-Text unverändert.

### 5.2 Tastatur, Fokus und Theme-Auswahl

- **Tab-Reihenfolge `/`:** erster Fokus ist der Skip-Link „Zum Inhalt springen“ (2 px solider Fokusrahmen), danach Logo, Theme-Button; alle geprüften Stationen haben `outline-style: solid`, `outline-width: 2px`. Kein sichtbares Bedienelement mit negativem/positivem `tabIndex`; geöffnete Einstellungen: 18 sichtbare Bedienelemente, keines mit negativem `tabIndex`, Datei-Input fokussierbar (`tabIndex=0`, 1 Rect).
- **Picker öffnen (Enter auf „Theme wechseln“):** `.picker` mit `role=dialog`, `aria-modal=true`, `aria-labelledby=picker-title`, Titel „Wähle ein Theme“; Fokus auf „Theme-Auswahl schließen“; `a.skip-link`, Header, `main`, Footer alle `inert=true`; `body.style.overflow=hidden`; 22 Karten, genau 1 `aria-pressed=true`.
- **Fokusfalle nur im Overlay:** `Shift+Tab` auf „Schließen“ springt auf die letzte Karte, `Tab` von dort zurück auf „Schließen“; alle geprüften Fokuspunkte liegen im `.picker`. Kein weiteres Overlay mit Fokusfalle vorhanden.
- **Auswahl per Tastatur:** zweite Karte per `Tab` + `Enter` → Picker geschlossen, Theme `catppuccin-latte` in DOM und `localStorage['tipp10-theme']`, Fokus zurück auf Header-Button „Theme wechseln“ (2 px Fokusrahmen), `inert` aufgehoben, `overflow` zurückgesetzt.
- **Escape:** erneut öffnen, `Escape` → Picker geschlossen, `inert` aufgehoben, Fokus zurück auf „Theme wechseln“.
- **Mobiles Menü (390 × 844):** Menü öffnen, `Escape` schließt und fokussiert den Menü-Button („Menü öffnen“, `aria-expanded=false`); „Theme wechseln“ aus dem Menü öffnet den Picker mit Fokus auf „Schließen“ und Skip-Link `inert`; `Escape` schließt und fokussiert den Menü-Button zurück.

### 5.3 Reduzierte Bewegung

Mit `emulateMedia({ reducedMotion: 'reduce' })`:

- `/ueber`: `matchMedia` true; `.typed-caret` hat `animation-name: none`, `animation-duration: 0s`; Überschrift statisch.
- `/themes`: `.td-caret` in kompakter und großer Vorschau `animation-name: none`.
- `/trainer`: `.ch--current` `animation-name: none` (Cursor ist auch ohne reduzierte Bewegung ein statischer Block, kein Blinken); Trainerlive-Ansage weiter aktiv.
- Picker: `.picker-overlay` `animation-name: none`, `animation-duration: 0s`; kompakte Vorschau-Carets `none`. Zusätzlich sind kompakte Theme-Vorschau-Carets generell ohne Blink-Animation.
- `PixelField` beobachtet `prefers-reduced-motion`-Änderungen zur Laufzeit und stoppt/startet die Animation; `TypewriterTail`/`Figures` lesen die Einstellung beim Mounten.

### 5.4 Pause (Playwright-Uhr)

- Frisches `/trainer`: 0 Pausenhinweise. Nach `fastForward(31 min)`: **1** `.trainer-pause-hint` mit „Kurze Pause? Du übst seit 30 Minuten. Locker die Hände und Schultern, schau kurz in die Ferne – dein Fortschritt ist gespeichert. Weiter üben“, `aria-labelledby=trainer-pause-title` auf vorhandenes `id`.
- **Nicht blockierend:** kein Dialog, `main` nicht `inert`, Fokus bleibt `BODY`; Taste `e` tippt weiter (1 `.ch--correct`) während der Hinweis sichtbar bleibt; zentrale Ansage „Du übst seit 30 Minuten. Gönn dir eine kurze Pause: Hände und Schultern lockern, Augen in die Ferne schauen.“
- **Tastatur:** „Weiter üben“ ist per Tab erreichbar (`tabIndex=0`, fokussiert 2 px Fokusrahmen); `Enter` schließt den Hinweis. 16 Minuten später kein Hinweis, nach weiteren 16 Minuten erneut 1 Hinweis (Reset durch Schließen). 0 Fehler/Warnungen.

### 5.5 Fehlergrenze und Stabilität

- **Simulierter Lazy-Chunk-Fehler (Produktions-Preview):** `LearnPage-*.js` per Playwright-Route blockiert, direkter Aufruf `/lernen` → `.error-panel` mit `role="alert"`, `aria-labelledby="error-title"`, Titel „Diese Ansicht konnte nicht geladen werden.“, Text „Dein Lernfortschritt bleibt auf diesem Gerät gespeichert. Lade die Seite neu, um es noch einmal zu versuchen.“ und Button „Neu laden“ (`tabIndex=0`); `main tabIndex=-1`. Nach Aufheben der Blockade und Klick auf „Neu laden“: Fehler weg, `/lernen` zeigt „Dein Lernpfad in vier Stufen“. Nur der absichtlich abgebrochene Netzwerk-Request erzeugt die erwartete Browser-Meldung `net::ERR_FAILED`; kein `pageerror`.
- **Normaler Ablauf:** alle 9 Routen (`/`, `/lernen`, `/trainer`, `/methode`, `/themes`, `/statistik`, `/ueber`, `/zahlen`, `/prinzipien`) laden Titel und `h1` korrekt, kein `.route-loading` bleibt stehen, kein horizontaler Überlauf bei 1280 × 720, 0 Fehler/0 Warnungen.
- **Aufräumen:** 30-ms-Theme-Timer in `App.tsx`, `URL.revokeObjectURL`-Timer in `useProgressTransfer.ts` und `fonts.ready`-Promise in `PixelField.tsx` sind jetzt abbrechbar/aufgeräumt; Pausen-Intervall und `visibilitychange` werden beim Verlassen des Trainers entfernt.

## 6. Ergebnis und Restpunkte

### 6.1 Ergebnis

**Prompt 9 ist umgesetzt.** Alle neun Punkte sind abgedeckt:

- **Screenreader:** zentrale, dauerhaft vorhandene `aria-live="polite"`-Region mit `aria-atomic="true"` im Trainer; Ansagen für neue Lektion, Neustart, Ergebnis + nächste Lektion kombiniert, Fehlerhinweise und Pause; Begrenzung über `src/lib/announcements.ts` (Dedupe, Mindestabstand, Budget, Normalisierung); Ergebnisblock und Fingerhinweis sind nicht mehr live, Custom-Zählung nicht mehr live; genau eine Live-Region im Trainer.
- **Tastatur/Fokus:** Skip-Link im Picker `inert`, Fokusfalle nur im Overlay, Fokusrückgabe auch aus dem mobilen Menü, Escape schließt Menü/Picker mit Fokusrückgabe; sichtbare 2-px-Fokusrahmen; alle Bedienelemente per Tab erreichbar.
- **Bewegung:** Reduced Motion via CSS und JS; Cursor statisch bzw. unter `reduce` aus; kompakte Theme-Vorschauen ohne Blink-Caret; `PixelField` reagiert auf Laufzeitwechsel.
- **Pause:** 30 aktive Minuten (nur sichtbarer Tab zählen), ruhiger, schließbarer Inline-Hinweis, keine Fokusfalle, Tippen bleibt möglich; Timer/Listener mit Cleanup; reine Logik + 4 Tests.
- **Stabilität:** `ErrorBoundary` in `main.tsx` mit deutscher Meldung, `role="alert"` und „Neu laden“; Lazy-Chunk-Fehler werden abgefangen; zusätzliche Timer/Promise-Cleanups.
- **Performance:** `React.lazy`/`Suspense` für alle 9 Routen; Engine-Ladung in die Lernseite verschoben; `React.memo`-Isolierung der Trainer-Panels und der Tastatur/Texte; Entry-JS −35,2 %, DOM-Mutationen pro Taste −91,8 %, 0 `INPUT`-Mutationen, keine Chunk-Warnung mehr.
- **Tests:** 11 neue Tests (42 `expect()`-Aufrufe) für Ansagen, Limiter und Pausenlogik; 179 Tests / 17 Dateien grün. Keine neuen npm-Pakete, keine Commits, kein Push, kein Deploy.

### 6.2 Restpunkte (bewusst offen)

- `useKeybrSession.ts` bleibt der größte Baustein; `styles.css` wurde nicht aufgeteilt (nicht Teil von Prompt 9).
- Das 200-ms-Live-Intervall bleibt bestehen, updated aber nur noch die Live-Werte; die memoisierten Panels werden nicht mehr neu gerendert. Weitere Kapselung (z. B. eigener `TrainerLiveStats`-Hook) wäre optional.
- `prefers-reduced-motion`-Laufzeitwechsel wird in CSS und `PixelField` beachtet; `TypewriterTail` und `Figures` lesen die Einstellung beim Mounten (Seitenwechsel lädt sie neu).
- Keine Lint-/Format-Konfiguration und keine automatisierten Browser-/E2E-Tests im Repository; die Browserprüfung erfolgte manuell mit Playwright.
- Unverändert offen aus dem Audit: F8 (200-ms-Intervall, jetzt isoliert), Lizenzfeld/Footer-Link, weitere Layouts/Modi; Details in `docs/status.md`.

### 6.3 Geänderte/neue Dateien

- **Neu:** `src/lib/announcements.ts`, `src/lib/practicePause.ts`, `src/hooks/useLiveAnnouncer.ts`, `src/hooks/usePracticePause.ts`, `src/components/ErrorBoundary.tsx`, `src/components/trainer/TrainerPauseHint.tsx`, `tests/keybr/a11y.test.ts`, `docs/a11y-perf.md`.
- **Geändert:** `src/main.tsx`, `src/App.tsx`, `src/pages/LearnPage.tsx`, `src/components/Trainer.tsx`, `src/components/Header.tsx`, `src/components/ThemePicker.tsx`, `src/components/ThemePreview.tsx`, `src/components/TypingKeyboard.tsx`, `src/components/PixelField.tsx`, `src/components/trainer/useKeybrSession.ts`, `src/components/trainer/useProgressTransfer.ts`, `src/components/trainer/TrainerLesson.tsx`, `src/components/trainer/TrainerResult.tsx`, `src/components/trainer/TrainerFooter.tsx`, `src/components/trainer/TrainerModes.tsx`, `src/components/trainer/TrainerOverview.tsx`, `src/components/trainer/TrainerSettings.tsx`, `src/components/trainer/TrainerCustomPanel.tsx`, `src/styles.css`, `README.md`, `docs/status.md`.
- Keine neuen npm-Pakete, keine Commits, kein Push, kein Deploy; Dev- und Preview-Server am Ende beendet.
