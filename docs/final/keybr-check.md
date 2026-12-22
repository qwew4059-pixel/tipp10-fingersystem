# Abschlussprüfung A – Keybr-Vollständigkeit

- **Datum:** 22.12.2026
- **Prüfer:** Prüfer A (nur lesend; einzige geschriebene Datei: `docs/final/keybr-check.md`)
- **Auftrag:** Prompt 10 – Keybr-Vollständigkeit. Abgleich von `docs/keybr-diff.md` (inkl. Abschnitt 6) und `docs/keybr-ui-diff.md` mit dem aktuellen Code und den Tests.
- **Grundlage:** `docs/keybr-diff.md`, `docs/keybr-ui-diff.md`, `docs/keybr-tests.md`, `docs/status.md`, `docs/audit.md`, `docs/audit/keybr.md`, `README.md`; Code unter `src/lib/keybr/`, `src/lib/keybrProgress.ts`, `src/lib/progressStore.ts`, `src/lib/layouts.ts`, `src/lib/chapters.ts`, `src/lib/trainerLogic.ts`, `src/components/Trainer.tsx`, `src/components/trainer/*`, `src/components/TypingKeyboard.tsx`, `src/components/AlgorithmSection.tsx`, `src/components/ThemePreview.tsx`; Testdateien unter `tests/keybr/`.
- **Methode:** Lesende Prüfung von Code, Exporten und Testnamen gegen die Aussagen der Berichte. Keine Testläufe, kein Build, kein Browser (vom Hauptagenten). Upstream nicht erneut abgerufen; die Upstream-Treue wird über die dokumentierten Abgleiche in `docs/keybr-diff.md` und die lokalen Tests bewertet.
- **Hinweis zu `docs/keybr-diff.md`:** Die Tabellen in Abschnitt 2–4 sind ausdrücklich der Prüfstand **vor** Prompt 2 (Fehlerstatus E1–E10); maßgeblich für den aktuellen Stand sind Abschnitt 6 und die folgenden Prüfungen.

## 1. Kurzfazit

Die in den Berichten als **erledigt/umgesetzt** markierten Keybr-Punkte sind im aktuellen Code vorhanden und wirksam: alle zehn Fehler E1–E10, die ergänzten Engine-Bausteine, die sechs Lektionsmodi (davon drei lokale Limitmodi), zwei Tastaturlayouts, eigene Texte mit Filterung und AltGr-Eingabe, Persistenz/Import/Validierung sowie die Statistikseite. Es gibt **keinen Widerspruch zwischen Bericht und Code** bei den umgesetzten Punkten und **keinen neuen P0-/P1-Befund** im Keybr-Bereich.

Weiterhin offen sind ausschließlich die in den Berichten bereits als offen geführten Punkte: `dailyGoal`/Tageswerte (F9-Rest), `LearningRate`/Prognose (F10), `wordlist`/`books`/`code` (F13-Rest), Dead-Key-Kombinationen und vollständiger `InputHandler` (F14-Rest), `Result.layout`/`textType`, `ResultGroups`/Streaks (Upstream-Art), `Ngram1/2`, `TextDisplay`, `TextInput.lines`, Preset-Konstanten (F12) sowie die AGPL-Punkte Lizenzfeld/Footer-Link/Quellcodeveröffentlichung (F39-Rest). Neu aufgefallen sind nur **Dokumentations-Kleinigkeiten** (P3) und der bewusst offene Rest von F15 (Konfidenzmaß in `/methode` und Kapitelanzeige).

## 2. Fehler E1–E10 (Prompt 2)

