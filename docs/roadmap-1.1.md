# Roadmap 1.1 – TIPP10 Fingersystem-Trainer

- **Datum:** 24.12.2026
- **Ausgangsstand:** Version 1.0.0, Commit `4147295` auf `main`, Tag `v1.0.0`
- **Ziel:** Version 1.0.0 öffentlich betreiben und live prüfen; danach die Arbeitsgrundlage für Version 1.1.0 legen.

## Grundregeln

1. Vor jedem Schritt Roadmap und Status lesen. Ist ein Vorgänger blockiert, der für den Schritt nötig ist, stoppen und berichten.
2. Umkehrbare Entscheidungen selbst treffen und dokumentieren. Bei Force-Push, Löschen fremder Daten, Kosten oder Lizenzunklarheit stoppen.
3. GitHub nur über die verbundene GitHub-Integration oder vorhandene Zugangsdaten. Kein Upload von Code oder Bundles zu Drittdiensten, kein Force-Push. Klappt das nicht, den Stand lokal lassen und den Grund melden.
4. Neue Pakete nur dort, wo ein Prompt sie ausdrücklich erlaubt.
5. Bestehende Nutzerdaten im Browser müssen lesbar bleiben.
6. Nicht Geprüftes als nicht geprüft kennzeichnen.

## Plan

| Nr. | Schritt | Inhalt | Status |
| --- | --- | --- | --- |
| 1 | Deploy 1.0.0 | `.gitignore` prüfen und committen; `typecheck`, `test`, `build` frisch aus dem Commit; Veröffentlichung als Production-Site über Freebuff; Live-Prüfung unter der öffentlichen URL. | **erledigt** (24.12.2026) |
| 2 | E2E + CI | Playwright-E2E-Tests für Kernabläufe und GitHub-Actions-CI für `typecheck`, `test`, `build`, E2E. | **erledigt** (24.12.2026) |
| 3 | Tagesziel | F9-Rest: Tagesziel (`dailyGoal`) als Einstellung, Anzeige in Trainer und Statistik, Export/Import rückwärtskompatibel. | **erledigt** (24.12.2026) |
| 4 | Übungsinhalte | F13-Rest: Wortlisten-Modus (`WordListLesson`) und Code-Schnipsel (`CodeLesson`) mit eigenen, lizenzierten Inhalten; Buchinhalte (`BooksLesson`) bewusst nicht umgesetzt, weil keine Buchtexte vorliegen. | **erledigt** (24.12.2026) |
| 5 | Prognose | F10: Lernrate (`LearningRate`, `findSession`) und Tempo-Prognose aus der gespeicherten Historie, in der Statistik nachvollziehbar und mit Unsicherheit dargestellt. | **erledigt** (24.12.2026) |
| 6 | Release 1.1.0 | Ergebnisse aus 2–5 integrieren, Version auf `1.1.0`, Doku und Status aktualisieren, vollständiger Prüflauf, Tag `v1.1.0`, GitHub Release, Production-Deploy und Live-Kurzprüfung. Nicht starten, solange einer der Schritte 2–5 blockiert ist. | offen |

## Frühere Schritte (1–3)

Die ausführlichen Ergebnisse der Schritte 1–3 (Deploy 1.0.0 mit Live-Prüfungen, E2E + CI, Tagesziel) stehen unverändert im Archiv: [`docs/roadmap-1.1-archiv.md`](roadmap-1.1-archiv.md).

## Schritt 4 – Übungsinhalte: Ergebnis

### 4.1 Inhalte und Lizenzen

