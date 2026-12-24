# TIPP10 Fingersystem-Trainer

Ein adaptiver Zehn-Finger-Trainer im Look von Omarchy: 22 Themes, Pixel-Wordmark,
animiertes Pixel-Feld und ein Lernalgorithmus, der deine Schwächen findet.
Kein Konto, kein Backend – der Fortschritt bleibt lokal im Browser (`localStorage`).

**Status:** Version 1.0.0 (Dezember 2026). 194 Unit-Tests, 29 E2E-Tests, Typprüfung und Build sind grün;
Details und bekannte Grenzen stehen im [Abschlussbericht](docs/final-report.md).

**Repository:** [github.com/qwew4059-pixel/tipp10-fingersystem](https://github.com/qwew4059-pixel/tipp10-fingersystem)
(öffentlich, AGPL-3.0).

## Setup und Nutzung

Voraussetzungen: [Bun](https://bun.sh) (getestet mit Bun 1.x) und ein aktueller Browser.
Node.js ist nicht nötig; das Projekt hat kein Backend, kein Konto und keine Datenbank.

```sh
bun install          # Abhängigkeiten aus bun.lock installieren (optional: --frozen-lockfile)
bun run dev          # Dev-Server auf http://localhost:3000
bun test             # 194 Tests für Engine, Profil, Layouts, Statistik und Barrierefreiheit
bun run test:e2e     # E2E-Tests mit Playwright gegen den Production-Build (baut zuerst)
bun run typecheck    # strenge TypeScript-Prüfung (tsc --noEmit)
bun run build        # Typprüfung + erzeugt die ausgelieferte Version in dist/
bun run preview      # lokale Vorschau des Builds auf http://localhost:4173
```

Für die E2E-Tests wird einmalig Chromium installiert: `bunx playwright install chromium`
(mit Systempaketen: `bunx playwright install --with-deps chromium`). `bun run test:e2e`
ruft dann `tsc --noEmit` und `vite build` auf, startet `vite preview` auf Port 4173 und führt
die Playwright-Tests unter `e2e/` aus. Jeder Test schlägt auch bei `console.error` oder
`pageerror` fehl.

Es sind keine Lint- oder Formatwerkzeuge konfiguriert. Geprüft werden die strengen
TypeScript-Einstellungen (`strict`, `noUnusedLocals`, `noUnusedParameters`,
`noFallthroughCasesInSwitch`), die Tests, der Build und die E2E-Tests.

Nutzung: `/trainer` öffnen und losschreiben. Die erste Lektion ist sofort tippbereit; alle
Einstellungen, Themes und das Lernprofil bleiben lokal im Browser. Eine Anmeldung oder
Serververbindung gibt es nicht.

## Konfiguration

Der Betrieb braucht **keine Umgebungsvariablen und keine Secrets**. Als Vorlage und
Dokumentation dient [`.env.example`](.env.example): Für lokale Anpassungen nach `.env`
kopieren; `.env` und `.env.*` stehen in `.gitignore`, nur `.env.example` wird versioniert.

| Einstellung | Ort | Standard |
| --- | --- | --- |
| Dev-Server | `vite.config.ts` / `bun run dev` | `0.0.0.0:3000` |
| Vorschau | `vite.config.ts` / `bun run preview` | `0.0.0.0:4173` |
| Build-Ausgabe | Vite | `dist/` (nicht versioniert) |
| Standard-Theme | `src/themes.ts` | `tokyo-night` |
| Lernprofil / Theme | `localStorage` | `tipp10-keybr-v2` / `tipp10-theme` |

Die App liest keine `VITE_*`-Variablen. Wer das ändert, muss neue Variablen in
`.env.example` dokumentieren (ohne echte Werte) und die App an der passenden Stelle
erweitern.

## Funktionen

- **Live-Trainer** (`/trainer`): Die erste Lektion ist sofort tippbereit. Nach jeder Lektion
  startet direkt die nächste; das Ergebnis bleibt inline über der Tastatur stehen. Live-Werte
  für WPM, Genauigkeit, Zeit und Fehler, Fortschrittsbalken, Zehn-Finger-Tastatur mit
  Finger-, Shift- und AltGr-Hinweis, Lernübersicht (Fokus, schwache Tasten, freigeschaltete
  Buchstaben/Ziffern), Kennzahlen der letzten Lektion im Vergleich zum Durchschnitt sowie
  Verlauf der letzten 8 Lektionen.
- **Lektionsmodi**: Adaptiv, Dauer (5–300 s, Presets 15/30/60/120 s), Wortanzahl (5–200,
  Presets 10/25/50/100), Zeichenanzahl (20–1000, Presets 100/250/500/1000), Zahlen mit
  optionaler Benford-Verteilung und Eigener Text (bis 10.000 Zeichen, optional nur Buchstaben,
  Kleinbuchstaben, Wörter mischen). Limitmodi und eigene Texte nutzen dieselbe Engine.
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
- **Themes**: 22 Omarchy-Paletten im Original (Tokyo Night als Standard): Catppuccin,
  Catppuccin Latte, Ethereal, Everforest, Flexoki Light, Gruvbox, Hackerman, Kanagawa,
  Last Horizon, Lumon, Lupine, Matte Black, Miasma, Nord, Osaka Jade, Retro 82, Ristretto,
  Rosé Pine, Solitude, Tokyo Night, Vantablack, White. Wechsel über Theme-Showcase,
  Theme-Picker, Footer, Taste `T` oder das Pixel-Wordmark; mit View-Transition-Wipe, sofern
  der Browser sie unterstützt und keine reduzierte Bewegung gewünscht ist. Kontraste werden
  über abgeleitete Tokens geprüft (siehe `docs/theme-contrast.md`).
- **Darstellung**: Omarchy-nahes Design mit Pixel-Wordmark, Pixel-Feld in Hero und Footer,
  Typewriter-Überschrift auf `/ueber`, Zählern auf `/zahlen`, sichtbaren Fokuszuständen,
  kurzen Übergängen, `prefers-reduced-motion` und responsivem Layout. Der Trainer ist für
  Desktop mit Tastatur gedacht; auf kleinen Bildschirmen erscheint ein Hinweis.
- **Barrierefreiheit**: zentrale `aria-live`-Ansagen für neue Lektion und Ergebnis (begrenzt,
  nicht pro Tastendruck), textliche und mit Wellenlinie markierte Fehlerhinweise, Skip-Link,
  durchgehend sichtbarer Fokus, Tastaturbedienung des Theme-Pickers mit Fokusfalle nur im
  Overlay und Fokusrückgabe, `prefers-reduced-motion` mit statischen Cursorn.
- **Stabilität & Pause**: Fehlergrenze mit verständlicher Meldung und „Neu laden“;
  nach 30 Minuten sichtbarer Übungszeit erscheint ein ruhiger, nicht blockierender
  Pausenhinweis, der sich per Tastatur schließen lässt.
- **Laden & Tempo**: Routen und die keybr-Engine werden per `React.lazy`/`Suspense` erst bei
  Bedarf geladen; die Trainer-Panels, Tastatur und Texte sind memoisiert, damit beim Tippen
  nur die betroffenen Teile neu rendern.
- **Tagesziel**: aktive Tippzeit pro lokalem Kalendertag, Standard 10 Minuten (0–120
  einstellbar, 0 = Aus). Die kompakte, nicht fokussierbare Zeile im Trainer und die Karte
  auf `/statistik` entstehen ohne zusätzliche Speicherung aus den Ergebnissen; Lektionen
  über Mitternacht werden tagesgenau aufgeteilt und zählen am Endtag. Keine Streaks,
  Benachrichtigungen oder Druck-Elemente.
- **Persönliche Statistik** (`/statistik`): Tagesziel, Kennzahlen, Verlauf, Buchstabenstärke,
  schwächste Tasten und Freischaltungen aus dem gespeicherten Profil.

## Seiten

- `/` – Startseite mit Hero, Pixel-Feld und Call-to-Action
- `/lernen` – Lernpfad mit vier Stufen (reine Anzeige aus dem keybr-Lernstand)
- `/trainer` – der Live-Trainer mit Modi, Einstellungen, Lerndaten und Verlauf
- `/methode` – die vier Mechanismen des Algorithmus mit deinem Live-Profil
- `/themes` – Theme-Showcase mit großem Vorschaubild, Schnellauswahl und allen Namen
- `/statistik` – persönliche Statistik mit leerem Zustand und Verlaufsdiagrammen
- `/ueber` – das TIPP10-Prinzip
- `/zahlen` – Kennzahlen mit Zählern
- `/prinzipien` – die drei Grundsätze

Die Navigation läuft clientseitig über die History API (`src/lib/router.ts`); direkte
Aufrufe funktionieren über den SPA-Fallback des Servers. Auf der Startseite ist der Header
transparent über dem Hero, auf allen anderen Seiten solide. Unbekannte Pfade zeigen die
Startseite, ohne die URL zu ändern.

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
26 Buchstaben und Wörter ohne Umlaute/ß; eigene Texte werden angepasst (`ü → u`, `ß → ss`).
Ein Layoutwechsel lädt eine unberührte Lektion sofort neu; in einer begonnenen Lektion gilt
er ab der nächsten Lektion, mit Statushinweis. Details: `docs/layouts.md`.

## Statistik

`/statistik` berechnet alles ausschließlich aus dem gespeicherten Profil, ohne zusätzliche
Speicherung. Angezeigt werden:

- **Tagesziel:** heutige aktive Tippzeit gegen das Limit in Minuten; als erste Karte im
  Kennzahlen-Raster und im leeren Zustand sichtbar, bei `dailyGoal = 0` ausgeblendet.
- **Kennzahlen:** Lektionen gesamt, Übungszeit, bestes und letztes Tempo, durchschnittliche
  Genauigkeit, aktuelle und längste Serie sowie aktive Tage.
- **Verlauf:** die letzten 30 Ergebnisse als zwei SVG-Diagramme (Tempo in WPM, Genauigkeit
  in Prozent) mit Achsen, Punkten, Fläche/Linie und Datumsbereich. Bei mehr Ergebnissen wird
  der Ausschnitt genannt.
- **Buchstaben:** Stärke (keybr-Konfidenz) und Fehlerquote pro Buchstabe des aktiven Layouts;
  nicht gemessene Buchstaben bleiben blass.
- **Fokus:** bis zu 5 schwächste gemessene Tasten und der Stand der Freischaltungen im
  adaptiven Lernpfad.

Tagesgrenzen, Serien und Tagesziel nutzen die lokale Zeitzone des Browsers (inklusive
Sommer-/Winterzeit). Die reinen Funktionen
liegen in `src/lib/statistics.ts` und sind getestet; das Konzept steht in
`docs/statistik-konzept.md`.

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
  `durationSeconds`, `wordCount`, `characterCount`, `customText`, `customLettersOnly`,
  `customLowercase`, `customRandomize`, `numbersBenford`, `keyboardLayout`). Fehlende oder
  ungültige Felder fallen beim Laden auf sichere Standardwerte zurück; fehlt `dailyGoal` in
  alten Profilen, gilt der Standardwert 10. Tageswerte werden nicht gespeichert, sondern bei
  Bedarf aus `results` berechnet.
- Alte Profile unter `tipp10-progress-v1` werden beim Laden entfernt; Version-1-Profile und
  Profile ohne Version werden tolerant auf Version 2 migriert. Beschädigtes JSON, fehlender
  oder blockierter Speicher und ein volles Kontingent führen nicht zum Absturz.
- Das Theme wird separat unter `localStorage["tipp10-theme"]` gespeichert.

## Export und Import

Im Trainer unter „Einstellungen & Lernprofil → Lerndaten“ lässt sich das Profil als
JSON-Datei exportieren und wieder importieren:

- **Export:** Dateiname `tipp10-lernprofil-JJJJ-MM-TT.json`, Inhalt
  `{ "format": "tipp10-progress", "version": 2, "exportedAt": "...", "results": [...],
  "settings": {...}, "lessons": 1, "bestWpm": 68 }`. Es werden keine Daten an einen Server
  gesendet.
- **Import:** akzeptiert Exportdateien sowie rohe Profil-Backups (Version 1/2 oder ohne
  Version mit bekannten Profilfeldern); alte Version-2-Dateien ohne `dailyGoal` laden mit 10
  Minuten. Dateien über 5 MB und ungültige Inhalte werden mit
  deutschen Fehlermeldungen abgelehnt. Vor der Bestätigung zeigt eine Vorschau Dateiname,
  Ergebnisse, Lektionen und Bestwert.
- **Zusammenführen:** neue Ergebnisse werden nach Inhalt dedupliziert und nach Zeitstempel
  sortiert, eigene Einstellungen bleiben, `lessons` steigt um neue eindeutige Ergebnisse
  (mindestens der importierte Zähler), `bestWpm` ist das Maximum.
- **Ersetzen:** Fortschritt und Einstellungen der Datei überschreiben das aktuelle Profil.
- Nach dem Import startet der Trainer mit den importierten Einstellungen und einer frischen
  Lektion neu; das alte Ergebnis wird ausgeblendet.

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
│   ├── lib/              keybr-Engine (keybr/), Layouts, Profilspeicher, Statistik, Router, Text-Helfer
│   ├── themes.ts         22 Paletten und Theme-Wechsel
│   ├── styles.css        Design-Tokens, Layout, Fokus, Responsive, Reduced Motion
│   └── styles-today-goal.css  Kompakte Tagesziel-Anzeigen
├── e2e/                  Playwright-E2E-Tests gegen den Production-Build
├── tests/keybr/          18 Bun-Testdateien (194 Tests)
├── playwright.config.ts  Playwright-Konfiguration (Chromium, HTML-Report)
├── .github/workflows/    CI: typecheck, test, build und E2E bei Push und Pull Request
├── docs/                 Audit, Konzepte, Prüfberichte, Status und Abschlussbericht
└── LICENSE               AGPL-3.0 (wegen der keybr-Portierung)
```

`tests/keybr/` enthält 18 Testdateien mit 194 Tests (35.143 `expect()`-Aufrufe) für:
TextInput/Fehlerkorrektur, Key-Statistiken, GuidedLesson, Wörterbuch und Modell, Zahlenmodus,
Lektionsmodi und eigene Texte, Tastaturlayouts, Persistenz/Migration/Import/Export,
Statistikberechnung inklusive Tagesziel und Sommerzeit, Trainer-Übergangslogik, Zeitmessung
sowie Ansagen-Begrenzung und Pausenlogik.

`e2e/` enthält die Playwright-Tests gegen den Production-Build (nur Chromium): alle 9 Routen
inklusive Direktaufruf und Neuladen, 390 px ohne horizontalen Überlauf, Lektion abschließen
mit Folgelektion, Fehlerkorrektur mit Backspace, `Esc` und `Ctrl+→`, eigener Text,
Layoutwechsel, Theme-Wechsel mit Persistenz, Export und Import sowie Tagesziel (Standard,
Abschalten, Persistenz, heutige Zeit, Ziel übertroffen, alte Exportdatei, kein Fokusklau).
Die Tests warten auf
sichtbare Zustände und schlagen bei `console.error` oder `pageerror` fehl. Der Workflow
`.github/workflows/ci.yml` führt `typecheck`, `test`, `build` und E2E bei Push und Pull
Request aus und speichert bei Fehlern den Playwright-Report als Artefakt.

- `src/App.tsx` – Router-Glue, Profil- und Theme-Zustand, Seitenwechsel; Routen per `React.lazy`/`Suspense`
- `src/pages/` – Start-, Lern-, Methoden-, Themes-, Über-, Zahlen-, Prinzipien- und Trainerseite (alle lazy geladen)
- `src/hooks/` – `useThemeShortcut.ts` (globales `T`), `useLiveAnnouncer.ts` (begrenzte Screenreader-Ansagen), `usePracticePause.ts` (30-Minuten-Pause)
- `src/components/` – Header, Footer, ThemePicker, Theme-Vorschau, Tastatur, Pixel-Feld, Algorithmus, Statistik, `ErrorBoundary` u. a.
- `src/components/Trainer.tsx` – schmale Trainer-Hülle; darunter `src/components/trainer/` mit
  `useKeybrSession.ts` (Sitzung, Eingabe, Timer), `useProgressTransfer.ts` (Export/Import),
  `useTrainerShortcuts.ts` (Tastatur), `TrainerLesson`, `TrainerResult`, `TrainerModes`,
  `TrainerCustomPanel`, `TrainerOverview`, `TrainerSettings`, `TrainerData`, `TrainerHistory`,
  `TrainerSummary`, `TrainerFooter`, `TrainerPauseHint` und `TrainerFields`; `TodayGoal.tsx`
  enthält die kompakte Trainer-Zeile und die Statistik-Karte
- `src/lib/announcements.ts`, `src/lib/practicePause.ts` – reine Logik für Ansagen-Limiter und Pausenzeit
- `src/lib/format.ts` – gemeinsame Zahlen-, Prozent-, Zeit- und Label-Formatierung
- `src/lib/keybr/` – portierte keybr-Engine (reines TypeScript ohne DOM) samt Daten unter `data/`
- `src/lib/layouts.ts` – Tastaturlayouts, Fingerzuordnung und Zeichenprüfung
- `src/lib/progressStore.ts`, `src/lib/keybrProgress.ts` – Profiltypen, Speicherung, Migration,
  Export/Import und Lektionsvorbereitung
- `src/lib/statistics.ts`, `src/components/StatisticsPage.tsx`, `src/components/StatisticsCharts.tsx` – Statistik
- `src/lib/chapters.ts` – Stufen-Anzeige
- `src/themes.ts` – 22 Paletten, abgeleitete Tokens, Theme-Start und Wechsel
- `src/styles.css` – Design, Tokens, responsive Regeln, Fokus, Touch-Ziele und Reduced Motion
- `docs/` – Audit, Konzepte, Design-/Kontrastbericht, Architektur-Review, Barrierefreiheit/Performance-Bericht, Prüfberichte und Abschlussbericht (`docs/final-report.md`, `docs/final/`) sowie Status

## Herkunft & Lizenz

Die Engine unter `src/lib/keybr/` ist eine Portierung von keybr.com
(https://github.com/aradzie/keybr.com, Commit `05a37bc5265f65ff538c59c613db29442f345d51`,
© aradzie und Mitwirkende) und steht unter der GNU Affero General Public License v3.0.
Die portierten Dateien tragen Quellen-, Urheberrechts- und Änderungshinweis im Dateikopf
(geändert 2026-12-21). Die deutsche Wortliste und das Sprachmodell in `src/lib/keybr/data/`
sind Daten aus diesem Projekt und stehen ebenfalls unter AGPL-3.0. Der Lizenztext liegt in
`LICENSE`; das Feld `license` in `package.json` steht auf `AGPL-3.0-only`. Der Quellcode ist
öffentlich unter https://github.com/qwew4059-pixel/tipp10-fingersystem verfügbar; der Footer
verlinkt ihn (AGPL §13).

Die Themes und Animationen orientieren sich an omarchy.org; die 22 Farbpaletten sind von
dort übernommen. Dies ist ein eigenständiges Lernprojekt und steht in keiner Verbindung zur
Tipp10-Software.

## Bekannte Grenzen

- **Nur zwei Layouts:** Deutsch QWERTZ und US QWERTY. Weitere Layouts sind nicht enthalten.
- **Eingabeweg:** Dead-Key-Kombinationen, IME/Komposition und Einfügen über ein verstecktes
  Textfeld fehlen; AltGr-Zeichen sind tippbar. Fokus in Textfeld, Auswahl oder Picker
  blockiert die Lektionskürzel.
- **Nicht enthaltene keybr-Modi:** `wordlist`, `books` und `code` sind nicht umgesetzt.
- **Kein Konto/keine Cloud:** Kein Sync, keine Rangliste, keine Prognose- oder
  Vergleichsansichten; das Profil hängt am Browser und Gerät.
- **Grenzen der Statistik:** Verlauf max. 30 Ergebnisse; Serie und aktive Tage basieren auf
  den max. 500 gespeicherten Ergebnissen; keine Zeitzonenauswahl.
- **Navigation:** Unbekannte Pfade zeigen die Startseite und korrigieren die URL nicht.
- **Bundle:** Routen und Engine werden per `React.lazy`/`Suspense` bei Bedarf geladen
  (Start-Entry 374,37 kB / gzip 125,04 kB; Engine-Chunk 120,12 kB / gzip 45,69 kB); keine
  Chunk-Warnung über 500 kB mehr. Die Summe aller Chunks liegt durch die Aufteilung leicht
  über dem früheren Einzelbundle.
- **Werkzeuge:** Keine Lint-/Format-Konfiguration im Projekt. E2E-Tests laufen mit
  `@playwright/test` (nur Chromium) gegen den Production-Build; einziges neues
  Entwicklungs-Werkzeug.
- **Bewegung zur Laufzeit:** `prefers-reduced-motion` wirkt über CSS und `PixelField` auch
  bei Laufzeitwechsel; `TypewriterTail` und `Figures` lesen die Einstellung beim Mounten.
- **Live-Werte:** Das 200-ms-Intervall im Trainer bleibt; durch Memoisierung aktualisiert es
  nur die Live-Anzeige, nicht die übrigen Panels.
- **Trainer auf Mobilgeräten:** Ohne physische Tastatur nur eingeschränkt nutzbar; ein
  Hinweis im Trainer weist darauf hin.
- **Theme-Wipe:** Nur bei Browsern mit View Transitions und ohne reduzierte Bewegung; sonst
  direkter Wechsel.
