# Keybr-Diff – Upstream-Abgleich der Engine

- **Datum:** 21.12.2026
- **Prüfer:** Subagent 1 (Upstream-Vergleich), nur lesend; einzige Schreibdatei: `docs/keybr-diff.md`.
- **Upstream-Stand:** [aradzie/keybr.com](https://github.com/aradzie/keybr.com), `master`, HEAD `05a37bc5265f65ff538c59c613db29442f345d51` (2026-09-28, „add armenian language and layout (#617)“). Per GitHub-API am 21.12.2026 geprüft: Dieser Commit ist weiterhin der aktuelle HEAD. Alle Upstream-Dateien wurden über `raw.githubusercontent.com` gelesen.
- **Lokale Grundlage:** `src/lib/keybr/*.ts`, `src/lib/keybr/data/*.ts` (nur Format/Umfang), `src/lib/keybrProgress.ts`, `src/components/Trainer.tsx` (nur Engine-steuernde Stellen), `tests/keybr/*.ts` (als Kontext), `LICENSE`, `README.md`, `package.json`; dazu `docs/audit.md`, `docs/audit/keybr.md`, `docs/status.md`.
- **Methode:** Funktion-für-Funktion-Vergleich gegen die Upstream-Quellen; bekannte Audit-Befunde (F1, F2, F3, F4, F5, F6, F7, F11, F14, F15; B6–B13) am Code und mit `bun -e` nachgeprüft. Keine Code-Änderungen.
- **Status:** `Fehler` = echte Abweichung mit Fehlverhalten, `bewusste Anpassung` = gewollte Eingrenzung/Vereinfachung (dokumentiert), `offen` = fehlende Mechanik/API für spätere Prompts. In den Tabellen stehen nur Funktionen mit Abweichung; alle nicht genannten Funktionen einer Datei sind verhaltensgleich (1:1) und werden je Datei ausdrücklich aufgeführt.
- **Nachtrag 21.12.2026:** Die Tabellen in Abschnitt 2–4 sind der Prüfstand vor der Umsetzung. Der aktuelle Status nach Prompt 2 (erledigt, verbleibend, Abweichungen zum Testkatalog) steht in **Abschnitt 6**.

## 1. Kurzfazit

- **Kernlogik ist 1:1:** `GuidedLesson.update` (Buchstabenauswahl, Freischaltung, Fokus), `LessonKey`/`LessonKeys`, `Histogram`, `makeStats`, `validateSample`, `KeyStats`-Glättung, `SummaryStats`, `Word`/`Dictionary`, `Filter`, `PhoneticModel.nextWord`, `TransitionTable.load` und die `TextInput`-Zustandsmaschine (inkl. `clearChar`/`clearWord`/Verzeihen/Wort-Skip) stimmen mit Upstream überein.
- **Echte Fehler:** 10 Stellen (2 P1, 8 P2), Details in Abschnitt 3. Schwerpunkte: Auto-Repeat, `prepareLesson`-Performance, Eingabe-Normalisierung, RNG-Stream, Validierung gespeicherter Ergebnisse, Zeitmessung, zwei Settings-/Ergebnis-Details im Trainer, `repeatWords`-Rundung und UTF-16-Index im Trainer.
- **Fehlende, jetzt sinnvoll ergänzbare Mechanik (Engine-only):** `Letter.digits`/`specials`/`programming`, `wordSequence`, `NumbersLesson` (Zahlen mit Benford), `randomSamples`, `recoverResults`, `LCG.mark/reset`, `TimeToType`, `TextInput.reset()/onStep`.
- **Größere Lücken (bewusst Prompt 3/4):** Lektionstypen `custom`/`wordlist`/`books`/`code`, `filterText`/Unicode-`expand`, tote Tasten im DE-Layout, vollständiger `InputHandler` (AltGr, IME, Einfügen), Tagesziel (`dailyGoal`), Lernrate/Prognose, `ResultGroups`/Streaks.
- **Lizenz:** Upstream ist AGPL-3.0; lokale `LICENSE` ist byte-identisch. Übernommener/portierter Code braucht Copyright-, Quellen- und Änderungshinweis; für Netznutzung zusätzlich Quellcodeangebot (F39/Prompt 9).

## 2. Abgleich je Datei und Funktion

### 2.1 `src/lib/keybr/textinput.ts`

| Bereich | Funktion | Lokal (Datei:Zeile) | Upstream (Datei) | Abweichung | Auswirkung | Fix-Vorschlag | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TextInput | Typ/API: `StyledText`, `Char.cls`, `onInput`-Signatur | `textinput.ts:13-16, 43-64, 95-111` | `packages/keybr-textinput/lib/textinput.ts`, `chars.ts` | Lokal `text: string`, `Char` ohne `cls`, `lines`/`remaining` fehlen, `onInput` mit Positionsargumenten statt Objekt | Keine für die aktuelle UI; Test- und Portabilitätsunterschied | Als bewusste Vereinfachung dokumentieren; bei Bedarf Objekt-Signatur oder Overload anbieten | bewusste Anpassung |
| TextInput | `appendChar`: Normalisierung erwarteter Zeichen | `textinput.ts:146-150, 281-283` | `textinput.ts` (`appendChar`), `keybr-keyboard/lib/filter.ts` (`filterText.normalize`), `keybr-unicode/lib/normalize.ts` (`replaceMap`) | Lokal `normalize(expected) === normalize(codePoint)` mit NFC; Upstream `expected === codePoint \|\| filterText.normalize(expected) === codePoint` mit `replaceMap` (¡→!, «»“”„‟‹›→", ‘’→', ‐‑‒–—→-, ¿→?) | Upstream-Testfälle schlagen lokal fehl (mit `bun -e` bestätigt: `‘’`/`''`, `“”`/`""`, `«»`/`""`, `¿?¡!`/`??!!` alle `Failed`). Für den geführten deutschen Text heute unsichtbar, für eigene Texte/Buchtexte ein Fehler | `replaceMap` (nur diese 5 Gruppen) als `replaceCodePoint`/`normalizeInput` portieren und in `appendChar` exakt wie Upstream verwenden; Upstream-Testfälle übernehmen | Fehler |
| TextInput | `reset()`, `onStep`, `lines`, `remaining` | `textinput.ts:43-93` | `textinput.ts` (`reset`, `onStep`, Getter) | Nicht portiert; `steps` liefert eine Kopie statt der internen Liste | Keine für die aktuelle UI; `reset()` erleichtert 1:1-Tests und Neustart | `reset()` und optionalen `onStep`-Callback nachrüsten; `steps`-Kopie belassen oder Referenz wie Upstream | offen |

**Ohne Abweichung (1:1):** `clearChar` (setzt wie Upstream `#typo = true`), `clearWord`, `#skipWord`, `#handleReplacedCharacter`, `#handleSkippedCharacter`, `#update`, `#addStep`, `completed`/`pos`/`length`/`at`/`chars`/`hasTypo`, `appendLineBreak` (→ Leerzeichen). Der Audit-Befund D2 (Backspace + nächstes richtiges Zeichen = Fehler) ist Upstream-identisch und kein Fehler.

### 2.2 `src/lib/keybr/stats.ts`

| Bereich | Funktion | Lokal (Datei:Zeile) | Upstream (Datei) | Abweichung | Auswirkung | Fix-Vorschlag | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Result | Felder `layout`, `textType`, `fromStats`-Signatur, `toJSON` | `stats.ts:182-239` (bes. `191-193, 200-205`) | `packages/keybr-result/lib/result.ts` | Lokal fehlen `layout` und `textType`; `fromStats(timeStamp, stats)` statt `fromStats(layout, textType, timeStamp, stats)`; kein `toJSON` | Bei nur einem Layout (Deutsch) keine Lernwirkung; Gruppierung nach Layout-Familie/Texttyp (Upstream `Lesson.filter`, `ResultGroups`) nicht möglich | Für Prompt 3/4 optionale Felder `layout`/`textType` (Default `de`/`guided`) vorsehen; `toJSON` erst mit Export (Prompt 3) | bewusste Anpassung |
| Result | `recoverResults` | fehlt (siehe `stats.ts:182-239`) | `packages/keybr-result/lib/recover.ts` | Upstream filtert ungültige Proben mit `validateSample`, baut ein neues `Result` und prüft `validate()` | Ungültige/alte Speicherdaten werden nicht repariert (siehe `keybrProgress.ts`) | `recoverResults` 1:1 portieren und beim Laden/Validieren nutzen | Fehler |

**Ohne Abweichung (1:1):** `Histogram` (Konstruktor, `complexity`, `has`, `get`, `validate`, `from`), `validateSample` (40–12000 ms), `makeStats` (erster Schritt startet Timer, Histogramm ab `steps.slice(1)`), `countErrors`, `computeSpeed`, `timeToSpeed`, `speedToTime`, `Result.validate`/Score-Formel.

### 2.3 `src/lib/keybr/keystats.ts`

| Bereich | Funktion | Lokal (Datei:Zeile) | Upstream (Datei) | Abweichung | Auswirkung | Fix-Vorschlag | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Glättung | `makeFilter` | `keystats.ts:41-53` | `packages/keybr-math/lib/filter.ts` (`makeFilter`) | Inline statt `@keybr/math`-Modul; `n`-Getter fehlt | Verhalten gleich (α = 0,1; erster Wert ungefiltert) | Beibehalten; bei Portierung der Lernrate (Prompt 3) `makeFilter` in ein Mathematik-Modul ziehen | bewusste Anpassung |

**Ohne Abweichung (1:1):** `makeKeyStatsMap`, `MutableKeyStatsMap` (`append`, `copy`, Getter, Iterator), `MutableKeyStats` (`append`, `timeToType`, `bestTimeToType`, `samples`, `copy`), `KeySample`/`KeyStats`/`KeyStatsMap`-Typen.

### 2.4 `src/lib/keybr/summary.ts` und `src/lib/keybr/key.ts`

**Keine Abweichung (1:1), keine Korrektur nötig:** `summary.ts` (`MutableMetric`, `MutableSummaryStats`, `makeSummaryStats`, Getter, `delta`/`min`/`max`/`avg`) und `key.ts` (`LessonKey`, `LessonKey.from`, `asIncluded`/`asExcluded`/`asForced`/`asFocused`, `LessonKeys.includeAll`, `findIncludedKeys`/`findExcludedKeys`/`findFocusedKey`, `include`/`exclude`/`force`/`focus`/`find`, `Object.freeze`) stimmen mit Upstream überein.

### 2.5 `src/lib/keybr/guided.ts`

| Bereich | Funktion | Lokal (Datei:Zeile) | Upstream (Datei) | Abweichung | Auswirkung | Fix-Vorschlag | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GuidedLesson | Konstruktor | `guided.ts:31-45` | `packages/keybr-lesson/lib/guided.ts` (Konstruktor), `lesson.ts` | Upstream `(settings, keyboard, model, wordList)`; lokal `(settings, model = germanModel(), wordList = WORDS_DE, codePoints = germanCodePoints(), language = DE_LANGUAGE)`; keine `Keyboard`-Klasse, kein `Lesson.rng` | Keine für Deutsch/geführten Modus; bequem für Tests | Beibehalten; bei Layout-Wahl (später) `codePoints`/`model` austauschbar halten | bewusste Anpassung |
| GuidedLesson | `update` (Buchstabenauswahl, Freischaltung, Fokus) | `guided.ts:57-119` | `guided.ts` (`update`) | Nur Signatur: `KeybrSettings` statt `Settings`-Objekt. Algorithmus identisch: Mindestgröße 6, `maxSize`, `force`, `bestConfidence >= 1`, `recoverKeys`-Zweig, Fokus `recoverKeys ? confidence : bestConfidence`, Filter `< 1`, Sortierung aufsteigend | Keine | — | bewusste Anpassung |
| GuidedLesson | `generate`: Standard-RNG | `guided.ts:121` | `guided.ts` (`generate`), `lesson.ts` (`static rng = LCG(Date.now())`) | Lokal `rng: RNG = Math.random`; Upstream `Lesson.rng` (LCG-Stream) und `rng` als Pflichtparameter | Lektionen sind nicht über einen Seed reproduzierbar; `AlgorithmSection` nutzt `LCG`, der Trainer nicht | `generate(lessonKeys, rng = defaultRng)` mit modulweitem `LCG(Date.now())` oder `Lesson`-RNG; `LCG` um `mark`/`reset` erweitern (siehe `rand.ts`) | Fehler |
| GuidedLesson | `generate`: Aufruf von `generateFragment` | `guided.ts:137` | `guided.ts` (`generate`) | Lokal `generateFragment(this.settings, words)`; Upstream `generateFragment(this.settings, words, { repeatWords: settings.get(lessonProps.repeatWords) })` | Für Guided gleich; bei künftigen Custom-/Book-Lektionen würde `repeatWords` fälschlich angewendet | Mit Portierung von Custom/Books auf Upstream-Signatur mit drittem Parameter umstellen | bewusste Anpassung |
| GuidedLesson | `#getLetters`, `#makeWordGenerator` | `guided.ts:140-169` | `guided.ts` | Keine (Frequenz-/Tastaturreihenfolge, Wörterbuch bis 1000, Auffüllen auf 15 mit Pseudowörtern, `'?'`-Fallback identisch) | — | — | 1:1 (nur settings-Zugriff) |
| Lesson-Basis | `filter(results)` nach Layout-Familie, statisches `rng` | fehlt | `lesson.ts` | Nicht portiert | Keine bei einem Layout; für `ResultGroups`/mehrere Layouts nötig | Mit `layout`/`textType` in Prompt 3/4 nachziehen | offen |

### 2.6 `src/lib/keybr/words.ts`

| Bereich | Funktion | Lokal (Datei:Zeile) | Upstream (Datei) | Abweichung | Auswirkung | Fix-Vorschlag | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Wörter | `wordSequence` | fehlt (Datei endet bei `generateFragment`, `words.ts:116-134`) | `packages/keybr-lesson/lib/text/words.ts` (`wordSequence`) | Upstream liefert Wörter der Reihe nach mit `cursor.wordIndex` und Wrap-around | Fehlt für eigene Texte/Buchtexte (Prompt 4) | 1:1 portieren (kleine reine Funktion) und mit Cursor-/Wrap-Test absichern | offen |
| Fragment | `generateFragment` | `words.ts:116-134` | `packages/keybr-lesson/lib/text/fragment.ts` | Lokal liest `settings.repeatWords`; Upstream dritter Parameter `{ repeatWords = 1 }` (Guided/WordList übergeben ihn, Custom/Books nicht) | Heute nur Guided → gleich; bei Custom/Books weicht die Wortwiederholung ab | Signatur auf `(settings, nextWord, { repeatWords = 1 } = {})` umstellen; Guided/WordList übergeben `settings.repeatWords` | bewusste Anpassung |

**Ohne Abweichung (1:1):** `phoneticWords`, `randomWords`, `uniqueWords`, `mangledWords` (alle neun Satzzeichen inkl. Bindestrich-Kompositum), Länge 100–200 Zeichen, `'?'`-Fallback. Lektionslänge (`length`, 100–200 Zeichen) und `repeatWords` (1–10) sind vorhanden und getestet; eine zeitbasierte Lektionsdauer gibt es bei Upstream nicht (Tagesziel `dailyGoal` in Minuten → Prompt 3).

### 2.7 `src/lib/keybr/letter.ts`, `filter.ts`, `dictionary.ts`

| Bereich | Funktion | Lokal (Datei:Zeile) | Upstream (Datei) | Abweichung | Auswirkung | Fix-Vorschlag | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Letter | `digits`, `specials`, `programming`, `codePointOrder` | fehlen (`letter.ts:1-66`) | `packages/keybr-phonetic-model/lib/letter.ts` | Upstream-Namespace enthält Ziffern (Benford-Gewichte 1→0,301 … 9→0,046, 0→0), Sonderzeichen, Programmierzeichen und `codePointOrder` | `NumbersLesson` und spätere Modi fehlen dadurch; aktueller geführter Modus nicht betroffen | Konstanten 1:1 ergänzen (Daten, Lizenzkopf); `digits` für `NumbersLesson` nötig | offen |
| Letter-API | freie Funktionen statt Namespace | `letter.ts:22-66` | `letter.ts` (`Letter.toLetter`, `.punctuators`, `.frequencyOrder`, …) | Lokal `PUNCTUATORS`, `toLetter`, `frequencyOrder`, `weightedFrequencyOrder`, `restrictLetters`, `normalizeLetters` als Exporte; `PUNCTUATORS` als Array statt `readonly`-Namespace-Konstante | Verhalten gleich | Beibehalten; optional Namespace-Aliase für 1:1-Importe | bewusste Anpassung |
| Dictionary | `WordList`-Typ | `dictionary.ts:9, 61-67` | `packages/keybr-lesson/lib/dictionary.ts`, `@keybr/content` | Lokal `readonly string[]` statt `WordList` | Keine | Beibehalten | bewusste Anpassung |

**Ohne Abweichung (1:1):** `Letter`-Klasse, `PUNCTUATORS`-Werte, `frequencyOrder`, `weightedFrequencyOrder`, `restrictLetters`, `normalizeLetters`; `filter.ts` (`Filter`, Fehlerfälle, `includes`); `dictionary.ts` (`Dictionary`, `Word`, `find`, `filterWordList`, Indexaufbau, Duplikatprüfung).

### 2.8 `src/lib/keybr/phoneticmodel.ts` und `transitiontable.ts`

| Bereich | Funktion | Lokal (Datei:Zeile) | Upstream (Datei) | Abweichung | Auswirkung | Fix-Vorschlag | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PhoneticModel | `ngram1()`, `ngram2()` | fehlen (`phoneticmodel.ts:15-35`) | `packages/keybr-phonetic-model/lib/phoneticmodel.ts` (`ngram1`, `ngram2`, `restrict`-Delegation) | Upstream bietet 1-/2-Gramm-Häufigkeiten für Analyse/Profil | Keine für die Wortgenerierung; für Profil/Analyse (Prompt 3) nötig | Mit `Ngram1`/`Ngram2` und `TransitionTable.toNgram1/2` in Prompt 3/4 portieren | offen |
| TransitionTable | `compress()`, `Writer`, `Chain.entryIndex/codePoint`, `order`-Getter | fehlen (`transitiontable.ts:75-151`) | `transitiontable.ts` | Modell wird nur gelesen; Schreiben/Komprimieren und einige Ketten-Helfer fehlen | Keine zur Laufzeit (Modell eingebettet) | Beibehalten (nur Lesen); bei Bedarf später ergänzen | bewusste Anpassung |
| TransitionTable | `letters(letterName)`-Signatur | `transitiontable.ts:138-150` | `transitiontable.ts` (`letters({ letterName })`) | Lokal Funktion statt Language-Objekt | Verhalten gleich | Beibehalten | bewusste Anpassung |

**Ohne Abweichung (1:1):** `PhoneticModel.restrict` (für `nextWord`), `makePhoneticModel`/`nextWord` (Prefix-Auswahl, Retry max. 5, Mindestlänge 3, Space-Boost 1,3^Länge, Maximal-Länge 10, Filter), `Prefix.matches`, `PrefixList` (Schleife `for n = new Set(word).size` ist verhaltensgleich zu `for of new Set(word)`), `TransitionTable.load` (Signatur `keybr.com`, Order 4, 31 Zeichen, 54.586 Bytes, alle Fehlerprüfungen inkl. „trailing bytes“).

### 2.9 `src/lib/keybr/rand.ts`

| Bereich | Funktion | Lokal (Datei:Zeile) | Upstream (Datei) | Abweichung | Auswirkung | Fix-Vorschlag | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| RNG | `LCG`: `mark`/`reset`, `RNGStream`-Typ | `rand.ts:38-47`, `types.ts:3-4` | `packages/keybr-rand/lib/rng/lcg.ts` (`RNGStream<Mark>`) | Lokal reine Funktion ohne `mark`/`reset`; Upstream-Stream kann Zustand merken/zurücksetzen | Keine Reproduktion von Zufallsfolgen; `Lesson.rng` nicht abbildbar (F7) | `RNGStream`-Typ (`RNG & { mark(); reset(mark) }`) und `mark`/`reset` wie Upstream ergänzen | Fehler |
| RNG | `randomSamples` | fehlt (`rand.ts:1-47`) | `packages/keybr-rand/lib/sample.ts` (`randomSamples`) | Upstream zieht `size` eindeutige Elemente ohne Zurücklegen | Wird für den aktuellen Lektionsfluss nicht gebraucht | Kleine Funktion 1:1 ergänzen (nützlich für Tests/Auswahl) | offen |

**Ohne Abweichung (1:1):** `randomSample` (Fehler bei leerer Liste), `weightedRandomSample` (Summe, `roll <= w`, Fehlerfall), LCG-Konstanten `a=0x41c64e6d`, `c=0x00003039`, `m=0x80000000`, Seed-Mischung `seed ^ 0x3fc28cf6`, Rückgabe `x / m`.

### 2.10 `src/lib/keybr/settings.ts`

| Bereich | Funktion | Lokal (Datei:Zeile) | Upstream (Datei) | Abweichung | Auswirkung | Fix-Vorschlag | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Settings | `makeSettings`: `repeatWords` | `settings.ts:59` | `packages/keybr-lesson/lib/settings.ts` (`repeatWords`), `packages/keybr-settings/lib/props.ts` (`numberProp`) | Lokal `Math.round(clamp(..., 1, 10))`; Upstream klemmt nur, ohne Rundung (mit `bun -e` bestätigt: lokal 1,9 → 2; Upstream 1,9 → 1,9 und `generateFragment` wiederholt dann effektiv 1-mal) | Nur bei nicht-ganzzahligen Werten (UI liefert ganze Zahlen); gespeicherte/importierte Werte können abweichen | `Math.round` entfernen und nur klemmen; Test mit 1,9/2,4 | Fehler |
| Settings | `makeSettings`: nicht-endliche Werte | `settings.ts:46-47` | `props.ts` (`clamp`) | Lokal fallen `NaN`/`Infinity` auf das Minimum; Upstream gibt `NaN` weiter | Lokal robuster; UI liefert endliche Werte | Beibehalten und dokumentieren | bewusste Anpassung |
| Settings | fehlende Props | `settings.ts:4-29` | `keybr-lesson/lib/settings.ts`, `textinput/lib/settings.ts` | Es fehlen `type`, `wordList.{wordListSize,longWordsOnly}`, `books.*`, `customText.*`, `numbers.benford`, `code.*`, `dailyGoal`, `textDisplay.*` | Heute nur geführter Modus; `dailyGoal` → Prompt 3, Modi → Prompt 4, `textDisplay` → spätere UI | Props schrittweise mit den zugehörigen Mechanics ergänzen (`numbers.benford` mit `NumbersLesson`) | offen |

**Ohne Abweichung (1:1):** vorhandene Props, Defaults und Grenzen (`targetSpeed 175` [75, 750], `alphabetSize 0` [0, 1], `recoverKeys false`, `naturalWords true`, `keyboardOrder false`, `capitals`/`punctuators 0` [0, 1], `repeatWords 1` [1, 10], `length 0` [0, 1], `stopOnError true`, `forgiveErrors true`, `spaceSkipsWords false`); `Target.confidence` (Fehler bei 0/nicht-endlich).

### 2.11 `src/lib/keybr/german.ts` und `layout-de.ts`

| Bereich | Funktion | Lokal (Datei:Zeile) | Upstream (Datei) | Abweichung | Auswirkung | Fix-Vorschlag | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sprache | `DE_LANGUAGE`: `lowerCase`, `includes`, `test` | `german.ts:15-24` | `packages/keybr-keyboard/lib/language.ts` (`Language.DE`) | Lokal nur `id`, `capitalCase`, `letterName`; Upstream zusätzlich `lowerCase`, `upperCase`, `includes(codePoint)` (Latin-Bereiche), `test(text)` | `CustomTextLesson`/`BooksLesson` brauchen `lowerCase`/`includes`; geführter Modus nicht betroffen | Methoden bei Portierung von `customtext.ts`/`books.ts` ergänzen (Prompt 4) | offen |
| Layout | tote Tasten im DE-Layout (`Backquote` ^, `Equal` ´/`) | `layout-de.ts:1-24`, `german.ts:33-62` | `packages/keybr-keyboard/lib/layout/de_de.ts`, `lib/keyboard.ts` (`getCodePoints({dead:true})`) | Lokal sind tote Tasten weggelassen (Kommentar Z. 2–4; leere Zelle `''` in `TOP_KEYS`); Upstream erzeugt zusätzlich Dead-Key-Kombinationen (z. B. â, ê, î, ô, û, á, é, í, ó, ú, à, è, ì, ò, ù) | `germanCodePoints()` enthält diese Zeichen nicht; keine Auswirkung auf das deutsche Modellalphabet oder den geführten Text; relevant für eigene Texte und Eingabe | Tote Tasten/Kombinationen als Engine-Daten ergänzen (mit `combineDiacritic`-Logik) und `DE_LANGUAGE` erweitern; Eingabewege in Prompt 4 | offen |
| Daten | Layout-Darstellung | `layout-de.ts:7-24` | `de_de.ts` (`CharacterDict`) | Lokal drei Zeichenlisten (`DE_DE_ROWS`) statt Tasten-Dictionary mit Key-IDs; Nicht-Dead-Zeichen und Zeilenreihen stimmen überein | Keine für Gewichte/Frequenz; Tastaturanzeige separat in `TypingKeyboard.tsx` | Beibehalten; bei Dead Keys erweitern | bewusste Anpassung |
| Daten | Caches `germanCodePoints()`, `germanModel()` | `german.ts:27, 64-81` | `lib/keyboard.ts`, Loader | Lokal einmalig erzeugt/decodiert und gecacht; Upstream bezieht Keyboard/Modell von außen | Keine; schnellerer Start | Beibehalten | bewusste Anpassung |

**Ohne Abweichung (1:1):** `DE_ALPHABET` (30 Zeichen `aäbcdefghijklmnoöpqrstuüvwxyzß`), `capitalCase` (erster Buchstabe groß, Rest klein), `letterName` (ß → ẞ), Zeichen und Gewichte des Layouts ohne Dead Keys (Grundreihe 1, obere Reihen 2, Rest 1000), `germanCodePoints().size`/`has`/`weight`/Iterator.

### 2.12 `src/lib/keybrProgress.ts`

| Bereich | Funktion | Lokal (Datei:Zeile) | Upstream (Datei) | Abweichung | Auswirkung | Fix-Vorschlag | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Profil | Speicherformat, Schlüssel, Version, Limit | `keybrProgress.ts:20-47, 57-65` | `keybr-result/lib/result.ts`, Profilseiten | Eigenes Format (`tipp10-keybr-v2`, flache Settings, `lessons`, `bestWpm`, max. 500 Ergebnisse, keine `layout`/`textType`-Felder) | Gewollt; begrenzt Auswertungen auf 500 Ergebnisse | Beibehalten; bei Export/Statistik (Prompt 3) Grenze dokumentieren/konfigurierbar machen | bewusste Anpassung |
| Laden | `parseSample`, `parseStoredResult`, `parseProgress` | `keybrProgress.ts:80-109, 134-157` | `packages/keybr-result/lib/recover.ts`, `lib/result.ts`, `textinput/lib/histogram.ts` | Lokal werden beliebige endliche Zahlen akzeptiert (negative/gebrochene `hitCount`, `timeToType` 20 ms, leere Histogramme, `lessons` 1,5). Nachgeprüft mit `bun -e`: `parseProgress` liefert 1 Ergebnis mit `hitCount: -5`, `timeToType: 20`, `lessons: 1.5`. Upstream filtert ungültige Proben (`validateSample`) und validiert `Result` (`recoverResults`) | Manipulierte/ältere Daten erzeugen zu hohe Konfidenz und schalten Buchstaben fälschlich frei (F11) | `recoverResults` portieren; beim Parsen nichtnegative ganze Zahlen erzwingen, Histogramm-Proben mit `validateSample` filtern, Ergebnis mit `Result.validate()` prüfen und sonst verwerfen; Tests mit kaputten Daten | Fehler |
| Laden | `parseSettings`, `loadProgress`, `saveProgress`, `updateSettings` | `keybrProgress.ts:115-184` | `keybr-settings`, `toTextInputSettings` | Lokales Schema mit Defaults/Klemmen; `try/catch` um `localStorage`; entfernt Alt-Schlüssel `tipp10-progress-v1` | Verhalten sicher; keine Abweichung in den Werten für gültige Eingaben | Beibehalten | bewusste Anpassung |
| Profil | `storedToResult`, `resultToStored`, `recentLessons`, `progressSummary`, `makeLessonStats` | `keybrProgress.ts:186-239` | `keystats.ts`, `summarystats.ts`, UI-Hilfen | Eigene UI-Hilfsfunktionen; Rekonstruktion ohne `layout`/`textType`; Mathematik identisch | Keine | Beibehalten | bewusste Anpassung |
| Lektion | `prepareLesson` | `keybrProgress.ts:241-253`; `guided.ts:31-45` | `keybr-lesson/lib/lesson.ts` (Lesson wird gehalten) | Jeder Aufruf erzeugt `new GuidedLesson(settings)`: filtert 10.000 Wörter und indiziert das Wörterbuch neu (gemessen ca. 34–37 ms/Aufruf). Aufrufe u. a. `Trainer.tsx:173-182, 214, 267, 304`, `App.tsx` (Lernpfad), `AlgorithmSection.tsx` | Ca. 130–165 ms Hauptthread-Blockade pro Lektionsende, ca. 100 ms pro Slider-Schritt (F1, P1) | `GuidedLesson` (bzw. Wörterbuch/Modellfilter) pro Einstellungssatz in `keybrProgress.ts` cachen (begrenzte Map); Tests: gleiche Instanz bei gleichen Settings, neue bei geänderten Settings, Ergebnis weiterhin korrekt | Fehler |
| Profil | `recordResult` | `keybrProgress.ts:255-267` | `result.ts` (`validate`), Profil-Persistenz | Validiert wie Upstream, speichert eigenes Format, zählt jede beendete Lektion, `bestWpm` in WPM | Keine | Beibehalten | bewusste Anpassung |
| Profil | Preset-Konstanten `TARGET_WPM_STEPS`, `CAPITAL_STEPS`, `PUNCTUATOR_STEPS` | `keybrProgress.ts:27-29` | — | Werden nirgends verwendet (F12) | Toter Code; Regler nutzen freie Bereiche | In Prompt 3 für Presets nutzen oder entfernen | offen |
| Profil | Tagesziel, Lernrate, Ergebnisgruppen | fehlen | `dailygoal.ts`, `learningrate.ts`, `learningsession.ts`, `group.ts`, `dailystats.ts`, `accuracy.ts` | Nicht portiert | Kein Tagesziel, keine Prognose, keine Streaks/Diagramme (F9, F10) | In Prompt 3 mit `DailyGoal`, `LearningRate`, `ResultGroups` nachziehen | offen (Prompt 3) |

### 2.13 `src/components/Trainer.tsx` (nur Engine-steuernde Stellen)

| Bereich | Funktion | Lokal (Datei:Zeile) | Upstream (Datei) | Abweichung | Auswirkung | Fix-Vorschlag | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Eingabe | Auto-Repeat | `Trainer.tsx:395-446` (Tastenannahme `440-443`) | `packages/keybr-textinput-events/lib/inputhandler.ts` (`handleKeyboard`: `if (event.repeat) { event.preventDefault(); return; }`) | `event.repeat` wird nicht geprüft | Gehaltene Taste tippt mehrfach, erzeugt Fehler/Garbage und verfälschte Zeiten (F2, P1) | Am Anfang von `onKeyDown`: `if (event.repeat) { event.preventDefault(); return }`; Browser-/Logiktest | Fehler |
| Eingabe | Zeitmessung `timeToType` | `Trainer.tsx:344-345, 415-438, 253` | `keybr-textinput-events/lib/timetotype.ts` (`TimeToType`), `inputhandler.ts` (`handleInput`) | Lokal `(now - lastInputAt) / (1 + shift)`, nur Shift halbiert; Backspace/`clearWord` aktualisiert `lastInputAtRef` nicht; Upstream zählt gehaltene Modifikatoren (Shift, Alt, AltGraph, Dead) und setzt den Zeitstempel bei jeder Eingabe zurück | Zeit bis zum nächsten richtigen Zeichen enthält Backspace-Zeit; AltGr/Dead-Zeiten falsch (F6, P2) | `TimeToType` als reine Engine-Klasse portieren (keydown/keyup-Zustand, `measure`) und in Trainer nutzen; mindestens `lastInputAtRef.current = performance.now()` im Backspace-Zweig setzen; Tests für Modifikator-Halbierung und Reset | Fehler |
| Eingabe | Einstellungen mitten in der Lektion | `Trainer.tsx:101-107, 214, 471-485, 395-446` | `keybr-textinput/lib/settings.ts` (`toTextInputSettings`), `inputhandler.ts` | `makeTextInput` friert `stopOnError`/`forgiveErrors`/`spaceSkipsWords` ein; Checkboxen zeigen sofort neuen Zustand; `previewKeys` (Z. 214) rechnet Übersicht/Fokus sofort mit neuen Settings, während der alte Text weiterläuft | Option wirkt sichtbar, aber erst in der nächsten Lektion; Übersicht kann Fokus zeigen, der im laufenden Text fehlt (F3, D5a) | Eingabe-Flags in der laufenden `TextInput` aktualisierbar machen (oder Checkboxen bis zur nächsten Lektion deaktivieren mit Hinweis); Übersicht während laufender Lektion auf Basis der Lektions-Keys einfrieren | Fehler |
| Ergebnis | Altes Ergebnis nach Skip/Neustart; Lektionsnummer | `Trainer.tsx:191, 195, 248-288, 330, 410-413, 834` | `keybr-lesson/lib/lesson.ts`, Ergebnis-UI | `loadLesson`/`startSession` setzen `outcome` nicht zurück; `sessionNumber` ist immer `lessons + 1` und steigt bei Skip nicht | Nach `Ctrl+→`/`Esc` bleibt das Ergebnis der vorigen Lektion sichtbar; Dateianzeige bleibt z. B. `lektion-02.txt` (F4, P2) | `setOutcome(null)` bei Skip/Neustart (oder Kennzeichnung „vorige Lektion“); separaten Sitzungszähler für die Dateianzeige führen | Fehler |
| Eingabe | Erwartetes Zeichen per UTF-16-Index | `Trainer.tsx:339-342` (`currentText[i]`) | `textinput.ts` (arbeitet auf Codepoints) | `input.pos` zählt Codepoints, `currentText[i]` UTF-16-Codeeinheiten | Bei Nicht-BMP-Zeichen (z. B. Emoji in eigenen Texten) falsches erwartetes Zeichen für Hinweis/Fehlermeldung; deutsche BMP-Texte nicht betroffen | Auf `[...currentText][i]` oder Codepoint-Array umstellen; Test mit Nicht-BMP-Text | Fehler |
| Eingabe | Tastatureingabe: AltGr, tote Tasten, IME, Einfügen | `Trainer.tsx:395-446` (bes. `439-443`) | `inputhandler.ts` (`handleInput`, `handleComposition`), `layout/de_de.ts` | Lokal nur `keydown` + `event.key.length === 1`; AltGr (`ctrlKey && altKey`) wird verworfen, `Dead`/IME/Komposition/Einfügen fehlen | Geführter deutscher Text nicht betroffen (alle Zeichen ohne AltGr tippbar); für eigene Texte/Code/Sonderzeichen nötig (F14, P2) | Vollständigen Eingabeweg (verstecktes Textarea + `InputEvent`/Komposition) in Prompt 4 nachbauen | offen (Prompt 4) |
| Ergebnis | Fokus-Konfidenz im Inline-Ergebnis | `Trainer.tsx:319` vs. `563-577` | `guided.ts` (`confidenceOf`) | Ergebnis speichert `focus.confidence`; Übersicht nutzt `recoverKeys ? confidence : bestConfidence` | Bei `recoverKeys = false` können Ergebnis-Prozent und Übersicht für denselben Fokus abweichen (F15/D5b) | Gemeinsame Hilfsfunktion `confidenceFor(key, settings)` in Prompt 5 verwenden | offen (Prompt 5) |

**Ohne Abweichung (1:1):** `makeTextInput`-Flags (`stopOnError`, `forgiveErrors`, `spaceSkipsWords`), `Result.fromStats` + `result.validate()`-Nutzung, `recordResult`-Aufruf, `TextInput`-Eingabe für `appendChar`/`clearChar`/`clearWord`, Live-Genauigkeit `(steps - errors) / steps`. Die fortlaufende Lektion, das Inline-Ergebnis und Reset/Skip per Tastatur sind gewollte Produktanpassungen (Prompt-1-Anforderung), kein Fehler.

### 2.14 Fehlende Upstream-Module (nicht portiert)

| Upstream-Modul | Inhalt | Auswirkung | Fix-Vorschlag | Status |
| --- | --- | --- | --- | --- |
| `packages/keybr-lesson/lib/numbers.ts` (`NumbersLesson`) | Ziffern-Lektion: `update` = `LessonKeys.includeAll`, 3–6-stellige Zahlen ohne gleiche Folgeziffer, erste Ziffer per Benford (`weightedRandomSample`) oder gleichverteilt, Wörter bis ≥ 50 Zeichen | Zahlen-Modus fehlt vollständig | 1:1 portieren (braucht `Letter.digits`, `numbers.benford`-Setting, `RNGStream`); Tests mit festem RNG; UI in Prompt 4 | offen (Engine-Logik klein, jetzt machbar; UI Prompt 4) |
| `packages/keybr-lesson/lib/customtext.ts` (`CustomTextLesson`) | Eigener Text: `filterText`, `lettersOnly`, `lowercase`, `randomize` (unique randomWords) oder `wordSequence`, `update` = `includeAll` | Eigener Text fehlt (F13) | Zusammen mit `filterText`/Unicode-`expand`, `Language.lowerCase/includes`, `wordSequence` in Prompt 4 portieren | offen (Prompt 4) |
| `packages/keybr-lesson/lib/wordlist.ts` (`WordListLesson`) | Wortlisten-Lektion: `filterWordList`, `longWordsOnly`, `wordListSize`, `randomWords` + `uniqueWords` + `mangledWords` + `generateFragment` | Eigene Wortlisten fehlen (F13) | Braucht nur vorhandene Bausteine + Settings `wordList.wordListSize`/`longWordsOnly`; in Prompt 4 mit UI | offen (Prompt 4) |
| `packages/keybr-lesson/lib/books.ts` (`BooksLesson`) | Buchtexte aus `@keybr/content`, Absätze, `lettersOnly`, `lowercase` | Buch-Modus fehlt; deutsche Buchinhalte liegen nicht vor | In Prompt 4 nur mit vorhandenen Daten/Quellen; sonst bewusst weglassen | offen (Prompt 4) |
| `packages/keybr-lesson/lib/code.ts` (`CodeLesson`), `@keybr/code` | Code-Lektion mit Syntax-Generatoren und Flags, `Letter.programming` | Code-Modus fehlt | Wegen Umfang und Abhängigkeiten in Prompt 4 prüfen; `Letter.programming` als Datengrundlage jetzt ergänzbar | offen (Prompt 4) |
| `packages/keybr-lesson/lib/lessontype.ts`, `keybr-result/lib/texttype.ts` | `LessonType` (guided, wordlist, books, custom, code, numbers), `TextType` (generated, natural, numbers, code) | Keine Moduswahl/Texttyp-Zuordnung | Mit Prompt 4 ergänzen; `TextType` ggf. mit `Result`-Feldern in Prompt 3 vorbereiten | offen (Prompt 4) |
| `packages/keybr-lesson/lib/dailygoal.ts`, `keybr-result/lib/dailystats.ts`, `localdate.ts` | Tagesziel in Minuten (`dailyGoal`, Default 30), Tagesstatistiken, lokales Datum | Kein Tagesziel/Diagramme (F9) | Prompt 3 | offen (Prompt 3) |
| `packages/keybr-lesson/lib/learningrate.ts`, `learningsession.ts`, `packages/keybr-math/lib/*` | Polynomregression (Grad 1–3), `r2`, `findSession` (Lernpause > 1 h oder Rückschritt), Prognose bis Zieltempo | Keine Lernrate/Prognose (F10) | Prompt 3 | offen (Prompt 3) |
| `packages/keybr-result/lib/group.ts`, `dailystats.ts`, `accuracy.ts`, `recover.ts` | Gruppierung nach Datum/Layout/Texttyp, Streaks (95/97/100 %), Wiederherstellung | Keine Gruppen/Streaks; kaputte Ergebnisse bleiben (siehe `recoverResults`) | `recoverResults` jetzt (Fehler); Gruppen/Streaks in Prompt 3 | offen (Prompt 3) |
| `packages/keybr-unicode/lib/normalize.ts` (`expand`, `replace`, `combineDiacritic`, Hilfsfunktionen) | Typografische Ersetzungen, Akzent-/Ligatur-Auflösung, Diakritika | `replaceMap` fehlt für Eingabe-Normalisierung (Fehler); `expand`/`combineDiacritic` fehlen für `filterText` und Dead Keys | `replaceMap` jetzt für `TextInput`; Rest in Prompt 4 | offen (Teil jetzt Fehler) |
| `packages/keybr-keyboard/lib/filter.ts` (`filterText`), `language.ts` (DE-Methoden), `keyboard.ts` (`getCodePoints` Dead Keys) | Textfilter, `lowerCase`/`includes`, Dead-Key-Kombinationen | Eigene Texte/Buchtexte und Dead-Key-Zeichen fehlen | Prompt 4 | offen (Prompt 4) |
| `packages/keybr-textinput-events/lib/inputhandler.ts`, `modifiers.ts`, `events.ts` | Verstecktes Textarea, `InputEvent`, Komposition, Modifikator-Zustand, `TimeToType` | Eingabeweg eingeschränkt (F14); `TimeToType` fehlt (Fehler) | `TimeToType` jetzt portieren; vollständiger `InputHandler` in Prompt 4 | offen (Teil jetzt Fehler) |
| `packages/keybr-phonetic-model/lib/transitiontable.ts` (`toNgram1/2`), `Ngram1`/`Ngram2` | 1-/2-Gramm-Häufigkeiten | Nur für Profil/Analyse nötig | Prompt 3/4 | offen (Prompt 3) |

## 3. Zusammenfassung

### 3.1 Echte Fehler (Priorität, Aufwand)

| Nr. | Fehler | Ort | Priorität | Aufwand | Kurzfix |
| --- | --- | --- | --- | --- | --- |
| E1 | Auto-Repeat wird verarbeitet | `Trainer.tsx:395-446` | P1 | S | `event.repeat` am Anfang von `onKeyDown` verwerfen (F2) |
| E2 | `prepareLesson` erzeugt bei jedem Aufruf ein neues `GuidedLesson` (ca. 34–37 ms) | `keybrProgress.ts:241-253`, `guided.ts:31-45` | P1 | S | `GuidedLesson` pro Settings cachen (F1) |
| E3 | `appendChar` normalisiert nur NFC statt `replaceMap` | `textinput.ts:146-150, 281-283` | P2 | S | `replaceMap` portieren, Upstream-Ausdruck verwenden (F5) |
| E4 | `LCG` ohne `mark`/`reset`; `GuidedLesson.generate` nutzt `Math.random` | `rand.ts:38-47`, `guided.ts:121`, `types.ts:3-4` | P2 | S | `RNGStream` + Standard-RNG `LCG(Date.now())` (F7) |
| E5 | Gespeicherte Ergebnisse/Proben werden nicht validiert; `recoverResults` fehlt | `keybrProgress.ts:80-109, 134-157`, `stats.ts` | P2 | M | `recoverResults` portieren, ganze nichtnegative Zahlen erzwingen (F11) |
| E6 | Zeitmessung ohne Modifikator-Zählung; Backspace setzt Zeitstempel nicht zurück | `Trainer.tsx:344-345, 415-438` | P2 | M (minimal S) | `TimeToType` portieren; mindestens Zeitstempel im Backspace-Zweig setzen (F6) |
| E7 | `repeatWords` wird gerundet statt nur geklemmt | `settings.ts:59` | P2 | S | `Math.round` entfernen |
| E8 | Altes Ergebnis bleibt nach Skip/Neustart; Lektionsnummer steigt nicht | `Trainer.tsx:191, 248-288, 330, 410-413, 834` | P2 | S | `setOutcome(null)` + separater Sitzungszähler (F4) |
| E9 | Eingabe-Flags frieren mitten in der Lektion ein; Übersicht rechnet sofort mit neuen Settings | `Trainer.tsx:101-107, 214, 471-485` | P2 | S | Flags aktualisierbar machen bzw. bis zur nächsten Lektion sperren; Übersicht einfrieren (F3) |
| E10 | `currentText[i]` indexiert UTF-16 statt Codepoints | `Trainer.tsx:339-342` | P2 | S | Codepoint-Array verwenden (relevant für Nicht-BMP-Texte) |

### 3.2 Bewusste Anpassungen

- **Deutsche Sprache als einzige Sprache:** `DE_LANGUAGE`, `DE_ALPHABET`, `germanModel()`, `WORDS_DE`, `germanCodePoints()` als Defaults in `GuidedLesson` (`guided.ts:31-45`, `german.ts`); keine Layout-/Sprachwahl.
- **Keine `@keybr/*`-Pakete / keine `Keyboard`-Klasse:** reduzierte Layout-Daten in `layout-de.ts`, `codePoints` als `WeightedCodePointSet`; gemeinsame Typen in `types.ts`.
- **Eigenes Speicherformat:** `tipp10-keybr-v2`, flaches `KeybrSettings`, max. 500 Ergebnisse, `lessons`/`bestWpm` zusätzlich, `Result` ohne `layout`/`textType`, `toJSON` nicht portiert (`keybrProgress.ts:20-65`, `stats.ts:182-239`).
- **Vereinfachte Textdarstellung:** `TextInput` arbeitet mit `string` und `Char` ohne `cls`/`lines`/`remaining`; `onInput` mit Positionsargumenten statt Objekt (`textinput.ts:13-16, 43-64, 95-111`).
- **API-Stil:** freie Funktionen statt Namespaces (`letter.ts`), `steps` als Kopie, `letters(letterName)` statt Language-Objekt (`transitiontable.ts:138-150`), `makeFilter` inline (`keystats.ts:41-53`).
- **Nur Lesen des Modells:** `TransitionTable` ohne `compress`/`Writer`/`Chain.entryIndex` (`transitiontable.ts:75-151`); `germanModel()`/`germanCodePoints()` werden gecacht (`german.ts:27, 64-81`).
- **Robustere Settings:** nicht-endliche Zahlen fallen auf das Minimum statt `NaN` (`settings.ts:46-47`).
- **Produktentscheidungen (Prompt 1):** nur geführter Modus, fortlaufende Lektion, Inline-Ergebnis, Reset/Skip per Tastatur, keine Konten/Cloud; Backspace-zählt-als-Fehler bleibt wie Upstream.
- **Bewusst nicht portiert:** `books`/`code` ohne Daten bzw. wegen Umfang, `textDisplay`-Einstellungen, `result.toJSON`, `Ngram1/2` (nur Analyse), Streaks (`accuracy.ts`).

### 3.3 Offene Punkte mit Verweis auf Prompt 4 (und 3/5)

- **Prompt 4 (Lektionsmodi, Eingabewege, Layouts):** `NumbersLesson`-UI + Einstellung `numbers.benford`; `CustomTextLesson` + `filterText`/Unicode-`expand` + `DE_LANGUAGE.lowerCase/includes`; `WordListLesson` (+ Settings `wordListSize`, `longWordsOnly`); `BooksLesson`/`CodeLesson`/`LessonType`/`TextType`; tote Tasten im DE-Layout + `combineDiacritic`; vollständiger `InputHandler` (AltGr, Dead, IME, Einfügen); `TextDisplay`-Props; `wordSequence` in der UI.
- **Prompt 3 (Profil/Statistik):** `MutableDailyGoal`/`DailyStatsMap`/`Today`, `LearningRate`/`findSession`/Polynomregression, `ResultGroups`/Streaks, `layout`/`textType` in `Result`, `recoverResults`-Persistenz, Preset-Konstanten (F12).
- **Prompt 5 (Konsistenz/Doku):** gemeinsame `confidenceFor`-Hilfe für Ergebnis/Übersicht/`/methode`/Kapitel (F15), README-Aktualisierung (F17).
- **Kleine, jetzt machbare Engine-Lücken:** `Letter.digits`/`specials`/`programming`/`codePointOrder`, `wordSequence`, `NumbersLesson` (Engine), `randomSamples`, `TextInput.reset()/onStep`, `TimeToType`, `recoverResults`, `LCG.mark/reset`.

## 4. Lizenz

### Befunde

| Stelle | Inhalt |
| --- | --- |
| `LICENSE:1-3` | Vollständiger AGPL-3.0-Text (661 Zeilen); laut Audit B byte-identisch mit Upstream-`LICENSE`. |
| Upstream `README.md:39-41` | „Released under the GNU Affero General Public License v3.0.“ |
| Upstream `package.json:7` | `"license": "GPL-3"` – widerspricht Upstream-README und Upstream-`LICENSE`; maßgeblich ist die AGPL-3.0 (Aussage ohne Rechtsberatung). |
| Lokales `README.md:64-72` | Nennt Herkunft (© aradzie, AGPL-3.0) und Datenquelle korrekt; Commit/Änderungshinweis fehlen. |
| Lokales `package.json:1-12` | Kein `license`-Feld. |
| `src/lib/keybr/*.ts`, `data/*.ts` | Keine Copyright-/Lizenz-/Änderungshinweise in den Dateien (nur „ported 1:1“ in `textinput.ts:40-42`, `index.ts:1-8` und Datenherkunft in `data/model-de.ts:1-5`, `data/words-de.ts:1-5`). |
| `src/components/Footer.tsx` | Kein Quellcode-/Lizenzlink (AGPL §13 bei Nutzung über Netzwerk) – F39/Prompt 9. |

### Pflichten bei Code-Übernahme (kurz, keine Rechtsberatung)

- **AGPL §5a:** Geänderte Dateien müssen einen deutlichen Hinweis auf Änderung und Datum sowie Urheberrechtsvermerke tragen. Jede neu portierte oder übernommene Datei (z. B. `replaceMap`, `TimeToType`, `NumbersLesson`, `recoverResults`, `Letter.digits`) braucht Quelle, Copyright, Lizenz und Änderungsdatum. Die vorhandenen `LICENSE`- und README-Hinweise bleiben.
- **AGPL §13:** Bei Nutzung als Netzwerkdienst muss Nutzern der entsprechende Quellcode angeboten werden. Der Footer-Link und ein öffentliches Repository gehören zu Prompt 9 (F39) und sollten vor öffentlichem Betrieb ergänzt werden.
- **Daten:** `data/model-de.ts` und `data/words-de.ts` sind Upstream-Material (byte-identisch) und stehen ebenfalls unter AGPL-3.0; Herkunft steht in den Dateiköpfen, ein Commit-Hinweis im README ist sinnvoll.

### Vorschlag für einen einheitlichen Kopftext (portierte/übernommene Dateien)

```ts
/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
```

Für reine Datenübernahmen (z. B. `Letter.digits`, `PUNCTUATORS`, Wortliste, Modell) genügt ein entsprechender Kommentar mit Quelle, Copyright, AGPL-3.0 und Datum. Empfehlung an den Hauptagenten: alle in Prompt 2 geänderten oder neu angelegten Keybr-Dateien mit diesem Kopf versehen; `README.md` um Aufnahme des Upstream-Commits und der Datenlizenz ergänzen; `package.json`-`license`-Feld und Footer-Link in Prompt 9 nachziehen.

## 5. Empfehlung an den Hauptagenten (Engine-only, ohne UI-Umbau)

Reihenfolge nach Nutzen/Aufwand:

1. **E1 Auto-Repeat** (`Trainer.tsx`): klein, behebt eine P1-Eingabestörung. Test: Logik-Helfer oder Browser-Check.
2. **E2 `prepareLesson` cachen** (`keybrProgress.ts`): klein, größter Laufzeitgewinn (F1); `GuidedLesson`-Cache pro Settings, Test auf Wiederverwendung und korrektes Ergebnis.
3. **E3 Normalisierung** (`textinput.ts` + `replaceMap`): klein, exakte Upstream-Tests (`‘’`, `“”`, `«»`, `¿?¡!`).
4. **E4 RNG** (`rand.ts`, `types.ts`, `guided.ts`): klein; `mark`/`reset` + Standard-RNG `LCG(Date.now())`; Test auf Determinismus und gleiche Folge nach `reset`.
5. **E7 `repeatWords`-Rundung** (`settings.ts`): klein; Test mit 1,9/2,4.
6. **E5 Validierung** (`stats.ts` + `keybrProgress.ts`): mittel; `recoverResults` portieren, Parser härten; Tests mit negativen/gebrochenen Werten, zu schnellen Proben, leeren Histogrammen.
7. **E6 Zeitmessung** (`TimeToType` neu, `Trainer.tsx`): mittel; volle Modifikator-Zählung + Backspace-Reset; Tests für Halbierung bei Shift, Reset nach Backspace/Dead.
8. **E8/E9/E10 Trainer-Logik** (`Trainer.tsx`): je klein; Ergebnis nach Skip/Neustart, Sitzungszähler, Settings-Flags, Codepoint-Index; Tests über extrahierte reine Helfer oder Browser-Check.
9. **Engine-Lücken jetzt ergänzen (klein, Datenlogik):** `Letter.digits`/`specials`/`programming`/`codePointOrder`, `wordSequence`, `randomSamples`, `NumbersLesson` (+ Setting `numbers.benford`, Default `true`; 1:1 aus Upstream, Tests mit festem RNG), optional `TextInput.reset()`/`onStep` und `TimeToType`-Modul. UI für Zahlen folgt in Prompt 4.
10. **Lizenzköpfe** für alle geänderten/neuen portierten Dateien und Commit-Hinweis im README (klein); `license`-Feld/Footer bleiben Prompt 9.

**Nicht in Prompt 2 (Engine-only) erzwingen:** `customtext`/`wordlist`/`books`/`code` samt `filterText`/Unicode-`expand`/`Language`-Erweiterung und tote Tasten (Prompt 4), `dailyGoal`/`LearningRate`/`ResultGroups` (Prompt 3), `confidenceFor`-Vereinheitlichung (Prompt 5). `NumbersLesson` ist die einzige fehlende Lektionsart, die ohne neue Daten und ohne UI-Umbau vollständig in die Engine passt.

## 6. Umsetzungsstand nach Prompt 2 (21.12.2026)

Alle zehn echten Fehler E1–E10 sind behoben und mit Tests unter `tests/keybr/` abgesichert. Die Engine-Lücken, die ohne UI-Umbau passten, sind portiert. Die Tabellen in Abschnitt 2–4 bleiben als Prüfstand stehen; unten steht der Status nach der Umsetzung.

### 6.1 Behobene Fehler (E1–E10)

| Nr. | Status | Umsetzung | Test |
| --- | --- | --- | --- |
| E1 | erledigt | `Trainer.tsx` verwirft `event.repeat` am Anfang von `onKeyDown` (`preventDefault`, return); Helfer `isRepeatEvent` in `src/lib/trainerLogic.ts`. Browserprüfung: Taste 650 ms gehalten → nur 1 richtiges Zeichen, 0 Fehler. | `tests/keybr/trainer-logic.test.ts`; Browser |
| E2 | erledigt | `prepareLesson` cached `GuidedLesson` pro `JSON.stringify(settings)` in begrenzter Map (16 Einträge) in `keybrProgress.ts`; `Trainer.tsx` ruft `prepareLesson` pro Lektion nur noch einmal auf (Ergebnis und nextText teilen sich `prepared`), `previewKeys`-`useMemo` entfernt. `makeLessonStats` bleibt profilabhängig. | `progress.test.ts` (Cache, Eviction, neue Keys nach Ergebnis) |
| E3 | erledigt | Neues `src/lib/keybr/normalize.ts` mit `replaceMap`/`replace` (fünf Gruppen wie Upstream); `TextInput.appendChar` nutzt `(replace(expected) ?? expected) === codePoint`; alte NFC-Normalisierung entfernt; Export in `index.ts`. | `textinput.test.ts` T6 (alle Upstream-Paare + Tabellenwerte) |
| E4 | erledigt | `types.ts`: `RNGMark`, `RNGStream`; `rand.ts`: `LCG` mit `mark`/`reset`, `randomSamples`, geteilter `lessonRng()` (`LCG(Date.now())` einmalig); `GuidedLesson.generate` und `NumbersLesson` nutzen `lessonRng()` als Default. | `rand.test.ts` (LCG(0)-Folge, mark/reset, 10.000 Werte, randomSamples, lessonRng); `lessons.test.ts` T17 |
| E5 | erledigt | `stats.ts`: `recoverResults` portiert; `keybrProgress.ts`: Proben nur mit nichtnegativen ganzen `codePoint`/`hitCount`/`missCount`, `timeToType` endlich ≥ 0 und `validateSample`; kaputte Proben werden verworfen, Ergebnisse über `recoverResults` validiert/verworfen; `lessons`/`bestWpm` gerundet ≥ 0; 500er-Limit bleibt. | `stats.test.ts` T28; `progress.test.ts` T27/T29 |
| E6 | erledigt | Neues `src/lib/keybr/timetotype.ts` (Klasse 1:1 wie Upstream); `Trainer.tsx` speist keydown/keyup (ohne Repeat) in `TimeToType`, misst bei Zeichen und Backspace (`clearChar`/`clearWord`) und setzt damit den Zeitstempel zurück; neue Instanz pro Sitzung. | `timetotype.test.ts` T38 (Dead-Key, Shift, Reset nach Messung/Backspace) |
| E7 | erledigt | `settings.ts`: `Math.round` bei `repeatWords` entfernt (nur clamp); `numbersBenford` (Default `true`) in Typ, Defaults, `makeSettings` und `parseSettings` ergänzt. | `lessons.test.ts` E7/T26, T37; `progress.test.ts` T37 |
| E8 | erledigt | `src/lib/trainerLogic.ts`: `lessonTransition` für Finish/Skip/Restart/Start/Reset; `Trainer.tsx` nutzt separaten `sessionNumberRef`/State, blendet das Ergebnis bei Skip/Restart/Start/Reset aus und behält es bei Finish; Dateianzeige zählt bei Finish/Skip hoch, bei Restart nicht; `START_EVENT` zählt auf unberührter Lektion nicht hoch. | `trainer-logic.test.ts`; Browser (Finish → lektion-02, Ergebnis bleibt; Skip → lektion-03, Ergebnis weg; Esc → lektion-03) |
| E9 | erledigt | `TextInput.applySettings` (lokale Ergänzung) aktualisiert `stopOnError`/`forgiveErrors`/`spaceSkipsWords` in laufender Lektion und leert beim Einschalten von `stopOnError` den Garbage; `Trainer.tsx` wendet dies bei Änderung an. Übersicht/Fokus nutzen `currentKeys` (nur beim Laden gesetzt) statt `previewKeys`; unberührte Lektion wird weiter sofort neu geladen. | `textinput.test.ts` E9; Browser (keyboardOrder mitten in Lektion → Übersicht bleibt e,n,t,i,r,l; spaceSkipsWords greift sofort) |
| E10 | erledigt | `Trainer.tsx` nutzt `charAtCodePoint` (Codepoint-Array) für erwartetes Zeichen und Fortschritt statt `text[i]`/`text.length` (UTF-16); Helfer in `trainerLogic.ts`. | `trainer-logic.test.ts` (Emoji); `textinput.test.ts` T7 (Emoji) |

### 6.2 Ergänzte Engine-Mechaniken

| Mechanik | Status | Ort | Test |
| --- | --- | --- | --- |
| `Letter.digits`/`specials`/`programming`/`punctuators`, `codePointOrder` | erledigt | `letter.ts` (Namespace `Letter` + freie Aliase `PUNCTUATORS`, `codePointOrder`) | `numbers.test.ts` |
| `NumbersLesson` | erledigt (Engine; UI → Prompt 4) | `numbers.ts`: 3–6 Ziffern, keine gleiche Folgeziffer, Benford optional (`numbersBenford`), ≥ 50 Ziffern; Konstruktor lokal `(settings, optional model)` | `numbers.test.ts` T31/T32 (exakte Strings mit LCG(123)) |
| `wordSequence` | erledigt (UI → Prompt 4) | `words.ts` | `lessons.test.ts` T35 |
| `randomSamples` | erledigt | `rand.ts` | `rand.test.ts` T13 |
| `recoverResults` | erledigt | `stats.ts` | `stats.test.ts` T28 |
| `LCG.mark`/`reset`, `RNGStream` | erledigt | `rand.ts`, `types.ts` | `rand.test.ts` T10 |
| `TimeToType` | erledigt | `timetotype.ts`, `Trainer.tsx` | `timetotype.test.ts` T38 |
| `TextInput.reset()`, `onStep`, `remaining` | erledigt; `lines` bewusst nicht (String-/`Char`-Modell) | `textinput.ts` | `textinput.test.ts` T9 |
| `Result.validate`-Typ | korrigiert: `Partial<ResultFilter>` statt Literaltypen aus `as const` | `stats.ts` | `stats.test.ts` T22 (`{ minLength: 100 }` typprüfbar) |
| Lizenzköpfe | erledigt: alle 23 Dateien unter `src/lib/keybr/` inkl. `data/` mit Quelle, Commit, Copyright, AGPL-3.0 und Änderungsdatum; README um Commit und Datenlizenz ergänzt | Dateiköpfe, `README.md` | Sichtprüfung |

### 6.3 Bewusste Anpassungen (bleiben)

- **D2 Backspace-Verhalten unverändert:** `clearChar`/`clearWord` setzen wie Upstream `#typo = true`; das nächste richtige Zeichen ist „Recovered“/Miss. Kein Fehler.
- **`repeatWords` ohne Rundung:** Upstream klemmt nur; `1.9` bleibt `1.9`, `2.6` bleibt `2.6`. Der Testkatalog war hier falsch (siehe 6.4).
- **`generateFragment(settings, nextWord)`:** lokale Signatur liest `repeatWords` aus den Settings; Guided/WordList-Verhalten gleich, Custom/Books folgen mit Prompt 4.
- **`NumbersLesson`-Konstruktor:** lokal `(settings, optional model)` statt `(settings, keyboard, model)`; Keyboard wird für Zahlen nicht gebraucht.
- **`TextInput.applySettings`:** lokale Ergänzung für laufende Lektionen; Upstream erzeugt `TextInput` bei Bedarf neu. `steps` bleibt Kopie; `lines` nicht portiert.
- **`Result.filter`/`validate`:** Laufzeitwerte unverändert; Typ von `as const` auf `ResultFilter` erweitert, damit eigene Filter objekttypisch erlaubt sind.
- **Testkatalog-Korrekturen nach Upstream-Prüfung (6.4):** T18 (repeat 3 → 25 Wörter/124 Zeichen), T26 (keine Rundung), `Letter.programming` 32 Einträge, T39 (`LessonKey.from` startet ausgeschlossen), T9 (`lines` fehlt bewusst), T31 (optionales Modell), T37 (nur `numbersBenford` umgesetzt).

### 6.4 Abweichungen zwischen Testkatalog und Upstream (geprüft)

| Katalog | Katalog-Erwartung | Geprüfter Upstream-Stand | Umsetzung |
| --- | --- | --- | --- |
| T18 `repeatWords: 3`, `'abcd'` | 27 Wörter, 134 Zeichen | `fragment.ts`: Rückgabe erfolgt sofort, sobald `wordsLength >= length` (auch innerhalb der Wiederholungsschleife) → 25 Wörter, 124 Zeichen | Test erwartet 124/25; `generateFragment` bleibt 1:1 |
| T26 `repeatWords: 2.6` | 3 (gerundet) | `props.ts`/`settings.ts`: nur clamp, keine Rundung → 2.6 bleibt 2.6 | Test erwartet 1.9/2.4/2.6 unverändert |
| T31 `Letter.programming` | 33 Einträge | `letter.ts`: 32 Einträge | Test prüft 32 (Inhalt 1:1) |
| T31 `NumbersLesson(settings, germanModel())` | zweiter Parameter Modell | Upstream `(settings, keyboard, model)`; Modell ungenutzt | lokaler Konstruktor akzeptiert optionales Modell |
| T39 `LessonKeys.focus` | B/C ausgeschlossen | `LessonKey.from` startet mit `isIncluded: false`; `focus` schaltet nur die fokussierte Taste auf included+focused | Test baut Keys mit `LessonKey.from` |
| T27 `NaN`-Probe in JSON | `NaN` | JSON kennt kein `NaN` (`JSON.stringify` macht `null`) | Test nutzt `null`; Parser verwirft den Wert |
| T9 `lines` | `lines`-Getter | Upstream hat `lines` (StyledText); lokal bewusst String/`Char`-Modell | `reset`/`onStep`/`remaining` portiert, `lines` dokumentiert offen |
| T37 übrige Felder | `lessonType`, `dailyGoal` | nicht in Prompt 2 (Modi/Statistik) | nur `numbersBenford` umgesetzt; Rest Prompt 3/4 |

### 6.5 Verbleibende offene Punkte

- **Prompt 4 (Lektionsmodi, Eingabewege, Layouts):** `NumbersLesson`-UI + Einstellung `numbersBenford`; `CustomTextLesson` + `filterText`/Unicode-`expand` + `DE_LANGUAGE.lowerCase/includes/test`; `WordListLesson` (+ `wordListSize`, `longWordsOnly`); `BooksLesson`/`CodeLesson`/`LessonType`/`TextType`; tote Tasten im DE-Layout + `combineDiacritic`; vollständiger `InputHandler` (AltGr, Dead, IME, Einfügen); `TextDisplay`-Props; `wordSequence`-UI; `TextInput.lines`.
- **Prompt 3 (Profil/Statistik):** `dailyGoal`/`DailyStatsMap`/`Today`, `LearningRate`/`findSession`/Polynomregression, `ResultGroups`/Streaks, `layout`/`textType` in `Result`, Preset-Konstanten (F12), Export/Import.
- **Prompt 5 (Konsistenz/Doku):** gemeinsame `confidenceFor`-Hilfe für Ergebnis/Übersicht/`/methode`/Kapitel (F15), README-Oberflächentext (F17).
- **Prompt 7 (Architektur/Politur):** 200-ms-Intervall im Trainer (F8, keine Logik-Abweichung), Bundle-Splitting.
- **Prompt 9 (Lizenz):** `license`-Feld in `package.json`, Footer-Quellcode-/Lizenzlink (AGPL §13), Quellcode veröffentlichen. Dateiköpfe und README-Hinweis sind erledigt.
