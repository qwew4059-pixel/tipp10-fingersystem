# Architektur-Review – Prompt 8

- **Datum:** 22.12.2026
- **Prüfer:** Nur lesender Architektur-Review (Subagent; keine Quellcode-Änderungen)
- **Projekt:** TIPP10-Fingersystem-Trainer, React 19 + Vite 7 + TypeScript 5.9, Bun
- **Auftrag:** Unabhängige Prüfung der Aufteilung von `App.tsx` und `Trainer.tsx`, toter Exporte/Typen/Komponenten/Icons/CSS, verbliebener Duplikate, Zustandsflüsse und README-Aussagen.
- **Methode:** Vollständiges Lesen der neuen Hülle, Hooks, Trainerkomponenten und Seiten; statische Export-, Icon-, Komponenten- und CSS-Klassenanalyse per Skript; gezielte `rg`-Suche nach Altklassen und toten Namen; Abgleich mit dem bisherigen Verhalten aus dem Auftragskontext. Zusätzlich eigener Lauf von `bun run typecheck` und `bun test`. Build und Browserprüfung wurden nicht erneut ausgeführt (keine Änderung an `dist/`); die Ergebnisse des Hauptagenten werden als Nachweis referenziert.

## 1. Kurzbewertung

**Prompt 8 ist erfüllt.** Es gibt **keinen blockierenden Befund** und keine gefundene Verhaltensänderung im Quellcode. Die beiden Monolithen sind in überschaubare Einheiten geteilt, die gemeinsamen Formatierer und UI-Bausteine werden genutzt, Altcode und Altklassen sind entfernt, und die README deckt die geforderten Themen ab. Zu korrigieren sind lediglich zwei kleine Textstellen (README-Seitenliste, veralteter Hook-Kommentar) sowie optional zwei Konsistenzpunkte (Statistik-Panel-Wiederholung, manuelle Plural-Ternaries). `docs/status.md` muss der Hauptagent noch um Prompt 8 ergänzen; das war nicht Teil dieses Reviews.

## 2. Struktur und Dateigrößen

| Datei | Zeilen | Rolle |
| --- | ---: | --- |
| `src/App.tsx` | 218 | Router-Glue, Profil-/Theme-Zustand, Seitenwechsel (vorher 665) |
| `src/hooks/useThemeShortcut.ts` | 38 | globales `T`-Kürzel inklusive Guards |
| `src/pages/*.tsx` (8 Dateien) | 18–106 | Home, Learn, Method, Themes, About, Numbers, Principles, TrainerPage |
| `src/components/Trainer.tsx` | 143 | schmale Trainer-Hülle (vorher 1731) |
| `src/components/trainer/useKeybrSession.ts` | 558 | Sitzung, Eingabe, Timer, Einstellungen, Modi, Transitionen |
| `src/components/trainer/useProgressTransfer.ts` | 111 | Export/Import, Vorschau, Merge/Replace |
| `src/components/trainer/useTrainerShortcuts.ts` | 88 | globale Tastenbehandlung |
| `src/components/trainer/TrainerLesson.tsx` | 173 | Kopf, Live-Werte, Text, Ergebnis-Slot, Tastatur |
| `src/components/trainer/TrainerResult.tsx` | 85 | Inline-Ergebnis |
| `src/components/trainer/TrainerModes.tsx` | 185 | Modusleiste und Modusoptionen |
| `src/components/trainer/TrainerCustomPanel.tsx` | 105 | eigener Text inline |
| `src/components/trainer/TrainerOverview.tsx` | 173 | Lernübersicht |
| `src/components/trainer/TrainerSettings.tsx` | 248 | Einstellungen, Lerndaten, Verlauf, Zurücksetzen |
| `src/components/trainer/TrainerData.tsx` | 95 | Lerndaten-Bereich |
| `src/components/trainer/TrainerHistory.tsx` | 48 | Verlauf der letzten Lektionen |
| `src/components/trainer/TrainerSummary.tsx` | 41 | Vergleichs-Kennzahlen |
| `src/components/trainer/TrainerFooter.tsx` | 92 | Finger-/Fehlerhinweis, Neustart, Überspringen |
| `src/components/trainer/TrainerFields.tsx` | 60 | gemeinsame Range- und Check-/Radio-Felder |
| `src/components/trainer/trainerHelpers.ts`, `types.ts` | 66 / 37 | reine Trainer-Hilfen und UI-Typen |
| `src/lib/format.ts` | 86 | gemeinsame Zahlen-, Prozent-, Zeit- und Label-Formatierung |
| `src/components/Button.tsx`, `Section.tsx`, `ThemeNameList.tsx` | 34 / 21 / 45 | gemeinsame Buttons, Abschnitts-Wrapper, Theme-Namensliste |

