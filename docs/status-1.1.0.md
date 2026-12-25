# Status 1.1.0 – Release TIPP10 Fingersystem-Trainer

- **Datum:** 24.12.2026
- **Version:** `1.1.0` (`package.json`), Tag `v1.1.0`
- **Vorheriger Stand:** Version 1.0.0 (Tag `v1.0.0`); die historischen Nachweise der Prompts 1–10 stehen unverändert in [`docs/status.md`](status.md).
- **Roadmap:** [`docs/roadmap-1.1.md`](roadmap-1.1.md)

## 1. Inhalt von 1.1.0 (seit 1.0.0)

| Schritt | Ergebnis | Nachweis |
| --- | --- | --- |
| 2 – E2E + CI | Playwright-E2E-Tests (Chromium) und GitHub-Actions-Workflow für `typecheck`, `test`, `build`, E2E. | `e2e/`, `.github/workflows/ci.yml`, `docs/roadmap-1.1-archiv.md` |
| 3 – Tagesziel | Einstellung `dailyGoal` (0–120 min, Standard 10, 0 = Aus), Anzeige in Trainer und Statistik, Export/Import rückwärtskompatibel. | `docs/roadmap-1.1-archiv.md`, `src/lib/statistics.ts` |
| 4 – Übungsinhalte | Wortliste (317 Wörter; 30 Sätze) und Code (JavaScript, Python, Shell; je 4 Snippets) mit eigenen Inhalten unter AGPL-3.0, Lazy-Loading, Zeichen-/Fingerhinweise je Layout. | `docs/roadmap-1.1-archiv-4-5.md`, `docs/content/` |
| 5 – Prognose | Lernrate (WPM je Lektion) und Schätzung in Lektionen bis zum Zieltempo je Fokus-Buchstabe, mit R², „noch nicht genug Daten“ und Stagnation ohne Zahl. | `docs/roadmap-1.1-archiv-4-5.md`, `docs/prognose.md` |

Das Speicherformat bleibt Version 2; vorhandene Profile und Exporte aus 1.0.0 bleiben lesbar.

## 2. Prüflauf (frisch, Stand 1.1.0)

- `bun run typecheck`: Exit 0, keine Meldungen.
- `bun test`: **228 bestanden, 0 fehlgeschlagen, 61.735 `expect()`-Aufrufe, 20 Dateien** (1,48 s), Exit 0.
- `bun run build` (nach `rm -rf dist`): Exit 0, 138 Module, keine Chunk-Warnung; Summe JS+CSS **698.690 B / gzip 229.750 B** (Node `zlib` Level 6); Entry 375,27 kB / gzip 125,30 kB, Engine 123,05 kB / 46,69 kB, TrainerPage 57,53 kB / 17,04 kB, StatisticsPage 15,02 kB / 4,77 kB, Prognose-Chunk 12,92 kB / 4,78 kB, CSS 79,73 kB / 15,53 kB; Lazy-Inhalte `wordlists-*.js` 5,61 kB / 2,62 kB und `codeSnippets-*.js` 2,71 kB / 0,86 kB.
- `bun run test:e2e` (Playwright/Chromium gegen den Production-Build): **34 bestanden** (1,2 min), Exit 0.

## 3. Production-Deploy und Live-Kurzprüfung

- **Site:** Freebuff-Site „TIPP10 Fingersystem-Trainer“ (`2f637357-1796-4e73-b1cf-8b9594851a62`), Umgebung `production` (Cloudflare Workers, statische Assets mit SPA-Fallback), Quelle `freebuff-publish/freebuff-sites-build/`.
- **Deploy:** 24.12.2026 13:00:27–13:00:30 UTC, `state: succeeded`; `sites inspect`: `published: true`, keine Bindings/Secrets, keine Speicher-Bindings.
- **Production-URL:** <https://tipp10-fingersystem-trainer-fae9ug.freebuff.site>
- **Build/Live-Abgleich:** 31/31 Dateien aus `dist/` (Index, 20 JS/CSS-Dateien, 10 Schriftdateien) per SHA-256 identisch mit der Live-Seite.
- **Live-Kurzprüfung (Playwright, Chromium):** alle 9 Routen direkt und nach Neuladen HTTP 200 mit erwartetem Titel; `/trainer` mit frischem Profil zeigt 8 Modus-Schaltflächen inkl. „Wortliste“ und „Code“, laufende Lektion, Tagesziel „Heute 0 von 10 Min.“ und Prognosekasten „Für eine Schätzung gibt es noch nicht genug Daten.“; `/statistik` zeigt den leeren Zustand inkl. Prognose-Hinweis; bei 390 px kein horizontaler Überlauf (`scrollWidth` = `innerWidth` = 390); Konsole und `pageerror` leer.

