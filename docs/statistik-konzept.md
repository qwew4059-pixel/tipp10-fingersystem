# Konzept – Persönliche Statistikseite (Prompt 6)

- **Datum:** 21.12.2026
- **Umsetzung:** zentral im Projekt; keine neuen Pakete, keine neue Datenhaltung.
- **Ziel:** `/statistik` zeigt den Fortschritt über Zeit ausschließlich aus dem gespeicherten Lernprofil (`localStorage['tipp10-keybr-v2']`, Typ `KeybrProgress`).

## 1. Vorhandene Daten

Das Profil enthält bereits alles, was die Statistik braucht:

| Feld | Bedeutung | Verwendung |
| --- | --- | --- |
| `results` | bis zu 500 gültige `StoredResult` (`timeStamp`, `length`, `time`, `errors`, `histogram`) | Verlauf, Kennzahlen, Buchstabenwerte |
| `lessons` | Anzahl abgeschlossener Lektionen inkl. nicht gewerteter | Lektionen gesamt |
| `bestWpm` | historischer Bestwert | bestes Tempo (zusammen mit den Ergebnissen) |
| `settings.targetSpeed` | Zieltempo in Zeichen pro Minute | Stärke/Konfidenz, Zieltempo-Anzeige |
| `settings.keyboardLayout` | aktives Layout (`de-qwertz` / `us-qwerty`) | Alphabet, Freischaltungen, Buchstabenraster |
| `settings.lessonMode` | zuletzt gewählter Lektionsmodus | wird für das Statistik-Alphabet bewusst ignoriert |

Jedes gespeicherte Ergebnis wird über `storedToResult` in ein Engine-`Result` überführt. Die Histogrammproben (`codePoint`, `hitCount`, `missCount`, `timeToType`) liefern die Fehlerquote und die geglättete Tippzeit pro Buchstabe. Es werden keine zusätzlichen Daten gespeichert und keine zweiten Datenquellen angelegt.

## 2. Kennzahlen

Alle Berechnungen stehen als reine Funktionen in `src/lib/statistics.ts` und sind mit `now` und optionaler IANA-Zeitzone testbar.

| Kennzahl | Formel / Quelle |
| --- | --- |
| Lektionen gesamt | `max(lessons, results.length)` – `lessons` zählt auch nicht gewertete Lektionen; der Fallback schützt vor inkonsistenten Altimporten |
| Übungszeit | Summe `result.time` über alle gespeicherten Ergebnisse |
| Bestes Tempo | `max(progress.bestWpm, max(round(cpmToWpm(result.speed))))` in WPM; `cpmToWpm` = Zeichen/Minute ÷ 5 |
| Letztes Tempo | `round(cpmToWpm(speed))` des nach `timeStamp` neuesten Ergebnisses |
| Ø Genauigkeit | arithmetisches Mittel der Lektionsgenauigkeiten `(length - errors) / length` über alle Ergebnisse (`makeSummaryStats`) |
| Aktuelle Serie | aufeinanderfolgende aktive Kalendertage, die heute oder gestern enden |
| Längste Serie | längster zusammenhängender Block aktiver Kalendertage in der gespeicherten Historie |
| Aktive Tage | Anzahl verschiedener Kalendertage mit mindestens einem Ergebnis |

Leere Daten liefern `null` für Tempo/Genauigkeit und `0` für Zähler; die Seite zeigt dann den leeren Zustand statt Nullwerte.

## 3. Tagesgrenzen, Zeitzone und Serie