| Nr. | Bericht-Status | Beleg im aktuellen Code | Bewertung |
| --- | --- | --- | --- |
| E1 Auto-Repeat | erledigt | `src/lib/trainerLogic.ts:41-43` (`isRepeatEvent`), `src/components/trainer/useTrainerShortcuts.ts:31-35` (Guard mit `preventDefault`) | umgesetzt |
| E2 `prepareLesson`-Cache | erledigt | `src/lib/keybrProgress.ts:72-116` (`lessonCache`, max. 16, FIFO), `116-126` (`prepareLesson`); Trainer ruft pro Lektion einmal auf (`useKeybrSession.ts:167-169`, `267-273`, `307-309`) | umgesetzt |
| E3 Eingabe-Normalisierung | erledigt | `src/lib/keybr/normalize.ts:16-38` (`replaceMap`/`replace`), `src/lib/keybr/textinput.ts:187-189` (`(replace(expected) ?? expected) === codePoint`) | umgesetzt |
| E4 RNG-Stream | erledigt | `src/lib/keybr/rand.ts:62-96` (`LCG` mit `mark`/`reset`, geteilter `lessonRng`), `guided.ts:122` und `numbers.ts:48` nutzen ihn als Default | umgesetzt |
| E5 Validierung/Recovery | erledigt | `src/lib/keybr/stats.ts:259-279` (`recoverResults`), `src/lib/progressStore.ts:76-151, 253` (Proben-/Ergebnisprüfung, `validateSample`, `recoverResults`) | umgesetzt |
| E6 Zeitmessung | erledigt | `src/lib/keybr/timetotype.ts:24-52`, Einbindung in `useKeybrSession.ts:134, 214, 353-356`, Backspace misst und setzt damit den Zeitstempel zurück (`useKeybrSession.ts:413-416`) | umgesetzt |
| E7 `repeatWords` ohne Rundung | erledigt | `src/lib/keybr/settings.ts:145-146` (`clamp` statt `Math.round`) | umgesetzt |
| E8 Ergebnis/Sitzungszähler | erledigt | `src/lib/trainerLogic.ts:18-39` (`lessonTransition`), genutzt in `useKeybrSession.ts:204-210, 260, 294` und für Start/Skip/Restart/Reset | umgesetzt |
| E9 Eingabe-Flags live | erledigt | `src/lib/keybr/textinput.ts:89-99` (`applySettings`), `useKeybrSession.ts:481-492` (Flags sofort, Text/Lektions-Keys eingefroren), `currentKeys` in `TrainerOverview` | umgesetzt |
| E10 Codepoint-Index | erledigt | `src/lib/trainerLogic.ts:46-48` (`charAtCodePoint`), `useKeybrSession.ts:339` (`charAtCodePoint(currentText, i)`) | umgesetzt |

Zusätzlich bestätigt: Backspace setzt `#typo = true` wie Upstream (`textinput.ts:156-168`); `makeStats`/`Result.validate`/`Result.filter` bleiben unverändert (`stats.ts:196-251`).

## 3. Engine-Lücken und Umsetzungsstand nach Prompt 2

| Punkt | Bericht-Status | Beleg | Bewertung |
| --- | --- | --- | --- |
| `Letter.digits`/`specials`/`programming`/`punctuators`, `codePointOrder` | erledigt | `src/lib/keybr/letter.ts:32-128` (Namespace), Aliase `134-138` | umgesetzt |
| `NumbersLesson` (3–6 Ziffern, keine Folgeziffer, Benford optional, ≥ 50 Ziffern) | erledigt | `src/lib/keybr/numbers.ts:28-77`; Setting `numbersBenford` Default `true` (`settings.ts:85, 107`); UI `TrainerModes.tsx:151-162`, `TrainerSettings.tsx:52-57` | umgesetzt |
| `wordSequence` | erledigt | `src/lib/keybr/words.ts` (Export in `index.ts`), Test T35 in `tests/keybr/lessons.test.ts:154` | umgesetzt |
| `randomSamples` | erledigt | `src/lib/keybr/rand.ts:44-60`, Test in `rand.test.ts:64-71` | umgesetzt |
| `recoverResults` | erledigt | `src/lib/keybr/stats.ts:259-279`, Test T28 in `stats.test.ts:223` | umgesetzt |
| `LCG.mark`/`reset`, `RNGStream` | erledigt | `src/lib/keybr/types.ts:17-20`, `rand.ts:69-83`, Test `rand.test.ts:18-27` | umgesetzt |
| `TimeToType` | erledigt | `src/lib/keybr/timetotype.ts:24-52`, Test T38 in `timetotype.test.ts:5` | umgesetzt |
| `TextInput.reset()/onStep/remaining` | erledigt; `lines` bewusst nicht | `textinput.ts:58-85, 125-131`, Test T9 in `textinput.test.ts:333`; kein `lines`-Getter vorhanden | umgesetzt (wie dokumentiert) |
| Lizenzköpfe | erledigt | 22 Dateien mit „Ported from keybr.com“ + 2 Datendateien (`data/model-de.ts:1-6`, `data/words-de.ts:1-6`) mit „Data from keybr.com“; `lessonmodes.ts` ist lokale Erweiterung mit Änderungshinweis | umgesetzt (Zahl im Bericht leicht abweichend, siehe 6.3) |

