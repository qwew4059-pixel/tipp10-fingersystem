# Lernrate und Tempo-Prognose (Schritt 5)

- **Datum:** 24.12.2026
- **Ausgangsstand:** Commit `b03ffc2` auf `main`
- **Ziel:** Nutzer sehen ehrlich eingeschätzt, wie schnell sie sich je Fokus-Buchstabe dem Zieltempo nähern. Die Anzeige ist als Schätzung gekennzeichnet und zeigt bei unsicherer Datenlage keine Zahl.
- **Umsetzung:** reine Funktionen in `src/lib/keybr/learningsession.ts` und `src/lib/keybr/learningrate.ts`, Einbindung in `src/lib/statistics.ts` und `src/lib/forecastText.ts`, Anzeige in `src/components/trainer/TrainerOverview.tsx` und `src/components/StatisticsPage.tsx`; CSS additiv in `src/styles-prognose.css`.

## 1. Vorlage bei keybr

Geprüft am 24.12.2026 in einem temporären Klon von <https://github.com/aradzie/keybr.com> (Commit `05a37bc5265f65ff538c59c613db29442f345d51`, danach gelöscht). Relevante Dateien: `packages/keybr-lesson/lib/learningrate.ts`, `packages/keybr-lesson/lib/learningsession.ts`, `packages/keybr-math/lib/{polynomial-regression,sle,linear-regression,polynomial,model,vector,util}.ts` sowie die Anzeige in `packages/keybr-lesson-ui/lib/{KeyDetails,format}.tsx` und `packages/page-practice/lib/practice/LearningRateDescription.tsx`.

keybr rechnet je Taste mit den `KeySample`s aus `MutableKeyStatsMap` (Bereits in `src/lib/keybr/keystats.ts` portiert):

1. **Datenbasis:** höchstens die letzten 30 Samples der Taste. Jedes Sample enthält den Lektionsindex, den Zeitstempel, Anschlagszahlen, die rohe Tippzeit `timeToType` und die geglättete Tippzeit `filteredTimeToType` (exponentielle Glättung mit α = 0,1).
2. **Mindestmenge:** `LearningRate.from` liefert nur ab 5 Samples (`hasData`) ein Ergebnis, sonst `null`.
3. **Aktuelle Lernphase (`findSession`):** Vom neuesten Sample rückwärts wird die Phase ab dem letzten Bruch genommen: bei einem Abstand von mehr als einer Stunde oder bei einer Verlangsamung (`filteredTimeToType` steigt gegenüber dem vorigen Sample) und mindestens vier Samples ab dem Schnitt.
4. **Trend:** Polynomregression kleinsten Quadrats über die Lektionsindizes (`index + 1`) und die Geschwindigkeit in Zeichen pro Minute (`60000 / filteredTimeToType`). Grad 1 bei höchstens 10 Samples, Grad 2 bei 11–20, Grad 3 bei mehr als 20. Die Güte ist das Bestimmtheitsmaß R².
5. **Lernrate:** nur bei R² ≥ 0,5 die Ableitung des Polynoms am letzten Lektionsindex (Zeichen/Minute je Lektion).
6. **Prognose:** nur bei R² ≥ 0,5 und nur, wenn das Polynom das Zieltempo innerhalb der nächsten 50 Lektionen erreicht; sonst bleibt `remainingLessons` NaN.
7. **Anzeige:** „Uncertain“ bei fehlender Rate; „Approximately N lessons remaining … (X % certainty)“ bei einer Prognose; „already unlocked“, wenn die beste Konfidenz ≥ 1 ist.

## 2. Übernahme

- `src/lib/keybr/learningsession.ts` portiert `findSession` mit denselben Grenzen (30 Samples, 5 Mindest-Samples, 1 Stunde Pause, Verlangsamung mit mindestens vier folgenden Samples).
- `src/lib/keybr/learningrate.ts` übernimmt Fenster, Gradwahl, Normalgleichungen, R²-Schwelle 0,5, Ableitung am letzten Index und den Horizont von 50 Lektionen. `LearningRate.from(samples, target)` bleibt als Einstieg erhalten.
- Die Datenstruktur passt ohne Speicherformat-Änderung: `KeyStatsMap` liefert bereits `samples` mit `index`, `timeStamp`, `hitCount`, `missCount`, `timeToType` und `filteredTimeToType`; das Zieltempo kommt aus `settings.targetSpeed`.
- **Einheiten:** intern wie keybr in Zeichen pro Minute (CPM); die Oberfläche rechnet wie im übrigen Projekt mit WPM (÷ 5). Die Prüfung mit den keybr-Referenzwerten (5 Samples, Tippzeit 400 → 360 ms, Ziel 175 CPM) ergibt R² 0,9990293383742471, Lernrate 4,164934164934164 CPM/Lektion = 0,832986832986835 WPM/Lektion und 3 Lektionen Restweg – dieselben Werte wie im keybr-Test.

