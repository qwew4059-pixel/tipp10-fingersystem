# TIPP10 Fingersystem-Trainer

Ein adaptiver Zehn-Finger-Trainer im Look von Omarchy: 22 Themes, Pixel-Wordmark,
animiertes Pixel-Feld und ein Lernalgorithmus, der deine Schwächen findet.
Kein Konto, kein Backend – der Fortschritt bleibt lokal im Browser (`localStorage`).

**Status:** Version 1.1.0 (Dezember 2026). 228 Unit-Tests, 34 E2E-Tests, Typprüfung und Build sind grün;
Details und bekannte Grenzen stehen im [Abschlussbericht](docs/final-report.md).

**Neu in 1.1.0:** E2E-Tests und GitHub-Actions-CI, Tagesziel, Wortlisten- und Code-Modus mit
eigenen Inhalten unter AGPL-3.0 sowie Lernrate und Tempo-Prognose je Fokus-Buchstabe
(Roadmap: [docs/roadmap-1.1.md](docs/roadmap-1.1.md), Status: [docs/status-1.1.0.md](docs/status-1.1.0.md)).

**Repository:** [github.com/qwew4059-pixel/tipp10-fingersystem](https://github.com/qwew4059-pixel/tipp10-fingersystem)
(öffentlich, AGPL-3.0).

**Live:** <https://tipp10-fingersystem.vercel.app> (Vercel-Production). Das Vercel-Projekt
`tipp10-fingersystem` ist nicht mit GitHub verbunden. Der Build-Befehl klont daher beim
Deployment das komplette öffentliche Repository in ein temporäres Verzeichnis, baut dort
mit `npm install` und `npm run build` und kopiert `dist` zurück ins Projektverzeichnis.

## Setup und Nutzung

Voraussetzungen: [Bun](https://bun.sh) (getestet mit Bun 1.x) und ein aktueller Browser.
Node.js ist nicht nötig; das Projekt hat kein Backend, kein Konto und keine Datenbank.

```sh
bun install          # Abhängigkeiten aus bun.lock installieren (optional: --frozen-lockfile)
bun run dev          # Dev-Server auf http://localhost:3000
bun test             # 228 Tests für Engine, Profil, Layouts, Statistik, Prognose, Übungsinhalte und Barrierefreiheit
bun run test:e2e     # E2E-Tests mit Playwright gegen den Production-Build (baut zuerst)
bun run typecheck    # strenge TypeScript-Prüfung (tsc --noEmit)
bun run build        # Typprüfung + erzeugt die ausgelieferte Version in dist/
bun run preview      # lokale Vorschau des Builds auf http://localhost:4173
```

Für die E2E-Tests einmalig Chromium installieren (`bunx playwright install chromium` bzw.
`--with-deps`). `bun run test:e2e` baut, startet `vite preview` auf Port 4173 und führt
`e2e/` aus; jeder Test schlägt bei `console.error`/`pageerror` fehl. Keine Lint-/Formatwerkzeuge;
geprüft werden TypeScript `strict`, Tests, Build und E2E.

Nutzung: `/trainer` öffnen und losschreiben; alle Einstellungen, Themes und das Lernprofil
bleiben lokal im Browser (keine Anmeldung, keine Serververbindung).

## Konfiguration

Der Betrieb braucht **keine Umgebungsvariablen und keine Secrets**. [`.env.example`](.env.example)
ist reine Vorlage; `.env` und `.env.*` stehen in `.gitignore`. Die App liest keine `VITE_*`-Variablen.

| Einstellung | Ort | Standard |
| --- | --- | --- |
| Dev-Server | `vite.config.ts` / `bun run dev` | `0.0.0.0:3000` |
| Vorschau | `vite.config.ts` / `bun run preview` | `0.0.0.0:4173` |
| Build-Ausgabe | Vite | `dist/` (nicht versioniert) |
| Standard-Theme | `src/themes.ts` | `tokyo-night` |
| Lernprofil / Theme | `localStorage` | `tipp10-keybr-v2` / `tipp10-theme` |

## Funktionen

- **Live-Trainer** (`/trainer`): Die erste Lektion ist sofort tippbereit; nach jeder Lektion
  startet die nächste, das Ergebnis bleibt inline über der Tastatur. Live-Werte für WPM,
  Genauigkeit, Zeit und Fehler, Zehn-Finger-Tastatur mit Finger-/Shift-/AltGr-Hinweis,
  Lernübersicht, Vergleich zum Durchschnitt und Verlauf der letzten 8 Lektionen.
- **Lektionsmodi**: Adaptiv, Dauer (5–300 s), Wortanzahl (5–200), Zeichenanzahl (20–1000),
  Zahlen mit optionaler Benford-Verteilung, Eigener Text (bis 10.000 Zeichen, optional nur
  Buchstaben, Kleinbuchstaben, Wörter mischen) sowie Wortliste (Häufige Wörter mit 317
  Wörtern oder Satzzeichen & Großschreibung mit 30 Sätzen) und Code (JavaScript, Python,
  Shell; je 4 Snippets). Limitmodi, eigene Texte und Praxisinhalte nutzen dieselbe Engine.
- **Praxisinhalte**: Eigene, selbst erstellte Inhalte unter AGPL-3.0 (siehe `docs/content/`,
  keine Buchtexte). Ergebnisse fließen in die Buchstabenstatistik ein; während Wortliste und
  Code sind alle Buchstaben aktiv, Fokus und Freischalten pausieren. Inhalte werden per
  dynamischem Import erst bei Bedarf geladen.
- **Lernrate & Prognose**: Für den Fokus-Buchstaben in der Lernübersicht und je schwächster
  Taste auf `/statistik` schätzt eine keybr-nahe Polynomregression die Lernrate (WPM je
  Lektion) und – bei R² ≥ 0,5 – die Lektionen bis zum Zieltempo. Bei zu wenig oder stark
  streuenden Daten steht „noch nicht genug Daten“, bei Stagnation keine Zahl; alles ist als
  Schätzung gekennzeichnet (`docs/prognose.md`).
- **Tastenkürzel im Trainer**: `Esc` oder `Ctrl/Cmd + ←` startet die Lektion neu,
  `Ctrl/Cmd + →` überspringt sie, `Backspace` löscht ein Zeichen, `Ctrl/Cmd + Backspace`
  das Wort. AltGr-Zeichen wie `@` oder `€` sind tippbar. Außerhalb des Trainers wechselt
  `T` das Theme (nicht in Textfeldern und nicht bei geöffnetem Theme-Picker).
- **Einstellungen & Lernprofil**: Tastaturlayout, Zieltempo (15–150 WPM), Tagesziel (0–120
  Minuten aktive Tippzeit, Standard 10, 0 = Aus), Großschreibung und Satzzeichen; weitere
  keybr-Einstellungen: mehr Buchstaben freischalten, Wörter wiederholen,
  Lektionslänge, natürliche Wörter, Tastaturreihenfolge, Tasten erholen, Cursor bei Fehler
  anhalten, einfache Fehler verzeihen, Leertaste überspringt Wörter und Benford-Verteilung.
  Einstellungen zurücksetzen und Lernfortschritt zurücksetzen sind getrennt möglich.
- **Engine** (`src/lib/keybr/`): portierte keybr-Lernlogik mit Konfidenz pro Taste
  (Zielzeit geteilt durch gemessene Zeit), schrittweisem Freischalten, Fokus auf die
  schwächste aktive Taste, Text-Eingabe mit Fehlerkorrektur, Ergebnisprüfung und einem
  Wortgenerator aus deutschem Sprachmodell plus 10.000 echten Wörtern.
- **Themes**: 22 Omarchy-Paletten (Tokyo Night als Standard; alle Namen auf `/themes`).
  Wechsel über Showcase, Picker, Footer, Taste `T` oder Pixel-Wordmark; View-Transition-Wipe
  nur bei Unterstützung und ohne reduzierte Bewegung. Kontraste: `docs/theme-contrast.md`.
- **Darstellung**: Omarchy-nahes Design mit Pixel-Wordmark und Pixel-Feld, Typewriter- und
  Zähler-Effekten, sichtbaren Fokuszuständen, `prefers-reduced-motion` und responsivem Layout;
  Hinweis für kleine Bildschirme ohne Tastatur.
- **Barrierefreiheit**: zentrale `aria-live`-Ansagen (begrenzt), textliche Fehlerhinweise,
  Skip-Link, sichtbarer Fokus, Tastaturbedienung des Theme-Pickers mit Fokusfalle nur im
  Overlay, `prefers-reduced-motion` mit statischen Cursorn.
- **Stabilität & Pause**: Fehlergrenze mit „Neu laden“; nach 30 Minuten sichtbarer
  Übungszeit erscheint ein schließbarer Pausenhinweis.
- **Laden & Tempo**: Routen und keybr-Engine laden per `React.lazy`/`Suspense` bei Bedarf;
  Trainer-Panels, Tastatur und Texte sind memoisiert. Wortlisten und Code-Snippets liegen in
  eigenen Lazy-Chunks und laden erst bei Moduswahl.
- **Tagesziel**: aktive Tippzeit pro lokalem Kalendertag, Standard 10 Minuten (0–120,
  0 = Aus). Kompakte Zeile im Trainer und Karte auf `/statistik`, ohne zusätzliche Speicherung
  aus den Ergebnissen berechnet; Lektionen über Mitternacht werden tageweise aufgeteilt.
  Keine Streaks, Benachrichtigungen oder Druck-Elemente.

## Seiten

- `/` – Startseite mit Hero, Pixel-Feld und Call-to-Action; `/lernen` – Lernpfad mit vier Stufen
- `/trainer` – Live-Trainer mit Modi, Einstellungen, Lerndaten und Verlauf; `/methode` – Mechanismen mit Live-Profil
- `/themes` – Theme-Showcase und alle Namen; `/statistik` – persönliche Statistik mit Verlaufsdiagrammen
- `/ueber` – das TIPP10-Prinzip; `/zahlen` – Kennzahlen mit Zählern; `/prinzipien` – die drei Grundsätze

Die Navigation läuft clientseitig über die History API (`src/lib/router.ts`); direkte Aufrufe
nutzen den SPA-Fallback. Der Header ist auf der Startseite transparent, sonst solide.
Unbekannte Pfade zeigen die Startseite, ohne die URL zu ändern.

## Tastaturlayouts

`src/lib/layouts.ts` ist die einzige Quelle für Tastendaten und Fingerzuordnung. Es gibt
zwei Layouts:

- **Deutsch QWERTZ** (`de-qwertz`, Standard): 13/12/12/11 Tasten in Zahl-, Ober-, Grund- und
  Unterreihe plus Leertaste, inklusive Umlauten, `ß`, AltGr-Zeichen und der toten Tasten
  `^`/`´`. Deren unshifted-Zeichen sind nicht tippbar; `°`, `` ` `` und AltGr-Zeichen schon.
- **US QWERTY** (`us-qwerty`): 13/13/11/10 Tasten plus Leertaste, ohne Umlaute, `ß` und `€`.

Jede Taste kennt Zeichen ohne Shift, mit Shift, optional AltGr/Shift+AltGr, Finger, Hand und
Reihe. Die Tastaturanzeige, Finger-/Modifikatorhinweise und die Zeichenprüfung folgen dem
aktiven Layout. Sprache und Wörterbuch bleiben deutsch: Auf US nutzen geführte Lektionen
26 Buchstaben und Wörter ohne Umlaute/ß; eigene Texte und Wortlisten werden angepasst
(`ü → u`, `ß → ss`). Code-Snippets sind auf beiden Layouts unverändert tippbar (AltGr-Hinweise
wie `{` auf Deutsch QWERTZ werden korrekt angezeigt).
Ein Layoutwechsel lädt eine unberührte Lektion sofort neu; in einer begonnenen Lektion gilt
er ab der nächsten Lektion, mit Statushinweis. Details: `docs/layouts.md`.

## Statistik

`/statistik` berechnet alles aus dem gespeicherten Profil, ohne zusätzliche Speicherung:

- **Tagesziel:** heutige aktive Tippzeit gegen das Limit; erste Karte, bei `dailyGoal = 0` aus.
- **Kennzahlen:** Lektionen, Übungszeit, bestes/letztes Tempo, Genauigkeit, Serien, aktive Tage.
- **Verlauf:** letzte 30 Ergebnisse als zwei SVG-Diagramme (WPM, Genauigkeit in Prozent).
- **Buchstaben:** keybr-Konfidenz und Fehlerquote pro Buchstabe des aktiven Layouts;
  nicht gemessene Buchstaben bleiben blass.
- **Fokus:** bis zu 5 schwächste gemessene Tasten mit geschätzter Lernrate und Prognose
  („noch nicht genug Daten“ statt Zahl bei unsicherer Lage) sowie Stand der Freischaltungen.

Tagesgrenzen, Serien und Tagesziel nutzen die lokale Zeitzone (inkl. Sommer-/Winterzeit).
Die reinen Funktionen liegen in `src/lib/statistics.ts`; Konzept: `docs/statistik-konzept.md`.

## Speicherformat

Das Lernprofil liegt unter `localStorage["tipp10-keybr-v2"]` als JSON:

```json
{
  "version": 2,
  "results": [
    {
      "timeStamp": 1790000000000,
      "length": 118,
      "time": 18400,
      "errors": 1,
      "histogram": [
        { "codePoint": 101, "hitCount": 12, "missCount": 0, "timeToType": 180 }
      ]
    }
  ],
  "settings": { "lessonMode": "adaptive", "keyboardLayout": "de-qwertz" },
  "lessons": 1,
  "bestWpm": 68
}
```

- Es werden höchstens 500 Ergebnisse gespeichert; `lessons` zählt alle beendeten Lektionen,
  auch zu kurze oder zu schnelle ohne Wertung.
- `settings` enthält alle Trainer- und Modusoptionen (u. a. `targetSpeed`, `dailyGoal`,
  `customText`, `numbersBenford`, `keyboardLayout`, `wordListId`, `codeLanguage`). Fehlende
  oder ungültige Felder fallen auf sichere Standardwerte zurück; fehlt `dailyGoal` in alten
  Profilen, gilt 10. Tageswerte werden aus `results` berechnet, nicht gespeichert.
- Alte Profile unter `tipp10-progress-v1` werden beim Laden entfernt; Version-1-Profile und
  Profile ohne Version werden tolerant auf Version 2 migriert. Beschädigtes JSON, fehlender
  oder blockierter Speicher und ein volles Kontingent führen nicht zum Absturz.
- Das Theme wird separat unter `localStorage["tipp10-theme"]` gespeichert.

## Export und Import

Im Trainer unter „Einstellungen & Lernprofil → Lerndaten“ lässt sich das Profil als
JSON-Datei exportieren und wieder importieren:

- **Export:** `tipp10-lernprofil-JJJJ-MM-TT.json` mit
  `{ "format": "tipp10-progress", "version": 2, "exportedAt": "...", "results": [...],
  "settings": {...}, "lessons": 1, "bestWpm": 68 }`; keine Serverübertragung.
- **Import:** akzeptiert Exporte und Profil-Backups (Version 1/2 oder ohne Version); alte
  Version-2-Dateien ohne `dailyGoal`, `wordListId` oder `codeLanguage` nutzen die Standards
  (10 Min., `alltag-woerter`, `javascript`). Dateien über 5 MB und ungültige Inhalte werden
  mit deutschen Meldungen abgelehnt; eine Vorschau zeigt Dateiname, Ergebnisse, Lektionen,
  Bestwert.
- **Zusammenführen:** Ergebnisse werden dedupliziert und nach Zeitstempel sortiert, eigene
  Einstellungen bleiben, `lessons` steigt um neue eindeutige Ergebnisse (mindestens der
  importierte Zähler), `bestWpm` ist das Maximum.
- **Ersetzen:** Fortschritt und Einstellungen der Datei überschreiben das aktuelle Profil;
  danach startet der Trainer mit frischer Lektion, das alte Ergebnis wird ausgeblendet.

## Projektstruktur und Tests

```text
.
├── index.html            HTML-Einstieg und frühe Theme-Farben
├── package.json          Skripte und Abhängigkeiten
├── vite.config.ts        Vite-Konfiguration (Ports 3000/4173)
├── .env.example          Vorlage ohne benötigte Variablen
├── src/
│   ├── main.tsx          Einstieg und Theme-Start
│   ├── App.tsx           Router, Profil-/Theme-Zustand, lazy Routen
│   ├── pages/            neun Seiten (Start, Lernen, Trainer, Methode, Themes, Statistik, Über, Zahlen, Prinzipien)
│   ├── components/       Header, Footer, Themes, Trainer-Panels, Statistik, Effekte
│   ├── hooks/            Theme-Kürzel, Ansagen-Limiter, Pausenlogik
│   ├── content/          dynamische Wrapper für Wortlisten und Code-Snippets
│   ├── lib/              keybr-Engine (keybr/), Layouts, Profilspeicher, Statistik, Router, Text-Helfer
│   ├── themes.ts         22 Paletten und Theme-Wechsel
│   ├── styles.css        Design-Tokens, Layout, Fokus, Responsive, Reduced Motion
│   ├── styles-today-goal.css  Kompakte Tagesziel-Anzeigen
│   ├── styles-practice-content.css  Additive Styles für die Praxisinhalte
│   └── styles-prognose.css  Additive Styles für Lernrate und Prognose
├── e2e/                  Playwright-E2E-Tests gegen den Production-Build
├── tests/keybr/          20 Bun-Testdateien (228 Tests)
├── playwright.config.ts  Playwright-Konfiguration (Chromium, HTML-Report)
├── .github/workflows/    CI: typecheck, test, build und E2E bei Push und Pull Request
├── docs/                 Audit, Konzepte, Prüfberichte, Status und Abschlussbericht
└── LICENSE               AGPL-3.0 (wegen der keybr-Portierung)
```

`tests/keybr/` enthält 20 Testdateien mit 228 Tests (61.735 `expect()`-Aufrufe) für:
TextInput/Fehlerkorrektur, Key-Statistiken, GuidedLesson, Wörterbuch und Modell, Zahlenmodus,
Lektionsmodi und eigene Texte, Übungsinhalte (Wortlisten, Code, Lizenzen, Zeichenabdeckung
und Hinweise je Layout, Statistikverhalten, Lazy-Loading), Lernrate/Prognose (`findSession`,
`LearningRate`, Verbesserung/Stagnation/Rückgang/Ausreißer, Zieltempo, sichere Werte),
Tastaturlayouts,
Persistenz/Migration/Import/Export, Statistikberechnung inklusive Tagesziel und Sommerzeit,
Trainer-Übergangslogik, Zeitmessung sowie Ansagen-Begrenzung und Pausenlogik.

`e2e/` enthält 34 Playwright-Tests (nur Chromium): alle 9 Routen direkt/neu laden und bei
390 px ohne Überlauf, Lektion abschließen, Fehlerkorrektur, `Esc`/`Ctrl+→`, eigener Text,
Layoutwechsel, Theme-Persistenz, Export/Import, Tagesziel, Wortliste und Code
(Lazy-Loading, Abschluss, AltGr-Hinweis bei `{`, Persistenz) sowie Lernrate/Prognose (leer,
gefüllt, Stagnation, 390 px). Tests warten auf sichtbare
Zustände und schlagen bei `console.error`/`pageerror` fehl; die CI führt `typecheck`, `test`,
`build` und E2E aus und speichert bei Fehlern den Playwright-Report.

- `src/components/Trainer.tsx` + `src/components/trainer/` – Trainer-Hülle, Sitzung (`useKeybrSession.ts`), Lade-Logik (`usePracticeContent.ts`, `useCustomMode.ts`, `sessionInitial.ts`, `sessionOutcome.ts`), Export/Import, Panels, Tastaturkürzel; `TodayGoal.tsx` für das Tagesziel
- `src/lib/practiceContent.ts`, `src/content/` – Content-Registry, dynamische Imports und Wrapper für Wortlisten/Code
- `src/lib/forecastText.ts` – deutsche, als Schätzung gekennzeichnete Texte für die Prognose (nie NaN/Infinity/negativ)
- `src/lib/keybr/` – portierte keybr-Engine (u. a. `wordlist.ts`, `code.ts`, `contentids.ts`, `learningrate.ts`, `learningsession.ts`) samt Daten unter `data/`
- `src/lib/layouts.ts`, `src/lib/progressStore.ts`, `src/lib/progressImportValidation.ts`, `src/lib/keybrProgress.ts` – Layouts, Profil/Speicherung/Importvalidierung, Lektionsvorbereitung
- `src/lib/statistics.ts`, `src/components/StatisticsPage.tsx`, `src/components/StatisticsCharts.tsx` – Statistik; `src/themes.ts`, `src/styles*.css` – Themes/Design
- `docs/content/` – Inhalte und Lizenzdokumentation; `docs/prognose.md` – Verfahren, Abweichungen, Schwellen der Lernrate; `docs/` – Konzepte, Berichte, Roadmap-Archiv (`docs/roadmap-1.1-archiv.md`), Status und Abschlussbericht (`docs/final-report.md`, `docs/final/`)

## Herkunft & Lizenz

Die Engine unter `src/lib/keybr/` ist eine Portierung von keybr.com
(https://github.com/aradzie/keybr.com, Commit `05a37bc5265f65ff538c59c613db29442f345d51`,
© aradzie und Mitwirkende) und steht unter der GNU Affero General Public License v3.0.
Die portierten Dateien tragen Quellen-, Urheberrechts- und Änderungshinweis im Dateikopf
(geändert 2026-12-21). Die deutsche Wortliste und das Sprachmodell in `src/lib/keybr/data/`
sind eigene Projektdaten unter AGPL-3.0. Die Wortlisten und Code-Snippets unter
`docs/content/` sind vollständig selbst erstellt (AGPL-3.0-only, keine fremden Listen,
Korpora oder Buchtexte); Provenienz und Zeichensatz stehen in `docs/content/wordlists.md`
und `docs/content/code-snippets.md`. Lizenztext: `LICENSE`; `package.json`: `AGPL-3.0-only`.
Quellcode: https://github.com/qwew4059-pixel/tipp10-fingersystem (Footer-Link, AGPL §13).

Die Themes und Animationen orientieren sich an omarchy.org; die 22 Farbpaletten sind von
dort übernommen. Dies ist ein eigenständiges Lernprojekt und steht in keiner Verbindung zur
Tipp10-Software.

## Bekannte Grenzen

- **Nur zwei Layouts:** Deutsch QWERTZ und US QWERTY. Weitere Layouts sind nicht enthalten.
- **Eingabeweg:** Dead-Key-Kombinationen, IME/Komposition und Einfügen über ein verstecktes
  Textfeld fehlen; AltGr-Zeichen sind tippbar. Fokus in Textfeld, Auswahl oder Picker
  blockiert die Lektionskürzel.
- **Nicht enthaltene keybr-Modi:** `books` (Buchinhalte) fehlt bewusst (keine Buchtexte);
  `wordlist` und `code` sind mit eigenen, lizenzierten Inhalten umgesetzt.
- **Kein Konto/keine Cloud:** Kein Sync, keine Rangliste, keine Cloud-Vergleiche; das Profil
  hängt am Browser und Gerät.
- **Grenzen der Statistik:** Verlauf max. 30 Ergebnisse; Serie und aktive Tage basieren auf
  den max. 500 gespeicherten Ergebnissen; keine Zeitzonenauswahl.
- **Grenzen der Prognose:** Polynom-Extrapolation aus wenigen Lektionen, kein
  Konfidenzintervall; Horizont 50 Lektionen; R²-Schwelle 0,5 und Stagnationsschwelle
  0,05 WPM/Lektion; keine eigene Ausreißer-Bereinigung (Glättung α = 0,1 und R²-Prüfung);
  Zahlenlektionen liefern keine Buchstabenproben. Details: `docs/prognose.md`.
- **Navigation:** Unbekannte Pfade zeigen die Startseite und korrigieren die URL nicht.
- **Bundle:** Routen, Engine und Übungsinhalte werden per `React.lazy`/`Suspense` bei Bedarf
  geladen (Entry 375,27 kB / gzip 125,30 kB; Engine 123,05 kB / gzip 46,69 kB;
  TrainerPage 57,53 kB / gzip 17,04 kB; StatisticsPage 15,02 kB / gzip 4,77 kB;
  Prognose-Chunk 12,92 kB / gzip 4,78 kB; CSS 79,73 kB / gzip 15,55 kB; Lazy-Inhalte
  `wordlists-*.js` 5,61 kB / gzip 2,62 kB und `codeSnippets-*.js` 2,71 kB / gzip 0,86 kB).
  Summe aller JS/CSS-Chunks: 698.690 B / gzip 229.756 B, +7.809 B (+1,1 %) gegenüber
  Schritt 4 (690.881 B / 227.440 B) und +25.929 B gegenüber dem Stand vor Schritt 4
  (672.761 B); die Inhalte selbst laden erst bei Moduswahl.
- **Werkzeuge:** Keine Lint-/Format-Konfiguration im Projekt. E2E-Tests laufen mit
  `@playwright/test` (nur Chromium) gegen den Production-Build; einziges neues
  Entwicklungs-Werkzeug.
- **Trainer auf Mobilgeräten:** Ohne physische Tastatur nur eingeschränkt nutzbar; ein
  Hinweis im Trainer weist darauf hin.
- **Theme-Wipe:** Nur bei Browsern mit View Transitions und ohne reduzierte Bewegung; sonst
  direkter Wechsel.