## 4. Lektionsmodi, Layouts, eigene Texte, Statistik (Prompts 4–9)

| Bereich | Bericht-Status | Beleg | Bewertung |
| --- | --- | --- | --- |
| Modusliste `adaptive`, `duration`, `words`, `characters`, `numbers`, `custom` | umgesetzt | `settings.ts:16-35` (`LESSON_MODES`, Labels, Presets), `TrainerModes.tsx:66-80` (sechs Tabs), `keybrProgress.ts:91-106` (Klassenwahl) | umgesetzt |
| Limitmodi Dauer/Wörter/Zeichen | umgesetzt | `lessonmodes.ts:19-99` (`durationCharacterTarget`, `collectWords`, `collectCharacters`, `generateLessonText`); Dauer-Timer in `useKeybrSession.ts:344-351`, Cleanup `177-191`, 214 | umgesetzt |
| Eigener Text: `filterText`/`expand`, `DE_LANGUAGE`, `CustomTextLesson` | umgesetzt | `textfilter.ts:25-131`, `german.ts:20-42`, `customtext.ts:59-148`; UI `TrainerCustomPanel.tsx:37-104`; `Ctrl/⌘+Enter` `73-78`; AltGr in `useTrainerShortcuts.ts:75-81` | umgesetzt |
| `generateFragment` mit `{ repeatWords }` | umgesetzt | `words.ts:137-149`; `CustomTextLesson` übergibt `repeatWords: 1` (`customtext.ts:146`) | umgesetzt |
| Layouts `de-qwertz`/`us-qwerty`, Zeichen/Finger/Shift/AltGr, tote Tasten angezeigt | umgesetzt | `layouts.ts:11-298` (DE/US, `dead: true` für `^`/`´`, `buildCodePoints` schließt Dead-Unshifted aus), `TypingKeyboard.tsx:34-77` | umgesetzt; Dead-Key-Kombinationen fehlen bewusst (siehe 5) |
| Layoutwahl, Persistenz, Importprüfung | umgesetzt | `settings.ts:78, 149-151`, `progressStore.ts:179, 406-409`, `TrainerSettings.tsx:115-132`; Hinweis „gilt ab nächster Lektion“ `163-169` | umgesetzt |
| Zahlen-UI + Benford | umgesetzt | `TrainerModes.tsx:151-162`, `TrainerSettings.tsx:52-57` | umgesetzt |
| Statistikseite (Prompt 6) | umgesetzt | `src/lib/statistics.ts`, `StatisticsPage.tsx`, `StatisticsCharts.tsx`, `tests/keybr/statistics.test.ts` | umgesetzt |
| Reduzierte Bewegung/Pause/Fehlergrenze/Lazy-Routen (Prompt 9) | umgesetzt | `announcements.ts`, `practicePause.ts`, `useLiveAnnouncer.ts`, `usePracticePause.ts`, `ErrorBoundary.tsx`, `App.tsx` (lazy Routen) | umgesetzt (Details im Design-Bericht) |
| Neuester Code-Stand Trainer | umgesetzt | `useKeybrSession.ts:52-56` Kommentar korrigiert (Import/Export in `useProgressTransfer`), `useProgressTransfer.ts:1-127` | umgesetzt |

## 5. Weiterhin offene Punkte (mit Begründung/Empfehlung)