## 3. Abweichungen von keybr

| Abweichung | Grund |
| --- | --- |
| **Sicheres Ergebnisobjekt statt NaN-Felder.** `analyzeLearningRate` liefert `status`, `targetSpeed`, `sampleCount`, `certainty`, `learningRate`, `remainingLessons`, `currentSpeed`. Jeder Zahlenwert ist `null` oder endlich und nicht negativ. | Die Oberfläche soll nie `NaN`, `Infinity` oder negative Zahlen zeigen. keybr nutzt NaN als internes „nicht verfügbar“. |
| **Richtung im Status, Rate als Betrag.** `declining` liefert die Rate als positiven Betrag in WPM/Lektion; die Anzeige schreibt „Rückgang um 0,4 WPM je Lektion“. | So bleibt die Richtung ehrlich, ohne ein negatives Vorzeichen anzuzeigen. |
| **Mindestens 4 Samples nach `findSession`.** keybr prüft `hasData` nur vor dem Schnitt; ein Schnitt durch eine Pause kann 1–4 Samples übrig lassen und dort NaN erzeugen. Wir verlangen nach dem Schnitt mindestens 4 Samples (eine Verlangsamung behält bei keybr immer mindestens vier), sonst `insufficient`. | Schutz vor sinnlosen Regressionen mit zu wenig Punkten; 4 ist die kleinste Phase, die keybr nach einer Verlangsamung selbst bildet. |
| **Ungültige Samples und Zielwerte werden abgefangen.** Samples mit nicht endlichen oder nicht positiven Werten werden verworfen; ein ungültiges Zieltempo fällt auf 175 CPM zurück; singuläre Gleichungssysteme und nicht endliche Koeffizienten führen zu `uncertain`. | Keine NaN-/Infinity-Fortpflanzung aus beschädigten Importen oder Eingaben. |
| **x-Achse auf den Phasenbeginn verschoben.** Statt `index + 1` wird `index + 1 − ersterIndex` gefittet und am verschobenen letzten Index ausgewertet. | Mathematisch dasselbe Polynom, aber deutlich besser konditionierte Normalgleichungen bei großen Lektionsindizes (bis 500). |
| **Explizite Status statt „Uncertain“ für alles.** `insufficient` (< 5 letzte Samples oder < 4 in der Phase), `uncertain` (R² < 0,5 oder kein stabiler Fit), `stagnant` (konstantes Tempo oder Rate unter der Schwelle), `declining` (Rückgang), `reached` (aktuelles geglättetes Tempo ≥ Ziel), `projected` (Ziel innerhalb von 50 Lektionen), `beyond_horizon` (Verbesserung, aber kein Ziel innerhalb von 50 Lektionen). | Die Oberfläche unterscheidet „noch nicht genug Daten“, „gleich geblieben“, „langsamer geworden“, „Ziel erreicht“ und „mehr als 50 Lektionen“ statt pauschal „Uncertain“. |
| **Ziel erreicht am aktuellen Tempo.** Wir prüfen `currentSpeed >= Ziel` (geglättete Tippzeit des letzten Samples), nicht die historisch beste Konfidenz. | Für eine Prognose zählt der aktuelle Stand; historische Bestwerte können später wieder langsamer geworden sein. |
| **Horizont sichtbar.** Wenn das Polynom das Ziel nicht in 50 Lektionen erreicht, ist `remainingLessons` `null` und die Anzeige sagt „voraussichtlich mehr als 50 Lektionen“, statt eine Zahl zu erfinden. | Gleicher Horizont wie keybr, aber verständlicher als eine fehlende Zahl. |
| **Keine separate Ausreißer-Bereinigung.** Einzelne Ausreißer werden wie bei keybr durch die exponentielle Glättung (α = 0,1) gedämpft; streut der Fit zu stark (R² < 0,5), erscheint „noch nicht genug Daten“. | Das Verfahren bleibt keybr-nah. Ein Ausreißer am Ende führt zu `uncertain`; ein einzelner Ausreißer in der Mitte zu einer vorsichtigen Schätzung oder `uncertain`, nie zu NaN oder negativen Werten. Eine robuste Regression (z. B. Median) wäre eine bewusste Erweiterung und ist nicht umgesetzt. |
| **Keine eigenen Diagramm-Vektoren.** keybr speichert `vIndex`, `vSpeed`, `mSpeed` für ein Chart; wir berechnen nur Rate, Prognose und Güte. | Die Oberfläche zeigt Texte in Lernübersicht und Statistik, kein Prognose-Diagramm. |

