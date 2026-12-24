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
| 1 | Deploy 1.0.0 | `.gitignore` prüfen und committen; `typecheck`, `test`, `build` frisch aus dem Commit; Veröffentlichung als Production-Site über Freebuff; Live-Prüfung unter der öffentlichen URL (9 Routen direkt und neu laden, Lektion abschließen, Theme wechseln, Footer-Quellcodelink, Abgleich mit dem öffentlichen Quellcode). | **erledigt** (24.12.2026) |
| 2 | E2E + CI | Playwright-E2E-Tests für die Kernabläufe (Routen direkt und neu laden, Lektion abschließen, Theme, Statistik, Export/Import) und GitHub-Actions-CI für `typecheck`, `test`, `build`, E2E. Setzt eine ausdrückliche Entscheidung für das Paket Playwright voraus. | **erledigt** (24.12.2026) |
| 3 | Tagesziel | F9-Rest: Tagesziel (`dailyGoal`) als Einstellung, Tageswerte (`DailyStatsMap`/`Today`), Anzeige in Trainer und Statistik, Export/Import rückwärtskompatibel. Bestehende Profile (`tipp10-keybr-v2`, Version 2) müssen lesbar bleiben. | **erledigt** (24.12.2026) |
| 4 | Übungsinhalte | F13-Rest: Wortlisten-Modus (`WordListLesson`), Code-Schnipsel (`CodeLesson`) und geprüfte Buchinhalte (`BooksLesson`); nur mit belegten Inhalten und geklärten Lizenzangaben. | offen |
| 5 | Prognose | F10: Lernrate (`LearningRate`, `findSession`) und Tempo-Prognose aus der gespeicherten Historie, in der Statistik nachvollziehbar und mit Unsicherheit dargestellt. | offen |
| 6 | Release 1.1.0 | Ergebnisse aus 2–5 integrieren, Version auf `1.1.0`, Doku und Status aktualisieren, vollständiger Prüflauf, Tag `v1.1.0`, GitHub Release, Production-Deploy und Live-Kurzprüfung. Nicht starten, solange einer der Schritte 2–5 blockiert ist. | offen |

## Schritt 1 – Deploy 1.0.0: Ergebnis

### 1.1 Aufgabe und Ablauf

- **`.gitignore` (Aufgabe 1):** Die offene Zeile `/freebuff-publish/freebuff-sites-build/` wurde geprüft: Sie ignoriert nur den lokalen Build-Ordner der Freebuff-Veröffentlichung (keine Secrets, kein Quellcode). Committet (zusammen mit dieser Roadmap als Doku-Commit auf `main`), ohne Änderung an der Remote-Konfiguration (`origin` bleibt unverändert auf dem fremden Repo `vokabla`; dorthin wurde nicht gepusht).
- **Prüflauf (Aufgabe 2), frisch aus dem Build-Stand:** Abhängigkeiten aus `bun.lock` installiert, `dist/` vor dem Build gelöscht. Kein alter Build-Ordner verwendet.
  - `bun run typecheck`: Exit 0, keine Meldungen.
  - `bun test`: Exit 0, 180 bestanden, 0 fehlgeschlagen, 35.069 `expect()`-Aufrufe, 17 Dateien (2,01 s).
  - `bun run build`: Exit 0, 118 Module, 1,85 s, keine Warnung; 28 Dateien in `dist/` (Index 3,36 kB; Entry `index-gjgsATpk.js` 374,19 kB / gzip 124,95 kB; CSS `index-BjIOj6rk.css` 76,77 kB / gzip 15,12 kB; 16 JS-Chunks inkl. `keybrProgress-Cd_buDvR.js` 120,12 kB; 10 Schriftdateien).
- **Veröffentlichung (Aufgabe 3):** Neue Freebuff-Site „TIPP10 Fingersystem-Trainer“ (`2f637357-1796-4e73-b1cf-8b9594851a62`) über Freebuff Sites (Cloudflare Workers, statische Assets mit SPA-Fallback). Neuanlage war nötig, weil die bestehende Site `vokabla-wr3l68.freebuff.site` aus einem anderen Chat stammt und nicht angefasst wurde. Deploy-Quelle war ein frisch aus `dist/` gebautes Paket im ignorierten Ordner `freebuff-publish/freebuff-sites-build/`. Kein Force-Push, kein Upload zu Drittdiensten.
  - **Production-URL:** <https://tipp10-fingersystem-trainer-fae9ug.freebuff.site>
  - **Deploy/Veröffentlichung:** Production-Deploy 24.12.2026 09:52:16 UTC, veröffentlicht 09:52:22 UTC; `sites inspect`: `published: true`, keine Bindings/Secrets, keine Speicher-Bindings. Die Preview-Umgebung wurde für den Vorabtest 09:51 UTC deployed und 09:53 UTC wieder unveröffentlicht; öffentlich ist nur Production.