- `dayKeyFor(timestamp, timeZone?)` liefert `YYYY-MM-DD`. Ohne Zeitzone gilt die lokale Kalenderzeit des Browsers; mit IANA-Zeitzone (z. B. `Europe/Berlin`) werden die Tagesgrenzen über `Intl.DateTimeFormat(..., { timeZone })` bestimmt, inklusive Sommer-/Winterzeit.
- Für Tagesdifferenzen wird der Tagesschlüssel auf ein UTC-Datumsmaß abgebildet (`Date.UTC(year, month - 1, day) / 86_400_000`). Dadurch entstehen auch an DST-Umstellungstagen keine 23-/25-Stunden-Fehler.
- Die Serie wird aus sortierten, eindeutigen Tageschlüsseln gebildet. Die aktuelle Serie läuft weiter, wenn der letzte aktive Tag heute oder gestern ist; ein älterer letzter Tag oder eine Lücke beendet sie. Die längste Serie wird unabhängig davon über die gesamte gespeicherte Historie berechnet.
- Die Seite berechnet mit der lokalen Browserzeitzone. Die Tests decken explizit `UTC`, `Europe/Berlin` (Winter und Sommer) und `America/New_York` ab, außerdem Tagesgrenzen (23:59/00:00), Lücken, Duplikate, unsortierte Eingaben und den Grenzfall „gestern zählt noch“.
- **Grenze:** Die Serie und aktive Tage basieren auf den maximal 500 gespeicherten Ergebnissen. Ältere, aus dem Profil entfernte Ergebnisse können nicht in die längste Serie einfließen; es gibt keine zusätzliche Speicherung.

## 3a. Tagesziel (Prompt 3, additiv)

- `settings.dailyGoal` ist die Tagesziel-Einstellung in Minuten aktiver Tippzeit (Standard 10, 0 = Aus, geklemmt auf 0–120, ganzzahlig). Ältere Profile und Exporte ohne das Feld laden mit 10.
- `computeDailyStats(progress, options)` teilt jedes Ergebnis `[timeStamp - time, timeStamp]` auf lokale Kalendertage auf (optional mit IANA-Zeitzone) und zählt die Lektion am Endtag. Die Tagesgrenzen werden über `Intl.DateTimeFormat` bestimmt und funktionieren auch an 23-/25-Stunden-Tagen der Sommer-/Winterzeit.
- `computeToday(progress, options)` liefert `day`, `timeMs`, `lessons`, `enabled`, `goalMinutes`, `goalMs`, `progress` (0..1 gekappt), `reached`, `remainingMs` und `exceededMs`; bei `dailyGoal = 0` ist `enabled` false.
- Es werden keine Tageswerte gespeichert: alles wird bei Bedarf aus `results` berechnet. Die bestehenden Serien- und Kennzahlenfunktionen bleiben unverändert; es gibt keine Streaks-, Benachrichtigungs- oder Druck-Elemente.
- UI: `TodayGoalCompact` im Trainer (nicht fokussierbar, kein `aria-live`, unter dem Lektionsfortschritt) und `TodayGoalCard` auf `/statistik` (erste Karte im Kennzahlen-Raster bzw. im leeren Zustand); ausgeblendet bei `dailyGoal = 0`. Die Einstellung sitzt als Slider „Tagesziel“ in den Trainer-Einstellungen.

## 4. Verlauf und Diagramme

- `computeHistory` sortiert die Ergebnisse chronologisch und liefert die letzten 30 Punkte (`HISTORY_LIMIT`) mit 1-basiertem Gesamtindex, Zeitstempel, Tagesschlüssel, WPM, Genauigkeit (0..1), Fehlern, Dauer und Länge.
- Zwei responsive Liniendiagramme in `src/components/StatisticsCharts.tsx`: Tempo (WPM) und Genauigkeit (%). Beide sind reines SVG mit CSS-Variablen des Omarchy-Themes, ohne Chart-Paket.
- Jedes Diagramm hat eine „nice“ Y-Skala mit 3–6 Hilfslinien (je nach Spanne) und deutschem Zahlenformat (Komma bei Nachkommastellen, Tausenderpunkt), Datumsbeschriftung `TT.MM.` (Anfang/Ende, Mitte nur bei eigenem Tag; bei einem Tag bzw. Tagesgleichstand ein zentriertes Label), Flächenfüllung, Linie, Punkte und hervorgehobenen letzten Punkt. Ein einzelnes Ergebnis erscheint als einzelner Punkt in der Mitte; die Achsen bleiben gültig.
- Barrierefreiheit: `<title>`/`<desc>` und `role="img"` mit `aria-labelledby`; die Kennzahlen stehen zusätzlich als Text in den Karten. Die Fußzeile nennt Anzahl/Ausschnitt und Zeitraum.
- Die Y-Spanne wird bei Genauigkeit auf 0–100 % begrenzt; bei Tempo beginnt sie nie unter 0. Der Ausschnitt ist auf die letzten 30 Ergebnisse begrenzt; bei mehr Ergebnissen weist die Seite auf „letzte 30 von X“ hin.

