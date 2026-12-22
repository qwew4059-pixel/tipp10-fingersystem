# Audit B – Keybr-Funktionalität

- **Projekt:** TIPP10-Fingersystem-Trainer (`/workspace/chats/74a924b955dfc1ccd159b1d9`)
- **Datum:** 21.12.2026
- **Prüfart:** reines Lese-Audit, keine Code-Änderungen
- **Geprüfter Upstream:** [aradzie/keybr.com](https://github.com/aradzie/keybr.com), Branch `master`, HEAD-Commit `05a37bc5265f65ff538c59c613db29442f345d51` (Commit-Datum 2026-09-28, laut GitHub-API). Dateien wurden über `raw.githubusercontent.com` gelesen.
- **Lokale Dateien:** `src/lib/keybr/*.ts`, `src/lib/keybr/data/*`, `src/lib/keybrProgress.ts`, `src/components/Trainer.tsx`, `README.md`, `LICENSE`, `package.json`, `tests/keybr/*` (nur als Kontext).

## 1. Lizenz

### Befunde aus den Dateien

| Stelle | Inhalt |
|---|---|
| `LICENSE:1-3` | Vollständiger Text der **GNU Affero General Public License, Version 3** (661 Zeilen). |
| `LICENSE` vs. Upstream `LICENSE` | Byte-identisch (`diff -q` ohne Unterschied). |
| `README.md:66-69` | „Die Engine unter `src/lib/keybr/` ist eine Portierung von keybr.com (https://github.com/aradzie/keybr.com, © aradzie) und steht unter der GNU Affero General Public License v3.0. Die deutsche Wortliste und das Sprachmodell in `src/lib/keybr/data/` stammen ebenfalls aus diesem Projekt. Der Lizenztext liegt in `LICENSE`.“ |
| `package.json:1-12` | Kein `license`-Feld. |
| `src/lib/keybr/*.ts`, `src/lib/keybr/data/*.ts` | Keine Copyright- oder Lizenzhinweise in den Dateien; nur allgemeine Kommentare wie „ported 1:1 from keybr“ (`textinput.ts:39-42`, `index.ts:1-8`) und Datenherkunft (`data/model-de.ts:1-5`, `data/words-de.ts:1-5`). |
| `src/` (gesamte Oberfläche) | Kein Quellcode-Link und kein Lizenzhinweis in Footer oder Seiten (`grep` nach `AGPL`, `Quellcode`, `license` in `src/` ohne Treffer). |
| Upstream `README.md:39-41` | „Released under the GNU Affero General Public License v3.0.“ |
| Upstream `package.json:7` | `"license": "GPL-3"` – widerspricht dem Upstream-README und der Upstream-`LICENSE` (AGPL-3.0). Das lokale Projekt folgt zu Recht der AGPL-3.0. |

### Bewertung (keine Rechtsberatung)

- **Herkunft und Lizenztext sind korrekt benannt:** Die Portierung ist in `README.md:66-69` klar als keybr-Portierung mit AGPL-3.0 bezeichnet, der vollständige AGPL-Text liegt bei.
- **Pflichten aus AGPL-3.0 sind nur teilweise erfüllt:**
  - §5a verlangt bei geänderten Dateien einen deutlichen Hinweis auf die Änderung und das Datum. Die portierten Dateien sind angepasst (TypeScript-Port, deutsche Anbindung, gekürzte APIs), tragen aber keinen Änderungshinweis und keinen Copyright-Vermerk.
  - §13 verlangt bei Nutzung über ein Netzwerk, dass Nutzern ein Weg zum entsprechenden Quellcode angeboten wird. Die App wird als Website gebaut/ausgeliefert (`README.md:11-12`, `freebuff-sites-build/`), die Oberfläche bietet aber keinen Quellcode- oder Lizenzlink. Im Repository sind die Projektdateien zudem noch nicht committet (Git-Status: `src/`, `tests/keybr/`, `index.html`, `vite.config.ts` untracked), es gibt also keinen öffentlichen Quellcode-Stand.
- **Daten:** Deutsches Sprachmodell und Wortliste sind byte-identisch mit Upstream (siehe Abgleich) und damit ebenfalls AGPL-Material.

## 2. Abgleich-Tabelle

| Bereich | Upstream-Datei | Projekt-Datei:Zeile | Status | Kurzbemerkung |
|---|---|---|---|---|
| LessonKey / LessonKeys | `packages/keybr-lesson/lib/key.ts` | `src/lib/keybr/key.ts:7-138` | übernommen | Rollen `isIncluded`, `isFocused`, `isForced`, `asExcluded` usw. entsprechen Upstream. |
| GuidedLesson.update | `packages/keybr-lesson/lib/guided.ts` (update) | `src/lib/keybr/guided.ts:57-119` | übernommen | Mindestgröße 6, `maxSize`, `force`, `bestConfidence >= 1`, `recoverKeys`, Fokus auf schwächste aktive Taste: 1:1. |
| GuidedLesson.generate / Wortwahl | `guided.ts` (generate, #makeWordGenerator, #getLetters), `lib/text/words.ts`, `lib/text/fragment.ts` | `src/lib/keybr/guided.ts:121-169`, `src/lib/keybr/words.ts:1-134` | übernommen, kleine Abweichung | Filter, `mangledWords`, `uniqueWords`, `generateFragment` (100–200 Zeichen, `repeatWords`) und Wörterbuch/Pseudowörter-Logik entsprechen Upstream. RNG-Default ist `Math.random` statt RNGStream (B13); `wordSequence` (Wordlist-Modus) fehlt. |
| Target / Konfidenz | `packages/keybr-lesson/lib/target.ts` | `src/lib/keybr/settings.ts:72-90` | übernommen | `speedToTime(targetSpeed) / timeToType`, Fehler bei 0/nicht-endlich. |
| KeyStats / Glättung | `packages/keybr-result/lib/keystats.ts`, `packages/keybr-math/lib/filter.ts` | `src/lib/keybr/keystats.ts:41-165` | übernommen | Exponentielle Glättung mit α = 0,1; `timeToType`, `bestTimeToType`, `samples`. |
| Histogram / Stats / Result | `packages/keybr-textinput/lib/histogram.ts`, `lib/stats.ts`, `packages/keybr-result/lib/result.ts` | `src/lib/keybr/stats.ts:22-239` | übernommen, Felder gekürzt | Validierung (`minLength 10`, `minTime 1000`, `minComplexity 1`, `validateSample` 40–12000 ms, min. 3 Zeichen) entspricht Upstream. `Result` hat kein `layout`/`textType` (B9). |
| SummaryStats | `packages/keybr-result/lib/summarystats.ts` | `src/lib/keybr/summary.ts:25-136` | übernommen | `last`, `delta`, `min`, `max`, `avg` identisch. |
| TextInput | `packages/keybr-textinput/lib/textinput.ts` | `src/lib/keybr/textinput.ts:43-283` | Zustandsmaschine übernommen, Normalisierung abweichend | `appendChar`, `clearChar`, `clearWord`, `#skipWord`, Replaced-/Skipped-Recovery (3/4 Zeichen), Garbage-Limit 10, Space-Skip: 1:1. Normalisierung nur NFC statt `filterText.normalize` (B6). `reset()`, `onStep`, `lines`, `remaining` fehlen (von der UI nicht benötigt). |
| Words / Fragment | `packages/keybr-lesson/lib/text/words.ts`, `text/fragment.ts` | `src/lib/keybr/words.ts:1-134` | übernommen | `phoneticWords`, `randomWords`, `uniqueWords`, `mangledWords` (alle neun Satzzeichen), `generateFragment`. |
| PhoneticModel | `packages/keybr-phonetic-model/lib/phoneticmodel.ts` | `src/lib/keybr/phoneticmodel.ts:14-165` | übernommen, Analyse-API gekürzt | `restrict`, `nextWord` mit min. 3 / max. 10 Zeichen, Space-Boost 1,3^Länge, PrefixList. `ngram1`/`ngram2` fehlen (nur für Profil/Analyse nötig). PrefixList-Multiplikation ist trotz anderer Schleife verhaltensgleich. |
| Dictionary / Filter | `packages/keybr-lesson/lib/dictionary.ts`, `packages/keybr-phonetic-model/lib/filter.ts` | `src/lib/keybr/dictionary.ts:1-67`, `src/lib/keybr/filter.ts:1-36` | übernommen | Index nach Codepoint, `find` mit Fokusfilter, Fehler bei leerem Filter/Fokus außerhalb. |
| Rand | `packages/keybr-rand/lib/sample.ts`, `lib/rng/lcg.ts` | `src/lib/keybr/rand.ts:1-47` | übernommen, gekürzt | `randomSample`, `weightedRandomSample`, LCG gleiche Konstanten; `mark`/`reset`/`randomSamples` fehlen. |
| TransitionTable | `packages/keybr-phonetic-model/lib/transitiontable.ts` | `src/lib/keybr/transitiontable.ts:1-151` | Ladeparser übernommen | Signatur `keybr.com`, Order 4, 31 Zeichen, 54.586 Bytes; Fehlerprüfungen vorhanden. Schreiben/`compress` und Ngrams fehlen. |
| Letter / PUNCTUATORS | `packages/keybr-phonetic-model/lib/letter.ts` | `src/lib/keybr/letter.ts:1-66` | teilweise übernommen | `frequencyOrder`, `weightedFrequencyOrder`, `restrictLetters`, `normalizeLetters`, `PUNCTUATORS` (9 Zeichen, gleiche Gewichte) stimmen. `digits`, `specials`, `programming` fehlen (gehören zu den fehlenden Modi, B2). |
| Sprache / Layout DE | `packages/keybr-keyboard/lib/language.ts`, `lib/layout/de_de.ts`, `lib/keyboard.ts:106-148` | `src/lib/keybr/german.ts:9-81`, `src/lib/keybr/layout-de.ts:1-24` | teilweise übernommen | Alphabet `aäbcdefghijklmnoöpqrstuüvwxyzß` (30 Zeichen) identisch; `DE_LANGUAGE` (capitalCase, ß→ẞ) entspricht Upstream; Gewichte home 1, top 2, sonst 1000 entsprechen `getCodePoints()`. Tote Tasten fehlen (B7); nur `de_de`/Deutsch (bewusste Eingrenzung). |
| Daten DE | `packages/keybr-phonetic-model/assets/model-de.data`, `packages/keybr-content-words/lib/data/words-de.json` | `src/lib/keybr/data/model-de.ts`, `src/lib/keybr/data/words-de.ts` | byte-identisch | Modell: 54.586 Bytes, SHA-256 gleich. Wortliste: 10.000 Einträge, Reihenfolge und Inhalt exakt gleich (erste „und“, letzte „Sparquote“). |
| Settings | `packages/keybr-lesson/lib/settings.ts`, `packages/keybr-textinput/lib/settings.ts` | `src/lib/keybr/settings.ts:4-69` | Guided- und Eingabe-Defaults übernommen; viele Props fehlen | Defaults stimmen: `targetSpeed 175` (75–750), `alphabetSize 0`, `recoverKeys false`, `naturalWords true`, `keyboardOrder false`, `capitals/punctuators 0`, `repeatWords 1` (1–10), `length 0`, `stopOnError true`, `forgiveErrors true`, `spaceSkipsWords false`. Es fehlen: Lektionstyp (`guided/wordlist/books/custom/code/numbers`), `wordList.*`, `books.*`, `customText.*`, `numbers.benford`, `code.*`, `dailyGoal` (30), alle `textDisplay`-Props (Font, Cursorform, Cursorbewegung, Leerzeichenstil). |
| Lernprofil / Learner | `packages/keybr-result/lib/group.ts`, `dailystats.ts`, `recover.ts`; Profil-Seite `packages/page-profile` | `src/lib/keybrProgress.ts:20-267` | lokales Profil, deutlich reduziert | Eigene Speicherung (max. 500 Ergebnisse), keine Validierung beim Laden (B9), kein Tagesziel/Profil (B3), keine Lernrate (B4). |
| Eingabelogik UI | `packages/keybr-textinput-events/lib/inputhandler.ts`, `timetotype.ts` | `src/components/Trainer.tsx:334-447` | abweichend | Fenster-`keydown` + `event.key` statt verstecktem Textarea + `InputEvent`; kein Repeat-Schutz (B1), kein AltGr/Dead/IME/Paste (B7), Zeitmessung vereinfacht (B8), Hilfseinstellungen greifen mitten in der Lektion nicht (B11). |
| Lektionsfluss / Ergebnis | `packages/keybr-lesson-ui` (Ergebnisanzeige), `keybr-pages` | `src/components/Trainer.tsx:171-331, 750-820, 871-881` | bewusst abweichend | Fortlaufende Lektion, sofort tippbar, Reset/Skip per Tastatur, Inline-Ergebnis statt Zwischenseite: entspricht der Anforderung. Alt-Ergebnis bleibt nach Skip sichtbar (B10). |
| Lizenz | Upstream `LICENSE`, `README.md` | `LICENSE:1-661`, `README.md:64-72`, `package.json:1-12` | teilweise | Text und Herkunft korrekt; Datei-Hinweise, `license`-Feld und Quellcodeangebot fehlen (B5). |

## 3. Befundliste

**P0:** keine. Die Kernalgorithmen (GuidedLesson.update, Konfidenz, Keystats, TextInput-Zustandsmaschine, Wörterbuch, Sprachmodell, Daten) stimmen mit Upstream überein. Der Trainer ist sofort tippbar, die Lektion läuft fort und das Ergebnis erscheint inline.

### P1

#### B1 – Auto-Repeat der Tastatur wird nicht ignoriert
- **Beschreibung:** Der globale `keydown`-Listener verarbeitet auch automatisch wiederholte Ereignisse. Hält der Nutzer eine Taste gedrückt, tippt der Trainer mehrfach dasselbe Zeichen. Das erzeugt Fehler, Garbage und verfälschte Tastenzeiten, obwohl der Nutzer nur eine Taste gehalten hat. Upstream bricht in `inputhandler.ts` (`handleKeyboard`) bei `event.repeat` ab (`event.preventDefault(); return;`).
- **Datei:Zeile:** `src/components/Trainer.tsx:395-446` (Prüfung fehlt; Buchstabenannahme in `440-443`); Upstream: `packages/keybr-textinput-events/lib/inputhandler.ts` (`handleKeyboard`).
- **Schwere:** P1
- **Aufwand:** S
- **Vorschlag:** Am Anfang von `onKeyDown` `if (event.repeat) { event.preventDefault(); return }` einfügen und einen Test bzw. Browser-Check mit gehaltener Taste ergänzen.

#### B2 – Lektionstypen von keybr fehlen (Wordlist, Bücher, eigener Text, Code, Zahlen)
- **Beschreibung:** Upstream kennt sechs Lektionstypen (`LessonType`: `guided`, `wordlist`, `books`, `custom`, `code`, `numbers`) mit eigenen Generatoren und Einstellungen. Lokal gibt es nur den geführten Modus. Damit fehlen eigene Texte, Buchtexte, Zahlen, Code-Übungen und eigene Wortlisten vollständig; die zugehörigen Engine-Bausteine (`wordSequence` in `words.ts`, `Letter.digits/specials/programming`, `customtext.ts`, `numbers.ts`, `code.ts`, `books.ts`, `wordlist.ts`) sind nicht portiert.
- **Datei:Zeile:** `src/lib/keybr/settings.ts:4-29` (`KeybrSettings` nur Guided + Eingabe); `src/components/Trainer.tsx:889-1015` (Einstellungsbereich ohne Moduswahl); Upstream: `packages/keybr-lesson/lib/lessontype.ts`, `lib/settings.ts` (`lesson.type`, `wordList`, `books`, `customText`, `numbers`, `code`), `lib/words.ts` (`wordSequence`), `lib/customtext.ts`, `lib/numbers.ts`, `lib/code.ts`, `lib/books.ts`, `lib/wordlist.ts`.
- **Schwere:** P1
- **Aufwand:** L
- **Vorschlag:** Modus-Auswahl in den Einstellungen einführen und schrittweise portieren: zuerst `custom` (eigener Text) und `numbers`, danach `wordlist`/`books`; `code` nur mit passender Syntax-Hülle. Bis dahin in README und UI klar als „nur geführter Modus“ kennzeichnen.

#### B3 – Tagesziel und Fortschrittsprofil (Diagramme, Tagesstatistik) fehlen
- **Beschreibung:** Upstream hat ein Tagesziel (`lesson.dailyGoal`, Standard 30), Tagesstatistiken (`DailyStatsMap`) und eine Profilseite mit Diagrammen (Tempo, Genauigkeit, Lernfortschritt). Lokal speichert das Profil nur `results`, `lessons`, `bestWpm` und zeigt eine Kurz-Zusammenfassung (letzte Lektion vs. Durchschnitt) sowie acht Verlaufszeilen. Es gibt kein Tagesziel, keine Tagesaggregation, keine Diagramme und keine Serie (Streaks).
- **Datei:Zeile:** `src/lib/keybrProgress.ts:40-50` (Profilfelder), `228-231` (`progressSummary`), `255-267` (`recordResult`); `src/components/Trainer.tsx:507-535` (Verlauf), `553-560` (Kennzahlen im Panel); Upstream: `packages/keybr-lesson/lib/settings.ts` (`dailyGoal`), `lib/dailygoal.ts`, `packages/keybr-result/lib/dailystats.ts`, `lib/group.ts`, `lib/accuracy.ts`, `packages/page-profile`.
- **Schwere:** P1
- **Aufwand:** L
- **Vorschlag:** Profil um `dailyGoal` und Tagesgruppierung erweitern und auf einer Statistikseite Diagramme (Tempo/Genauigkeit pro Tag und Lektion) zeigen. Passt zu Empfehlung 3 (Statistikseite) und Empfehlung 4 (Ziel-Presets).

#### B4 – Lernrate und Prognose („Wie viele Lektionen bis zum Ziel?“) fehlen
- **Beschreibung:** Upstream berechnet mit polynomieller Regression über die letzten 30 Proben je Taste die Lernrate und eine Prognose der noch nötigen Lektionen bis zum Zieltempo (`LearningRate`, `findSession`, `keybr-math`). Dieser Teil der Engine und der zugehörige Wert in der Oberfläche fehlen. `ngram1`/`ngram2` der PhoneticModel sind ebenfalls nicht portiert.
- **Datei:Zeile:** `src/lib/keybr/summary.ts:1-136` (nur Aggregatwerte); `src/lib/keybr/phoneticmodel.ts:14-26` (nur `nextWord`); Upstream: `packages/keybr-lesson/lib/learningrate.ts`, `lib/learningsession.ts`, `packages/keybr-math/lib/*`, `packages/keybr-phonetic-model/lib/phoneticmodel.ts` (`ngram1`, `ngram2`), Upstream-README Zeile 18.
- **Schwere:** P1
- **Aufwand:** M
- **Vorschlag:** `LearningRate` und `learningsession.ts` portieren (Polynomregression aus `keybr-math` übernehmen) und im Lernprofil als „Prognose bis Zieltempo“ anzeigen, sofern genug Daten vorliegen.

#### B5 – AGPL-Pflichten: Quellcodeangebot und Datei-Hinweise fehlen
- **Beschreibung:** Der AGPL-Text und die Herkunftsangabe im README sind vorhanden. Es fehlen aber (a) ein Quellcode- und Lizenzlink in der Oberfläche (AGPL §13 bei Nutzung über Netzwerk), (b) Copyright- und Änderungshinweise in den geänderten portierten Dateien (AGPL §5a), (c) ein `license`-Feld in `package.json`. Das Repository enthält noch keine Commits für den Projektcode. Keine Rechtsberatung.
- **Datei:Zeile:** `README.md:64-72`, `LICENSE:1-3`, `package.json:1-12` (kein `license`), `src/lib/keybr/index.ts:1-8` und `src/lib/keybr/data/model-de.ts:1-5` (keine Copyright-/Änderungshinweise); `src/components/Footer.tsx` (kein Quellcode-/Lizenzlink); Upstream: `LICENSE`, `README.md:39-41`, `package.json:7` (dort abweichend „GPL-3“).
- **Schwere:** P1
- **Aufwand:** S
- **Vorschlag:** `"license": "AGPL-3.0-only"` in `package.json` setzen; in jeder portierten Datei einen kurzen Kopf mit „Portiert von aradzie/keybr.com, © aradzie, AGPL-3.0, geändert am …“ ergänzen; im Footer einen Link „Quellcode“ (öffentliches Repository) und „Lizenz“ aufnehmen und den Quellcode veröffentlichen, bevor die Seite öffentlich läuft.

### P2

#### B6 – TextInput normalisiert Zeichen nur per NFC, nicht wie Upstream
- **Beschreibung:** Upstream vergleicht `expected === codePoint || filterText.normalize(expected) === codePoint`. `filterText.normalize` bildet typografische Zeichen auf ASCII ab (z. B. `‘’` → `'`, `“”«»` → `"`, `–—` → `-`, `¡¿` → `!?`). Lokal wird stattdessen `normalize(expected) === normalize(codePoint)` mit `String.prototype.normalize('NFC')` verwendet. Die Upstream-Testfälle „normalize characters“ (`‘’` mit `''`, `“”` mit `""`, `«»` mit `""`, `¿?¡!` mit `??!!`) schlagen damit fehl. Der geführte deutsche Text nutzt nur ASCII-Satzzeichen, daher heute nicht sichtbar; für eigene Texte/Buchtexte wäre es ein Fehler.
- **Datei:Zeile:** `src/lib/keybr/textinput.ts:148` und `281-283`; Upstream: `packages/keybr-textinput/lib/textinput.ts` (`appendChar`), `packages/keybr-keyboard/lib/filter.ts` (`filterText.normalize`), `packages/keybr-unicode/lib/normalize.ts` (`replaceMap`), Upstream-Test `packages/keybr-textinput/lib/textinput.test.ts` („normalize characters“).
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** `replaceMap` aus `keybr-unicode/lib/normalize.ts` als kleine Funktion `normalizeInput(codePoint)` portieren und in `textinput.ts:148` genau wie Upstream verwenden; die Upstream-Testfälle übernehmen.

#### B7 – Eingabe nur über `keydown`/`event.key`: AltGr, tote Tasten, IME und Einfügen fehlen
- **Beschreibung:** Upstream liest Zeichen über ein verstecktes Textarea mit `InputEvent`/Komposition und unterstützt AltGr-Ebenen, tote Tasten und Einfügen (Einfügen wird verworfen). Lokal werden nur `keydown`-Ereignisse mit `event.key.length === 1` verarbeitet; `AltGr` (meldet `ctrlKey && altKey`) wird durch `Trainer.tsx:439` verworfen, tote Tasten haben `key === 'Dead'`, IME/Komposition und Nicht-BMP-Zeichen werden nie zugestellt. Außerdem lässt `layout-de.ts` die toten Tasten des Upstream-Layouts weg (`Backquote`, `Equal`), sodass `germanCodePoints()` Zeichen wie `â`/`é` nicht enthält. Der aktuelle geführte Text ist davon nicht betroffen (alle erzeugten Zeichen sind ohne AltGr tippbar).
- **Datei:Zeile:** `src/components/Trainer.tsx:395-446` (besonders `439-443`), `src/lib/keybr/layout-de.ts:1-24`, `src/lib/keybr/german.ts:29-62`; Upstream: `packages/keybr-textinput-events/lib/inputhandler.ts` (`handleInput`, `handleComposition`), `packages/keybr-keyboard/lib/layout/de_de.ts`, `lib/keyboard.ts:106-148`.
- **Schwere:** P2
- **Aufwand:** M
- **Vorschlag:** Mittelfristig den Upstream-Eingabeweg (unsichtbares Textarea + `InputEvent`, `beforeinput`/`compositionend`) nachbauen oder mindestens AltGr-Kombinationen und `event.repeat` (B1) sauber behandeln. `layout-de.ts` um die toten Tasten ergänzen, sobald eigene Texte/andere Layouts dazukommen.

#### B8 – Zeitmessung (`timeToType`) weicht von Upstream `TimeToType` ab
- **Beschreibung:** Lokal ist `timeToType = (now - lastInputAt) / (1 + (shift ? 1 : 0))`. Upstream zählt gedrückte Modifikatoren (Shift, Alt, AltGraph, Dead) über Keydown/Keyup und teilt durch `Anzahl + 1`; außerdem setzt Upstream den Zeitstempel bei jeder Eingabe zurück, auch bei Backspace (`deleteContentBackward`/`deleteWordBackward`). Lokal aktualisiert der Backspace-Zweig `lastInputAtRef` nicht (`Trainer.tsx:415-438`). Die Zeit bis zum nächsten richtigen Zeichen enthält dadurch die Backspace-Zeit; nur ein gehaltener Shift wird halbiert, zwei gleichzeitig gehaltene Modifikatoren oder Dead-Key-Zeit nicht. Die erste Eingabe wird wie bei Upstream später vom Histogramm verworfen.
- **Datei:Zeile:** `src/components/Trainer.tsx:344-345` (Berechnung), `415-438` (Backspace ohne Zeitstempel-Update), `253-254` (Reset); Upstream: `packages/keybr-textinput-events/lib/timetotype.ts`, `inputhandler.ts` (`handleInput`).
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Beim Backspace `lastInputAtRef.current = performance.now()` setzen und die Shift-Halbierung durch eine kleine Modifier-Zählung ersetzen, oder gleich `TimeToType` portieren.

#### B9 – Gespeicherte Ergebnisse werden beim Laden nicht validiert; `Result` ohne Layout/Texttyp; 500er-Limit
- **Beschreibung:** `recordResult` prüft neue Ergebnisse mit `result.validate()`. `parseProgress` übernimmt gespeicherte Ergebnisse aber ungeprüft: `parseSample` akzeptiert jede endliche Zahl (auch 0, negative oder extrem kleine Werte), `parseStoredResult` nur die Struktur. Manipulierte oder ältere Daten mit z. B. `timeToType = 20` erzeugen eine zu hohe Konfidenz und schalten Buchstaben fälschlich frei. Upstream repariert solche Daten mit `recoverResults` (ungültige Proben entfernen, Ergebnis neu validieren). Zudem fehlen `layout` und `textType` im lokalen `Result`, daher gibt es keine Gruppierung/Filterung nach Layout-Familie wie `Lesson.filter`/`ResultGroups. `MAX_RESULTS = 500` schneidet die Historie still ab (bewusste Begrenzung, aber begrenzt Auswertungen).
- **Datei:Zeile:** `src/lib/keybrProgress.ts:23` (`MAX_RESULTS`), `80-107` (`parseSample`/`parseStoredResult`), `134-156` (`parseProgress`); `src/lib/keybr/stats.ts:182-220` (`Result` ohne `layout`/`textType`); Upstream: `packages/keybr-result/lib/recover.ts`, `lib/result.ts`, `lib/group.ts`.
- **Schwere:** P2
- **Aufwand:** M
- **Vorschlag:** Beim Laden jede Probe mit `validateSample` filtern und das Ergebnis mit `Result.validate()` prüfen (Port von `recoverResults`); `layout`/`textType` als optionale Felder aufnehmen, bevor weitere Layouts/Modi kommen.

#### B10 – Nach Überspringen/Neustart bleibt das alte Ergebnis stehen; Skip erhöht die Lektionsnummer nicht
- **Beschreibung:** `loadLesson` und `startSession` setzen `outcome` nicht zurück. Nach „Überspringen“ (`Ctrl+→`) oder „Neu starten“ (`Esc`) bleibt deshalb das Ergebnis der vorigen Lektion über dem neuen Text stehen, obwohl die neue Lektion schon läuft. Außerdem setzt `loadLesson` `sessionNumber` immer auf `state.lessons + 1`; da Skip und Neustart `lessons` nicht erhöhen, bleibt die Dateianzeige `lektion-01.txt` nach einem Skip unverändert. Das Inline-Ergebnis selbst ist Anforderung und kein Fehler.
- **Datei:Zeile:** `src/components/Trainer.tsx:248-263` (`startSession`), `265-275` (`loadLesson`), `277-288` (`beginLesson`/`restartLesson`), `313-330` (`setOutcome`), `410-413` (Skip-Kürzel), `834` (`sessionNumber`), `191` (`outcome`-State); Upstream: `packages/keybr-lesson/lib/lesson.ts` (nur Lektionsergebnis der abgeschlossenen Lektion).
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Beim Skip das alte Ergebnis ausblenden (z. B. `setOutcome(null)` in `beginLesson`) oder mit Hinweis „vorige Lektion“ kennzeichnen; für die Dateianzeige einen separaten Lektionszähler führen oder nach Skip hochzählen.

#### B11 – Einstellungen wirken mitten in einer Lektion nicht auf die Eingabe
- **Beschreibung:** `changeSettings` erzeugt eine neue Lektion nur, wenn der Text noch unberührt ist. Bei laufender Lektion bleiben Text und `TextInput` mit den alten Einstellungen bestehen. Die Oberfläche zeigt die Checkboxen („Cursor bei Fehler anhalten“, „Einfache Fehler verzeihen“, „Leertaste überspringt den Rest des Wortes“, „Neu starten“-Verhalten) aber sofort im neuen Zustand. Ein Nutzer, der mitten in der Lektion „Leertaste überspringt …“ einschaltet, sieht die Option aktiv, die Leertaste überspringt aber erst in der nächsten Lektion. Upstream liest die Eingabe-Einstellungen pro Ereignis aus den aktuellen Settings (`toTextInputSettings`).
- **Datei:Zeile:** `src/components/Trainer.tsx:471-485` (`changeSettings`), `98-104` (`makeTextInput` friert die Flags ein), `395-446` (Eingabe nutzt `inputRef.current`); Upstream: `packages/keybr-textinput-events/lib/inputhandler.ts` bzw. `packages/keybr-textinput/lib/settings.ts` (`toTextInputSettings`), Nutzung in der Trainingsseite.
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Eingabe-Flags (`stopOnError`, `forgiveErrors`, `spaceSkipsWords`) bei Änderung sofort in die laufende `TextInput` übernehmen oder die Checkboxen bis zur nächsten Lektion deaktivieren und den Hinweis „gilt ab nächster Lektion“ anzeigen.

#### B12 – `prepareLesson` baut Wörterbuch und Modellfilter bei jedem Aufruf neu
- **Beschreibung:** Jeder Aufruf von `prepareLesson` erzeugt ein neues `GuidedLesson`. Der Konstruktor filtert die 10.000 Wörter und indiziert das Wörterbuch neu (`guided.ts:42-44`). `prepareLesson` wird beim initialen Rendern, bei jedem `loadLesson`, bei `previewKeys` (jede Fortschrittsänderung) und zusätzlich in `App.tsx` für den Lernpfad aufgerufen – bei einer abgeschlossenen Lektion also mehrfach. Das ist unnötige Arbeit im UI-Pfad; `AlgorithmSection.tsx:57` erzeugt zudem pro Anzeige eine weitere `GuidedLesson`.
- **Datei:Zeile:** `src/lib/keybrProgress.ts:241-248`, `src/lib/keybr/guided.ts:31-45`, `src/components/Trainer.tsx:175`, `214`, `267`, `304`, `src/App.tsx:339`; Upstream: `packages/keybr-lesson/lib/lesson.ts` (Lesson wird von der Seite gehalten, nicht pro Rendern neu gebaut).
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** `Dictionary` (und ggf. `GuidedLesson`) pro CodePoint-Satz cachen, z. B. im Modul von `keybrProgress.ts`, und `prepareLesson`-Ergebnis zwischen App und Trainer teilen (eine Quelle für `previewKeys`/Lernpfad).

#### B13 – RNG-Anbindung: LCG vorhanden, aber nicht an die Lektionserzeugung angeschlossen
- **Beschreibung:** Upstream nutzt einen steuerbaren RNG-Stream (`Lesson.rng = LCG(Date.now())`, `generate(lessonKeys, rng)`, mit `mark`/`reset`). Lokal ist `LCG` portiert, aber ohne `mark`/`reset`; `Trainer` ruft `lesson.generate(lessonKeys)` ohne RNG auf, sodass `Math.random` verwendet wird. Nur `AlgorithmSection.tsx:57` und Tests nutzen `LCG`. Eine Lektion ist damit nicht über einen Seed reproduzierbar; für das Lernen ist das Verhalten gleichwertig.
- **Datei:Zeile:** `src/lib/keybr/rand.ts:38-47`, `src/lib/keybr/guided.ts:121`, `src/components/Trainer.tsx:176`, `268`; Upstream: `packages/keybr-rand/lib/rng/lcg.ts` (`RNGStream` mit `mark`/`reset`), `packages/keybr-lesson/lib/lesson.ts` (`Lesson.rng`).
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** RNG-Stream an `GuidedLesson.generate` durchreichen (z. B. ein pro Trainer-Sitzung erzeugter `LCG(Date.now())`) oder bewusst bei `Math.random` bleiben und die Abweichung dokumentieren.

#### B14 – README beschreibt nicht mehr den aktuellen Stand („alle keybr-Einstellungen“, „Buchstaben-Set“, „Ergebnisbildschirm“)
- **Beschreibung:** Das README nennt „Buchstaben-Set mit Konfidenz und gesperrten Tasten, Fokus-Details (zuletzt/Best)“ – ersetzt durch die Lernübersicht (`Trainer.tsx:563-668`), die keine zuletzt/Best-Details zeigt. Es nennt „alle keybr-Einstellungen“ – tatsächlich sind nur die Guided- und Eingabe-Einstellungen vorhanden (es fehlen u. a. Textdarstellung, Modi, Tagesziel; siehe B2–B4). Es nennt „Ergebnisbildschirm“, tatsächlich gibt es ein Inline-Ergebnis. Auch die Beschreibung des Key-Sets im Lernalgorithmus-Abschnitt ist veraltet.
- **Datei:Zeile:** `README.md:25-31`, `src/lib/keybr/settings.ts:4-29`, `src/components/Trainer.tsx:563-668` (Lernübersicht), `871-881` (Inline-Ergebnis); Upstream: `packages/keybr-lesson/lib/settings.ts`, `packages/keybr-textinput/lib/settings.ts` (`textDisplayProps`).
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** README aktualisieren: Lernübersicht statt Buchstaben-Set, „alle Einstellungen des geführten Modus und der Eingabe“ statt „alle keybr-Einstellungen“, Inline-Ergebnis statt Ergebnisbildschirm; fehlende Keybr-Bereiche als „noch nicht portiert“ auflisten.

## 4. Kurze Empfehlung

1. **Sofort und klein:** B1 (Auto-Repeat), B5 (Lizenzhinweise + Quellcode-Link), B10 (Ergebnis nach Skip), B11 (Einstellungen mitten in der Lektion) und B14 (README) beheben – alle mit Aufwand S.
2. **Danach für echte Keybr-Nähe:** B2 (eigener Text und Zahlen zuerst), B3 (Tagesziel und Statistikseite), B4 (Lernrate/Prognose). Diese drei decken die auffälligsten fehlenden Keybr-Funktionen ab und passen zu den bereits notierten Empfehlungen 3, 4 und 6.
3. **Vor Erweiterungen der Modi/Layouts:** B6 (Normalisierung), B7 (Eingabeweg/AltGr/tote Tasten), B8 (Zeitmessung), B9 (Validierung/Layout-Felder) und B12 (Caching) erledigen, damit eigene Texte, weitere Layouts und Statistiken nicht auf wackeliger Grundlage aufbauen.