- **GitHub-Abgleich:** Der Doku-Stand (`.gitignore`, diese Roadmap) wurde über die verbundene GitHub-Integration als Fast-Forward auf `main` gespielt (kein Force-Push); danach wurde der lokale Branch auf denselben Stand gesetzt. Der öffentliche `main` enthält denselben Code wie `4147295` (Tag `v1.0.0`) und zusätzlich nur die Doku-Änderungen; Tag `v1.0.0` zeigt unverändert auf `4147295`.

### 1.2 Live-Prüfungen unter der öffentlichen URL (Aufgabe 4)

Alle Prüfungen liefen im Browser (Playwright) gegen <https://tipp10-fingersystem-trainer-fae9ug.freebuff.site>; Konsole und `pageerror` blieben leer.

| Prüfung | Ergebnis | Beobachtung |
| --- | --- | --- |
| `/` direkt und neu laden | bestanden | je 200, Titel „TIPP10 – Zehn Finger. Ein System. Dein Tempo.“, `h1` „Zehn Finger. Ein System. Dein Tempo.“ |
| `/lernen` direkt und neu laden | bestanden | je 200, Titel „Lernpfad – TIPP10“, `h1` „Dein Lernpfad in vier Stufen“ |
| `/trainer` direkt und neu laden | bestanden | je 200, Titel „Trainer – TIPP10“, `h1` „Tippe. Der Algorithmus denkt mit.“ |
| `/methode` direkt und neu laden | bestanden | je 200, Titel „Methode – TIPP10“, `h1` „Ein Algorithmus, der mitdenkt“ |
| `/themes` direkt und neu laden | bestanden | je 200, Titel „Themes – TIPP10“, `h1` „Ein Theme, das alles verändert“ |
| `/statistik` direkt und neu laden | bestanden | je 200, Titel „Statistik – TIPP10“, `h1` „Dein Fortschritt in Zahlen“ |
| `/ueber` direkt und neu laden | bestanden | je 200, Titel „Das TIPP10-Prinzip – TIPP10“, `h1` „Wir tippen jedes Problem weg.“ (Typewriter doppelt im Text, wie gebaut) |
| `/zahlen` direkt und neu laden | bestanden | je 200, Titel „Zahlen – TIPP10“, `h1` „Zahlen, die für sich sprechen“ |
| `/prinzipien` direkt und neu laden | bestanden | je 200, Titel „Prinzipien – TIPP10“, `h1` „Drei Dinge, die den Unterschied machen“ |
| Lektion abschließen | bestanden | frisches Profil (`localStorage.clear()`), Start `lektion-01.txt`, Modus „Adaptiv“, 122 Zeichen; mit 25 ms pro Zeichen getippt; Ergebnis „Lektion 1 · geschafft · nächste Lektion läuft“, „Neu freigeschaltet: H. Der Fokus liegt jetzt auf h.“, 65 WPM, 100 %, 0 Fehler, Score 5591, Zeit 00:22; danach `lektion-02.txt`; `localStorage['tipp10-keybr-v2']`: 1 Ergebnis, 1 Lektion, Bestwert 65 WPM |
| Theme wechseln | bestanden | auf `/` mit Taste `T`: `tokyo-night` → `vantablack`, Hintergrund `rgb(26, 27, 38)` → `rgb(0, 0, 0)`, `localStorage['tipp10-theme'] = vantablack`; nach Neuladen bleibt `vantablack` aktiv |
| Footer-Link zum Quellcode öffnen | bestanden | Link „Quellcode auf GitHub (AGPL-3.0)“ sichtbar im Footer, `href="https://github.com/qwew4059-pixel/tipp10-fingersystem"`, `target="_blank"`, `rel="noopener noreferrer"`; Klick öffnet neuen Tab mit dem öffentlichen GitHub-Repo (Titel und `h1` „tipp10-fingersystem“, „Public“) |
| AGPL-Abgleich: ausgelieferte Dateien | bestanden | Alle 28 Dateien aus `dist/` über die öffentliche URL geladen und per SHA-256 verglichen: 28/28 identisch, 0 Abweichungen; das ausgelieferte Entry-Chunk enthält die Quellcode-URL |
| AGPL-Abgleich: öffentlicher Quellcode | bestanden | GitHub-Repo ohne Anmeldung erreichbar (HTML 200, `LICENSE` 200 mit AGPL-v3-Kopf, API: `private: false`, Lizenz `AGPL-3.0`). Git-Baum von `main` gegen den Build-Stand verglichen: 95/95 Build-Eingaben (`src/**`, `index.html`, `package.json`, `bun.lock`, `vite.config.ts`, `tsconfig.json`, `LICENSE`) mit identischem Blob-Hash; einzige Abweichung war `.gitignore` (jetzt auf `main`). Nach dem Doku-Abgleich wurde frisch aus dem neuen `main` gebaut: 28/28 Dateien erneut identisch mit der Live-Seite. |

