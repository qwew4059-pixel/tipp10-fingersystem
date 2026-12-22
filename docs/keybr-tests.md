# Testfall-Katalog Keybr-Engine (Prompt 2)

- **Datum:** 21.12.2026
- **Prüfer:** Subagent 2 (nur lesend; einzige geschriebene Datei: `docs/keybr-tests.md`; keine Code-Änderungen, keine Pakete, kein Commit/Push/Deploy)
- **Grundlage:** `docs/audit.md`, `docs/audit/keybr.md`, `docs/status.md`, lokale Tests `tests/keybr/*.ts` (7 Testdateien + `helpers.ts`), lokale Engine `src/lib/keybr/*.ts` und `src/lib/keybrProgress.ts`.
- **Upstream:** [aradzie/keybr.com](https://github.com/aradzie/keybr.com), Branch `master`, Commit `05a37bc5265f65ff538c59c613db29442f345d51` (wie im Audit). Gelesen über `raw.githubusercontent.com`:
  - Tests: `packages/keybr-textinput/lib/textinput.test.ts`, `histogram.test.ts`, `stats.test.ts`; `packages/keybr-result/lib/keystats.test.ts`, `result.test.ts`, `recover.test.ts`, `summarystats.test.ts`, `accuracy.test.ts`; `packages/keybr-lesson/lib/guided.test.ts`, `key.test.ts`, `customtext.test.ts`, `numbers.test.ts`, `learningrate.test.ts`, `learningsession.test.ts`, `dailygoal.test.ts`; `packages/keybr-rand/lib/rng/lcg.test.ts`, `sample.test.ts`; `packages/keybr-keyboard/lib/filter.test.ts`; `packages/keybr-phonetic-model/lib/filter.test.ts`, `letter.test.ts`, `phoneticmodel.test.ts`; `packages/keybr-textinput-events/lib/inputhandler.test.ts`.
  - Quellen: `textinput.ts`, `inputhandler.ts`, `timetotype.ts`, `guided.ts`, `numbers.ts`, `customtext.ts`, `text/words.ts`, `text/fragment.ts`, `lesson.ts`, `settings.ts`, `letter.ts`, `language.ts`, `recover.ts`, `keyboard/filter.ts`, `rand/sample.ts`, `rand/rng/lcg.ts`, `unicode/normalize.ts`.
- **Methode:** Jede Erwartung ist einer Quelle zugeordnet:
  - **UT** = exakt aus einem Upstream-Test übernommen (nur Aufrufsyntax an die lokale API angepasst).
  - **UC** = aus Upstream-Code abgeleitet (kein oder kein passender Upstream-Test vorhanden).
  - **LA** = lokale Anpassung (deutsche Daten, eigenes Speicherformat, verschärfter Fall).
- **API-Hinweis:** Lokal heißt der Eingabeweg `onInput(timeStamp, inputType, codePoint, timeToType)`; Upstream-Tests rufen `appendChar(time, codePoint, timeToType)` bzw. `clearChar()` direkt. Die Erwartungen bleiben gleich, nur die Aufrufe werden angepasst. `TextInput` nimmt lokal einen String statt `StyledText`.
- **Wichtig:** Keine erfundenen Upstream-Erwartungen. Wo eine Zahl oder ein Verhalten aus Upstream-Code folgt, steht **UC** dabei.

## 1. Abgleich: Upstream-Tests gegen lokalen Bestand

| Bereich / Upstream-Testfall | Upstream-Quelle | Lokal vorhanden? | Lücke / neuer Fall |
| --- | --- | --- | --- |
| TextInput: leerer Text, `completed`, Fehler beim Anhängen | `textinput.test.ts` „allow empty text“ | nein | T1 |
| TextInput: Fortschritt bis Abschluss mit exakten Steps/Chars/Stats | `textinput.test.ts` „advance to completion“ | teilweise (nur Grundtyping) | T2 |
| TextInput: Garbage-Grenze 10 | `textinput.test.ts` „limit garbage length“ | nein | T3 |
| TextInput: Backspace am Wortanfang/-ende, auch ohne Garbage | `textinput.test.ts` „handle backspace at the start/middle of a word“ | teilweise (`clearChar` nach Garbage) | T4 |
| TextInput: `clearWord` (Ctrl+Backspace) | `textinput.ts` `clearWord()` | nein | T5 |
| TextInput: Normalisierung typografischer Zeichen | `textinput.test.ts` „normalize characters“ | nein (nur NFC-Vergleich) | T6 |
| TextInput: Leerzeichen, Emoji (Code-Punkte statt UTF-16) | `textinput.test.ts` „whitespace“, „emoji“ | nein | T7 |
| TextInput: Leertaste am Wortanfang, nach Fehler, Space in Garbage | `textinput.test.ts` „space skips …“ (5 Fälle) | teilweise (nur Basisfall) | T8 |
| TextInput: `reset()`, `onStep`, `lines`, `remaining` | `textinput.ts` | nein (API fehlt) | T9 |
| LCG: Seed 0, bekannter Zahlenfolge, `mark`/`reset` | `lcg.test.ts` | nein (`mark`/`reset` fehlen) | T10, T11 |
| `randomSample`, `weightedRandomSample`, `randomSamples` | `sample.test.ts` | indirekt | T12, T13 |
| GuidedLesson: Freischalt-/Fokustabelle, `alphabetSize = 1`, kaputtes Modell | `guided.test.ts` | ja (7 Reihen × 2, `alphabetSize = 1`, 3 Generate-Fälle) | – |
| GuidedLesson: `alphabetSize`-Zwischenwert | `guided.ts` | nein | T14 |
| GuidedLesson: Fokus nach `confidence` vs. `bestConfidence` explizit | `guided.test.ts` (Tabellenfälle) | teilweise | T15 |
| GuidedLesson: `keyboardOrder` | `guided.ts` `#getLetters()` | nein | T16 |
| GuidedLesson: deterministischer Text mit LCG | `lesson.ts` `Lesson.rng` | teilweise (LCG nur als Seed genutzt) | T17 |
| GuidedLesson: Länge 100–200 Zeichen, `repeatWords` | `text/fragment.ts` | teilweise (`length >= 100`) | T18 |
| GuidedLesson: Großschreibung/Satzzeichen (Extremwerte, deutsche Umlaute) | `text/words.ts` `mangledWords` | teilweise (Wahrscheinlichkeiten) | T19 |
| Deutsche Daten: 10.000 Wörter, Umlaute/ß, Filter | `words-de.json`, lokale Daten | teilweise | T20 |
| Histogramm: Validierungsgrenzen 3 Zeichen, 40/12000 ms, nur Typos | `histogram.test.ts` | teilweise | T21 |
| Result: `validate()` mit Default- und eigenem Filter | `result.test.ts` | teilweise | T22 |
| Result: Nullfall, Einheitenumrechnung, `Result.filter` | `result.test.ts` | teilweise | T23 |
| KeyStats: Probendetails, `bestTimeToType` bleibt Minimum | `keystats.test.ts` | teilweise | T24 |
| SummaryStats: Startzustand, vollständige Werte, Genauigkeits-Delta | `summarystats.test.ts` | teilweise | T25 |
| `makeSettings`: Klemmen und Runden | `settings.ts` | nein | T26 |
| `parseProgress`: negative/Float-/zu schnelle/zu langsame Werte | `recover.test.ts`, `recover.ts` | nein | T27 |
| `recoverResults`: ungültige Probe entfernen, unrettbare Ergebnisse verwerfen | `recover.test.ts` | nein (Funktion fehlt) | T28 |
| Profil: 500er-Limit, Rundung `lessons`/`bestWpm` | lokales Speicherformat | nein | T29 |
| Result: `layout`/`textType` in JSON | `result.test.ts` „serialize as JSON“ | nein (Felder fehlen) | T30 |
| NumbersLesson: Schlüsselsatz, Benford an/aus mit LCG(123) | `numbers.test.ts` | nein (Modus fehlt) | T31, T32 |
| CustomTextLesson: Schlüsselsatz, leerer Text, Kleinbuchstaben, Zeichen, Zufall | `customtext.test.ts` | nein (Modus fehlt) | T33, T34 |
| `wordSequence` (Wortliste sequenziell, mit Umlauf) | `text/words.ts` | nein | T35 |
| Tote Tasten im DE-Layout | `keybr-keyboard/lib/layout/de_de.ts` | nein (Audit B7/F14) | T36 |
| Einstellungen für neue Modi (`lessonType`, `dailyGoal`, `benford`) | `lesson/lib/settings.ts` | nein | T37 |
| `TimeToType`: Modifikator-Zählung, Dead-Key-Zeitstempel | `timetotype.ts`, `inputhandler.test.ts` | nein | T38 + I2, I5 |
| `LessonKeys`: `focus`, `include`, `exclude`, `force`, `includeAll` | `key.test.ts` | teilweise (indirekt) | T39 |
| Phonetikmodell mit `TransitionTableBuilder` | `phoneticmodel.test.ts` | nicht portiert (Builder fehlt); deutsches Modell ist getestet | bewusst offen |
| Accuracy-Streaks, DailyGoal, LearningRate, LearningSession | `accuracy.test.ts`, `dailygoal.test.ts`, `learningrate.test.ts`, `learningsession.test.ts` | nein | Prompt 3 (Profil/Statistik), nicht Prompt 2 |
| InputHandler: `event.repeat`, Backspace-, Dead-Key-, Tab-Events | `inputhandler.test.ts` | nein (UI-Logik) | Gruppe UI-/Integrationsfälle I1–I7 |

## 2. Neue Testfälle

Priorität: **hoch** = sichert Kernlogik oder Audit-Befund ab, **mittel** = wichtige Randfälle, **niedrig** = Komfort/optionale API.

### 2.1 TextInput und Normalisierung (`tests/keybr/textinput.test.ts`)

| ID | Titel | Setup / Eingabe | Erwartetes Ergebnis | Upstream-Referenz | Art | Prio |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | Leerer Text | `new TextInput('', { stopOnError: true, forgiveErrors: true, spaceSkipsWords: true })`; dann `appendChar` versuchen; `makeStats(input.steps)` | `length === 0`, `pos === 0`, `completed === true`; `onInput(100, 'appendChar', 0x61, 100)` wirft; Stats `{ time: 0, speed: 0, length: 0, errors: 0, accuracy: 0 }`, Histogramm leer | `textinput.test.ts` „allow empty text“ | UT | hoch |
| T2 | Abschluss mit exakten Steps, Chars und Stats | `new TextInput('abcd', DEFAULTS)`; `a` bei 100 (timeToType 101), `b` bei 200 (102), `c` bei 300 (103), `d` bei 400 (104), jeweils `Feedback.Succeeded` | Steps exakt `a,100,101 … d,400,104`; Chars danach `a,b,c,d` ohne Cursor; `pos === 4`, `completed`; Histogramm `[B 102, C 103, D 104]` (A fehlt, weil erster Step Startup ist); `time === 300`, `speed === 800`, `length === 4`, `errors === 0`, `accuracy === 1` | `textinput.test.ts` „advance to completion“ | UT | hoch |
| T3 | Garbage-Grenze 10 | `new TextInput('abc', { stopOnError: false, forgiveErrors: false, spaceSkipsWords: true })`; 100-mal `x` bei `i*100` tippen, timeToType 100 | Alle Rückgaben `Feedback.Failed`, `pos === 0`; Chars `*x` genau 10-mal, dann `[a] b c`; `steps` leer | `textinput.test.ts` „limit garbage length“ | UT | hoch |
| T4 | Backspace ohne/mit Garbage | (a) `'abc'`, `stopOnError: false, forgiveErrors: false`; `x` (Failed), `clearChar` (Succeeded), `clearChar` (Succeeded, No-op), dann `a` → `Recovered`, Steps `[!a,400,101]`, Chars `!a[b]c`. (b) `'abc'`; `a` (Succeeded), `x` (Failed, Garbage), `clearChar` (Garbage weg), dann `b` → `Recovered`, Steps `[a,100,101, !b,500,102]` | `clearChar` setzt auch ohne Garbage `hasTypo = true`; das nächste richtige Zeichen ist `Recovered` und zählt als Miss. Das ist Upstream-Verhalten (Audit-Widerspruch D2), nicht ändern | `textinput.test.ts` „handle backspace at the start/middle of a word“ | UT | hoch |
| T5 | `clearWord` (Ctrl+Backspace) | (a) `'ab cd'`, `stopOnError: false, forgiveErrors: false`; `a`, `b`, ` `, `c`, dann falsches `x`; `clearWord`; dann `c` tippen. (b) leeres Eingabefeld; `clearWord`; dann `a` | (a) Nach `clearWord` sind Steps nur `a,b,Leerzeichen`, `pos === 3`, Garbage leer; `c` ist `Recovered`, Steps `[a,b, ,!c]`. (b) `clearWord` bei `pos === 0` ist No-op auf Steps, setzt aber `hasTypo`; `a` ist `Recovered` | `textinput.ts` `clearWord()` (kein eigener Upstream-Test) | UC | mittel |
| T6 | Normalisierung typografischer Zeichen (Audit F5) | `forgiveErrors: false, stopOnError: true, spaceSkipsWords: false`; Paare: `‘’` mit Eingabe `''` und `‘’`; `“”` mit `""` und `“”`; `«»` mit `""` und `«»`; `¿?¡!` mit `??!!` und `¿?¡!` | Jedes eingegebene Zeichen liefert `Feedback.Succeeded`, am Ende `completed === true`. Zusätzlich `normalizeInput`: `0x00A1→0x0021`, `0x00BF→0x003F`, `0x00AB/0x00BB/0x201C/0x201D/0x201E/0x201F/0x2039/0x203A→0x0022`, `0x2018/0x2019→0x0027`, `0x2010–0x2014→0x002D` | `textinput.test.ts` „normalize characters“; `keybr-unicode/lib/normalize.ts` `replaceMap` | UT | hoch |
| T7 | Leerzeichen und Emoji | (a) `new TextInput('a  ', …)`; `a`, ` `, ` `. (b) `new TextInput('🍬🍭', …)`; `0x1F36C`, `0x1F36D` | (a) `pos === 3`, `completed`, drei Steps. (b) `length === 2` (nicht 4 UTF-16-Einheiten), `pos === 2`, Chars `🍬🍭` ohne Cursor | `textinput.test.ts` „whitespace“, „emoji“ | UT | mittel |
| T8 | Leertaste-Extremfälle | `spaceSkipsWords: true`, `forgiveErrors: true`: (a) `'abc'`, Space am Anfang. (b) `'x abc'`: `x`, Space, dann Space am Wortanfang. (c) `'abc'`: `x` (Failed), Space. (d) `'x abc'`: `x`, Space, `a`, Space. (e) `spaceSkipsWords: false, stopOnError: false, forgiveErrors: false`: `'abc'`, `x`, Space, `clearChar`, `clearChar`, dann `a` | (a) Succeeded, `pos === 0`, Steps leer. (b) zweiter Space Succeeded, `pos === 2`, Steps unverändert `[x, ,]`. (c) `Recovered`, Steps `[!a,200,0,!b,200,0,!c,200,0]`, `completed`. (d) Steps `[x, ,a,!b,400,0,!c,400,0]`, `completed`. (e) Space landet als Garbage (`*x *[Space]`), beide `clearChar` entfernen ihn, `a` ist `Recovered` | `textinput.test.ts` „space skips …“ (5 Fälle), „space in garbage“ | UT | hoch |
| T9 | `reset`, `onStep`, `lines`, `remaining` | Nur falls `TextInput` um die Upstream-API erweitert wird: Konstruktor `(text, settings, onStep)`; `'ab c'`; `a` tippen; `reset()`; danach `pos`, `steps`, `hasTypo`, `chars`, `remaining` prüfen | `onStep` wird pro `#addStep` genau einmal mit dem Step aufgerufen (auch bei `Recovered`/`Miss`); nach `reset()`: `pos === 0`, `steps === []`, `hasTypo === false`, Cursor auf `a`; `remaining` enthält `text.length - pos` Zeichen; `lines` beschreibt denselben Text mit Cursor | `textinput.ts` (`reset`, `onStep`, `lines`, `remaining`) | UC | mittel |

### 2.2 Zufallszahlengenerator und Sampling (`tests/keybr/rand.test.ts` neu oder `tests/keybr/words.test.ts`)

| ID | Titel | Setup / Eingabe | Erwartetes Ergebnis | Upstream-Referenz | Art | Prio |
| --- | --- | --- | --- | --- | --- | --- |
| T10 | LCG Seed 0 mit `mark`/`reset` (Audit F7) | `const r = LCG(0)`; `const mark = r.mark()`; 10 Werte ziehen; `r.reset(mark)`; nochmals 10 Werte | Erste Folge exakt `[0.8207141160964966, 0.8991895914077759, 0.26380741596221924, 0.2583709955215454, 0.42385780811309814, 0.9650942087173462, 0.1808091402053833, 0.6519886553287506, 0.7223324775695801, 0.956657886505127]`; nach `reset(mark)` identische Folge. Hinweis: lokales `LCG` gibt bisher nur eine Funktion zurück; für den Test `mark`/`reset` ergänzen oder Typ auf `RNGStream` erweitern | `lcg.test.ts` „RNG accepts seed zero“ | UT | hoch |
| T11 | LCG(123) Streuung | `const r = LCG(123)`; 10.000 Werte | Kein `NaN`; jeder Wert `>= 0` und `< 1`; alle 10.000 Werte verschieden | `lcg.test.ts` „RNG generates random values“ | UT | mittel |
| T12 | `randomSample` und `weightedRandomSample` | `randomSample([0])`; `randomSample([0,1], LCG(0))`; `[0,1,2]`; `[0,1,2,3]`; leere Liste; `weightedRandomSample` mit Gewichten `[0,0,1,0,0]` (Default-RNG und `LCG(0)`) | `[0]→0`, `[0,1]→1`, `[0,1,2]→2`, `[0,1,2,3]→3`; leere Liste wirft; gewichtete Auswahl liefert immer Element `c` (Gewicht 1) | `sample.test.ts` | UT | mittel |
| T13 | `randomSamples` ohne Zurücklegen | Nur falls ergänzt: `list = [0..9]`, `randomSamples(list, 0, LCG(0))`, `(list, 1, LCG(0))`, `(list, 3, LCG(0))`, `(list, 10, LCG(1))`, `size = 11` | `[]`; `[8]`; `[8, 9, 4]`; `[3, 4, 6, 7, 0, 9, 5, 1, 8, 2]`; `size > length` wirft | `sample.test.ts`; `rand/sample.ts` | UT | niedrig |

### 2.3 GuidedLesson, Fokus, Freischaltung (`tests/keybr/guided.test.ts`)

| ID | Titel | Setup / Eingabe | Erwartetes Ergebnis | Upstream-Referenz | Art | Prio |
| --- | --- | --- | --- | --- | --- | --- |
| T14 | `alphabetSize`-Zwischenwert | `FakePhoneticModel`, Buchstaben A–J mit `[null, null]`; `makeSettings({ alphabetSize: 0.5, recoverKeys })` für beide `recoverKeys` | `maxSize = 6 + round(4 × 0.5) = 8`; erwartet `ABCDEF!G!H` (Fokus A, G und H erzwungen, I/J ausgeschlossen) | `guided.ts` `update()` | UC | mittel |
| T15 | Fokus nach `confidence` vs. `bestConfidence` | A–F aktiv (Mindestgröße), Werte: A `[0.2, 1]`, B `[0.6, 0.6]`, C–F `[1, 1]`, G–J `[null, null]`; einmal `recoverKeys: false`, einmal `true` | `recoverKeys: false` → `A[B]CDEF` (Fokus B nach Bestwert 0,6); `recoverKeys: true` → `[A]BCDEF` (Fokus A nach aktuellem Wert 0,2). Sichert die Regel, die auch Lernübersicht und `/methode` erklären (Audit F15) | `guided.test.ts` (Tabellenfälle) + `guided.ts` `confidenceOf()` | UC | hoch |
| T16 | `keyboardOrder` | `GuidedLesson(makeSettings({ keyboardOrder: true }), germanModel())`; `update` mit leeren Stats; Vergleich mit `weightedFrequencyOrder(lesson.letters, codePoint => germanCodePoints().weight(codePoint))` | Die ersten sechs aktiven Buchstaben sind genau die ersten sechs dieser gewichteten Reihenfolge; alle sechs liegen in der Grundreihe (`a s d f g h j k l ö ä`); kein Buchstabe der oberen Reihe darunter. Mit `keyboardOrder: false` sind es die sechs häufigsten insgesamt | `guided.ts` `#getLetters()` | UC | mittel |
| T17 | Deterministische deutsche Lektion (Audit F7) | `GuidedLesson(makeSettings(), germanModel())`; `keys = update(makeKeyStatsMap(lesson.letters, []))`; `generate(keys, LCG(7))` zweimal, dann `LCG(8)` | Gleicher Seed → identischer Text. Anderer Seed → anderer Text (bei Kollision anderen Seed wählen). Text: Länge 100–210, keine doppelten/äußeren Leerzeichen, nur aktive Buchstaben (inkl. ä/ö/ü/ß, falls aktiv), jedes Wort enthält den Fokusbuchstaben klein geschrieben | `lesson.ts` `Lesson.rng`; `guided.test.ts` Generate-Fälle | LA | hoch |
| T18 | Lektionslänge und `repeatWords` | `generateFragment({ length: 0, repeatWords: 1 }, () => 'abcd')`; `({ length: 1, repeatWords: 1 }, () => 'abcd')`; `({ length: 0, repeatWords: 3 }, () => 'abcd')`; `({ length: 0, repeatWords: 1 }, () => 'x')` | Länge 0, repeat 1: 25 Wörter `abcd`, Text 124 Zeichen. Länge 1: 50 Wörter, Text 249 Zeichen. repeat 3: 27 Wörter, alle `abcd` (3er-Blöcke), Text 134 Zeichen. `x`: 100 Wörter, Text 199 Zeichen. Hinweis: Upstream steuert „Wortanzahl“ indirekt über Zeichenlänge (100–200) plus `repeatWords`; ein eigenes `wordCount`-Feld gibt es nicht | `text/fragment.ts` `generateFragment()` | UC | hoch |
| T19 | Großschreibung und Satzzeichen, deutsche Umlaute | `makeSettings({ capitals: 1, punctuators: 0 })` bzw. `{ capitals: 0, punctuators: 1 }`, `germanModel()`, `LCG(99)` | capitals=1: jedes Wort beginnt mit Großbuchstabe, Umlaute korrekt (`DE_LANGUAGE.capitalCase('übung') === 'Übung'`, `'straße' → 'Straße'`), kein Satzzeichen. punctuators=1: jedes Leerzeichen-getrennte Token enthält mindestens eines von `.,;:!?"'-`; Bindestrich verbindet zwei Wörter zu einem Token; Fokusbuchstabe (klein) in jedem Token | `text/words.ts` `mangledWords()`; `language.ts` `capitalCase` | UC | mittel |
| T20 | Deutsche Wortliste und Filter | `WORDS_DE.length`; `filterWordList(WORDS_DE, germanCodePoints())`; `toLocaleLowerCase('de-DE')` aller Wörter gegen `DE_ALPHABET`; `new Dictionary(['straße','übung','haus'])` mit Filter `[s,t,r,a,ß,e]` bzw. `[u,ü,b,n,g]` | 10.000 Wörter; `Straße` und `Übung` vorhanden (geprüft), `strasse`/`übung` klein nicht; nach Kleinschreibung besteht jedes gefilterte Wort nur aus Zeichen aus `DE_ALPHABET`; Wörter mit ä (739), ö (321), ü (770), ß (169) vorhanden; Dictionary liefert `['straße']` bzw. `['übung']` | Daten `words-de.json`; `dictionary.ts` | LA | mittel |

### 2.4 Statistik, Histogramm, Result, KeyStats, Summary (`tests/keybr/stats.test.ts`, `keystats.test.ts`, `summary.test.ts`)

| ID | Titel | Setup / Eingabe | Erwartetes Ergebnis | Upstream-Referenz | Art | Prio |
| --- | --- | --- | --- | --- | --- | --- |
| T21 | Histogramm-Grenzen | `new Histogram([...]).validate()`: (a) 2 Zeichen; (b) 3 Zeichen mit timeToType `100, 100, 39`; (c) `100, 100, 40`; (d) `100, 100, 12000`; (e) `100, 100, 12001`; (f) 3 Zeichen mit hitCount 10, missCount 10, timeToType 0 | (a) false; (b) false; (c) true; (d) true; (e) false; (f) true (nur Fehler, timeToType 0 ist erlaubt) | `histogram.test.ts` „validate histogram“ | UT | hoch |
| T22 | `Result.validate()` mit Filtern | Gültiges Result: length 10, time 1000, errors 0, Histogramm a/b/c mit 111/222/333; Default-`validate()`, `validate({})`, `validate(Result.filter)`; dann length 9; time 999; leeres Histogramm; `validate({ minLength: 100 })`, `{ minTime: 60000 }`, `{ minComplexity: 10 }`, `{ minSpeed: 1000 }`, `{ maxSpeed: 1 }` | Gültiges Result: alle drei Aufrufe true (Speed 600); length 9 → false; time 999 → false; leeres Histogramm → false; alle fünf eigenen Filter → false | `result.test.ts` „validate“ | UT | hoch |
| T23 | Result-Nullfall, Filterwerte, Einheiten | `new Result(1000, 0, 0, 0, Histogram.empty)`; `Result.filter`; `timeToSpeed`/`speedToTime` mit `Infinity`, `NaN`, `0`, `250`, `100`, `240`, `600` | Nullfall: `speed 0`, `accuracy 0`, `score 0`, `complexity 0`, `validate()` false. `Result.filter` = `{ minLength: 10, minTime: 1000, minComplexity: 1, minSpeed: 1, maxSpeed: Infinity }`. Beide Umrechner werfen bei `Infinity`, `NaN`, `0`; `timeToSpeed(250) = 240`, `timeToSpeed(100) = 600`, `speedToTime(240) = 250`, `speedToTime(600) = 100` | `result.test.ts` „convert units“; `stats.ts` | UT | mittel |
| T24 | KeyStats-Probendetails und Bestwert | `MutableKeyStatsMap([a, b])`; r1: a mit timeToType 500 (ts 1000); r2: b mit 200 (ts 2000); r3: a mit 100 (ts 3000); r4: a mit 500 (ts 4000) | Nach r1 enthält `copy().get(a)` genau `{ index: 0, timeStamp: 1000, hitCount: 1, missCount: 0, timeToType: 500, filteredTimeToType: 500 }`, `timeToType 500`, `bestTimeToType 500`. Nach r3: Sample `{ index: 2, timeStamp: 3000, …, filteredTimeToType: 460 }`, `timeToType 460`, `bestTimeToType 460`. Nach r4: `timeToType 464` (0,1×500 + 0,9×460), `bestTimeToType` bleibt `460` | `keystats.test.ts` + `keystats.ts` | UT/UC | hoch |
| T25 | SummaryStats vollständig | `new MutableSummaryStats().copy()`; danach r1 (length 50, time 5000, errors 0, Histogramm a=500) und r2 (length 50, time 10000, errors 2, Histogramm a=500) | Initial: `count 0`, `time 0`, alle drei Metriken `{ last: 0, delta: 0, max: 0, min: 0, avg: 0 }`. Nach r1: speed/score je `{ 600, 600, 600, 600, 600 }`, accuracy `{ 1, 1, 1, 1, 1 }`. Nach r2: `count 2`, `time 15000`, speed `{ last: 300, delta: -300, max: 600, min: 300, avg: 450 }`, score `{ last: 100, delta: -500, max: 600, min: 100, avg: 350 }`, accuracy `last 0.96`, `avg 0.98`, `delta ≈ -0.04` (`toBeCloseTo`) | `summarystats.test.ts` | UT | mittel |

### 2.5 Einstellungen und Profil-Parser (`tests/keybr/progress.test.ts` oder `tests/keybr/settings.test.ts`)

| ID | Titel | Setup / Eingabe | Erwartetes Ergebnis | Upstream-Referenz | Art | Prio |
| --- | --- | --- | --- | --- | --- | --- |
| T26 | `makeSettings` klemmt und rundet | `makeSettings({ targetSpeed: 74 })`, `751`, `NaN`; `capitals: -0.5`, `1.5`, `NaN`; `punctuators: 2`; `repeatWords: 0`, `11`, `2.6`; `length: -1`, `2`; `alphabetSize: -1`, `2` | `targetSpeed`: 75, 750, 75; `capitals`: 0, 1, 0; `punctuators`: 1; `repeatWords`: 1, 10, 3; `length`: 0, 1; `alphabetSize`: 0, 1; Booleans bleiben Boolean | `settings.ts`; Upstream `keybr-settings` | LA | hoch |
| T27 | `parseProgress` verwirft ungültige Werte (Audit F11/D10) | JSON `version: 2` mit: gültigem Ergebnis (Länge 120, Zeit 24000, Histogramm a/b/c mit timeToType 100, hitCount 40); gültigem Ergebnis mit drei gültigen Proben plus einer zu schnellen Probe (`timeToType: 20`); Ergebnis, dessen einzige Probe zu schnell ist; Proben mit `timeToType: -5`, `20000`, `NaN`, `hitCount: -1`, `hitCount: 1.5`; Ergebnis mit leerem Histogramm; `lessons: -3`; `lessons: 2.7`; `bestWpm: -5`; `bestWpm: 60.4` | Gültiges Ergebnis bleibt. Bei einem sonst gültigen Ergebnis wird nur die ungültige Probe entfernt (wie `recoverResults`), das Ergebnis bleibt mit den drei gültigen Proben. Zu schnelle/negative/zu langsame/Float-Proben werden sonst verworfen; ein Ergebnis wird nur behalten, wenn das gefilterte Histogramm danach `validate()` besteht. Leeres Histogramm → Ergebnis verworfen. `lessons` nie negativ und ganzzahlig (Vorschlag: `Math.round`, also 2.7 → 3; -3 → 0). `bestWpm` nie negativ, ganzzahlig (60.4 → 60; -5 → 0). Bestehende gültige Ergebnisse bleiben unverändert | `recover.test.ts`, `recover.ts`, `validateSample` | LA | hoch |
| T28 | `recoverResults` (falls portiert) | Result r1 mit Histogramm a/b/c (111/222/333) plus x mit `timeToType: 1`; r2 gültig; r3 mit leerem Histogramm; r4 mit length 0/time 0 | `recoverResults([]) = []`; `[r1] → [r1 ohne x]` und das Ergebnis besteht `validate()`; `[r2] → [r2]`; `[r1, r2] → [r1x, r2]`; `[r3]`, `[r4]` und `[r3, r4, r2] → [r2]` | `recover.test.ts` | UT | hoch |
| T29 | Profilgrenzen: 500 Ergebnisse, Rundung | `createProgress()` + 505 gültige Ergebnisse über `recordResult`; `parseProgress` mit `lessons: 2.7`; Roundtrip `parseProgress(JSON.stringify(progress))` | `results.length === 500`; die ersten fünf Ergebnisse fehlen, Reihenfolge der letzten 500 bleibt; `lessons` ganzzahlig; Roundtrip ergibt dasselbe Objekt; `bestWpm` ist ganzzahlig | lokales Format `keybrProgress.ts` | LA | mittel |
| T30 | Result mit `layout`/`textType` (nur falls Felder ergänzt) | Result mit `layout: 'de-de'`, `textType: 'generated'`, timeStamp `Date.parse('2001-02-03T03:05:06Z')`, length 100, time 10000, errors 3, Histogramm a/b/c; `JSON.parse(JSON.stringify(result))` | Enthält `layout: 'de-de'` (deutsche Anpassung statt `'en-us'`), `textType: 'generated'`, `timeStamp: '2001-02-03T03:05:06.000Z'`, `speed: 600`, `histogram` als Array mit drei Proben. Lokales Speicherformat bleibt `StoredResult`; `layout`/`textType` sind dort optional | `result.test.ts` „serialize as JSON“ | LA | mittel |

### 2.6 Neue Engine-Mechaniken: Zahlen, eigener Text, Wortfolge, Layout, Einstellungen (`tests/keybr/lessons.test.ts` neu oder nach Bereich aufgeteilt)

| ID | Titel | Setup / Eingabe | Erwartetes Ergebnis | Upstream-Referenz | Art | Prio |
| --- | --- | --- | --- | --- | --- | --- |
| T31 | NumbersLesson: Schlüsselsatz und Benford exakt | `Letter.digits` mit Frequenzen `0, 0.301, 0.176, 0.125, 0.097, 0.079, 0.067, 0.058, 0.051, 0.046`; `NumbersLesson(settings, germanModel())`; `update` mit leeren Stats; `generate(keys, LCG(123))` mit `benford: true` und `false` | `letters` = `0`–`9` (10), alle aktiv, keiner im Fokus, keiner erzwungen, keine ausgeschlossenen. Benford an: exakt `"487617 286 59728 489 4829 103825 356 5049 28027 6869 3985 1820"`. Benford aus: exakt `"787617 486 79728 789 6829 303825 656 7049 48027 8693 98532 820"` | `numbers.test.ts`; `numbers.ts` | UT | hoch |
| T32 | NumbersLesson: Invarianten | 200 Generierungen mit `LCG(seed)` für `seed = 1…200`, benford true/false | Jede Zahl 3–6 Ziffern; erste Ziffer nie `0`; keine zwei gleichen Ziffern direkt hintereinander; Gesamtzahl Ziffern ≥ 50; bei Benford an ist die Häufigkeit der führenden `1` größer als die der führenden `9` (und > 0,2) | `numbers.ts` `nextWord()` | UC | mittel |
| T33 | CustomTextLesson: Kernfälle | `CustomTextLesson(settings, germanModel())`; leerer Inhalt; Inhalt `"Abc! Def? 123"` mit `lowercase: true, lettersOnly: true, randomize: false`; mit `lowercase: false, lettersOnly: false, randomize: false`; Inhalt `"Übung Straße Haus"` mit `lowercase: false, lettersOnly: false, randomize: true` | Schlüsselsatz: alle Modellbuchstaben aktiv, keiner im Fokus, keine ausgeschlossenen. Leer: 100 `?` (`'? '.repeat(99) + '?'`). Kleinschreibung/lettersOnly: Wörter wechseln `abc`, `def`, beginnen mit `abc`, enden mit `def`, 34 Wörter (Text `'abc def '.repeat(16) + 'abc def'`, 135 Zeichen; mit `bun -e` nachgerechnet). Originalfall: Wörter wechseln `Abc!`, `Def?`, `123`, 28 Wörter (Text `'Abc! Def? 123 '.repeat(9) + 'Abc!'`). Zufall (mit festem LCG-Seed): Text ≥ 100 Zeichen, Wörter nur aus `{Übung, Straße, Haus}`, kein Wort direkt zweimal hintereinander (uniqueWords versucht bis zu 3-mal; bei nur einem verfügbaren Wort ist Wiederholung erlaubt) | `customtext.test.ts` (Struktur); Wortzahlen aus `fragment.ts`/`words.ts` abgeleitet | UT/UC | hoch |
| T34 | CustomText: deutsche Besonderheiten | `"Übung – Straße! 123"` mit `lowercase: true, lettersOnly: true, randomize: false`; `DE_LANGUAGE.lowerCase('ÜBUNG')`, `DE_LANGUAGE.capitalCase('übung')`, `DE_LANGUAGE.letterName(0x00DF)` | Tokens wechseln `übung`, `straße` (ß bleibt ß, kein „ss“); keine Ziffern, kein Gedankenstrich, kein `!`; `lowerCase('ÜBUNG') === 'übung'`, `capitalCase('übung') === 'Übung'`, `letterName(ß) === 'ẞ'`. Dafür `Language`-Typ um `lowerCase`, `upperCase`, `includes`/`test` erweitern (Upstream-API) | `customtext.ts`; `language.ts` | LA | mittel |
| T35 | `wordSequence` mit Umlauf | `const cursor = { wordIndex: 0 }`; `nextWord = wordSequence(['eins','zwei','drei'], cursor)`; 4-mal aufrufen; danach mit leerer Liste | `eins`, `zwei`, `drei`, `eins`; `cursor.wordIndex` nach dem dritten Aufruf `3`, nach dem vierten `1`; leere Liste → `null`, Cursor bleibt | `text/words.ts` `wordSequence()` | UC | mittel |
| T36 | Tote Tasten im DE-Layout (Audit F14) | `germanCodePoints()` nach dem Zusammenführen der Dead-Key-Ebenen aus Upstream `de_de.ts` | `germanCodePoints().has(0x00E2)` (â), `.has(0x00E9)` (é), `.has(0x00E0)` (à) sind true; `size` wächst entsprechend; Gewicht dieser Zeichen 1000; `DE_ALPHABET` bleibt 30 Zeichen, `germanModel().letters.length` bleibt 30. Exakte Zeichenliste beim Portieren aus Upstream `de_de.ts` übernehmen | `keybr-keyboard/lib/layout/de_de.ts` | UC | mittel |
| T37 | Neue Einstellungsfelder | Nur falls ergänzt: `makeSettings()`; `makeSettings({ dailyGoal: 500 })`, `-1`; `makeSettings({ lessonType: 'unbekannt' as never })`; `makeSettings({ numbersBenford: false })` | Defaults: `lessonType: 'guided'`, `dailyGoal: 30`, `numbersBenford: true`. `dailyGoal` geklemmt auf 0…120 (500 → 120, -1 → 0). Unbekannter `lessonType` fällt auf `'guided'` zurück. `numbersBenford: false` bleibt false; bestehende Felder unverändert | `lesson/lib/settings.ts` (`dailyGoal` 0–120, `numbers.benford` default true) | LA | mittel |

### 2.7 Hilfslogik und LessonKeys (`tests/keybr/rand.test.ts` bzw. `tests/keybr/guided.test.ts`)

| ID | Titel | Setup / Eingabe | Erwartetes Ergebnis | Upstream-Referenz | Art | Prio |
| --- | --- | --- | --- | --- | --- | --- |
| T38 | `TimeToType`-Helfer (falls portiert, Audit F6) | (a) Dead-Key-Folge: `keydown AltRight/AltGraph` @100, `keydown Semicolon/Dead` @200, `keyup Semicolon/Dead` @300, `keyup AltRight` @400, `keydown KeyA` @500, `measure({ timeStamp: 500 })`. (b) `keydown ShiftLeft/Shift` @100, `measure({ timeStamp: 400 })`, `measure({ timeStamp: 500 })` | (a) `300` (Dead-Key-Zeitstempel = Keydown @200, gehaltene Modifikatoren 0, `(500 − 200) / 1`). (b) erster Wert `(400 − 0) / 2 = 200` (ein gehaltener Modifikator), zweiter Wert `100` (Liste nach erster Messung geleert, `(500 − 400) / 1`) | `timetotype.ts`; `inputhandler.test.ts` „handle a composite input“ | UT/UC | mittel |
| T39 | `LessonKeys`-Mutierer | Drei `LessonKey`s (A, B, C) mit confidence 1, 1, 1; `keys.focus(letter1)`; danach `findIncludedKeys()`, `findExcludedKeys()`, `findFocusedKey()`; separat `LessonKeys.includeAll(map, target)` | Nach `focus(A)`: `letters` bleibt `[A,B,C]`; enthalten nur `[A]` mit `isIncluded: true, isFocused: true, isForced: false`; B und C ausgeschlossen, nicht fokussiert; `includeAll` enthält alle drei, keiner im Fokus; `asExcluded()` setzt alle Rollen zurück | `key.test.ts` | UT | mittel |

## 3. Gruppe UI-/Integrationsfälle (Browser oder `bun -e`)

Diese Fälle betreffen `src/components/Trainer.tsx` und die Eingabe-Events. Sie sind keine reinen Engine-Unit-Tests und gehören in einen Browser-Check oder eine kleine Hilfsfunktion, falls der Hauptagent Logik in die Engine zieht.

| ID | Titel | Prüfschritt | Erwartetes Ergebnis | Upstream-Referenz / Audit |
| --- | --- | --- | --- | --- |
| I1 | Auto-Repeat ignorieren | Auf `/trainer` mit leerem Profil eine passende Taste gedrückt halten (z. B. `page.keyboard.down('e')`, 600 ms warten, `up`); alternativ `KeyboardEvent` mit `repeat: true` senden | Nur ein Schritt wird gezählt (`pos === 1`), keine Garbage-/Fehlerhäufung durch Wiederholung; `event.repeat` wird verworfen | Upstream `inputhandler.ts` `handleKeyboard`; Audit B1/F2 |
| I2 | Backspace-Zeitstempel | Korrektes Zeichen tippen, 150 ms warten, Backspace, 100 ms warten, nächstes richtiges Zeichen tippen; gespeichertes Ergebnis/Histogramm oder Instrumentierung prüfen | `timeToType` des nächsten richtigen Zeichens enthält die Zeit vor dem Backspace nicht (nur die ~100 ms seit Backspace); Backspace setzt `lastInputAtRef` | Upstream `timetotype.ts`/`inputhandler.ts`; Audit B8/F6 |
| I3 | Einstellungen mitten in der Lektion | Laufende Lektion starten (2 Zeichen tippen), im Panel `spaceSkipsWords` einschalten, dann im Wort Leertaste drücken; ebenso `stopOnError`/`forgiveErrors` prüfen | Entweder greifen die Eingabe-Flags sofort in der laufenden Lektion (Upstream-Verhalten) oder die Bedienelemente sind bis zur nächsten Lektion deaktiviert und ein Hinweis „gilt ab nächster Lektion“ erscheint. Kein Zustand, in dem die Checkbox aktiv aussieht, aber nicht wirkt | Upstream `toTextInputSettings` pro Ereignis; Audit B11/F3 |
| I4 | Ergebnis nach Skip/Neustart | Gültige Lektion abschließen (z. B. 60–160 ms/Zeichen), dann `Ctrl+→` drücken; dasselbe mit `Esc` nach einem Ergebnis | Das alte Ergebnis ist ausgeblendet oder klar als „vorige Lektion“ beschriftet; `lektion-XX.txt` zählt nach Skip hoch; der neue Text ist sofort tippbar | Audit B10/F4 (im Audit bestätigt: altes Ergebnis blieb sichtbar) |
| I5 | Modifikator-Zeitmessung | `Shift` + Buchstabe (Großbuchstabe) tippen und mit einem Buchstaben ohne Shift vergleichen; Zeitwerte im Histogramm/Ergebnis prüfen | Gehaltener Shift halbiert die gemessene Zeit nur, wenn er zwischen den Eingaben gehalten wurde (Upstream: geteilte Zeit durch `Anzahl Modifikatoren + 1`, nicht nur boolesches Shift) | `timetotype.ts`; Audit B8 |
| I6 | Einfügen, AltGr, tote Tasten | Text in die Seite einfügen (`Ctrl+V`), `AltGr`-Zeichen (z. B. `@`, `€`, `{`) und tote Tasten (z. B. `´` + `e` → `é`) auf `/trainer` testen | Einfügen fügt keine Zeichen in die Lektion ein. AltGr/tote Tasten werden erst mit dem Upstream-Eingabeweg (Prompt 4) unterstützt; bis dahin klar als offener Punkt führen, nicht als Fehler der Engine-Tests | Upstream `inputhandler.ts`; Audit B7/F14 |
| I7 | Fokus in jedem Wort (deutsch) | Mit `bun -e` oder Browser 20 Lektionen mit deutschem Profil generieren (verschiedene Seeds, Fokus z. B. `ü` oder `ß` nach Freischaltung) | Jedes Wort enthält den Fokusbuchstaben (klein geschrieben); Groß-/Kleinschreibung und Satzzeichen verändern das nicht; keine leeren Wörter, keine doppelten Leerzeichen | `guided.test.ts`, lokale End-to-End-Tests; Audit F1/F7 |

## 4. Empfehlung: Welche 10 Tests zuerst?

1. **T6** – Normalisierung typografischer Zeichen (`replaceMap`): schließt Audit F5 und ist Voraussetzung für eigene Texte.
2. **T10** – LCG mit `mark`/`reset` und bekannter Folge: schließt Audit F7 ab und macht Lektionen reproduzierbar.
3. **T27** – `parseProgress` verwirft ungültige Werte: schließt Audit F11/D10.
4. **T28** – `recoverResults`: Upstream-Verhalten für kaputte Ergebnissesammlungen; kleine Funktion, klarer Test.
5. **T2** – Abschluss mit exakten Steps, Chars und Stats: sichert die TextInput-Zustandsmaschine vollständig ab.
6. **T3** – Garbage-Grenze 10: bisher ungetesteter Randfall mit sichtbarer Wirkung.
7. **T4** (zusammen mit **T5**) – Backspace-/`clearWord`-Semantik inklusive „Backspace setzt `hasTypo`“: hält die Keybr-Treue fest und verhindert eine versehentliche Änderung des D2-Verhaltens.
8. **T24** – KeyStats-Probendetails und `bestTimeToType`: sichert die Konfidenz-Bestwert-Logik, auf der Fokus und Freischaltung beruhen.
9. **T17** und **T18** – deterministische Lektion sowie Länge/`repeatWords`: schließt die Lücke bei der Lektionserzeugung.
10. **T21** und **T22** – Validierungsgrenzen von Histogramm und Result: schützt die Profilqualität.

Danach je nach Umsetzung: **T15** (Fokusmaß, auch für die Anzeige-Konsistenz F15), **T31/T33** (Zahlen/eigener Text, falls Prompt 2 diese Engine-Teile ergänzt), **T36** (tote Tasten), **T38** (TimeToType) und die UI-Fälle **I1–I4**.

## 5. Umsetzungsstand und Korrekturen (21.12.2026)

Nach der Upstream-Prüfung bei der Umsetzung sind einige Erwartungen des Katalogs korrigiert. Diese Punkte wurden direkt gegen den Upstream-Code geprüft, nicht geraten:

| Katalog | Korrektur | Beleg |
| --- | --- | --- |
| T18 `repeatWords: 3`, `'abcd'` | **25 Wörter, 124 Zeichen** (nicht 27/134). `generateFragment` liefert sofort zurück, sobald `wordsLength >= length` – auch innerhalb der Wiederholungsschleife. | Upstream `packages/keybr-lesson/lib/text/fragment.ts`; Test `lessons.test.ts` |
| T26 `repeatWords` | **Keine Rundung:** 1.9 → 1.9, 2.4 → 2.4, 2.6 → 2.6; nur Klemmen auf 1…10. `NaN` fällt lokal bewusst auf das Minimum. | Upstream `keybr-settings/lib/props.ts` (clamp); Test `lessons.test.ts` |
| T31 `Letter.programming` | **32 Einträge** (nicht 33); Inhalte und Frequenzen 1:1. `NumbersLesson` lokal `(settings, optional model)`; der Aufruf mit `germanModel()` funktioniert. | Upstream `keybr-phonetic-model/lib/letter.ts`, `keybr-lesson/lib/numbers.ts`; Test `numbers.test.ts` |
| T39 `LessonKeys.focus` | `LessonKey.from` startet ausgeschlossen; `focus(A)` macht nur A enthalten+fokussiert, B/C bleiben ausgeschlossen. | Upstream `keybr-lesson/lib/key.ts`; Test `lessons.test.ts` |
| T9 `lines` | Lokal nicht portiert (String-/`Char`-Modell); `reset()`, `onStep` und `remaining` sind umgesetzt und getestet. | `textinput.ts`; Test `textinput.test.ts` |
| T27 `NaN`-Probe | JSON kennt kein `NaN` (`JSON.stringify` erzeugt `null`); der Test verwendet `null`, der Parser verwirft den Wert. | Test `progress.test.ts` |
| T37 neue Settings | Nur `numbersBenford` (Default `true`) ist umgesetzt; `dailyGoal` → Prompt 3, `lessonType` → Prompt 4. | Test `progress.test.ts`, `lessons.test.ts` |

### Umgesetzte Testfälle

- **TextInput (`tests/keybr/textinput.test.ts`):** T1–T9 sowie E9 (`applySettings`). T6 enthält zusätzlich die direkten `replace`-Tabellenwerte. T9 ohne `lines`.
- **RNG/Sampling (`tests/keybr/rand.test.ts`, neu):** T10–T13 plus geteilter `lessonRng`-Stream.
- **TimeToType (`tests/keybr/timetotype.test.ts`, neu):** T38 mit Dead-Key-Zeitstempel, Shift-Halbierung, Reset nach jeder Messung (auch Backspace-Nachbildung) und ungültigen Events.
- **Zahlen/Ziffern (`tests/keybr/numbers.test.ts`, neu):** T31 (exakte Benford-Strings mit `LCG(123)`), T32 (Invarianten über 200 Seeds), `Letter.digits`/`specials`/`programming`/`codePointOrder`.
- **Guided/Engine (`tests/keybr/lessons.test.ts`, neu):** T14, T15, T16, T17, T18, T19, T20, T35, T39, E7/T26, T37 (`numbersBenford`). Bestehende `guided.test.ts` und `words.test.ts` bleiben unverändert.
- **Trainer-Helfer (`tests/keybr/trainer-logic.test.ts`, neu):** E1 (`isRepeatEvent`), E8 (`lessonTransition` für Finish/Skip/Restart/Start/Reset), E10 (`charAtCodePoint` mit Emoji).
- **Profil (`tests/keybr/progress.test.ts`):** T27, T29, T37 (`numbersBenford`), E2/F1 (Cache pro Settings, Eviction, neue Keys nach Ergebnis).
- **Statistik (`tests/keybr/stats.test.ts`):** T21, T22, T23, T28 (`recoverResults`).
- **KeyStats (`tests/keybr/keystats.test.ts`):** T24 (Probendetails, `bestTimeToType` bleibt Minimum).

**Stand:** 105 Tests in 12 Dateien, 0 Fehler, 32.112 `expect()`-Aufrufe. Keine bestehende Assertion wurde abgeschwächt; `summary.test.ts` blieb unverändert.

### Offene Katalogpunkte

- **Prompt 4:** T33/T34 (`CustomTextLesson`, `filterText`, `DE_LANGUAGE.lowerCase/includes/test`), T36 (tote Tasten im DE-Layout), `NumbersLesson`-UI, `wordSequence`-UI, `TextInput.lines`, vollständiger InputHandler (I2/I5/I6 im Browser).
- **Prompt 3:** T30 (`layout`/`textType` in `Result`, JSON), `dailyGoal`/LearningRate/ResultGroups.
- **Browserprüfung (21.12.2026):** I1 (gehaltene Taste → nur ein Zeichen), I3 (Einstellungen mitten in der Lektion: Übersicht bleibt eingefroren, `spaceSkipsWords` greift sofort), I4 (Finish → Ergebnis bleibt, Datei `lektion-02.txt`; Skip → Ergebnis weg, `lektion-03.txt`; Esc → Datei bleibt `lektion-03.txt`), keine Konsolenfehler. I2/I5 sind durch die TimeToType-Unit-Tests abgedeckt; I6 bleibt bewusst Prompt 4.