### Vercel-Production (25.12.2026)

- **Production-URL:** <https://tipp10-fingersystem.vercel.app> (Vercel-Projekt `tipp10-fingersystem`, Team `acme-2457`, Production-Deployment `dpl_8B2FDnyh5avgh22CzAp3ThdUzXsQ`). SPA-Fallback über `vercel.json` (`/(.*)` → `/index.html`).
- **Build klont das Repository:** Das Vercel-Projekt ist nicht mit dem GitHub-Konto verbunden (`git_info_fail`: „A Github account is not connected to this Vercel account“). Der Build-Befehl klont daher beim Deployment das komplette öffentliche Repository (`https://github.com/qwew4059-pixel/tipp10-fingersystem.git`) nach `/tmp/r`, installiert und baut dort mit `npm install --include=dev --no-audit --no-fund` und `npm run build` und kopiert `dist` zurück ins Projektverzeichnis (`$OLDPWD/dist`). Es gibt keine feste Dateiliste. Hochgeladen werden nur `package.json` und `vercel.json`.
- **Prüfung (neues Deployment `dpl_8B2FDnyh5avgh22CzAp3ThdUzXsQ`, 25.12.2026):** `READY`/`PROMOTED` nach 23,9 s, Alias `tipp10-fingersystem.vercel.app` zugewiesen. Alle 9 Routen liefern HTTP 200 mit erwartetem Titel; `index.html` ist per SHA-256 identisch mit dem lokalen Build; Entry-JS und CSS liefern HTTP 200. Keine visuelle Browserprüfung.

## 4. Tag, GitHub Release und CI

- **Tag:** `v1.1.0` auf dem Release-Commit `b9525c1` auf `main`.
- **GitHub Release:** <https://github.com/qwew4059-pixel/tipp10-fingersystem/releases/tag/v1.1.0> (veröffentlicht 24.12.2026 13:23 UTC, als Latest markiert).
- **CI:** Der Workflow `.github/workflows/ci.yml` (`typecheck`, `test`, `build`, E2E) lief auf dem Release-Commit `b9525c1` erfolgreich; zwei Push-Läufe für Branch/Tag: <https://github.com/qwew4059-pixel/tipp10-fingersystem/actions/runs/51593888132> und <https://github.com/qwew4059-pixel/tipp10-fingersystem/actions/runs/51593888173>.
- **GitHub-Übertragung:** Ausschließlich über die verbundene GitHub-Integration, Fast-Forward ohne Force-Push; der lokale Branch wurde auf den öffentlichen `main` gesetzt. `docs/verification/` bleibt lokal und nicht versioniert.

## 5. Nicht geprüft / Grenzen

- Keine visuelle Abnahme der Live-Seite durch Menschen (nur Funktions-, Titel- und Überlaufprüfung per Playwright); kein zweiter Browser außer Chromium, kein echter Screenreader, kein echtes Mobilgerät, keine Ladezeit-/Performance-Messung der Live-Seite, kein Offline-/PWA-Verhalten.
- Buchinhalte/`BooksLesson` fehlen bewusst (keine Buchtexte); F14-Rest (Dead Keys, IME, Einfügen) bleibt offen; Prognose ist eine Polynom-Extrapolation ohne Konfidenzintervall (`docs/prognose.md`); keine Lint-/Format-Konfiguration.
- Die frühere Site `vokabla-wr3l68.freebuff.site` aus einem anderen Chat wurde nicht verändert. Lizenz der Farbpaletten (omarchy.org) vor kommerzieller Nutzung klären (keine Rechtsberatung).