**Nicht geprüft (als nicht geprüft gekennzeichnet):** keine visuelle Screenshot-Abnahme, kein echter Screenreader, kein zweiter Browser und kein echtes Mobilgerät, kein Offline-/PWA-Verhalten, keine Ladezeit-/Performance-Messung der Live-Seite. Die bestehende Site `vokabla-wr3l68.freebuff.site` (anderer Chat, Stand 22.12.2026) wurde nicht verändert und nicht geprüft.

## Schritt 2 – E2E + CI: Ergebnis

### 2.1 Aufgabe und Ablauf

- **Neue Abhängigkeit:** nur `@playwright/test` (`^1.66.1`) als Dev-Abhängigkeit in `package.json` und `bun.lock`; Browser nur Chromium (Playwright 1.66.1). Kein weiteres Paket, keine Änderung am App-Code und keine Änderung am Speicherformat im Browser.
- **E2E-Aufbau:** `playwright.config.ts` startet den Production-Build über `bun run build && bun run preview` auf `http://127.0.0.1:4173`; Reporter `list` und `html` in `playwright-report/`, Trace und Screenshot nur bei Fehler, `retries: 0`, in CI 2 Worker. Die Tests liegen als `e2e/*.e2e.ts` vor, damit `bun test` sie nicht einsammelt; Skript `bun run test:e2e`.
  - `e2e/routes.e2e.ts`: 18 Tests – alle 9 Routen per Direktaufruf (Status 200, Titel, `h1`, kein Ladezustand) und nach Neuladen; zusätzlich alle 9 Routen bei 390 px Breite ohne horizontalen Überlauf.
  - `e2e/theme.e2e.ts`: 1 Test – Theme-Picker (Rosé Pine), Neuladen, `T`-Kürzel und Persistenz in `localStorage`.
  - `e2e/trainer.e2e.ts`: 6 Tests – Lektion abschließen mit Folgelektion, Freischaltung „H“, Profil und Neuladen; Fehlerkorrektur mit Backspace (Standard und „Cursor bei Fehler anhalten“ aus); `Esc` und `Ctrl+→`; eigener Text (Filter, Abschluss, Rückkehr zu Adaptiv); Layoutwechsel US QWERTY und zurück mit Neuladen; Export als Download und Import mit Zusammenführen.
  - `e2e/support.ts`: Auto-Fixture `consoleGuard` prüft in jedem Test `console.error` und `pageerror`; jeder Eintrag lässt den Test fehlschlagen. Die Helfer warten auf sichtbare Zustände und verwenden Rollen- und Text-Selektoren, keine festen Pausen.