| Punkt | Quelle | Aktueller Stand (Suchbeleg) | Bewertung / Empfehlung |
| --- | --- | --- | --- |
| `dailyGoal`/Tageswerte (F9-Rest) | `keybr-diff.md` §2.12/6.5, `keybr-ui-diff.md` §1.1, `status.md` §9 | Kein `dailyGoal`/`DailyStats` in `src/` (Suche ohne Treffer). Die Statistikseite liefert Übungszeit, Serien und aktive Tage aus `results` (`statistics.ts`). | Bewusst offen, in `status.md` dokumentiert. Für den Abschluss ausreichend; ein Tagesziel bräuchte neues Settings-Feld, UI und Export-/Import-Erweiterung. Empfehlung: als Folgeschritt führen, im Abschlussbericht als bewusste Abweichung nennen. |
| `LearningRate`/`findSession`/Prognose (F10) | `keybr-diff.md` §2.12/6.5, `status.md` §9, `audit.md` F10 (P1) | Keine `LearningRate`-/`findSession`-/Polynomregression in `src/`. | Bewusst offen, in README/Status als „keine Prognose“ dokumentiert. Empfehlung: als Folgeschritt (eigener Prompt) führen. |
| `wordlist`/`books`/`code` (F13-Rest) | `keybr-ui-diff.md` §2.2, `status.md` §9, `audit.md` F13 (P1) | Keine `WordListLesson`/`BooksLesson`/`CodeLesson`; Suche nur Treffer auf `buildCustomWordList`/`filterWordList` (Textfilter). README nennt die drei Modi als nicht umgesetzt. | Begründet offen (keine Wortlistenauswahl gefordert, keine Buchinhalte, Syntax-Generatoren außerhalb des Auftrags). Empfehlung: beibehalten, im Abschlussbericht nennen. |
| Tote Tasten/Dead-Key-Kombinationen, `combineDiacritic` (F14-Rest) | `keybr-ui-diff.md` §6, `keybr-diff.md` §6.5 | `layouts.ts:135, 148` markiert `^`/`´` als `dead`, nimmt sie aber nicht in `codePoints` auf; kein `combineDiacritic` in `src/`. | Bewusst offen, dokumentiert (README „Eingabeweg“). AltGr ist umgesetzt. |
| IME/Komposition/Einfügen, vollständiger `InputHandler` (F14-Rest) | `keybr-ui-diff.md` §3.1/§6, `keybr-diff.md` §6.5 | Eingabe nur über `keydown`/`keyup` in `useTrainerShortcuts.ts:27-88`; kein Textarea-InputHandler/Komposition. | Bewusst offen, dokumentiert. |
| `TextInput.lines` | `keybr-diff.md` §6.4/6.5 | Nicht vorhanden; `TextInput` arbeitet mit `string`/`Char` (`textinput.ts:11-16, 121-131`). | Bewusste Anpassung, dokumentiert. |
| `Result.layout`/`Result.textType`, `ResultGroups`/Upstream-`accuracy`-Streaks | `keybr-diff.md` §2.2/6.5, `status.md` §9 | `Result` hat nur `timeStamp,length,time,errors,histogram` (`stats.ts:207-213`), `StoredResult` ebenso (`progressStore.ts:34-40`); Serien in `statistics.ts` sind eine lokale Tagesberechnung, keine Upstream-`ResultGroups`. | Bewusst offen (bei einem Layout/Texttyp ohne Lernwirkung); Statistikseite deckt Serien/Verlauf ab. |
| `Ngram1`/`Ngram2` | `keybr-diff.md` §2.8/6.5 | Keine `ngram1`/`ngram2` in `phoneticmodel.ts`. | Nur für Analyse/Prognose nötig; bewusst offen. |
| `TextDisplay`-Einstellungen | `keybr-ui-diff.md` §1.1/§6 | Kein `textDisplay` in `src/`. | Nicht gefordert; bewusst offen. |
| Preset-Konstanten (F12) | `audit.md` F12, `status.md` §9 | `TARGET_WPM_STEPS`/`CAPITAL_STEPS`/`PUNCTUATOR_STEPS` entfernt (keine Treffer in `src/`); lokale Modus-Presets `LESSON_MODE_PRESETS` (`settings.ts:44-48`). | Erledigt (entfernt); Upstream-Presets für Zieltempo weiterhin nicht vorhanden. |
| F15 Konfidenzmaß nicht einheitlich | `status.md` §9, `audit.md` F15 (P2), `architektur-review.md` §5 | `confidenceFor(key, recoverKeys)` existiert (`trainerHelpers.ts:64-66`) und wird nur in `TrainerOverview.tsx:47` genutzt. `/methode` nutzt `key.confidence` (`AlgorithmSection.tsx:64, 83`), Kapitelanzeige `key.confidence` (`chapters.ts:109`), Engine-Fokus nutzt dagegen `bestConfidence` bei `recoverKeys=false` (`guided.ts:117-122`), Ergebnis speichert `focus.confidence` (`useKeybrSession.ts:307`). | **Weiter offen (P2).** Bewusst nicht in Prompt 8 geändert (`architektur-review.md`), aber inkonsistent: `/methode`/Kapitel können bei `recoverKeys=false` eine andere „schwächste“ Taste zeigen als Fokus/Übersicht. Empfehlung: `confidenceFor` in `AlgorithmSection` und `chapters` verwenden und den Erklärsatz auf Bestwert-Logik abstimmen. |
| F16 ThemePreview-Mocktext | `audit.md` F16 (P2) | Erledigt: `ThemePreview.tsx:96-117` zeigt „lektion 07 · fokus r“, „konfidenz r · 0,62“, „→ lektion 08 · fokus t“. | Erledigt; in `status.md` §9 noch unter F15–F17 gelistet (siehe 6.3). |
| F17 README | `audit.md` F17 (P2) | Erledigt: `README.md` beschreibt Funktionsumfang, Modi, Layouts, Statistik, Speicherformat und Grenzen aktuell. | Erledigt; in `status.md` §9 noch als offen gelistet (siehe 6.3). |
| F39 AGPL-Rest (Lizenzfeld, Footer-Link, Quellcodeangebot) | `audit.md` F39 (P1), `status.md` §9 | Dateiköpfe und README-Hinweis vorhanden. `package.json` hat **kein** `license`-Feld; `Footer.tsx` hat keinen Quellcode-/Lizenzlink; kein öffentliches Repository. | **Weiter offen (P1-Rest).** Lizenzfeld ist ohne Veröffentlichung nachtragbar; Footer-/Quellcodeangebot setzt eine öffentliche Quelle voraus (in Prompt 10 ausdrücklich kein Deploy/kein Push). Empfehlung: Lizenzfeld setzen (falls nicht schon durch Hauptagent), Rest im Abschlussbericht als blockiert dokumentieren. |