## 5. Buchstabenfortschritt, schwächste Tasten und Freischaltungen

- **Alphabet:** Grundlage ist immer der adaptive Lernpfad im aktiven Layout (`prepareLesson` mit `lessonMode: 'adaptive'`). Dadurch zeigen die Buchstabenwerte und Freischaltungen auch dann das Buchstabenalphabet, wenn die letzte Lektion ein eigener Text, Zahlen oder ein Limitmodus war. Die Ergebnisse werden vorher chronologisch sortiert, damit die Glättung auch bei unsortierten Importen stimmt.
- **Stärke:** Keybr-Konfidenz `Target.confidence(timeToType) = Zielzeit / gemessene Zeit`. Die gemessene Zeit ist der geglättete Keybr-Wert (`makeLessonStats`/`makeKeyStatsMap`, exponentielle Glättung mit α = 0,1 über die gespeicherten Ergebnisse). 100 % entspricht dem Zieltempo; höhere Werte werden angezeigt, der Balken aber bei 100 % gekappt. Ohne Messung: `null` und Anzeige „–“.
- **Fehlerquote:** Summe `missCount / (hitCount + missCount)` je Code-Punkt über alle gespeicherten Histogramme; ohne Anschläge `null` („–“).
- **Schwächste Tasten:** höchstens fünf gemessene Buchstaben, sortiert nach geringster Stärke, bei Gleichstand nach höchster Fehlerquote. Nicht gemessene Buchstaben erscheinen nicht in der Liste; eine leere Liste wird erklärt.
- **Freischaltungen:** `LessonKeys.findIncludedKeys()` und `findExcludedKeys()` aus demselben adaptiven Plan; Anzeige als aktive und noch gesperrte Tasten sowie als Fortschrittsbalken. Im Modus „Eigener Text“ oder „Zahlen“ wird die Anzeige nicht künstlich auf „alle aktiv“ bzw. Ziffern umgestellt.

## 5a. Lernrate und Prognose (Schritt 5, additiv)

- Jede `LetterProgress` trägt zusätzlich `forecast` aus `analyzeLearningRate(keyStats.samples, target.targetSpeed)` (Port von keybrs `LearningRate`/`findSession`, Details und Abweichungen in [`docs/prognose.md`](prognose.md)).
- Eingaben sind die bis zu 30 neuesten Samples des Buchstabens, die aktuelle Lernphase (Pause > 1 h oder Verlangsamung mit mindestens vier Folgesamples), die Tippzeit-Glättung α = 0,1 und das Zieltempo aus den Einstellungen. Die Prognose wird bei jeder Berechnung frisch erzeugt und nicht gespeichert.
- Schwellen: mindestens 5 Samples im Fenster und 4 in der Phase, R² ≥ 0,5, Stagnation unter 0,05 WPM/Lektion, Prognose-Horizont 50 Lektionen. Status: `insufficient`, `uncertain`, `stagnant`, `declining`, `reached`, `projected`, `beyond_horizon`; alle Zahlen sind null oder endlich und nicht negativ.
- Anzeige: Kasten „Lernrate · Schätzung“ in der Karte „Im Fokus“ der Lernübersicht und kompakte Prognosezeile je Zeile unter „Schwächste Tasten“ auf `/statistik`; Formulierungen und Tests stehen in `docs/prognose.md`.
- Zahlenlektionen liefern keine Buchstabenproben und verändern die Prognose nicht; ungültige Lektionen werden nicht gespeichert. Eigene Texte, Wortlisten und Code zählen wie in Schritt 4 zur Buchstabenstatistik.

## 6. Seite, Navigation und Darstellung