- **Stabilität und Ergebnisse:** Getippt wird mit 50 ms pro Zeichen; die Ergebnisprüfung verwirft Proben unter 40 ms (die App arbeitet wie vorgesehen, kein App-Fehler). In der ersten Fassung waren drei Testannahmen falsch und wurden an das tatsächliche Verhalten angepasst (das Textfeld bleibt nach dem Start sichtbar und verliert nur den Fokus; `toContainText` mit Liste prüft je Element, ersetzt durch `arrayContaining`; Tipptempo). Kein Test wurde abgeschwächt; eine Änderung im App-Code war nicht nötig.
  - `bun run typecheck`: Exit 0.
  - `bun test`: 180 bestanden, 0 fehlgeschlagen, 35.069 `expect()`-Aufrufe, 17 Dateien.
  - `bun run build`: Exit 0, 28 Dateien, Entry `index-gjgsATpk.js` 374,19 kB.
  - `bun run test:e2e` dreimal hintereinander: Lauf 1 25 bestanden (50,3 s), Lauf 2 25 bestanden (53,6 s), Lauf 3 25 bestanden (50,9 s); alle Exit 0.
- **Lokale Umgebung:** Auf dem Cloud-Rechner fehlten Chromium-Systembibliotheken und Fontconfig; für die lokalen Läufe wurden sie ohne Systemänderung in `/tmp` bereitgestellt (`LD_LIBRARY_PATH`, `FONTCONFIG_FILE`). Repo und CI sind davon unberührt; in CI installiert `bunx playwright install --with-deps chromium` die Systempakete.
- **GitHub Actions:** `.github/workflows/ci.yml` (Name „CI“, Job „Typecheck, Tests, Build und E2E“, `ubuntu-latest`, Bun 1.3.14, `timeout-minutes: 20`, `permissions: contents: read`) läuft bei `push` und `pull_request`. Schritte: `bun install --frozen-lockfile`, `typecheck`, `bun test`, `build`, `bunx playwright install --with-deps chromium`, `bun run test:e2e`; bei Fehlern lädt `actions/upload-artifact@v4` den Report `playwright-report/` als Artefakt `playwright-report` (14 Tage, `if-no-files-found: ignore`).
  - Erster CI-Lauf auf GitHub (Commit `86eacc5`): **success**, alle Schritte grün: <https://github.com/qwew4059-pixel/tipp10-fingersystem/actions/runs/51567597651>. Dieser Lauf installierte die Abhängigkeiten noch mit `bun install` ohne Frozen-Flag, weil das Lockfile zuerst nachgezogen werden musste.
  - `bun.lock` wurde auf `main` durch einen einmaligen Workflow-Lauf mit Bun 1.3.14 synchronisiert (Commit `320d3da`; der Blob ist identisch mit dem lokalen Lockfile). Danach wurde der Hilfs-Workflow entfernt und `bun install --frozen-lockfile` wieder in die CI gesetzt. Der abschließende Doku-Commit enthält die finale CI-Fassung; sein Lauf steht unter <https://github.com/qwew4059-pixel/tipp10-fingersystem/actions/workflows/ci.yml>.
- **Doku:** README um `bun run test:e2e`, Chromium-Hinweis, Projektstruktur (`e2e/`, `playwright.config.ts`, `.github/workflows/`) und E2E-Beschreibung ergänzt; `.gitignore` ignoriert `playwright-report/`, `test-results/`, `blob-report/` und `playwright/.cache/`.

**Nicht geprüft (als nicht geprüft gekennzeichnet):** kein CI-Lauf mit absichtlich fehlschlagendem Test (der Artefakt-Upload ist daher nur konfiguriert, nicht auf GitHub beobachtet), kein Pull-Request-Lauf auf GitHub (Trigger nur konfiguriert), kein zweiter Browser (nur Chromium), kein E2E-Lauf gegen die öffentliche Live-Seite, keine visuelle Abnahme und kein echter Screenreader.

## Schritt 3 – Tagesziel: Ergebnis

### 3.1 Umsetzung