## 6. Befunde nach Schwere

### P0 – Blocker

Keine.

### P1 – fehlende Keybr-Funktionen/wichtige Qualität

Kein neuer Befund. Die offenen P1-Punkte des Audits sind vollständig und zutreffend in den Berichten geführt:
- **F9** (Tagesziel): Statistikseite umgesetzt, `dailyGoal` offen (5).
- **F10** (Lernrate/Prognose): offen (5).
- **F13** (Lektionstypen): `custom`/`numbers` + lokale Limitmodi umgesetzt, `wordlist`/`books`/`code` begründet offen (5).
- **F18** (Kontraste): Design-Bereich, nicht Gegenstand dieser Prüfung (siehe `docs/final/design-check.md`).
- **F39** (AGPL): Dateiköpfe/README erledigt, Lizenzfeld/Footer-Link/Veröffentlichung offen (5).

### P2 – Politur/Lücken

1. **F15 bleibt teilweise offen (Code):** `confidenceFor` nur in der Lernübersicht genutzt; `/methode` (`AlgorithmSection.tsx:64, 83`) und Kapitel (`chapters.ts:109`) nutzen `key.confidence`, die Engine fokussiert bei `recoverKeys=false` nach `bestConfidence` (`guided.ts:119-122`). Auswirkung: erklärende Anzeigen können vom tatsächlichen Fokus abweichen; keine Auswirkung auf Lernlogik oder Ergebnisprüfung. Empfehlung: gemeinsame Hilfe überall verwenden (Dateien: `AlgorithmSection.tsx`, `chapters.ts`, ggf. Erklärtext).
2. **Testzahl nicht unabhängig verifiziert:** `README.md` und `docs/status.md` nennen 179 Tests / 35.066 `expect()` in 17 Dateien. Vorhanden sind 17 Testdateien + `helpers.ts`; die Testnamen decken die Berichtspunkte (u. a. T9, T28, T35, T38, T39, E1, E8, E9, E10, Ansagen, Pause) sichtbar ab. Die exakte Zahl konnte nur durch Ausführen geprüft werden, was Prüfer A nicht tat (Hauptagent).
3. **Keine automatisierten UI-/DOM-Tests:** unverändert; Browserprüfung bleibt manuell (Playwright). In `status.md`/README dokumentiert.

### P3 – Dokumentations-Kleinigkeiten