Die Aufteilung ist plausibel: `Trainer.tsx` verdrahtet nur noch Hook, abgeleitete Anzeigen und Komponenten. `App.tsx` enthält nur noch Routing, Theme-/Profilzustand und Start-Übergang; alle Seiteninhalte liegen unter `src/pages/`.

## 3. Befunde

### Niedrig – README nennt Statistik fälschlich unter `src/pages/`

- **Datei:** `README.md:177` (vs. `README.md:190`, `src/components/StatisticsPage.tsx`)
- **Beschreibung:** Die Aufzählung zu `src/pages/` nennt „Statistik“ als Seitendatei. Tatsächlich liegt die Statistikseite weiterhin unter `src/components/StatisticsPage.tsx`; in `src/pages/` gibt es keine `StatisticsPage.tsx`. Zeile 190 führt die Datei korrekt unter `src/components/`.
- **Auswirkung:** Nur Dokumentationsgenauigkeit; keine Codeauswirkung.
- **Empfehlung:** In `README.md:177` das Wort „Statistik-,“ entfernen oder die Statistikseite nach `src/pages/` verschieben (Verschieben wäre eine unnötige Strukturänderung; Textkorrektur genügt).

### Niedrig – veralteter Kommentar in `useKeybrSession.ts`

- **Datei:** `src/components/trainer/useKeybrSession.ts:53-55`
- **Beschreibung:** Der Doc-Kommentar sagt, der Hook besitze auch „import/export“. Export/Import liegen inzwischen in `src/components/trainer/useProgressTransfer.ts:23`; `useKeybrSession` bindet den Hook nur über `useProgressTransfer` ein (`useKeybrSession.ts:501-517`).
- **Auswirkung:** Irreführender Kommentar, kein Laufzeitfehler.
- **Empfehlung:** Kommentar auf „settings, modes and profile transitions“ kürzen und Import/Export dem Transfer-Hook zuschreiben.

### Niedrig – verbliebene kleine Wiederholungen (optional)

- **Datei:** `src/components/StatisticsPage.tsx:126-163` und `180-231`
  - **Beschreibung:** Die beiden Panels „Schwächste Tasten“ und „Freischaltungen“ wiederholen denselben `stats-panel`-Rahmen mit Kopf, Badge und Fußnotiz. Die Karten-Wiederholung im Trainer (`LearningCard` in `TrainerOverview.tsx:21-32`) und in der Methode (`AlgorithmCard` in `AlgorithmSection.tsx:24-40`) wurde bereits zusammengeführt; für die Statistikpanels gibt es noch kein lokales `StatsPanel`.
  - **Auswirkung:** Nur Duplikation im Markup, kein Verhaltens- oder Designunterschied.
  - **Empfehlung:** Optionales lokales `StatsPanel` mit `title`, `badge`, `note` und `children` ergänzen; DOM-Klassen und Reihenfolge beibehalten.