- **Einstellung:** Neues additives Feld `dailyGoal` in `KeybrSettings`/`DEFAULT_SETTINGS` (`src/lib/keybr/settings.ts`): Minuten aktiver Tippzeit, Standard 10, ganzzahlig auf 0–120 geklemmt, 0 = Aus. In `src/lib/progressStore.ts` liefert `parseSettings` bei fehlendem/ungültigem Feld 10, `validateImportSettings` prüft `dailyGoal` als ganze Zahl, Export enthält es automatisch, Zusammenführen behält die eigenen Einstellungen, Ersetzen übernimmt die Datei. Alte Profile und alte Version-2-Exporte ohne `dailyGoal` laden mit 10; bestehende Schlüssel und Bedeutungen in `tipp10-keybr-v2` sind unverändert. UI: Slider „Tagesziel“ (0–120, Schritt 1, Ausgabe „Aus“ oder „N Min.“) in den Trainer-Einstellungen.
- **Berechnung ohne doppelte Datenhaltung:** `computeDailyStats` und `computeToday` in `src/lib/statistics.ts` lesen nur `progress.results` (Intervall `[timeStamp - time, timeStamp]`). Die Zeit wird auf lokale Kalendertage aufgeteilt (optional IANA-Zeitzone), Lektionen zählen am Endtag; die Tagesgrenzen kommen aus `Intl.DateTimeFormat` und tragen 23-/25-Stunden-Tage der Sommer-/Winterzeit. `computeToday` liefert `day`, `timeMs`, `lessons`, `enabled`, `goalMinutes`, `goalMs`, `progress` (0..1 gekappt), `reached`, `remainingMs`, `exceededMs`. Es werden keine Tageswerte gespeichert; die bestehende Statistik-Serie bleibt unverändert.
- **Anzeige:** `src/components/TodayGoal.tsx` mit `TodayGoalCompact` im Trainer (schmale Zeile zwischen Lektionsfortschritt und Live-Kennzahlen, keine fokussierbaren Elemente, kein `aria-live`, Aktualisierung nur bei neuem Profilstand) und `TodayGoalCard` auf `/statistik` (erste Karte im Kennzahlen-Raster, im leeren Zustand eigenständig darüber; bei `dailyGoal = 0` nicht gerendert). Neues CSS nur additiv in `src/styles-today-goal.css` (nach `styles.css` importiert), Tokens und Gestaltung wie bestehende Karten/Leisten. Keine Streaks, Benachrichtigungen oder Druck-Elemente.
- **Tests:** Neue `tests/keybr/dailyGoal.test.ts` (10 Tests) für keine Daten, Ziel aus, Ziel exakt/übertroffen (Fortschritt gekappt), Klemmen/Standard, lokale Tagesgrenze statt UTC, Lektion über Mitternacht, Sommer- und Winterzeit in `Europe/Berlin` (23-/25-Stunden-Tag und Mitternachtsschnitt), unsortierte/0-ms-Ergebnisse und Formatierung; `tests/keybr/progressStore.test.ts` um 4 Tests erweitert (Standard 10, Klemmen, 0 = Aus, alte Profile/Version-2-Exporte ohne Feld, Roundtrip/Merge/Replace, ungültige Importwerte). Neue `e2e/dailyGoal.e2e.ts` (4 Tests): Standard 10 in Trainer und `/statistik` samt leerem Zustand, nicht fokussierbar/kein Fokusklau beim Tippen, Einstellen/Abschalten/Persistenz über Neuladen, heutige Zeit zählt und gestern nicht, Ziel übertroffen mit 100-%-Balken, 390 px ohne Überlauf, Export mit `dailyGoal` und Import einer alten Exportdatei ohne Feld.
- **Prüflauf (lokal):** `bun run typecheck` Exit 0; `bun test` 194 bestanden, 0 fehlgeschlagen, 35.143 `expect()`-Aufrufe, 18 Dateien; `bun run build` Exit 0 (Entry `index-TqO3lzhR.js` 374,37 kB / gzip 125,04 kB, eigener Chunk `TodayGoal-*.js`); `bun run test:e2e` 29 bestanden (56,6 s), Exit 0.
- **Screenshot-Prüfung:** 8 PNGs lokal erzeugt (nicht im Repo versioniert) unter `docs/verification/schritt-3-tagesziel/`: `trainer-1440-{dunkel,hell}.png`, `trainer-390-{dunkel,hell}.png`, `statistik-1440-{dunkel,hell}.png`, `statistik-390-{dunkel,hell}.png`; dunkel = Tokyo Night, hell = Rosé Pine, Profil mit 6,5 von 10 Minuten heute (gestern 25 Minuten, die nicht mitzählen). Alle acht angesehen: kompakte Trainer-Zeile und Statistik-Karte stehen im bestehenden Raster/Design, Fortschritt 65 %, Text „6,5 von 10 Min.“, auf `/statistik` zusätzlich „Noch 3,5 Min. · 1 Lektion heute“; kein horizontaler Überlauf (`scrollWidth - innerWidth` = 0) bei 1440 und 390 px, lesbar in beiden Themes.
- **CI:** Der Workflow `.github/workflows/ci.yml` lief auf dem Umsetzungs-Commit `d197020` mit `typecheck`, `test`, `build` und E2E erfolgreich (alle Schritte grün): <https://github.com/qwew4059-pixel/tipp10-fingersystem/actions/runs/51571816295>. Der abschließende Doku-Commit durchläuft denselben Workflow; die Läufe stehen unter <https://github.com/qwew4059-pixel/tipp10-fingersystem/actions/workflows/ci.yml>.