- Neue Route `/statistik` in `src/lib/router.ts`, Seitentitel in `App.tsx`, `StatisticsPage` im Seiten-Switch.
- Navigation: fünfter Link „Statistik“ im Header (Desktop und mobiles Menü), Footer-Link unter „Lernen“, Link „Persönliche Statistik ansehen“ auf der Startseite im Call-to-Action-Band.
- Aufbau der Seite (`src/components/StatisticsPage.tsx`):
  1. `PageIntro` mit Kicker „Statistik“, Titel „Dein Fortschritt in Zahlen“ und weiterführendem Link zum Trainer (nur bei gefülltem Zustand).
  2. Leerer Zustand: Erklärung, welche Werte nach den ersten Lektionen erscheinen, plus Button „Erste Lektion starten“ zu `/trainer`.
  3. Gefüllt: Kennzahlen-Raster (7 Karten), Verlauf mit zwei Diagrammen, Buchstabenraster (alle Buchstaben des aktiven Layouts, alphabetisch sortiert mit `localeCompare('de')`), Panel „Schwächste Tasten“ und Panel „Freischaltungen“.
- Gestaltung im bestehenden Omarchy-Stil: flache Karten, 1-px-Rahmen, `--t-*`-Tokens, Monospace-Zahlen, Kicker, keine neuen Rundungen oder Fremd-UI. Raster nutzen `minmax(0, 1fr)`, Karten `min-width: 0`; lange Werte und Diagrammachsen brechen um bzw. skalieren über `viewBox`, damit mobil kein horizontaler Überlauf entsteht.
- Zahlen und Einheiten auf Deutsch: `Intl.NumberFormat('de-DE')` für Dezimalkomma und Tausenderpunkt (`formatNumber`, `formatInteger`, `formatPercent`), Dauer als „45 s“, „2 Min.“, „1 Std. 3 Min.“ (`formatPracticeTime`), Datumsangaben `TT.MM.JJJJ` bzw. `TT.MM.`.
- Eigener Text: Bei Zahlen und Einheiten werden keine englischen Begriffe außer der etablierten Einheit „WPM“ verwendet.

## 7. Tests und Nachweise

- `tests/keybr/statistics.test.ts` (12 Tests, 87 `expect()`-Aufrufe) deckt ab:
  - leeres Profil (Kennzahlen, leerer Verlauf, 30 ungemessene Buchstaben, 6 initial aktive),
  - genau ein Ergebnis (alle Kennzahlen, ein Verlaufspunkt, Buchstabenstärke, Fehlerquote, schwächste Taste),
  - mehrere/unsortierte Ergebnisse, Bestwert aus dem Profil, Ø-Genauigkeit, chronologischer Verlauf,
  - Verlaufslimit auf 30 Punkte,
  - Tagesgrenzen und Zeitzonen inkl. Sommer-/Winterzeit,
  - aktive Tage/Serie je Zeitzone, Lücken, Duplikate, „gestern zählt noch“, Serie vor Tagesbeginn,
  - Buchstabenfortschritt, schwächste Tasten, Freischaltungen für DE/US und Modus-Unabhängigkeit,
  - deutsche Zahlenformatierung mit Komma und Dauerformat.
- Browserprüfung: siehe `docs/status.md` (leerer Zustand, gefüllter Zustand mit echten Ergebnissen, Navigation, Konsole, mobile Breite). Die vollständigen Nachweise zu `typecheck`, `test` und `build` stehen dort im Abschnitt 1.

## 8. Entscheidungen und bewusste Grenzen

1. **Keine neuen Datenquellen:** Alle Werte stammen aus dem gespeicherten Profil; es gibt keine zusätzliche Statistikspeicherung, keine Cookies, kein Tracking.
2. **Adaptives Alphabet für Buchstaben/Freischaltungen:** Statistik beschreibt den Lernstand im adaptive Lernpfad des aktiven Layouts, unabhängig vom zuletzt genutzten Sondermodus.
3. **Verlauf auf 30 Punkte begrenzt:** Lesbarkeit und Mobile-Tauglichkeit; der Hinweis nennt den Ausschnitt. Alle gespeicherten Ergebnisse gehen in Kennzahlen und Buchstabenwerte ein.
4. **Serie aus gespeicherten Ergebnissen:** Wegen des 500er-Limits keine Aussage über Ergebnisse, die nicht mehr im Profil stehen.
5. **Zeitzone:** Seite nutzt die lokale Browserzeit; die Funktionen sind für feste Zeitzonen getestet. Eine Zeitzonenauswahl in der UI war nicht gefordert.
6. **Keine neuen Pakete, keine Chart-Bibliothek:** SVG/CSS-Diagramme sind eigenständig und theme-fähig.