## 4. Schwellen und Begründung

| Schwelle | Wert | Begründung |
| --- | --- | --- |
| Beobachtungsfenster | letzte 30 Samples | Von keybr übernommen; ältere Lektionen beschreiben einen früheren Lernstand. |
| Mindest-Samples | 5 (Fenster), 4 (Phase nach Schnitt) | keybr `hasData` = 5; eine Verlangsamungsphase hat bei keybr mindestens 4 Samples. Mit weniger ist kein belastbarer Trend erkennbar. |
| Bestimmtheitsmaß | R² ≥ 0,5 | Von keybr übernommen. R² ist der Anteil der Streuung, den der Trend erklärt; unter 0,5 erklärt das Modell weniger als die Hälfte der Schwankung, die Prognose wäre geraten. |
| Stagnation | Rate < 0,05 WPM/Lektion (absolut) | Die Anzeige rundet auf 0,1 WPM. Kleinere Änderungen erscheinen als 0,0 WPM/Lektion; dann geben wir lieber gar keine Zahl aus. 0,05 WPM/Lektion entspricht 0,25 Zeichen/Minute je Lektion. |
| Rückgang | Rate ≤ −0,05 WPM/Lektion | Gleiche Schwelle in Gegenrichtung; die Anzeige nennt den Betrag als „Rückgang“, aber keine Lektionszahl. |
| Prognose-Horizont | 50 Lektionen | Von keybr übernommen. Weitere Extrapolation eines Polynoms wäre nicht mehr belastbar; die Anzeige nennt „mehr als 50 Lektionen“. |
| Ziel erreicht | aktuelles geglättetes Tempo ≥ Zieltempo | Keine Schätzung nötig; Anzeige „Zieltempo erreicht“. |
| Zieltempo | `settings.targetSpeed` (75–750 CPM) | Wird bei jeder Berechnung frisch gelesen; eine Änderung des Zieltempos berechnet Rate und Prognose sofort neu. |

## 5. Anzeige und Formulierungen

- **Lernübersicht im Trainer (`TrainerOverview`):** In der Karte „Im Fokus“ steht für den aktuellen Fokus-Buchstaben ein Kasten „Lernrate · Schätzung“ mit Rate, einem Satz zur Prognose und der Datenbasis („Datenbasis: 8 Lektionen · R² 95 %“). Beispiele:
  - „+0,3 WPM je Lektion“ und „Voraussichtlich noch 26 Lektionen bis zum Zieltempo (Schätzung).“
  - „Für eine Schätzung gibt es noch nicht genug Daten. Jede weitere Lektion bringt mehr Klarheit.“
  - „Noch keine Schätzung in Lektionen: Dein Tempo ist zuletzt gleich geblieben. Kleine Schritte zählen.“
  - „Zieltempo erreicht – gut gemacht.“
- **Statistik (`/statistik`):** Jede Zeile im Panel „Schwächste Tasten“ (die Fokus-Kandidaten) zeigt zusätzlich eine kompakte Zeile, z. B. „+0,3 WPM/Lektion · ca. 26 Lektionen bis zum Zieltempo (Schätzung)“ oder „Lernrate unverändert · keine Schätzung in Lektionen“. Der Tooltip enthält die Datenbasis. Der leere Zustand nennt die Prognose als kommende Kennzahl.
- **Grundsätze:** Alle Zahlen sind als „Schätzung“ gekennzeichnet; es gibt keine Versprechen, keine Note, keine Rangliste. Bei Stagnation oder Rückgang steht keine Lektionszahl und kein negatives Vorzeichen. Bei Zielerreichung steht kein Restweg.
- **Barrierefreiheit:** Die Prognose ist normaler Text ohne `aria-live` und ohne Fokus; sie wird beim Tippen nicht vorgelesen und klaut keinen Fokus.

## 6. Datenbasis und ausgeschlossene Ergebnisse

