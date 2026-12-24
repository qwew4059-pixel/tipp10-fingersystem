# Roadmap 1.1 – TIPP10 Fingersystem-Trainer

- **Datum:** 24.12.2026
- **Ausgangsstand:** Version 1.0.0, Commit `4147295` auf `main`, Tag `v1.0.0`
- **Ziel:** Version 1.0.0 öffentlich betreiben und live prüfen; danach die Arbeitsgrundlage für Version 1.1.0 legen.
- **Stand:** Release 1.1.0 veröffentlicht (Tag `v1.1.0`).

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
| 6 | Release 1.1.0 | Ergebnisse aus 2–5 integrieren, Version auf `1.1.0`, Doku und Status aktualisieren, vollständiger Prüflauf, Tag `v1.1.0`, GitHub Release, Production-Deploy und Live-Kurzprüfung. Nicht starten, solange einer der Schritte 2–5 blockiert ist. | **erledigt** (24.12.2026) |

## Frühere Schritte (1–3)

Die ausführlichen Ergebnisse der Schritte 1–3 (Deploy 1.0.0 mit Live-Prüfungen, E2E + CI, Tagesziel) stehen unverändert im Archiv: [`docs/roadmap-1.1-archiv.md`](roadmap-1.1-archiv.md).

## Frühere Schritte (4–5)

Die ausführlichen Ergebnisse der Schritte 4 (Übungsinhalte) und 5 (Prognose) stehen unverändert im Archiv: [`docs/roadmap-1.1-archiv-4-5.md`](roadmap-1.1-archiv-4-5.md). Kurzfassung: Wortlisten- und Code-Modus mit eigenen, lizenzierten Inhalten und Lazy-Loading (Schritt 4); Lernrate und Tempo-Prognose je Fokus-Buchstabe mit Unsicherheit und Tests (Schritt 5).

## Schritt 6 – Release 1.1.0: Ergebnis

### 6.1 Version und Doku

- **Version:** `package.json` steht auf `1.1.0` (vorher `1.0.0`); keine neuen Pakete, keine Änderungen an `bun.lock`.
- **Doku:** README-Status auf Version 1.1.0 mit Kurzfassung der Neuerungen; Release-Status in [`docs/status-1.1.0.md`](status-1.1.0.md); Roadmap aktualisiert. Die ausführlichen Schritte 4–5 wurden nach [`docs/roadmap-1.1-archiv-4-5.md`](roadmap-1.1-archiv-4-5.md) ausgelagert, damit die Roadmap aufnahmefähig bleibt.
- **Speicherformat:** unverändert Version 2; bestehende Profile und Exporte aus 1.0.0 bleiben lesbar (additive Felder mit Standardwerten).

### 6.2 Vollständiger Prüflauf (frisch, Stand 1.1.0)

- `bun run typecheck`: Exit 0, keine Meldungen.
- `bun test`: **228 bestanden, 0 fehlgeschlagen, 61.735 `expect()`-Aufrufe, 20 Dateien** (1,48 s), Exit 0.
- `bun run build` (nach `rm -rf dist`): Exit 0, 138 Module, keine Chunk-Warnung; Summe JS+CSS **698.690 B / gzip 229.750 B** (Node `zlib` Level 6); Entry 375,27 kB / gzip 125,30 kB, Engine 123,05 kB / 46,69 kB, TrainerPage 57,53 kB / 17,04 kB, StatisticsPage 15,02 kB / 4,77 kB, Prognose-Chunk 12,92 kB / 4,78 kB, CSS 79,73 kB / 15,53 kB.
- `bun run test:e2e` (Playwright/Chromium gegen den Production-Build): **34 bestanden** (1,2 min), Exit 0.

### 6.3 Production-Deploy und Live-Kurzprüfung

- **Deploy:** Freebuff-Site „TIPP10 Fingersystem-Trainer“ (`2f637357-1796-4e73-b1cf-8b9594851a62`), Umgebung `production`, Quelle `freebuff-publish/freebuff-sites-build/` (frischer `dist/`-Build, `manifest.json` + `worker.js` mit SPA-Fallback). Deploy 24.12.2026 13:00:27–13:00:30 UTC, `state: succeeded`; `sites inspect`: `published: true`, keine Bindings/Secrets, keine Speicher-Bindings. Kein Upload zu Drittdiensten, kein Force-Push.
- **Production-URL:** <https://tipp10-fingersystem-trainer-fae9ug.freebuff.site>
- **Abgleich Build/Live:** Alle 31 Dateien aus `dist/` (Index, 20 JS/CSS-Dateien, 10 Schriftdateien) über die öffentliche URL geladen und per SHA-256 verglichen: 31/31 identisch, 0 Abweichungen.
- **Live-Kurzprüfung (Playwright gegen die Production-URL, Chromium):** alle 9 Routen (`/`, `/lernen`, `/trainer`, `/methode`, `/themes`, `/statistik`, `/ueber`, `/zahlen`, `/prinzipien`) direkt und nach Neuladen HTTP 200 mit erwartetem Seitentitel. Trainer mit frischem Profil: 8 Modus-Schaltflächen („Adaptiv“, „Dauer“, „Wortanzahl“, „Zeichenanzahl“, „Zahlen“, „Eigener Text“, „Wortliste“, „Code“), laufende Lektion, Tagesziel „Heute 0 von 10 Min.“, Prognosekasten „Für eine Schätzung gibt es noch nicht genug Daten.“; `/statistik` mit leerem Zustand inkl. Prognose-Hinweis. Bei 390 px kein horizontaler Überlauf auf `/trainer` und `/statistik` (`scrollWidth` = `innerWidth` = 390). Konsole und `pageerror` leer.