**Nicht geprüft (als nicht geprüft gekennzeichnet):** keine menschliche Abnahme der Screenshots (nur Agentenprüfung), kein Screenreader-Test, kein zweiter Browser außer Chromium, keine Prüfung aller 22 Themes (nur Tokyo Night und Rosé Pine), keine Live-Seite/Deploy-Prüfung für Schritt 3, keine realen Uhren außer den getesteten IANA-Zonen `Europe/Berlin` und `UTC` (keine exotischen Mitternachts-Zeitzonen), keine E2E-Messung mit realer Tastatur auf Mobilgeräten.

## Hinweise für die folgenden Schritte

- **Schritt 2 (E2E + CI):** erledigt. Der Workflow `.github/workflows/ci.yml` läuft bei Push und Pull Request. Neue E2E-Tests gehören als `e2e/*.e2e.ts` mit dem `test`-Export aus `e2e/support.ts` dazu, damit die Konsolen-Prüfung greift.
- **Schritt 3 (Tagesziel):** erledigt. `dailyGoal` (0–120 Minuten, Standard 10, 0 = Aus) ist additiv in Einstellungen, Export und Import; Tageswerte werden nicht gespeichert, sondern in `src/lib/statistics.ts` aus `results` berechnet (lokale Tage, Mitternachtsschnitt, Sommerzeit).
- **Schritt 4 (Übungsinhalte):** Inhalte (Wortlisten, Code-Schnipsel, Buchtexte) nur aufnehmen, wenn Herkunft und Lizenz geklärt sind; sonst stoppen und berichten. Keine neuen Layouts ohne geprüfte Tastendaten.
- **Schritt 5 (Prognose):** Reine Berechnungsfunktionen in `src/lib/statistics.ts` ergänzen, mit Tests für zu wenig Daten, Ausreißer und Zeitzonen; Prognose nicht als Versprechen darstellen.
- **Schritt 6 (Release 1.1.0):** Erst starten, wenn 2–5 abgeschlossen oder ausdrücklich aus dem Umfang genommen sind. Vor Tag und Release: vollständiger Prüflauf, Version in `package.json`, README/Status/Roadmap aktualisieren, Production-Deploy und Live-Kurzprüfung.

## Offene Punkte

- **Schritt 1:** Keine. Live-Seite ist veröffentlicht und geprüft. Offen bleiben nur die bewusst nicht geprüften Punkte oben (visuelle Abnahme, Screenreader, zweiter Browser, Mobilgerät, Offline, Performance).
- **Schritt 2:** Keine funktionalen offenen Punkte. Bewusst nicht geprüft: Fehlerfall mit Artefakt-Upload in einem echten CI-Lauf, Pull-Request-Trigger auf GitHub, weitere Browser.
- **Betrieb:** Die frühere Site `vokabla-wr3l68.freebuff.site` aus einem anderen Chat bleibt als ältere öffentliche Kopie bestehen; sie trägt ein `GITHUB_TOKEN`-Secret und wurde nicht angefasst. Zuständigkeit dafür liegt beim anderen Chat.
- **Fachliche Restlücken (Schritte 4–5):** Wortlisten/Code/Buchinhalte (F13-Rest), Prognose (F10); außerdem F14-Rest (Dead Keys, IME, Einfügen).
- **Lizenz der Farbpaletten (omarchy.org):** vor kommerzieller Nutzung klären; keine Rechtsberatung.
- **Werkzeuge:** E2E-Tests (`bun run test:e2e`, Playwright/Chromium) und CI (`.github/workflows/ci.yml`) sind eingerichtet; eine Lint-/Format-Konfiguration gibt es weiterhin nicht.