- **Datei:** `src/components/StatisticsPage.tsx:325`, `src/components/AlgorithmSection.tsx:198`
  - **Beschreibung:** Zwei verbliebene manuelle Plural-Ternaries (`'Lektion' : 'Lektionen'`) neben der gemeinsamen `plural()`-Hilfe in `src/lib/format.ts:84-86`; `TrainerSettings`, `StatisticsCharts` und andere Stellen nutzen bereits `plural()`.
  - **Auswirkung:** Keine Funktionsänderung; nur Konsistenz.
  - **Empfehlung:** Optional auf `plural(count, 'Lektion', 'Lektionen')` umstellen. Die übrigen gefundenen Ternaries sind inhaltlich verschieden (`es`/`sie` in `TrainerFooter.tsx:49`) und keine Zahlenlabel-Duplikate.

### Beobachtung – `useKeybrSession.ts` bleibt der größte Baustein

- **Datei:** `src/components/trainer/useKeybrSession.ts:1-558`, insbesondere Tastaturverarbeitung `280-366` und Sitzungsaktionen `383-515`
- **Beschreibung:** Der Hook ist mit 558 Zeilen deutlich größer als alle anderen neuen Dateien. Er bündelt weiterhin Zustand, Refs, Keystroke-Verarbeitung, Lernübergänge, Einstellungen, Modi und den Live-Timer. Das ist fachlich zusammenhängend und entspricht dem im Prompt genannten Beispiel `useKeybrSession`; die frühere 1731-Zeilen-Komponente ist aber nicht in mehrere fachliche Hooks zerlegt.
- **Auswirkung:** Kein Fehler, aber die Wartbarkeit des Kernzustands bleibt der Schwerpunkt. Ein späteres Herausziehen von z. B. `useTypingProcessor` (Keystroke-Verarbeitung) oder `useLessonLifecycle` (Transitionen/Finish) wäre möglich, ohne das Verhalten zu ändern; für Prompt 8 nicht erforderlich.
- **Bewertung:** Akzeptabel; nur als optionale Folgearbeit nennen.

### Beobachtung – `styles.css` unverändert groß

- **Datei:** `src/styles.css` (4942 Zeilen)
- **Beschreibung:** Die CSS-Datei wurde in Prompt 8 nicht aufgeteilt. Das war nicht gefordert (Auftrag: `App.tsx` und `Trainer.tsx` teilen, toten Code entfernen); die tote CSS-Prüfung ist unauffällig (siehe Abschnitt 4).
- **Bewertung:** Kein Befund gegen Prompt 8; als bekannte Größe im Projekt notiert.

## 4. Tote Exporte, Typen, Komponenten, Icons und CSS

### Entfernt bzw. bereinigt

- **Altklassen:** Gezielte Suche in `src/` und `index.html` nach `.trainer-idle*`, `.trainer-headline`, `.trainer-lead*`, `.trainer-actions--center`, `.trainer-result` (nicht `-slot`/`--`), `.result-head`, `.result-cell--wide`, `.trainer-key-details`, `.about-heading`: keine Treffer. Der scheinbare Treffer `lesson-result-head` (`src/styles.css:1538`, `TrainerResult.tsx:31`) ist eine aktive Klasse. Die alten Regeln wurden bereits in Prompt 7 (D15) entfernt.
- **Tote Datei:** `src/lib/keybr/layout-de.ts` mit `DE_DE_ROWS` gelöscht. Keine Referenzen mehr in `src/`, `tests/` oder `README.md`; nur noch ein historischer Kommentar in `src/lib/layouts.ts:7` und der Hinweis in `docs/layouts.md:15`.
- **Tote Exporte:** `KeyCap` (Typalias in `TypingKeyboard.tsx`), `TARGET_WPM_STEPS`/`CAPITAL_STEPS`/`PUNCTUATOR_STEPS` (`keybrProgress.ts`) entfernt. Interne Exporte wurden zurückgenommen: u. a. `EXPORT_FORMAT`, `ProgressExport`, `createProgressExport`, `applyTheme`, `parseLocation`, `NAVIGATE_EVENT`, `RouteLocation`, `TransitionResult`, `customTextCodePoints`, `MAX_TYPING_SPEED_CPM`, die Grenzwert-Konstanten in `settings.ts`, `ChartMetric`, `NUMBER_LOCALE` und `KeybrSession`. `LessonSummary` und `CustomTextAnalysis` werden jetzt wieder exportiert, weil die neuen Komponenten sie tatsächlich importieren.
- **CSS-Klassen:** Die Klassenanalyse findet **keine echte ungenutzte Klasse**. Die acht im statischen Abgleich fehlenden Namen sind dynamisch zusammengesetzt und im Code belegt:
  - `ch--todo`, `ch--current`, `ch--correct`, `ch--wrong`: `src/components/trainer/TrainerLesson.tsx:59` (`ch--${state}`)
  - `td-bar-fill--dim`, `td-bar-fill--mid`: `src/components/ThemePreview.tsx:87` (`td-bar-fill--${bar.tone}`)
  - `trainer-data-message--error`, `trainer-data-message--success`: `src/components/trainer/TrainerData.tsx:87` (`trainer-data-message--${dataMessage.kind}`)