- **Vorgehen:** Zwei parallele Subagenten legten nur Entwürfe unter `docs/content/` an (A: deutsche Wortlisten, B: Code-Snippets); alle gemeinsamen App-Dateien änderte der Hauptagent.
- **Wortlisten:** [`docs/content/wordlists.json`](content/wordlists.json) mit `alltag-woerter` (317 häufige Wörter, beim Üben mit Leerzeichen verbunden) und `satzzeichen-grossschreibung` (30 kurze Sätze/Fragen mit Großschreibung, Umlauten/ß und `. , ? ! : ;`). Provenienz, Quelle je Liste, Lizenz und Zeichensatz stehen in [`docs/content/wordlists.md`](content/wordlists.md).
- **Code-Snippets:** [`docs/content/code-snippets.json`](content/code-snippets.json) mit 12 einzeiligen, selbst geschriebenen Snippets (je 4 JavaScript, Python, Shell; 37–66 Zeichen). Dokumentation in [`docs/content/code-snippets.md`](content/code-snippets.md).
- **Lizenzprüfung:** Alle Wörter, Sätze und Snippets sind vollständig selbst für dieses Projekt erstellt; es wurden keine fremden Wortlisten, Frequenzlisten, Korpora, Wörterbücher, Code-Vorlagen oder Buchtexte übernommen. Alle Inhalte stehen unter **AGPL-3.0-only** (Projektlizenz, `LICENSE`); Quelle und Lizenz sind je Eintrag/Liste im JSON und in den beiden `.md`-Dateien belegt. Keine Buchtexte und kein `BooksLesson`; bei Zweifeln wurde nichts aufgenommen. Tests prüfen Inhalte und Lizenzangaben.

### 4.2 Modi, Engine und Einstellungen

- **Modi:** `wordlist` (Label „Wortliste“) und `code` (Label „Code“) in `LESSON_MODES`, eingebaut wie der vorhandene Modus „Eigener Text“: Modus-Tabs im Trainer, passende Lade-/Ergebnis-/Übersichtstexte, `lang="en"` für Code.
- **Einstellungen:** Additive Felder `wordListId` (`alltag-woerter` Standard, `satzzeichen-grossschreibung`) und `codeLanguage` (`javascript` Standard, `python`, `shell`) in `KeybrSettings`/`DEFAULT_SETTINGS` (`src/lib/keybr/settings.ts`), mit Guards in `src/lib/keybr/contentids.ts`. Alte Profile und alte Version-2-Exporte ohne die Felder laden mit den Standardwerten; Export enthält sie automatisch; Import prüft sie mit Feldnamen (`progressImportValidation.ts`), ungültige Werte werden verständlich abgelehnt. Bestehende Schlüssel in `tipp10-keybr-v2` bleiben unverändert.
- **Engine:** Neue reine Module `src/lib/keybr/wordlist.ts` (`WordListLesson`, `WordListContent`, `wordListItemCodePoints`) und `src/lib/keybr/code.ts` (`CodeLesson`, `CodeSnippet`), eingebunden in `src/lib/keybr/lessonmodes.ts` und `src/lib/keybrProgress.ts` (`prepareLesson`/`generateLessonText` mit Content-Cache und Guided-Fallback). Wortliste erzeugt Fragmente von 100–200 Zeichen aus ganzen Wörtern; die Satzliste behält ganze Sätze mit Satzzeichen. Code liefert je Lektion genau ein Snippet und zykliert innerhalb der gewählten Sprache. Beide sind `LessonKeys.includeAll`-Lektionen: alle Buchstaben des Modells sind aktiv.

### 4.3 Zeichenabdeckung und Finger-/Modifier-Hinweise