### 6.4 Tag, GitHub Release und CI

- **GitHub-Stand:** Version, README, Roadmap und Archiv wurden über die verbundene GitHub-Integration als Fast-Forward auf `main` gespielt (kein Force-Push); danach wurde der lokale Branch auf denselben Stand gesetzt.
- **Tag und Release:** Tag `v1.1.0` auf dem Release-Commit `b9525c1` und GitHub Release `v1.1.0` (<https://github.com/qwew4059-pixel/tipp10-fingersystem/releases/tag/v1.1.0>, veröffentlicht 24.12.2026 13:23 UTC, als Latest markiert).
- **CI:** Der Workflow `.github/workflows/ci.yml` (`typecheck`, `test`, `build`, E2E) lief auf dem Release-Commit `b9525c1` erfolgreich; zwei Push-Läufe für Branch/Tag: <https://github.com/qwew4059-pixel/tipp10-fingersystem/actions/runs/51593888132> und <https://github.com/qwew4059-pixel/tipp10-fingersystem/actions/runs/51593888173>. Der abschließende Doku-Commit durchläuft denselben Workflow.

**Nicht geprüft (als nicht geprüft gekennzeichnet):** keine visuelle Abnahme der Live-Seite durch Menschen (nur Funktions-/Titel-/Überlaufprüfung per Playwright), kein zweiter Browser außer Chromium, kein echter Screenreader, kein echtes Mobilgerät, keine Ladezeit-/Performance-Messung der Live-Seite, kein Offline-/PWA-Verhalten, keine Buchinhalte/`BooksLesson` (keine Buchtexte), F14-Rest (Dead Keys, IME, Einfügen) weiter offen. Die frühere Site `vokabla-wr3l68.freebuff.site` (anderer Chat) wurde nicht verändert.

## Hinweise für die folgenden Schritte

- **Schritt 2 (E2E + CI):** erledigt. Neue E2E-Tests gehören als `e2e/*.e2e.ts` mit dem `test`-Export aus `e2e/support.ts` dazu, damit die Konsolen-Prüfung greift.
- **Schritt 3 (Tagesziel):** erledigt. `dailyGoal` (0–120 Minuten, Standard 10, 0 = Aus) ist additiv in Einstellungen, Export und Import; Tageswerte werden nicht gespeichert, sondern in `src/lib/statistics.ts` aus `results` berechnet.
- **Schritt 4 (Übungsinhalte):** erledigt für Wortliste und Code. Inhalte liegen in `docs/content/*.json` mit Provenienz/Lizenz in den zugehörigen `.md`-Dateien; Änderungen an Inhalten brauchen `tests/keybr/practiceContent.test.ts` (Lizenz/Zeichenabdeckung/Hinweise) und bleiben lazy geladen. Inhalte nur aufnehmen, wenn Herkunft und Lizenz eindeutig AGPL-3.0-kompatibel sind; keine Buchtexte ohne geklärte Lizenz. Statistik-Entscheidung: Ergebnisse zählen, Fokus/Freischalten pausieren (Satz in der Oberfläche).
- **Schritt 5 (Prognose):** erledigt. Reine Funktionen in `src/lib/keybr/learningrate.ts`/`learningsession.ts`, eingebunden in `src/lib/statistics.ts` (`LetterProgress.forecast`); Texte in `src/lib/forecastText.ts`; Schwellen und Abweichungen in `docs/prognose.md`. Prognose bleibt Schätzung, nie NaN/Infinity/negativ; neue Statusfälle dort ergänzen und in `tests/keybr/forecast.test.ts` sowie `e2e/forecast.e2e.ts` prüfen.
- **Schritt 6 (Release 1.1.0):** erledigt. Für künftige Releases: Version in `package.json` setzen, `typecheck`, `test`, `build` und E2E frisch laufen lassen, Deploy-Paket aus `dist/` bauen, Production deployen, `sites inspect` prüfen, Live-Abgleich per SHA-256 und Kurzprüfung im Browser, Tag/Release über die GitHub-Integration, danach Doku-Nachtrag mit CI-Lauf.

## Offene Punkte

- **Schritt 1–6:** Keine funktionalen offenen Punkte. Bewusst nicht geprüft bzw. nicht umgesetzt: Buchinhalte/`BooksLesson` (keine Buchtexte), Fehlerfall mit CI-Artefakt-Upload, Pull-Request-Trigger, weitere Browser, Screenreader, visuelle Abnahme durch Menschen.
- **Betrieb:** Die frühere Site `vokabla-wr3l68.freebuff.site` aus einem anderen Chat bleibt als ältere öffentliche Kopie bestehen; sie trägt ein `GITHUB_TOKEN`-Secret und wurde nicht angefasst. Zuständigkeit dafür liegt beim anderen Chat.
- **Fachliche Restlücken:** Buchinhalte (F13-Rest); außerdem F14-Rest (Dead Keys, IME, Einfügen). Wortlisten, Code-Snippets und Prognose (F10) sind umgesetzt.
- **Lizenz der Farbpaletten (omarchy.org):** vor kommerzieller Nutzung klären; keine Rechtsberatung.
- **Werkzeuge:** E2E-Tests (`bun run test:e2e`, Playwright/Chromium) und CI (`.github/workflows/ci.yml`) sind eingerichtet; eine Lint-/Format-Konfiguration gibt es weiterhin nicht.