- **Komponenten und Icons:** Alle Dateien unter `src/components/*.tsx` und `src/pages/*.tsx` werden importiert; alle 20 Icon-Exporte in `src/components/Icons.tsx` haben Referenzen außerhalb der Datei.

### Verbleibende Exporte ohne externen Treffer

Der Export-Scan meldet noch 19 Typnamen (ohne externe Referenz außerhalb ihrer Datei):

- Engine/API-Typen in öffentlichen Signaturen: `KeySample`, `MutableKeyStats`, `Stats`, `ResultFilter`, `Metric`, `InputType`, `StepListener`, `RNGMark`, `WordGenerator`
- Layouttypen in `KeyboardLayout`/`LayoutKey`: `FingerIndex`, `FingerInfo`, `KeyboardRowId`, `LayoutRow`
- Statistiktypen in `compute*`/`Statistics`: `StatisticsOptions`, `HistoryOptions`, `StreakStats`, `StatisticsSummary`, `UnlockSummary`
- Theme-Typ in `Theme.colors`: `ThemeColors`

Diese sind **kein toter Code**: Sie werden in exportierten Funktionen, Klassen, Feldern oder Rückgabetypen verwendet und bilden die öffentliche API der portierten Engine bzw. der Statistik-/Theme-Module. Ein Unexportieren würde nur die Typoberfläche verkleinern, nicht Code entfernen. Kein Änderungsbedarf.

## 5. Zustandsflüsse und Verhaltensabgleich

Geprüft gegen die bisherige Implementierung aus dem Auftragskontext:

- **App/Theme/Start:** Der Seiten-Switch deckt weiterhin alle neun Routen inklusive Default ab (`src/App.tsx:146-184`); `PAGE_TITLES` unverändert. Theme-Listener, internes Link-Routing, Titel/Scroll-Effekt, `startTraining` mit `pendingStart` und 80-ms-Start-Event sowie der 30-ms-Theme-Wechsel nach Picker-Auswahl sind erhalten (`App.tsx:50-143`). `useThemeShortcut(themeId, typingActive || pickerOpen)` ist semantisch äquivalent zur bisherigen Effekt-Abhängigkeit `[typingActive, pickerOpen]`: Der Handler bleibt stumm, solange einer der beiden Gründe aktiv ist, und prüft weiterhin Modifier und Eingabefelder (`src/hooks/useThemeShortcut.ts:16-35`).
- **Sitzungszustand:** Initialisierung der ersten Lektion, Refs (`progressRef`, `inputRef`, `textRef`, `activeModeRef`, `lessonKeysRef`, `sessionNumberRef`, Timer-Refs), `clearTimers`, Aufräumen bei Unmount über `onActiveChange(false)` (`useKeybrSession.ts:154-160`), `lessonTransition`, `finishLesson` mit einem `prepareLesson`-Aufruf und `loadLesson(nextProgress, 'finish', true, prepared)` sind 1:1 übernommen (`useKeybrSession.ts:163-277`). Die 200-ms-Live-Messung (`382-395`) und `START_EVENT` (`397-404`) sind unverändert.
- **Keystroke-Verarbeitung:** `processRef.current` (`useKeybrSession.ts:280-366`) entspricht dem bisherigen Handler: Duration-Timerstart, `TimeToType.measure`, Tastatur-Pressed-Zustand, `TextInput.onInput`, Fehler-/Garbage-/Space-Hinweise, 2-s-Timer, `finishLesson` bei Abschluss. `activeLayout` wird wie zuvor aus dem Render-Zustand gekapselt. `backspace` (`368-390`) entspricht dem bisherigen Backspace-Zweig inklusive Zeitmessung, Garbage-Hinweis und `setTypoPending`.
- **Shortcut-Hook:** `useTrainerShortcuts.ts:27-87` bewahrt die Reihenfolge: Repeat-Guard mit `preventDefault`, Picker-Guard, Textfeld-Guard, Keydown-Zeitstempel, Escape/Ctrl+←, Ctrl+→, Backspace, Modifier-Guards, Zeichenweitergabe und Keyup-Zeitstempel. Cleanup entfernt beide Listener. Die Abhängigkeiten sind stabile Callbacks aus der Session; der Listener wird nicht pro Render neu registriert.
- **Einstellungen/Modi:** `changeSettings` lädt unberührte Lektionen sofort neu und wendet Eingabe-Flags bei berührten Lektionen sofort an (`useKeybrSession.ts:406-428`). Moduswechsel, eigener Text, Rückkehr zu adaptiv und Fortschritt zurücksetzen entsprechen dem bisherigen Ablauf (`430-499`). Der frühere `AlgorithmSection`-Unterschied (`confidence` statt `bestConfidence`, Audit A2) wurde bewusst nicht geändert; die gemeinsame `confidenceFor`-Hilfe wird nur in der Lernübersicht genutzt, wie zuvor.
- **Export/Import:** `useProgressTransfer.ts` kapselt Export, Datei lesen, Größen-/Validierungsfehler, Vorschau, Merge/Replace und Meldungen. Reihenfolge beim Bestätigen entspricht dem bisherigen Code: `applyImport` → `onImport(next)` (Progress-Ref, `onProgressChange`, Sitzungsnummer `lessons + 1`, Ergebnis aus, `loadLesson(next)`) → Vorschau schließen → Erfolgsmeldung (`useProgressTransfer.ts:81-91`, `useKeybrSession.ts:501-515`).
- **DOM/Accessibility:** Die JSX-Strukturen der verschobenen Komponenten behalten Klassen, Rollen, `aria-*`-Attribute, `data-*`-Attribute und Reihenfolge. `Button` rendert weiterhin `<button type="button" class="btn …">`; `keepFocus` entspricht dem bisherigen `onMouseDown`-`preventDefault`. Die drei verbliebenen `btn`-Strings sind bewusst keine Buttons: zwei `<a>`-Links (`HomePage.tsx:54`, `StatisticsPage.tsx:91`) und ein `<label>` für den Datei-Input (`TrainerData.tsx:42`).

**Ergebnis:** Keine Abweichung im Zustandsfluss oder DOM gefunden. Die Hook-Reihenfolge in `useKeybrSession` ist mit und ohne Profil-/Importdaten konstant; alle Hooks werden unbedingt vor dem Return aufgerufen.

## 6. README-Abgleich

Geprüft gegen den Code und die Engine-Dokumentation:

- **Funktionen und Routen:** 9 Routen stimmen mit `src/lib/router.ts` und `PAGE_TITLES` überein; LEDs/Modi, 22 Themes, Engine, Layouts, Statistik und bekannte Grenzen sind zutreffend beschrieben.
- **Tests/Werkzeuge:** 16 Testdateien vorhanden; `bun test` liefert 168 bestanden / 0 fehlgeschlagen / 35.024 `expect()`-Aufrufe. Keine Lint-/Format-Konfiguration oder Skripte in `package.json`; die README-Aussage ist korrekt.
- **Speicherformat:** Schlüssel `tipp10-keybr-v2`, Version 2, Felder `results`/`settings`/`lessons`/`bestWpm`, max. 500 Ergebnisse, Alt-Schlüssel `tipp10-progress-v1`, Theme-Schlüssel `tipp10-theme` stimmen mit `progressStore.ts`/`themes.ts` überein. Das Beispiel ist konsistent; `settings` sind mit 22 Feldern vorhanden.
- **Export/Import:** Format `tipp10-progress`, Version 2, Dateiname `tipp10-lernprofil-JJJJ-MM-TT.json`, 5-MB-Grenze, Merge-/Replace-Verhalten und Fehlermeldungen stimmen mit `progressStore.ts`/`useProgressTransfer.ts` überein.
- **Layouts/Statistik/Grenzen:** Zwei Layouts (`de-qwertz`, `us-qwerty`), US-Anpassung eigener Texte, 30 Verlaufspunkte, 500er-Basis, lokale Zeitzone, fehlende Modi `wordlist`/`books`/`code`, Dead-Key-/IME-Lücke, Chunk-Warnung und fehlende E2E-Tests sind korrekt beschrieben.
- **Einzige Ungenauigkeit:** `README.md:177` führt „Statistik“ unter `src/pages/` (siehe Befund 3.1). Alles andere ist durch die vorhandenen Dateien gedeckt.

## 7. Prüflauf dieses Reviews

| Prüfung | Ergebnis |
| --- | --- |
| `bun run typecheck` | Exit 0, keine Meldungen |
| `bun test` | 168 bestanden, 0 fehlgeschlagen, 35.024 `expect()`-Aufrufe, 16 Dateien, ca. 1,5 s |
| Export-/Typ-Scan | keine toten Laufzeit-Exporte; 19 Typnamen sind Teil öffentlicher Signaturen |
| Komponenten-/Icon-Scan | alle Komponenten importiert, alle 20 Icons referenziert |
| CSS-Klassen-Scan | keine tote Klasse; 8 dynamische Klassen belegt |
| Altklassen-Suche | keine Treffer in `src/` und `index.html` |

Nicht erneut ausgeführt: `bun run build` (würde `dist/` schreiben) und Browserprüfung; die vom Hauptagenten dokumentierten Nachweise (Typecheck/Test/Build grün, Browser-Kurzprüfung ohne JS-Fehler) wurden zur Kenntnis genommen.

## 8. Fazit und Änderungsbedarf

**Prompt 8 ist erfüllt; keine blockierenden Mängel.** Erforderlich sind nur zwei kleine Textkorrekturen:

1. `README.md:177`: „Statistik“ aus der `src/pages/`-Aufzählung entfernen.
2. `src/components/trainer/useKeybrSession.ts:53-55`: Kommentar an die Auslagerung von Import/Export anpassen.

Optional für später: `StatsPanel` in `StatisticsPage.tsx` zusammenführen, die zwei restlichen Plural-Ternaries auf `plural()` umstellen und den Session-Hook weiter aufteilen. Der Hauptagent muss außerdem `docs/status.md` um den Prompt-8-Abschnitt mit der neuen Struktur ergänzen; die dortigen historischen Aussagen zu `layout-de.ts` und der alten Aufteilung (z. B. Zeilen 139, 173, 256) bleiben als Historie stehen oder erhalten einen klaren Prompt-8-Hinweis.