- **Prüfung je Layout:** Jedes Zeichen der Wortlisten und Code-Snippets ist auf Deutsch QWERTZ (`de-qwertz`) und US QWERTY (`us-qwerty`) tippbar; die Tastatur- und Fingerhinweise nutzen die bestehenden Funktionen aus `src/lib/layouts.ts`/`src/components/keyboard.ts` (`keyForChar`, `fingerForChar`, `modifierHint`). Unit-Tests prüfen alle Zeichen beider Layouts und die Hinweise.
- **Wortlisten auf US QWERTY:** Wie bei „Eigener Text“ werden Inhalte beim Laden über `filterText` gegen die Zeichen des Layouts angepasst (`ä→a`, `ö→o`, `ü→u`, `ß→ss`, Großschreibung analog); auf Deutsch QWERTZ bleiben die Listen unverändert. Keine stillen Lücken: Jeder erzeugte Text wird gegen die erlaubten Zeichen geprüft.
- **Code-Snippets:** Sie sind auf beiden Layouts unverändert und vollständig tippbar. AltGr-Zeichen auf Deutsch QWERTZ werden korrekt angezeigt: `{` = AltGr+7 (rechter Zeigefinger, Taste `de-num-7`), `[` = AltGr+8, `]` = AltGr+9, `}` = AltGr+0, `\` = AltGr+ß, `|` = AltGr+`<`; auf US QWERTY sind `[`, `]`, `\` direkt und `{`, `}`, `|` mit Shift tippbar. Der E2E-Test prüft bei `{` den Hinweis „AltGr halten“, den rechten Zeigefinger (`data-finger="4"`) und die erwartete Taste `[data-key-id="de-num-7"]`.

### 4.4 Statistik und Freischalten (Entscheidung)

- **Entscheidung:** Orientiert an keybr und am Verhalten von „Eigener Text“ fließen Ergebnisse aus Wortliste und Code **in die Buchstabenstatistik ein**. Während dieser Modi sind alle Modellbuchstaben aktiv; der adaptive Fokus und das schrittweise Freischalten **pausieren** (wie bei „Eigener Text“). Es werden keine neuen Buchstaben freigeschaltet und kein Fokus erzwungen; die Lernübersicht zeigt alle aktiven Buchstaben. `finishLesson` meldet „Neu freigeschaltet“/Fokus nur, wenn die nächste Lektion im Modus `adaptive` läuft, damit ein Moduswechsel mit laufender Lektion keine falsche Freischaltung meldet.
- **Satz in der Oberfläche:** Im Trainer steht unter der Listen-/Sprachauswahl genau ein Satz: „Ergebnisse fließen in deine Buchstabenstatistik ein; der adaptive Fokus und das Freischalten pausieren in diesem Modus.“

### 4.5 Lazy-Loading und Bundle-Größe

- **Bedarfsladen:** Inhalte werden nicht in das Hauptbundle übernommen. `src/lib/practiceContent.ts` lädt sie per dynamischem Import über `src/content/wordlists.ts` bzw. `src/content/codeSnippets.ts` (JSON aus `docs/content/`) erst, wenn der Modus gewählt oder ein gespeicherter Content-Modus wiederhergestellt wird; danach werden sie im Registry-Cache gehalten. Die Lade-/Fehlerzustände erscheinen im Trainer. Die E2E-Tests belegen, dass vor der Auswahl keine `wordlists-*`-/`codeSnippets-*`-Skripte geladen werden und danach nur der jeweils benötigte Chunk.
- **Neue Lazy-Chunks:** `wordlists-BOGg4Q5o.js` 5.614 B / gzip 2.619 B; `codeSnippets-C12aMqPV.js` 2.712 B / gzip 860 B.
- **Messung:** Frischer Build (`rm -rf dist && bun run build`) des Ausgangsstands (aus `HEAD` = `153056b`) und des Endstands, gleiche Umgebung; gzip = Node `zlib` Level 6 auf die gebauten Dateien. Die gehashten Dateinamen wechseln, deshalb sind die Rollen genannt.

| Datei | vorher (B / gzip B) | nachher (B / gzip B) | Differenz (B / gzip B) |
| --- | --- | --- | --- |
| Entry `index-*.js` | 374.370 / 125.036 | 375.257 / 125.293 | +887 / +257 |
| `TrainerPage-*.js` | 51.591 / 15.524 | 57.007 / 16.880 | +5.416 / +1.356 |
| `keybrProgress-*.js` | 120.115 / 45.693 | 123.049 / 46.691 | +2.934 / +998 |
| CSS `index-*.css` | 78.289 / 15.332 | 78.846 / 15.431 | +557 / +99 |
| `wordlists-*.js` (neu, lazy) | – | 5.614 / 2.619 | neu |
| `codeSnippets-*.js` (neu, lazy) | – | 2.712 / 860 | neu |
| **Summe JS + CSS** | **672.761 / 221.246** | **690.881 / 227.440** | **+18.120 / +6.194 (+2,7 %)** |

Die Summe steigt leicht, weil die Content-Logik und Auswahl-Oberfläche im Trainer- und Engine-Chunk liegen; die eigentlichen Inhalte (8.326 B / 3.479 B gzip) kommen erst bei Bedarf dazu.

### 4.6 Tests, Prüflauf und UI-Kontrolle

- **Unit-Tests:** Neue `tests/keybr/practiceContent.test.ts` mit 17 Tests: Inhalte/Lizenzangaben, Lazy-Registry (nichts registriert vor dem Laden), Zeichenabdeckung und Hinweise je Layout (inkl. US-Anpassung und AltGr/Shift für `{}[]\`), Wortlisten-/Code-Lektionen (Länge, ganze Sätze, Snippets in Reihenfolge/Sprache), `prepareLesson`/`generateLessonText` und `includeAll`-Verhalten, Statistik/Freischalten (Ergebnisse fließen in Buchstabenstatistik ein, kein Fokus, kein Teil-Freischalten) sowie Einstellungen, Persistenz und Importvalidierung. Gesamtlauf `bun test`: **211 bestanden, 0 fehlgeschlagen, 61.025 `expect()`-Aufrufe, 19 Dateien** (1,78 s).
- **E2E-Tests:** Neue `e2e/practiceContent.e2e.ts` mit 2 Tests: Wortliste (kein Content-Skript vor der Auswahl, Lazy-Chunk nach Klick, Standardliste und Satzzeichenliste, Lektion abschließen, Ergebnis, Profil, Listenwechsel, Neuladen/Persistenz) und Code (Lazy-Chunk, JavaScript-Snippet tippen, AltGr-/Finger-/Tastenhinweis bei `{`, Abschluss, Profil, Sprachwechsel Python, Neuladen/Persistenz). Gesamtlauf `bun run test:e2e`: **31 bestanden** (1,3 min), Exit 0; nach der letzten kosmetischen Entfernung der doppelten Fußzeile liefen die beiden Practice-Content-Tests erneut grün.
- **Weitere Prüfungen:** `bun run typecheck` Exit 0; `bun run build` Exit 0.
- **UI-Kontrolle:** Vier Screenshots lokal erzeugt (nicht im Repo versioniert) unter `docs/verification/schritt-4-uebungsinhalte/`: `trainer-wortliste-1440.png`, `trainer-satzzeichen-1440.png`, `trainer-code-1440.png`, `trainer-wortliste-390.png`. Geprüft: Modus-Tabs, Auswahl, Meta-Zeile („317 Wörter/30 Sätze/4 Snippets · eigene Inhalte · AGPL-3.0“), Statistik-Satz, Tastaturhinweise; bei 390 px kein horizontaler Überlauf (`scrollWidth - innerWidth` = 0 in beiden Modi), Konsole/`pageerror` leer. Nach der Sichtprüfung wurde die doppelte Statistik-Satzzeile in der Lernübersicht entfernt, sodass der Satz nur einmal unter der Auswahl steht.
- **CI:** Der Workflow `.github/workflows/ci.yml` lief auf dem Umsetzungs-Commit `8af7857` mit `typecheck`, `test`, `build` und E2E erfolgreich (alle Schritte grün): <https://github.com/qwew4059-pixel/tipp10-fingersystem/actions/runs/51578697169>. Der abschließende Doku-Commit durchläuft denselben Workflow; die Läufe stehen unter <https://github.com/qwew4059-pixel/tipp10-fingersystem/actions/workflows/ci.yml>.

**Nicht geprüft (als nicht geprüft gekennzeichnet):** keine Buchinhalte/`BooksLesson` (bewusst weggelassen, keine Buchtexte); kein Live-Deploy/Production-Check für Schritt 4; kein zweiter Browser außer Chromium, kein echter Screenreader, keine reale Hardware-Tastatur und kein Mobilgerät; Code-Snippets werden nicht in JavaScript-/Python-/Shell-Laufzeiten ausgeführt, sondern nur auf Tippbarkeit/Zeichenabdeckung geprüft; das US-Layout ist für die neuen Modi nur per Unit-Test geprüft, nicht per E2E; der Wortliste-E2E tippt die Standardliste (Kleinbuchstaben), die Satzzeichenliste wird im E2E nur angezeigt/geprüft (Zeichenabdeckung/Hinweise je Layout per Unit-Test).

## Schritt 5 – Prognose: Ergebnis

### 5.1 keybr-Vorlage und Übernahme

- **Geprüft:** keybr.com, Commit `05a37bc5265f65ff538c59c613db29442f345d51` (temporärer Klon unter `/tmp`, danach gelöscht). Vorlage: letzte 30 Samples je Taste, `findSession` (Schnitt nach > 1 h Pause oder Verlangsamung mit mindestens vier Folgesamples), Polynomgrad 1/2/3 (≤ 10 / 11–20 / > 20 Samples), R² ≥ 0,5, Ableitung am letzten Index, Zielkreuzung innerhalb von 50 Lektionen.
- **Übernommen:** `src/lib/keybr/learningsession.ts` (`findSession`) und `src/lib/keybr/learningrate.ts` (`analyzeLearningRate`, `LearningRate.from`) nutzen vorhandene `KeyStats.samples` und `settings.targetSpeed`; keine neue Speicherung oder Profilversion. Intern CPM, Anzeige WPM (÷ 5); die keybr-Referenzwerte (5 Samples, 400 → 360 ms, Ziel 175 CPM) ergeben identisch R² 0,9990293383742471, 0,832986832986835 WPM/Lektion, 3 Lektionen.
- **Abweichungen (Details in [`docs/prognose.md`](prognose.md)):** sicheres Ergebnisobjekt mit Status und `null` statt NaN; `declining` mit positivem Betrag („Rückgang um …“); mindestens 4 Samples nach `findSession`; ungültige Samples gefiltert, Zieltempo-Fallback 175 CPM; x-Achse auf Phasenbeginn verschoben; Status `insufficient`, `uncertain`, `stagnant`, `declining`, `reached` (aktuelles Tempo ≥ Ziel), `projected`, `beyond_horizon`; keine separate Ausreißer-Entfernung (Glättung α = 0,1 und R²-Schwelle).

### 5.2 Schwellen, Anzeige und Formulierungen

- **Schwellen:** mindestens 5 Samples im 30er-Fenster (keybr `hasData`) und 4 in der Phase (kleinste Verlangsamungsphase bei keybr); R² ≥ 0,5 (keybr); Stagnation unter 0,05 WPM/Lektion bzw. gleichem Tempo (unter der Rundungsgrenze der 0,1-WPM-Anzeige); Rückgang ab −0,05 WPM/Lektion; Horizont 50 Lektionen (keybr). Begründung in `docs/prognose.md`.
- **Formulierungen:** sachlich, ermutigend, als Schätzung gekennzeichnet, z. B. „+0,3 WPM je Lektion“, „Voraussichtlich noch 26 Lektionen bis zum Zieltempo (Schätzung).“, „Für eine Schätzung gibt es noch nicht genug Daten.“, „Zieltempo erreicht – gut gemacht.“ Keine Zahl bei Stagnation/Rückgang/unsicherer Lage, kein negatives Vorzeichen, nie NaN/Infinity. Texte: `src/lib/forecastText.ts`.
- **Anzeige:** Kasten „Lernrate · Schätzung“ in der Fokus-Karte der Lernübersicht (`TrainerOverview`, Datenbasis „N Lektionen · R² X %“) und kompakte Zeile je schwächster Taste auf `/statistik` (`StatisticsPage`, Datenbasis im Tooltip); Empty-State-Bullet ergänzt, Styles additiv.
- **Datenbasis:** nur gültige gespeicherte Buchstabenproben; Zahlenlektionen liefern keine Buchstabenproben, ungültige Lektionen werden nicht gespeichert; eigene Texte, Wortlisten und Code zählen wie in Schritt 4. `docs/statistik-konzept.md` um Abschnitt 5a ergänzt.

### 5.3 Tests, Prüflauf und Browserkontrolle

- **Unit-Tests:** Neu `tests/keybr/forecast.test.ts` mit 17 Tests (u. a. `findSession`, keybr-Referenz, zu wenig Daten, Verbesserung, Stagnation, Verschlechterung, Ausreißer, ein Datenpunkt, Ziel erreicht/geändert, ungültige Werte, Zahlenmodus, endliche/nicht negative Werte, keine verbotenen Zeichen). `bun test`: **228 bestanden, 0 fehlgeschlagen, 61.735 `expect()`-Aufrufe, 20 Dateien** (1,49 s).
- **E2E-Tests:** Neu `e2e/forecast.e2e.ts` mit 3 Tests (leere Daten, gefüllte Daten inkl. 390 px, Stagnation ohne Zahl). `bun run test:e2e`: **34 bestanden** (1,1 min), Exit 0. `bun run typecheck` und `bun run build`: Exit 0.
- **Build:** Exit 0; Summe JS+CSS 698.690 B / gzip 229.756 B (+7.809 B / +2.316 B gzip gegenüber Schritt 4, +1,1 %); neuer gemeinsamer Prognose-Chunk 12,92 kB / gzip 4,78 kB.
- **Browserkontrolle:** Screenshots lokal (nicht versioniert) unter `docs/verification/schritt-5-prognose/`: leer und gefüllt in Trainer und `/statistik` bei 1440 px, gefüllt bei 390 px; Konsole/`pageerror` leer, `scrollWidth − innerWidth` = 0. Sichtgeprüft: Texte, Umbruch, Kartenhöhen.
- **CI:** Der Workflow `.github/workflows/ci.yml` lief auf dem Umsetzungs-Commit `e882ee0` mit `typecheck`, `test`, `build` und E2E erfolgreich: <https://github.com/qwew4059-pixel/tipp10-fingersystem/actions/runs/51585723960>. Der abschließende Doku-Commit durchläuft denselben Workflow.

**Nicht geprüft (als nicht geprüft gekennzeichnet):** Prognose ist eine Polynom-Extrapolation ohne Konfidenzintervall und ohne eigene robuste Ausreißer-Regression; Schwellen sind dokumentierte Heuristiken, keine statistische Garantie. Kein Browser außer Chromium, kein Screenreader, kein Mobilgerät, keine visuelle Abnahme durch Menschen; kein Live-Deploy für Schritt 5.

## Hinweise für die folgenden Schritte

- **Schritt 2 (E2E + CI):** erledigt. Neue E2E-Tests gehören als `e2e/*.e2e.ts` mit dem `test`-Export aus `e2e/support.ts` dazu, damit die Konsolen-Prüfung greift.
- **Schritt 3 (Tagesziel):** erledigt. `dailyGoal` (0–120 Minuten, Standard 10, 0 = Aus) ist additiv in Einstellungen, Export und Import; Tageswerte werden nicht gespeichert, sondern in `src/lib/statistics.ts` aus `results` berechnet.
- **Schritt 4 (Übungsinhalte):** erledigt für Wortliste und Code. Inhalte liegen in `docs/content/*.json` mit Provenienz/Lizenz in den zugehörigen `.md`-Dateien; Änderungen an Inhalten brauchen `tests/keybr/practiceContent.test.ts` (Lizenz/Zeichenabdeckung/Hinweise) und bleiben lazy geladen. Inhalte nur aufnehmen, wenn Herkunft und Lizenz eindeutig AGPL-3.0-kompatibel sind; keine Buchtexte ohne geklärte Lizenz. Statistik-Entscheidung: Ergebnisse zählen, Fokus/Freischalten pausieren (Satz in der Oberfläche).
- **Schritt 5 (Prognose):** erledigt. Reine Funktionen in `src/lib/keybr/learningrate.ts`/`learningsession.ts`, eingebunden in `src/lib/statistics.ts` (`LetterProgress.forecast`); Texte in `src/lib/forecastText.ts`; Schwellen und Abweichungen in `docs/prognose.md`. Prognose bleibt Schätzung, nie NaN/Infinity/negativ; neue Statusfälle dort ergänzen und in `tests/keybr/forecast.test.ts` sowie `e2e/forecast.e2e.ts` prüfen.
- **Schritt 6 (Release 1.1.0):** Erst starten, wenn 2–5 abgeschlossen oder ausdrücklich aus dem Umfang genommen sind. Vor Tag und Release: vollständiger Prüflauf, Version in `package.json`, README/Status/Roadmap aktualisieren, Production-Deploy und Live-Kurzprüfung.

## Offene Punkte

- **Schritt 1–5:** Keine funktionalen offenen Punkte. Bewusst nicht geprüft bzw. nicht umgesetzt: Buchinhalte/`BooksLesson` (keine Buchtexte), Live-Deploy-Prüfung für die Schritte 4 und 5, Fehlerfall mit CI-Artefakt-Upload, Pull-Request-Trigger, weitere Browser, Screenreader, visuelle Abnahme durch Menschen.
- **Betrieb:** Die frühere Site `vokabla-wr3l68.freebuff.site` aus einem anderen Chat bleibt als ältere öffentliche Kopie bestehen; sie trägt ein `GITHUB_TOKEN`-Secret und wurde nicht angefasst. Zuständigkeit dafür liegt beim anderen Chat.
- **Fachliche Restlücken:** Buchinhalte (F13-Rest); außerdem F14-Rest (Dead Keys, IME, Einfügen). Wortlisten, Code-Snippets und Prognose (F10) sind umgesetzt.
- **Lizenz der Farbpaletten (omarchy.org):** vor kommerzieller Nutzung klären; keine Rechtsberatung.
- **Werkzeuge:** E2E-Tests (`bun run test:e2e`, Playwright/Chromium) und CI (`.github/workflows/ci.yml`) sind eingerichtet; eine Lint-/Format-Konfiguration gibt es weiterhin nicht.
