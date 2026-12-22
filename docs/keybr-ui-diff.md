# Keybr-UI-Diff – Einstellungen, Lektionsmodi und eigener Text

- **Datum:** 21.12.2026
- **Auftrag:** Prompt 4 – Trainer: Keybr-Funktionen und Lektionsmodi vervollständigen.
- **Upstream-Stand:** [aradzie/keybr.com](https://github.com/aradzie/keybr.com), Commit `05a37bc5265f65ff538c59c613db29442f345d51` (wie in `docs/keybr-diff.md`).
- **Lokale Grundlage:** `src/lib/keybr/settings.ts`, `src/lib/keybr/customtext.ts`, `src/lib/keybr/textfilter.ts`, `src/lib/keybr/lessonmodes.ts`, `src/lib/keybr/numbers.ts`, `src/lib/keybrProgress.ts`, `src/lib/progressStore.ts`, `src/components/Trainer.tsx`, `src/styles.css`, Tests unter `tests/keybr/`.
- **Status-Legende:** `umgesetzt` = im Trainer bedienbar und getestet; `Engine vorhanden, UI offen` = Mechanik existiert, Bedienung fehlt; `begründet offen` = bewusst nicht in Prompt 4 umgesetzt; `teilweise` = Option vorhanden, aber nur für einen Teilbereich wirksam.

## 1. Abgleich der geforderten Einstellungen

Alle zwölf genannten Einstellungen waren bereits in `KeybrSettings`, `makeSettings` und im Einstellungsbereich des Trainers vorhanden. Sie werden im Rahmen dieses Prompts geprüft, über `makeSettings` geklemmt/validiert und beim Import streng typgeprüft. Neu ergänzt wurden die Modus-/Eigenen-Text-Felder und die Bedienung von `numbersBenford` sowie der eigenen Text-Optionen.

| Einstellung | Keybr-Bezug | Lokales Feld | Oberfläche | Standard | Validierung / Grenzen | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Zieltempo | `targetSpeed` (WPM → CPM) | `targetSpeed` | Regler „Zieltempo“ | 175 CPM (35 WPM) | 75–750 CPM; endliche Zahl, sonst Minimum | umgesetzt |
| Alphabetgröße | `alphabetSize` | `alphabetSize` | Regler „Mehr Buchstaben freischalten“ (Weitere Einstellungen) | 0 | 0–1 | umgesetzt |
| Natürliche Wörter | `naturalWords` | `naturalWords` | Checkbox „Natürliche Wörter bevorzugen“ | true | Boolean | umgesetzt |
| Tastaturreihenfolge | `keyboardOrder` | `keyboardOrder` | Checkbox „Buchstaben nach Tastaturreihe sortieren“ | false | Boolean | umgesetzt |
| Großbuchstaben | `capitals` | `capitals` | Regler „Großschreibung“ | 0 | 0–1 | umgesetzt |
| Satzzeichen | `punctuators` | `punctuators` | Regler „Satzzeichen“ | 0 | 0–1 | umgesetzt |
| Wortwiederholung | `repeatWords` | `repeatWords` | Regler „Wörter wiederholen“ | 1 | 1–10, ohne Rundung (Upstream) | umgesetzt |
| Lektionslänge | `length` | `length` | Regler „Lektionslänge“ (100–200 Zeichen) | 0 (100 Zeichen) | 0–1 | umgesetzt |
| Stop bei Fehler | `stopOnError` | `stopOnError` | Checkbox „Cursor bei Fehler anhalten“ | true | Boolean; wirkt in laufender Lektion sofort | umgesetzt |
| Fehler vergeben | `forgiveErrors` | `forgiveErrors` | Checkbox „Einfache Fehler verzeihen“ | true | Boolean; wirkt in laufender Lektion sofort | umgesetzt |
| Leertaste überspringt Wörter | `spaceSkipsWords` | `spaceSkipsWords` | Checkbox „Leertaste überspringt den Rest des Wortes“ | false | Boolean; wirkt in laufender Lektion sofort | umgesetzt |
| Buchstaben erholen | `recoverKeys` | `recoverKeys` | Checkbox „Neue Taste erst, wenn alle alten das Zieltempo erreichen“ | false | Boolean | umgesetzt |
| Zahlen nach Benford | `numbers.benford` | `numbersBenford` (flach) | Checkbox im Zahlen-Modus und „Zahlen nach Benford verteilen“ in den Weitere Einstellungen | true | Boolean | umgesetzt |
| Lektionsmodus | `lesson.type` (Teilmenge, siehe Abschnitt 2) | `lessonMode` | Modusleiste unter der Tastatur | `adaptive` | Enum: `adaptive`, `duration`, `words`, `characters`, `numbers`, `custom`; Unbekanntes fällt auf `adaptive` | umgesetzt |
| Dauer | lokale Ergänzung (Typing-Test-Idee) | `durationSeconds` | Auswahl im Dauer-Modus | 30 s | 5–300 s, ganzzahlig gerundet; UI-Presets 15/30/60/120 s | umgesetzt |
| Wortanzahl | lokale Ergänzung | `wordCount` | Auswahl im Wortanzahl-Modus | 25 | 5–200, ganzzahlig gerundet; UI-Presets 10/25/50/100 | umgesetzt |
| Zeichenanzahl | lokale Ergänzung | `characterCount` | Auswahl im Zeichenanzahl-Modus | 100 | 20–1000, ganzzahlig gerundet; UI-Presets 100/250/500/1000 | umgesetzt |
| Eigener Text | `customText.content` | `customText` | Textfeld im Bereich „Eigener Text“ unter der Tastatur | leer | höchstens 10.000 Zeichen; leere/gefiltert leere Texte werden vor dem Start abgelehnt; Import prüft Typ und Länge | umgesetzt |
| Nur Buchstaben | `customText.lettersOnly` | `customLettersOnly` | Checkbox „Nur Buchstaben“ | true | Boolean | umgesetzt |
| Kleinbuchstaben | `customText.lowercase` | `customLowercase` | Checkbox „Kleinbuchstaben“ | true | Boolean | umgesetzt |
| Wörter mischen | `customText.randomize` | `customRandomize` | Checkbox „Wörter mischen“ | false | Boolean | umgesetzt |

### 1.1 Upstream-Optionen ohne Bedienung (begründet offen)

| Upstream-Option | Grund / Status |
| --- | --- |
| `wordList.wordListSize`, `wordList.longWordsOnly` | Gehören zum `WordListLesson`-Modus. Eine eigene Wortlistenauswahl ist nicht gefordert; die vorhandene deutsche Wortliste (`WORDS_DE`, 10.000 Wörter) wird bereits im geführten Modus genutzt. `WordListLesson` bleibt begründet offen. |
| `books.*` | Für den Buch-Modus fehlen deutsche Buchinhalte aus `@keybr/content`; ohne Inhalte und Lizenzklärung nicht sinnvoll darstellbar. Bleibt begründet offen. |
| `code.*` | Der Code-Modus braucht die Syntax-Generatoren aus `@keybr/code`; nicht Teil dieses Auftrags. Bleibt begründet offen. |
| `dailyGoal` | Tagesziel/Statistik gehört zu Prompt 3 (Rest) und ist nicht Teil der Trainer-Einstellungen dieses Prompts. |
| `textDisplay.*` | Anzeigeoptionen (Textgröße usw.) sind nicht gefordert; Design und Bedienung sollten unverändert bleiben. |
| `lesson.type`-Vollmenge | Upstream kennt `guided`, `wordlist`, `books`, `custom`, `code`, `numbers`. Lokal sind `adaptive` (guided), `numbers`, `custom` sowie die lokalen Limitmodi `duration`, `words`, `characters` umgesetzt; `wordlist`, `books`, `code` sind begründet offen (Abschnitt 2.2). |

## 2. Lektionsmodi

### 2.1 Umgesetzte Modi

| Lokaler Modus | Keybr-Bezug | Engine | Wirkung im Trainer | Status |
| --- | --- | --- | --- | --- |
| Adaptiv (`adaptive`) | `GuidedLesson` (Upstream `guided`) | `GuidedLesson.update/generate`; Cache pro Einstellungssatz | Standardmodus wie bisher: aktive Buchstaben, Fokus, unberührte Lektion lädt bei Einstellungsänderung neu, laufende Lektion bleibt eingefroren | umgesetzt |
| Dauer (`duration`) | Lokale Ergänzung auf Basis des Typing-Tests (15/30/60 s; 15/30/60/120 s wählbar) | `GuidedLesson` über `generateLessonText`; Textpuffer für mindestens 150 WPM: `max(250, ceil(durationSeconds × 750 / 60) + 100)` Zeichen | Timer startet mit der ersten druckbaren Taste; bei Ablauf wird die Lektion mit vorhandenen Schritten als Ergebnis gespeichert; danach startet sofort die nächste Dauer-Lektion. Esc/Ctrl+← setzen Timer und Text zurück, Ctrl+→ lädt neu. | umgesetzt |
| Wortanzahl (`words`) | Lokale Ergänzung | `GuidedLesson` über `generateLessonText`; sammelt Wörter aus Fragmenten und schneidet auf `wordCount` Wörter | Lektion enthält exakt die gewählte Wortzahl (getestet mit 10 und 12); danach nächste Lektion im selben Modus | umgesetzt |
| Zeichenanzahl (`characters`) | Lokale Ergänzung | `GuidedLesson` über `generateLessonText`; schneidet auf `characterCount` Codepunkte, ohne führendes/abschließendes Leerzeichen | Lektion endet nach der gewählten Zeichenzahl (100 → 100 Zeichen, kein Leerzeichen am Ende); danach nächste Lektion im selben Modus | umgesetzt |
| Zahlen (`numbers`) | `NumbersLesson` (Prompt 2 portiert) | `NumbersLesson` mit `Letter.digits`, 3–6 Ziffern, keine doppelte Folgeziffer, Benford optional (`numbersBenford`) | Ziffern 0–9 sind aktiv, Text enthält nur Ziffern und Leerzeichen; Lernen/Ergebnis/Verlauf funktionieren; Benford-Option im Modus und in den Einstellungen | umgesetzt |
| Eigener Text (`custom`) | `CustomTextLesson` + `filterText`/`expand` + `Language.lowerCase/includes/test` | `CustomTextLesson` mit gefilterter Wortliste, `lettersOnly`, `lowercase`, `randomize` (unique randomWords) oder `wordSequence` (Wrap-around), `repeatWords` für eigene Texte = 1 | Text einfügen, live prüfen, Lektion starten, Ergebnis speichern, nächster eigener Text läuft direkt weiter; Rückkehr zum adaptiven Modus per Schaltfläche | umgesetzt |

Alle Modi wirken auf die Engine aus Prompt 2: `prepareLesson` wählt je `lessonMode` `GuidedLesson`, `NumbersLesson` oder `CustomTextLesson` (Cache pro `JSON.stringify(settings)`), bildet die `LessonKeys` über `lesson.update(makeLessonStats(...))` und der Trainer erzeugt den Text über `generateLessonText` (bzw. `lesson.generate` für adaptive/numbers/custom). Die Modi `duration`, `words`, `characters` nutzen ausschließlich den geführten Generator; `numbers` und `custom` nutzen die portierten Upstream-Klassen.

### 2.2 Bewusst offene Upstream-Lektionsarten

| Upstream-Modus | Grund | Status |
| --- | --- | --- |
| `wordlist` (`WordListLesson`) | Keine eigene Wortlistenauswahl gefordert; vorhandene deutsche Wortliste ist bereits Grundlage des geführten Modus. Eine Wortlisten-UI mit `wordListSize`/`longWordsOnly` wäre ein eigener Umfang und ist nicht Teil der geforderten Beispiele. | begründet offen |
| `books` (`BooksLesson`) | Keine deutschen Buchinhalte im Projekt; `@keybr/content` fehlt und eine Inhaltslizenz wäre zu klären. | begründet offen |
| `code` (`CodeLesson`) | Benötigt Syntax-Generatoren aus `@keybr/code` und Programmierzeichen-Flags; außerhalb des Auftrags. | begründet offen |

## 3. Eigener Text – Ablauf und Engine

### 3.1 Bedienung

- Der Bereich liegt **unter der Tastatur** in `.trainer-modes` und nutzt keinen Zwischenschirm und kein Overlay (`.trainer-keyboard` endet auf Höhe des Beginns von `.trainer-modes`; im Browser geprüft: `keyboardBottom = modesTop = 318`).
- Modusleiste mit sechs Schaltflächen: Adaptiv, Dauer, Wortanzahl, Zeichenanzahl, Zahlen, Eigener Text.
- „Eigener Text“ öffnet direkt unter der Tastatur das Textfeld (mehrzeilig, `maxLength=10000`), die Optionen „Nur Buchstaben“, „Kleinbuchstaben“, „Wörter mischen“, eine Live-Prüfung mit Wort-/Zeichenzahl bzw. Fehlermeldung (`role="alert"`) sowie die Schaltflächen „Eigene Lektion starten“ und „Zurück zum adaptiven Modus“.
- Validierung: leerer/Whitespace-Text → „Bitte eigenen Text eingeben.“; über 10.000 Zeichen → „Der Text darf höchstens 10.000 Zeichen lang sein.“; nach dem Filtern leer (z. B. nur Satzzeichen bei „Nur Buchstaben“) → „Nach dem Filtern bleibt kein tippbarer Text übrig…“. Bei Fehler bleibt die laufende Lektion unverändert.
- „Eigene Lektion starten“ speichert Text und Optionen in den Einstellungen, setzt `lessonMode: 'custom'`, lädt die erste eigene Lektion und blendet das Textfeld aus dem Fokus (Tastatur tippt sofort in die Lektion). Strg/⌘+Enter im Textfeld startet ebenfalls.
- Nach jedem Abschluss wird das Ergebnis wie in anderen Modi gespeichert (Verlauf, Bestwert, Lektionen) und sofort der nächste eigene Text erzeugt (fortlaufende Lektion, Inline-Ergebnis bleibt). „Zurück zum adaptiven Modus“ wechselt sofort zurück auf eine geführte Lektion.
- Tastenkürzel und Fehlerkorrektur gelten auch für eigene Texte: Esc und Ctrl+← starten neu, Ctrl+→ springt weiter, Backspace/Ctrl+Backspace, Stop-bei-Fehler/Vergeben/Leertaste wie bisher. Zusätzlich werden AltGr-Kombinationen (Ctrl+Alt, z. B. `@` und `€`) als Zeichen angenommen, während reine Ctrl-/Meta-/Alt-Kürzel außerhalb der Lektion bleiben.

### 3.2 Engine-Umsetzung

- `src/lib/keybr/textfilter.ts`: `filterText` normalisiert NFC, behandelt Whitespace/Unbekanntes als Worttrenner, entfernt kombinierende Diakritika, expandiert akzentuierte lateinische Buchstaben und Ligaturen (`é → e`, `æ → ae`, `ß → ss` usw.), ersetzt typografische Zeichen über `replace` und liefert Text ohne führende/nachfolgende/doppelte Leerzeichen. `expand` ist separat testbar.
- `src/lib/keybr/german.ts`: `DE_LANGUAGE` um `lowerCase`, `includes` (lateinische Schrift) und `test` (deutsches Alphabet) erweitert; `Language`-Typ entsprechend ergänzt.
- `src/lib/keybr/customtext.ts`: `CustomTextLesson` (alle Modellbuchstaben aktiv, `update = LessonKeys.includeAll`, Fokus `null`), `buildCustomWordList` (Code-Punkte filtern je `customLettersOnly`, `filterText`, optional `lowerCase`), `analyzeCustomText` (Validierung und Zählwerte) und die deutschen Fehlermeldungskonstanten. `generate` nutzt `randomWords` + `uniqueWords` bei `customRandomize`, sonst `wordSequence` mit Cursor/Wrap-around, und erzeugt mit `generateFragment(..., { repeatWords: 1 })` ein Fragment von 100–200 Zeichen.
- `words.ts`: `generateFragment` hat einen optionalen dritten Parameter `{ repeatWords }`; ohne Angabe gilt weiterhin `settings.repeatWords` (bestehendes Verhalten für `GuidedLesson`/Tests unverändert), `CustomTextLesson` übergibt 1 wie Upstream.
- `src/lib/keybr/lessonmodes.ts`: `generateLessonText` und `durationCharacterTarget` für die Limitmodi; bei adaptiv/numbers/custom wird direkt `lesson.generate` verwendet.
- `src/lib/keybrProgress.ts`: `prepareLesson` liefert die zum Modus passende Lesson-Klasse (Union `GuidedLesson | NumbersLesson | CustomTextLesson`) und cached sie weiter pro Einstellungs-JSON (Map mit 16 Einträgen). Bestehende Cache-Tests bleiben grün.
- `src/lib/progressStore.ts`: `parseSettings` liest die neuen Felder tolerant mit Defaults (ungültige Werte fallen auf Standard), `parseImport` prüft `lessonMode` (Enum), `durationSeconds`/`wordCount`/`characterCount` (endliche ganze Zahlen), `customText` (String, ≤ 10.000 Zeichen) und die neuen Booleans streng mit deutschen Fehlermeldungen. Alte Profile/Exporte ohne diese Felder erhalten die Defaults; Exportformat bleibt Version 2.

## 4. Erhalt bestehender Bedienung

- **Unberührte Lektion:** Einstellungs- oder Moduswechsel über `changeSettings` lädt die Lektion sofort neu (Sitzungsnummer und altes Inline-Ergebnis bleiben, wie bisher). Browserprüfung: unberührte `lektion-04.txt`, `keyboardOrder` an → Text neu erzeugt, Datei bleibt `lektion-04.txt`.
- **Berührte Lektion:** Text und `LessonKeys`/Lernübersicht bleiben eingefroren; Eingabe-Flags (`stopOnError`, `forgiveErrors`, `spaceSkipsWords`) wirken sofort auf `TextInput`. Modus-/Limitänderungen gelten ab der nächsten Lektion; die Modusleiste zeigt dann „… gilt ab der nächsten Lektion.“
- **Fortlaufende Lektion:** Abschluss speichert Ergebnis, zeigt es inline und lädt sofort die nächste Lektion im gleichen Modus (auch Dauer, Wortanzahl, Zeichenanzahl, Zahlen, Eigener Text).
- **Tastatur:** Start ohne Klick bleibt (Lektion ist beim ersten Laden fertig); Esc/Ctrl+← starten denselben Text neu, Ctrl+→ lädt weiter ohne Ergebnis, Backspace/Ctrl+Backspace und Fehlerkorrektur bleiben unverändert. Ein Fokus im Textfeld/Select blockiert die Lektionskürzel weiterhin, damit Text eingeben nichts auslöst.
- **Sitzungsnummer:** „Eigene Lektion starten“ und „Zurück zum adaptiven Modus“ nutzen die Start-Transition: unberührte Lektion behält ihre Nummer, berührte Lektion zählt die Datei hoch; das alte Ergebnis wird ausgeblendet.
- **Lernübersicht:** Für Zahlen heißt die Einheit „Ziffern“, für eigenen Text und Zahlen wird kein Fokus erzwungen; die Hinweise passen zum Modus. Weak-Key-Chips und Zähler bleiben funktionsfähig.

## 5. Tests und Nachweis

- Neue Testdatei `tests/keybr/modes.test.ts` mit 17 Tests: Defaults/Grenzen/Validierung neuer Einstellungen, `filterText`/`expand`, `DE_LANGUAGE`-Methoden, `buildCustomWordList`, `analyzeCustomText`, `CustomTextLesson` (Buchstaben, Sequenz, Lowercase, Randomize mit Seed, `repeatWords`=1, leerer Text), modusabhängiges `prepareLesson` inkl. Cache, `generateLessonText` für adaptive/Wörter/Zeichen/Dauer/Zahlen/Custom, Rundlauf/Migration/Importprüfung neuer Einstellungen, `TextInput` mit Groß-/Kleinschreibung, Satzzeichen, Fehlerkorrektur und gültigem Ergebnis.
- `tests/keybr/helpers.ts`: `FAKE_LANGUAGE` um die neuen `Language`-Methoden ergänzt; bestehende Tests unverändert grün.
- Prüflauf: `bun run typecheck` Exit 0; `bun test` 141 bestanden / 0 Fehlgeschlagen / 32.859 `expect()`-Aufrufe / 14 Dateien; `bun run build` Exit 0 (80 Module, 1,50 s, bekannte Chunk-Warnung > 500 kB; JS 548,73 kB/gzip 184,24 kB, CSS 63,10 kB/gzip 13,22 kB).
- Browserprüfung (Dev-Server, Playwright, eigenes Profil): Start ohne Klick, Tippen, Esc, Ctrl+→, Lektion abschließen mit Inline-Ergebnis und Verlauf, Einstellungswechsel mitten in der Lektion (Stop-bei-Fehler wirkt sofort; unberührte Lektion lädt bei Tastaturreihenfolge neu), Eigener Text (leer/ungültig/Prüfung/Start/Fehlerkorrektur/Backspace/Esc/Ctrl+←/Abschluss/Ergebnis/Rückkehr adaptiv) sowie Wortanzahl (25→10), Zeichenanzahl (100), Zahlen (nur Ziffern, Benford-Option) und Dauer (30 s → 474 Zeichen, 15 s → 288 Zeichen, Timer-Ablauf nach 15 s mit Ergebnis und nächster Dauer-Lektion). Keine Konsolenfehler. Details in `docs/status.md`.
- Keine neuen npm-Pakete, keine Commits, kein Push, kein Deploy.

## 6. Offene Punkte (über Prompt 4 hinaus)

- **Weitere Upstream-Lektionsarten:** `wordlist`, `books`, `code` (Gründe in Abschnitt 2.2).
- **Vollständiger Eingabeweg:** AltGr ist jetzt für Zeichen erlaubt; tote Tasten/`combineDiacritic`, IME/Komposition und Einfügen über verstecktes Textfeld fehlen weiterhin (F14-Rest). Dead-Key-Kombinationen im DE-Layout sind nicht ergänzt.
- **TextDisplay-Einstellungen** und **Tagesziel/Statistik** (`dailyGoal`, `LearningRate`, `ResultGroups`, Streaks) bleiben bei Prompt 3/5 bzw. späteren UI-Prompts.
- **Kapitel- und Algorithmusansicht:** Sie nutzen weiterhin `prepareLesson(progress)`; in Zahlen-/Eigenem-Text-Modus sind dort alle Tasten aktiv bzw. der Fokus ist leer. Die Trainer-Lernübersicht ist modusgerecht angepasst; eine eigene Darstellung für Sondermodi in den anderen Seiten bleibt offen (Prompt 5).
- **F15:** gemeinsame `confidenceFor`-Hilfe zwischen Ergebnis und Übersicht bleibt Prompt 5.
- **`result.layout`/`result.textType`** und Preset-Konstanten bleiben offen (Prompt 3/4-Rest, nicht für die Bedienung nötig).
