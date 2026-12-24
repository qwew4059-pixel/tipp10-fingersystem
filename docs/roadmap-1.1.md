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
| 2 | E2E + CI | Playwright-E2E-Tests für die Kernabläufe (Routen direkt und neu laden, Lektion abschließen, Theme, Statistik, Export/Import) und GitHub-Actions-CI für `typecheck`, `test`, `build`, E2E. Setzt eine ausdrückliche Entscheidung für das Paket Playwright voraus. | offen |
| 3 | Tagesziel | F9-Rest: Tagesziel (`dailyGoal`) als Einstellung, Tageswerte (`DailyStatsMap`/`Today`), Anzeige in Trainer und Statistik, Export/Import rückwärtskompatibel. Bestehende Profile (`tipp10-keybr-v2`, Version 2) müssen lesbar bleiben. | offen |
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

## Hinweise für die folgenden Schritte

- **Schritt 2 (E2E + CI):** Playwright ist ein neues Paket und braucht vor der Installation eine ausdrückliche Erlaubnis. Ein GitHub-Actions-Workflow ist eine neue Datei im Repo; das Anlegen über die GitHub-Integration ist erlaubt, Force-Push nicht. Ohne CI bleibt der Prüflauf lokal (`typecheck`, `test`, `build`).
- **Schritt 3 (Tagesziel):** Neues Feld in `Settings` und im Export/Import nur additiv ergänzen; alte Profile und alte Exportdateien (Version 2 ohne `dailyGoal`) müssen mit Defaults laden. Keine Änderung an bestehenden Schlüsseln oder Bedeutungen in `tipp10-keybr-v2`.
- **Schritt 4 (Übungsinhalte):** Inhalte (Wortlisten, Code-Schnipsel, Buchtexte) nur aufnehmen, wenn Herkunft und Lizenz geklärt sind; sonst stoppen und berichten. Keine neuen Layouts ohne geprüfte Tastendaten.
- **Schritt 5 (Prognose):** Reine Berechnungsfunktionen in `src/lib/statistics.ts` ergänzen, mit Tests für zu wenig Daten, Ausreißer und Zeitzonen; Prognose nicht als Versprechen darstellen.
- **Schritt 6 (Release 1.1.0):** Erst starten, wenn 2–5 abgeschlossen oder ausdrücklich aus dem Umfang genommen sind. Vor Tag und Release: vollständiger Prüflauf, Version in `package.json`, README/Status/Roadmap aktualisieren, Production-Deploy und Live-Kurzprüfung.

## Offene Punkte

- **Schritt 1:** Keine. Live-Seite ist veröffentlicht und geprüft. Offen bleiben nur die bewusst nicht geprüften Punkte oben (visuelle Abnahme, Screenreader, zweiter Browser, Mobilgerät, Offline, Performance).
- **Betrieb:** Die frühere Site `vokabla-wr3l68.freebuff.site` aus einem anderen Chat bleibt als ältere öffentliche Kopie bestehen; sie trägt ein `GITHUB_TOKEN`-Secret und wurde nicht angefasst. Zuständigkeit dafür liegt beim anderen Chat.
- **Fachliche Restlücken (Schritte 3–5):** Tagesziel (F9-Rest), Wortlisten/Code/Buchinhalte (F13-Rest), Prognose (F10); außerdem F14-Rest (Dead Keys, IME, Einfügen).
- **Lizenz der Farbpaletten (omarchy.org):** vor kommerzieller Nutzung klären; keine Rechtsberatung.
- **Werkzeuge:** Keine E2E-Tests, keine CI und keine Lint-/Format-Konfiguration im Repository (Schritt 2).