1. `docs/status.md` Abschnitt 9 führt „Konsistenz (F15–F17 …): gemeinsame `confidenceFor`-Hilfe, README-Oberflächentext, Konsistenz der Lernanzeigen“ noch als offen, obwohl F16 (ThemePreview-Mocktext, Prompt 7/D10) und F17 (README, Prompt 8) erledigt sind. Nur F15 ist noch offen. Empfehlung: Status im Abschluss aktualisieren.
2. `docs/status.md` Abschnitt 6.2 spricht von „alle 23 Dateien unter `src/lib/keybr/` inkl. `data/`“ mit Lizenzkopf. Tatsächlich tragen 24 Keybr-Dateien einen Kopf (22 „Ported from keybr.com“ + 2 „Data from keybr.com“); `lessonmodes.ts` ist eine lokale Erweiterung mit eigenem Änderungshinweis (25 Dateien gesamt). Keine inhaltliche Lücke, nur eine Zahl.
3. `docs/keybr-diff.md:10-11` enthält den Nachtrag „Nachtrag 21.12.2026“ doppelt; rein redaktionell.
4. `docs/keybr-diff.md` §2.13 nennt noch alte `Trainer.tsx`-Zeilennummern und den Status „Fehler“ für E1–E10 (Prüfstand). Der Kopf des Dokuments erklärt das; wer nur die Tabelle liest, könnte den Stand falsch einordnen. Empfehlung: im Abschluss auf Abschnitt 6 verweisen (oder Statusspalte der alten Tabelle als „behoben in §6“ kennzeichnen).

## 7. Testabdeckung (Plausibilität, ohne Testlauf)

- **Dateien:** 17 Testdateien unter `tests/keybr/` (`a11y`, `guided`, `keystats`, `layouts`, `lessons`, `modes`, `numbers`, `progress`, `progressStore`, `rand`, `statistics`, `stats`, `summary`, `textinput`, `timetotype`, `trainer-logic`, `words`) plus `helpers.ts`. Das deckt sich mit der Angabe „17 Dateien“.
- **Abgedeckte Berichtspunkte (Stichprobe der Testnamen/Assertions):** T9 (`textinput.test.ts:333`), E9 (`textinput.test.ts:358`), T28 (`stats.test.ts:223`), T35/T39 (`lessons.test.ts:154, 166`), T38 (`timetotype.test.ts:5`), Letter-Tabellen/NumbersLesson (`numbers.test.ts:17-96`), LCG/randomSamples (`rand.test.ts:18-71`), CustomText/Modi/Importprüfung (`modes.test.ts`), Layouts (`layouts.test.ts`, 514 Zeilen), Persistenz/Import/Export (`progressStore.test.ts`), Statistik/Zeitzonen/Serien (`statistics.test.ts`), Trainer-Übergänge/E1/E8/E10 (`trainer-logic.test.ts`), Ansagen/Pause (`a11y.test.ts`).
- **Nicht prüfbar für Prüfer A:** exakte Testanzahl, `expect()`-Summe, Laufzeit, Exit-Codes; ebenso wenig Build/Bundle und Browserverhalten. Diese Nachweise liegen beim Hauptagenten.

## 8. Nicht geprüft / Grenzen dieser Prüfung

- Keine Test-, Build- oder Browserläufe (Auftrag: nur lesend, keine Testläufe).
- Kein erneuter Upstream-Abgleich (GitHub/Keybr); die 1:1-Aussagen stützen sich auf `docs/keybr-diff.md`/`docs/keybr-tests.md` und die lokalen Tests.
- Keine Bewertung von Design, Kontrasten und Barrierefreiheit (Prüfer B, `docs/final/design-check.md`).
- Keine rechtliche Bewertung der AGPL-Pflichten (nur Statusabgleich mit dem Audit).

## 9. Fazit und Empfehlungen

**Keybr-Vollständigkeit: bestätigt im Rahmen des dokumentierten Umfangs.** Alle als erledigt geführten Punkte sind im Code auffindbar und wirksam; die offenen Punkte sind dieselben, die Berichte und README nennen. Für den Abschluss sind **keine Code-Korrekturen zwingend**. Empfohlen (klein, optional):
1. F15 schließen: `confidenceFor` in `AlgorithmSection.tsx` und `chapters.ts` nutzen.
2. `license`-Feld in `package.json` ergänzen (falls der Hauptagent dies nicht ohnehin in Prompt 10 tut); Footer-Quellcodeangebot als blockiert dokumentieren (keine Veröffentlichung in Prompt 10).
3. `docs/status.md` §9 (F16/F17 erledigt) und die Dateizahl in §6.2 korrigieren; doppelten Nachtrag in `docs/keybr-diff.md` bereinigen.
4. Offene große Punkte (`dailyGoal`, `LearningRate`/Prognose, `wordlist`/`books`/`code`, Dead-Key-Kombinationen/IME) im Abschlussbericht als bewusste Abweichungen mit Begründung führen.