- Die Prognose nutzt ausschließlich die gespeicherten gültigen Ergebnisse in `progress.results` und die Buchstabenproben des jeweiligen Zeichens. Es gibt keine neue Speicherung und keine neue Profilversion.
- Ergebnisse aus eigenen Texten, Wortlisten und Code zählen wie in Schritt 4 festgelegt zur Buchstabenstatistik und damit auch zur Lernrate. Zahlenlektionen enthalten nur Ziffern und liefern keine Buchstabenproben; sie verändern die Prognose für Buchstaben nicht. Lektionen, die die keybr-Validierung nicht bestehen (zu kurz, zu schnell, ungültige Probe), werden gar nicht in `results` gespeichert; `lessons` zählt sie nur im Gesamtzähler und fließt nicht in die Prognose ein.
- Die Berechnung läuft bei jedem Rendern der Statistik bzw. der Lernübersicht über höchstens 30 Samples je Buchstabe und ist damit ohne spürbare Kosten verbunden.

## 7. Tests und Prüfung

- **Unit-Tests (`tests/keybr/forecast.test.ts`, 17 Tests):** `findSession` (leer, ein Sample, Pause > 1 h, Verlangsamung mit/ohne vier Folgesamples), keybr-Referenzwerte, zu wenig Daten (0–4 Samples), Verbesserung, Stagnation (konstant und unter der Schwelle), Verschlechterung, Ausreißer (spät und in der Mitte) und stark streuende Daten, ein Datenpunkt, Ziel erreicht, Zieltempo geändert (leicht → erreicht, mittel → Prognose, schwer → mehr als 50 Lektionen), Polynomgrad 2/3, ungültige Werte (NaN, Infinity, 0, negativ) sowie Statistik-Integration, Zieltempo-Änderung im Profil, Zahlenlektionen und ungültige Ergebnisse. Alle Ergebnisse werden auf endliche, nicht negative Werte und alle Texte auf `NaN`/`Infinity`/negative Zahlen geprüft.
- **E2E-Tests (`e2e/forecast.e2e.ts`, 3 Tests):** leere Daten (Fokus zeigt „noch nicht genug Daten“, Statistik nennt die Prognose), gefüllte Daten (Rate und Lektionsschätzung in Lernübersicht und Statistik, 390 px ohne Überlauf), Stagnation („unverändert“, keine Zahl in der Schätzung).
- **Browserprüfung:** Screenshots lokal unter `docs/verification/schritt-5-prognose/` (nicht versioniert): leere und gefüllte Ansicht in Trainer und Statistik bei 1440 px sowie gefüllte Ansicht bei 390 px; Konsole und `pageerror` leer, `scrollWidth − innerWidth` = 0 auf beiden Seiten in beiden Breiten. Geprüft wurden Texte, Umbruch, Kartenhöhen und die Einordnung in das bestehende Raster; keine menschliche Abnahme.

## 8. Bekannte Grenzen

- Die Prognose ist eine Extrapolation eines Polynoms aus wenigen Lektionen, kein Konfidenzintervall und kein Versprechen. Sie kann sich mit jeder neuen Lektion ändern.
- Die keybr-Glättung (α = 0,1) reagiert träge; nach einem Ausreißer bleibt die geschätzte Rate vorsichtig. Eine eigene robuste Regression oder Ausreißer-Entfernung ist nicht umgesetzt.
- Bei stark streuenden oder zu wenigen Daten erscheint bewusst keine Zahl. Die R²-Schwelle 0,5 und die Stagnationsschwelle 0,05 WPM/Lektion sind pragmatische, dokumentierte Schwellen, keine statistische Garantie.
- Die Anzeige erfolgt nur auf Deutsch; weitere Layouts außer Deutsch QWERTZ und US QWERTY sind nicht vorhanden. Die Prognose ist nur im Browser/Chromium geprüft, nicht mit einem Screenreader oder auf einem Mobilgerät.

## 9. Herkunft und Lizenz

`learningsession.ts` und `learningrate.ts` basieren auf keybr.com (AGPL-3.0, © aradzie und Mitwirkende, Commit `05a37bc5265f65ff538c59c613db29442f345d51`); die Polynomregression geht auf die MIT-lizenzierte Implementierung von Tom Alexander in `@keybr/math` zurück. Die Dateiköpfe nennen Quelle, Urheber, Lizenz und Änderungen. Der temporäre Klon unter `/tmp` wurde nach der Prüfung gelöscht.
