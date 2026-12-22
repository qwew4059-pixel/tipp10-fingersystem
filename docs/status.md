# Status – Audit, Folgeplan, Keybr-Engine, Persistenz, Trainer-Modi, Tastaturlayouts, Statistik, Omarchy-Design, Architektur, Barrierefreiheit und Abschluss

- **Datum:** 22.12.2026
- **Projekt:** TIPP10-Fingersystem-Trainer (`/workspace/chats/74a924b955dfc1ccd159b1d9`)
- **Abschlussstatus: abgeschlossen** (Prompt 10, 22.12.2026; Abschlussbericht: [docs/final-report.md](final-report.md))
- **Stand:** Audit (Prompt 1) abgeschlossen; **Prompt 2 – Keybr-Engine** umgesetzt; **Prompt 3a – Persistenz/Export/Import** umgesetzt; **Prompt 4 – Trainer: Keybr-Funktionen und Lektionsmodi** umgesetzt (Kern; begründet offene Punkte unten); **Prompt 5 – Tastaturlayouts und Fingerhinweise** umgesetzt; **Prompt 6 – Persönliche Statistikseite** umgesetzt (Nutzer-Prompt; Konzept in `docs/statistik-konzept.md`); **Prompt 7 – Omarchy-Design: Feinschliff und Konsistenz** umgesetzt (Nutzer-Prompt; Berichte `docs/design-review.md` und `docs/theme-contrast.md`; Nachweis in Abschnitt 11); **Prompt 8 – Architektur und Codequalität** umgesetzt (Nutzer-Prompt; Bericht `docs/architektur-review.md`; Nachweis in Abschnitt 12); **Prompt 9 – Barrierefreiheit, Performance und Stabilität** umgesetzt (Nutzer-Prompt; Bericht `docs/a11y-perf.md`; Nachweis in Abschnitt 13); **Prompt 10 – Abschluss: Integration, vollständiger Testlauf, Bewertung** abgeschlossen (Prüferberichte `docs/final/keybr-check.md` und `docs/final/design-check.md`; Abschlussbericht `docs/final-report.md`; Nachweis in Abschnitt 14). **Gesamtstatus: abgeschlossen.** Keine neuen Pakete, kein Commit, kein Push, kein Deploy.
- **Berichte:** [docs/audit.md](audit.md) (Zusammenführung), [docs/audit/architektur.md](audit/architektur.md), [docs/audit/keybr.md](audit/keybr.md), [docs/audit/design.md](audit/design.md), [docs/audit/tests.md](audit/tests.md), [docs/keybr-diff.md](keybr-diff.md), [docs/keybr-ui-diff.md](keybr-ui-diff.md) (Settings-/Modi-Abgleich), [docs/keybr-tests.md](keybr-tests.md), [docs/layouts.md](layouts.md) (Layoutdaten und Fingerzuordnung), [docs/statistik-konzept.md](statistik-konzept.md) (Kennzahlen- und Diagrammkonzept), [docs/design-review.md](design-review.md) (Omarchy-Referenz und D1–D16), [docs/theme-contrast.md](theme-contrast.md) (22 Themes und Kontraste), [docs/architektur-review.md](architektur-review.md) (Prompt 8 – Struktur, Exporte, Duplikate, Zustandsflüsse), [docs/a11y-perf.md](a11y-perf.md) (Prompt 9 – Barrierefreiheit, Performance und Stabilität mit Vorher/Nachher), [docs/final/keybr-check.md](final/keybr-check.md) (Prompt 10 – Prüfer A: Keybr-Vollständigkeit), [docs/final/design-check.md](final/design-check.md) (Prompt 10 – Prüfer B: Design und UX), [docs/final-report.md](final-report.md) (Prompt 10 – Abschlussbericht)

## 1. Aktueller Nachweis nach Prompt 6 (Persönliche Statistikseite)

| Prüfung | Ergebnis | Anmerkung |
| --- | --- | --- |
| `bun run typecheck` | Exit 0, keine Meldungen | `tsc --noEmit` |
| `bun test` | 168 bestanden, 0 fehlgeschlagen, 35.024 `expect()`-Aufrufe, 16 Testdateien | ca. 2,4 s; inkl. 12 neuer Statistik-Tests |
| `bun run build` | Exit 0, 83 Module, 1,64 s | eine bekannte Warnung: Chunk > 500 kB |
| Browserprüfung `/statistik` (Dev-Server, Playwright) | bestanden, keine JS-Fehler | leer + gefüllt mit 3 echten Trainer-Ergebnissen, Header/Footer/Startseite, mobil 390/360 px; Details unten; Dev-Server beendet (Port 3000 nicht erreichbar) |

Bundle (`dist/`): `assets/index-Cy8gfcNP.js` 571,53 kB (gzip 190,54 kB), `assets/index-BsvAx2EI.css` 73,50 kB (gzip 14,62 kB), `index.html` 1,60 kB (gzip 0,81 kB), 10 Schriftdateien. Die Chunk-Warnung bleibt als F32/Prompt 7 offen.

Browserprüfung Prompt 6 (Dev-Server, Playwright, keine Konsolen- oder Seitenfehler):
- **Erreichbarkeit/Verlinkung:** Startseite hat drei Links auf `/statistik` (Header-Navigation, CTA „Persönliche Statistik ansehen“, Footer-Spalte „Lernen“). Klick auf den CTA öffnet `/statistik` per Client-Routing, Seitentitel „Statistik – TIPP10“, Header-/Menü-Link „Statistik“ ist aktiv; der Footer-Link ist vorhanden. Direktaufruf `/statistik` lädt ebenfalls.
- **Leerer Zustand (frisches Profil, `localStorage.clear()`):** `.stats-empty` mit Kicker „Noch keine Lektionen“, Erklärung „Deine Statistik wächst mit deiner ersten Lektion.“, vier Punkten zu den späteren Inhalten und Button „Erste Lektion starten“ (`href="/trainer"`). Keine Kennzahlen/Diagramme im leeren Zustand. Klick auf den Button öffnet `/trainer`, startet die erste Lektion (118 Zeichen, Fokus `e`), keine Fehler.
- **Gefüllter Zustand (echte Ergebnisse):** Drei Lektionen im Trainer getippt (118, 122 und 120 Zeichen; Profil danach 3 Ergebnisse, 3 Lektionen, Bestwert 167 WPM). Auf `/statistik`: Kennzahlen „Lektionen gesamt 3“ (3 Ergebnisse gespeichert), „Übungszeit 33 s“, „Bestes Tempo 167 WPM“ (Zieltempo 35 WPM), „Letztes Tempo 107 WPM“, „Ø Genauigkeit 100,0 %“ (Komma), „Aktuelle Serie 1 Tag“ (längste 1 Tag), „Aktive Tage 1 Tag“.
- **Diagramme:** Zwei SVG-Diagramme mit je 3 Punkten, Linie, Fläche und Titeln/`desc`; Tempo-Linie von 167 auf 107 WPM, Genauigkeit konstant 100 %; Y-Achse Tempo 75–200 (6 Hilfslinien), Genauigkeit 90/95/100 % (3 Hilfslinien), ein Datumslabel „21.12.“ bei Tagesgleichstand, Fuß mit „3 Ergebnisse“ und „21.12.2026“.
- **Buchstaben/Fokus:** 30 Buchstabenkarten in Deutsch QWERTZ (alphabetisch A, Ä, B …), 8 gemessen (A, E, H, I, L, N, R, T), nicht gemessene blass mit „–“; Stärke und Fehlerquote je Karte (z. B. A 303 %, Fehler 0,0 %); schwächste Tasten: A 303 %, H 361 %, I 439 %, N 439 %, E 440 % (sortiert, 5 gemessen); Freischaltungen 9/30 (9 aktiv, 21 gesperrt) mit Balken und Chips.
- **Mobil (390 × 844 und 360 × 800):** Kein horizontaler Überlauf (`scrollWidth === clientWidth`; keine überstehenden Elemente in `main`); KPI-Raster 2 Spalten, Diagramme und Fokus-Panels einspaltig, Buchstaben 2 Spalten. Mobiles Menü enthält „Statistik“ (aktiv, `href="/statistik"`), kein Überlauf mit geöffnetem Menü. Leerer Zustand bei 360 px ebenfalls ohne Überlauf.
- **Dev-Server:** nach der Prüfung beendet; `http://127.0.0.1:3000` nicht mehr erreichbar.

Browserprüfung Prompt 5 (historisch, weiterhin gültig; Dev-Server, Playwright, frisches Profil, keine Konsolenfehler):
- **Standard Deutsch QWERTZ:** `/trainer` startet mit `data-layout="de-qwertz"`, Auswahl „Deutsch QWERTZ“, Tastatur mit 5 Reihen und deutschen Zeichen (`^ 1 2 3 4 5 6 7 8 9 0 ß ´`; `q w e r t z u i o p ü +`; `a s d f g h j k l ö ä #`; `< y x c v b n m , . -`; Leertaste), Fokus-Hinweis z. B. „e linker Mittelfinger“. Keine Speicherung vor der ersten Änderung, kein Fehler.
- **Layoutwechsel auf US QWERTY (unberührte Lektion):** In „Einstellungen & Lernprofil“ „US QWERTY“ gewählt → Tastatur wechselte sofort auf `data-layout="us-qwerty"` mit US-Reihen (Zahlreihe `` ` 1 2 3 4 5 6 7 8 9 0 - = ``, Oberreihe `q w e r t y u i o p [ ] \`, Grundreihe `a s d f g h j k l ; '`, Unterreihe `z x c v b n m , . /`), keine Umlaut-/ß-Tasten, Text neu erzeugt und ohne Umlaute, Hinweis „t linker Zeigefinger“, `keyboardLayout: 'us-qwerty'` in `localStorage['tipp10-keybr-v2']` gespeichert.
- **Eigener Text mit Umlauten auf US:** „Eigener Text“ → „Übung Straße“ zeigte „2 Wörter · 13 Zeichen“ (Filterung/Expansion), Start ergab „ubung strasse …“ ohne ä/ö/ü/ß, Tastatur und Hinweis blieben US (`u rechter Zeigefinger`).
- **Wechsel mitten in der Lektion:** Auf DE eigenen Text „y“ gestartet → Erwartung `de-bottom-1`, Hinweis „y linker kleiner Finger“; „y“ getippt → 1 korrekt. Danach auf „US QWERTY“ gewechselt (Lektion berührt): Text, Pfad `lektion-01.txt`, Tastatur (`de-qwertz`, inkl. Umlaut-Tasten) und Hinweis blieben unverändert; Status „US QWERTY gilt ab der nächsten Lektion. Aktuell: Deutsch QWERTZ.“, Auswahl und Speicher standen auf `us-qwerty`. Ctrl+→ → `lektion-02.txt` mit `us-qwerty`, Erwartung `us-top-5`, Hinweis „y rechter Zeigefinger“; „y“ getippt → 1 korrekt.
- **Shift-/AltGr-Hinweise:** Eigener Text „@“ („Nur Buchstaben“ aus) auf DE → Erwartung `de-top-0`, Hinweis „@ linker kleiner Finger · AltGr halten“; nach Wechsel auf US → Erwartung `us-num-2`, Hinweis „@ linker Ringfinger · Shift halten“. Tastatur passte ohne Überlauf in den Inhalt (`scrollW = kbW = 895`, 5 Reihen).
- **Tastenanzeige:** Jede Taste zeigt Haupt- und Shift-Zeichen (z. B. `eE`, `;:`), Leertaste bleibt „Leertaste“; `aria-hidden` der Tastatur erhalten.

Browserprüfung Prompt 4 (historisch, mit frischem Profil, weiterhin gültig):
- **Start ohne Klick:** `/trainer` lädt sofort mit fertigem Übungstext (`erlitt eilten …`, 6 aktive Buchstaben, Fokus e), Modusleiste mit sechs Schaltflächen sichtbar, „Adaptiv“ aktiv, keine Konsolenfehler. `.trainer-modes` beginnt direkt unter der Tastatur (`keyboardBottom = modesTop = 318` px), kein Dialog/Overlay.
- **Tippen, Esc, Ctrl+→:** 6 Zeichen „erlitt“ getippt → 6 `.ch--correct`, Live-WPM 5, richtiger Fingerhinweis; Esc → gleicher Text, `lektion-01.txt`, 0 korrekt, Cursor auf Position 1; Ctrl+→ → neuer Text, `lektion-02.txt`, kein Ergebnis.
- **Lektion abschließen und Ergebnis:** `lektion-02.txt` (119 Zeichen) mit 20 ms Tastendruck getippt → Inline-Ergebnis „Lektion 1 · geschafft · nächste Lektion läuft“, „Neu freigeschaltet: H … Fokus h“, 216 WPM, 100 %, 0 Fehler, Score 17977, Zeit 00:06 für 119 Zeichen; `lektion-03.txt` mit neuem Text geladen; `localStorage['tipp10-keybr-v2']`: 1 Ergebnis, 1 Lektion, Bestwert 216; Verlaufseintrag „216 WPM · 100 %“.
- **Einstellungswechsel mitten in der Lektion:** In `lektion-03.txt` „hi“ getippt, dann in „Einstellungen & Lernprofil → Weitere keybr-Einstellungen“ „Cursor bei Fehler anhalten“ ausgeschaltet. Text, Pfad und Lernübersicht („7 von 30 Buchstaben freigeschaltet“) blieben unverändert, `stopOnError: false` gespeichert. Falsches „x“ statt „e“ erzeugte sofort sichtbares Garbage-Zeichen (`wrong 2`, Hinweis „Statt e kam x – nochmal.“), Backspace entfernte es; Option wieder eingeschaltet. Danach unberührte Lektion `lektion-04.txt`: „Buchstaben nach Tastaturreihe sortieren“ eingeschaltet → Text sofort neu erzeugt, Datei blieb `lektion-04.txt`, Lernübersicht wechselte auf „11 von 30 Buchstaben freigeschaltet“ (Engine-Wirkung); Option wieder ausgeschaltet.
- **Eigener Text:** Klick auf „Eigener Text“ öffnete den Bereich inline unter der Tastatur (kein Zwischenschirm). „Eigene Lektion starten“ mit leerem Feld → Alert „Bitte eigenen Text eingeben.“, Lektion/Pfad/Modus unverändert. „!!! ???“ → Live-Alert „Nach dem Filtern bleibt kein tippbarer Text übrig…“. „Hallo, Welt! 123“ (Standard: Nur Buchstaben, Kleinbuchstaben) → „2 Wörter · 10 Zeichen“; „Nur Buchstaben“ und „Kleinbuchstaben“ ausgeschaltet → „3 Wörter · 16 Zeichen“; „Hallo, Welt!“ → „2 Wörter · 12 Zeichen“. Start → Text „Hallo, Welt! Hallo, Welt! …“ (Großschreibung und Satzzeichen erhalten), Modus „Eigener Text“ aktiv, Textfeld unfokussiert (`activeElement = BODY`), `lessonMode: 'custom'` und `customText` gespeichert, Lernübersicht „30 von 30 Buchstaben freigeschaltet“ mit Hinweis „Im eigenen Text wird kein Fokusbuchstabe erzwungen.“
- **Eigener Text – Kürzel und Fehlerkorrektur:** „Ha“ getippt → 2 korrekt, Hinweis „l rechter Ringfinger“; Ctrl+← → Neustart (0 korrekt, Cursor Position 1, Hinweis „H rechter Zeigefinger · Shift halten“); „Hax“ → Hinweis „Statt l kam x – nochmal.“; „l“ verziehen, Backspace und Esc änderten den Zustand erwartungsgemäß (Esc: 0 korrekt, Cursor Position 1, gleicher Text/Pfad).
- **Eigener Text – Abschluss und Rückkehr:** 123 Zeichen mit 15 ms getippt → Inline-Ergebnis „Lektion 2 · geschafft“, Hinweis „Eigener Text abgeschlossen. Das Ergebnis wurde gespeichert; der nächste eigene Text ist bereit.“, 229 WPM, 100 %, 0 Fehler, 00:06 für 123 Zeichen; `lektion-05.txt`, nächster eigener Text beginnt „Welt! Hallo, …“; gespeichert: 2 Lektionen, 2 Ergebnisse, Modus `custom`. Ctrl+→ → `lektion-06.txt`, neuer eigener Text, Ergebnis ausgeblendet. Nach einem getippten „H“ auf „Zurück zum adaptiven Modus“ geklickt → adaptiver Text, `lektion-07.txt`, Modus „Adaptiv“, Meta „Stufe 02 Fokus h“, Lernübersicht „9 von 30 Buchstaben freigeschaltet“, eigener-Text-Bereich zu, `lessonMode: 'adaptive'` gespeichert.
- **Wortanzahl:** Klick auf „Wortanzahl“ → 25 Wörter (Auswahl 25), Panel-Meta „Wortanzahl · Ziel 35 WPM · 9 Tasten aktiv · 2 Lektionen“; Auswahl „10 Wörter“ → Text mit 10 Wörtern, `wordCount: 10` gespeichert.
- **Zeichenanzahl:** Klick auf „Zeichenanzahl“ → 100 Zeichen, kein Leerzeichen am Ende, Auswahl 100, `characterCount: 100` gespeichert.
- **Zahlen:** Klick auf „Zahlen“ → Text nur Ziffern/Leerzeichen (z. B. „949759 108197 53082 …“), Lernübersicht „10 von 10 Ziffern freigeschaltet“, Hinweis „Im Zahlen-Modus sind alle Ziffern aktiv.“, Benford-Checkbox im Modus aktiv, `lessonMode: 'numbers'` gespeichert.
- **Dauer (Timer-Ablauf):** Frisches Profil, Klick auf „Dauer“ → 30 s, Text 474 Zeichen, Hinweis „Der Timer startet mit der ersten Taste.“; Auswahl 15 s → Text 288 Zeichen. 15 Zeichen im Sekundenabstand getippt → nach 15 s feuerte der Timer: `lektion-02.txt`, Inline-Ergebnis „Lektion 1 · geschafft … 12 WPM, 100 %, 0 Fehler, 00:14 für 15 Zeichen“, nächster Dauer-Text mit 288 Zeichen, Modus „Dauer“, gespeichert 1 Lektion/1 Ergebnis/`durationSeconds: 15`.

### Audit-Baseline (historisch, vor Prompt 2)

Typecheck 0; 56 Tests / 631 `expect()`-Aufrufe in 7 Dateien; Build 72 Module, JS 522,17 kB (gzip 176,02 kB), CSS 59,17 kB (gzip 12,69 kB); 40 Befunde (0 P0, 7 P1, 33 P2); Live-Seite ohne Lernübersicht; `freebuff-sites-build/` älter als `dist/` (F40).

Historische Zwischenstände: Prompt 5 156 Tests / 15 Dateien / 80 Module; Prompt 4 141 Tests / 14 Dateien / 80 Module; Prompt 3a 124 Tests / 13 Dateien / 77 Module; Prompt 2 105 Tests / 12 Dateien / 73 Module.

## 2. Anforderungsabgleich

| Anforderung | Stand |
| --- | --- |
| TIPP10-Trainer | erfüllt; auf Mobil eingeschränkt (F23/Prompt 6) |
| Keybr-Lernlogik | Kern 1:1; Fehler E1–E10 behoben; Engine-Lücken (`NumbersLesson`, `Letter.digits`/`specials`/`programming`, `wordSequence`, `randomSamples`, `recoverResults`, `LCG.mark`/`reset`, `TimeToType`, `TextInput.reset`/`onStep`/`remaining`) ergänzt; Prompt 4: `CustomTextLesson`, `filterText`/`expand`, `DE_LANGUAGE.lowerCase/includes/test`, `lessonMode`-Fabrik; Prompt 5: Layout-Code-Punkte für Guided/Custom, `CustomTextLesson` auf Layoutalphabet beschränkt |
| Tastaturlayouts | erfüllt: `src/lib/layouts.ts` mit `de-qwertz` (Standard) und `us-qwerty`; pro Taste Zeichen ohne/mit Shift, AltGr-Ebenen, Finger, Hand, Reihe; Tastaturanzeige, Finger-/Shift-/AltGr-Hinweise und Zeichenprüfung folgen dem aktiven Layout; `docs/layouts.md` |
| Sprache/Wörterbuch getrennt | erfüllt: `DE_LANGUAGE`, `germanModel()` und `WORDS_DE` bleiben deutsch; auf US 26 Buchstaben, Wörter ohne Umlaute/ß, eigene Texte expandiert (`ü → u`, `ß → ss`), keine nicht tippbaren Zeichen im Übungstext |
| 22 Omarchy-Themes | erfüllt; alle 22 Paletten 1:1 erhalten, Kontrast-Overrides, Fokus-/Status-/Zusatz-Tokens und frühe Theme-Initialisierung umgesetzt (Prompt 7, Abschnitt 11) |
| Mehrseitigkeit | erfüllt; 9 Routen inkl. `/statistik`; unbekannte Pfade F33 (Prompt 7) |
| Persönliche Statistik | erfüllt: Route `/statistik` mit Kennzahlen, SVG-Verlauf (Tempo/Genauigkeit), Buchstabenfortschritt, schwächsten Tasten, Freischaltungen und leerem Zustand; reine Funktionen in `src/lib/statistics.ts` mit Tests; `docs/statistik-konzept.md` |
| Fortlaufende Lektion | erfüllt; `prepareLesson` cached `GuidedLesson`/`NumbersLesson`/`CustomTextLesson` pro Settings-JSON inkl. `keyboardLayout`; ein Aufruf pro Lektion (F1/E2); 200-ms-Intervall F8 offen (Politur, Prompt 7) |
| Inline-Ergebnis | erfüllt; verschwindet bei Skip/Restart, bleibt bei Finish (F4/E8); modusgerechte Hinweise für Zahlen/eigenen Text |
| Fehlerkorrektur wie Keybr | erfüllt: `TextInput` 1:1 plus `replaceMap` und Live-Flags; AltGr (Ctrl+Alt) jetzt für Zeichen erlaubt; tote Tasten/Dead-Key-Kombinationen, IME/Einfügen und vollständiger InputHandler offen (F14-Rest) |
| Lernübersicht | erfüllt; nutzt eingefrorene Lektions-Keys während laufender Lektion; modusgerechte Einheiten/Hinweise (Ziffern, eigener Text, Zahlen); noch nicht veröffentlicht (Prompt 10) |
| Persistenz/Migration | erfüllt: `progressStore.ts` kapselt `localStorage['tipp10-keybr-v2']`, v1-/Fehlfeld-Migration, Defaults, 500er-Limit, Schutz vor beschädigten Daten/fehlendem Storage/Quota; neue Settings-Felder inkl. `keyboardLayout` tolerant mit Defaults (ungültig → `de-qwertz`) |
| Export/Import | erfüllt: JSON-Export (Version 2), Import mit strenger Validierung auch der neuen Felder (`lessonMode`, `durationSeconds`, `wordCount`, `characterCount`, `customText`, `customLettersOnly`, `customLowercase`, `customRandomize`, `keyboardLayout`), Merge/Replace, Bestätigung, Duplikatschutz; alte Dateien ohne neue Felder erhalten Defaults |
| Geforderte Trainer-Einstellungen | erfüllt: alle zwölf genannten Optionen vorhanden und validiert; `numbersBenford` und eigene Text-Optionen bedienbar; Tastaturlayout-Auswahl (Deutsch QWERTZ / US QWERTY) in den Einstellungen; neue Modus-/Limitfelder mit Defaults und Grenzen (siehe `docs/keybr-ui-diff.md`) |
| Lektionsmodi | erfüllt: Adaptiv, Dauer, Wortanzahl, Zeichenanzahl, Zahlen, Eigener Text wirken auf die Engine aus Prompt 2; `wordlist`/`books`/`code` begründet offen |
| Eigener Text | erfüllt: Text einfügen, live prüfen, Lektion erzeugen; Ergebnis speichern; Rückkehr adaptiv; Bedienung inline unter der Tastatur ohne Zwischenschirm; Tastenkürzel und Fehlerkorrektur funktionieren |

## 3. Folge-Prompts und Befundstatus

| Nr. | Titel | Umfang | Status |
| --- | --- | --- | --- |
| 1 | Audit | 40 Befunde, Berichte unter `docs/` | abgeschlossen |
| 2 | **Keybr-Engine: Abgleich und Lücken schließen** | E1–E10, F1–F7, F11 (Validierung/Recovery), F5/F6, Engine-Lücken, Lizenzköpfe, Tests, Doku | **umgesetzt**; F8 (200-ms-Intervall) als Politur auf Prompt 7 verschoben |
| 3 | Lernprofil, Statistik, Prognose, Export/Import | **3a umgesetzt:** robuster Fortschrittsspeicher, Migration, Export/Import (F11-Persistenz); offen: F9, F10, F12, `dailyGoal`/`DailyStatsMap`/`Today`, `LearningRate`/`findSession`/Polynomregression, `ResultGroups`/Streaks, `layout`/`textType` in `Result`, Preset-Konstanten | teilweise |
| 4 | Lektionsmodi, Eingabeweg, Layouts | **umgesetzt:** Modusleiste + Limitmodi Dauer/Wörter/Zeichen, `NumbersLesson`-UI inkl. `numbersBenford`, `CustomTextLesson`/`filterText`/`expand`/`DE_LANGUAGE`-Methoden, eigener Text inline mit Prüfung/Ergebnis/Rückkehr, neue Settings/Validierung, Tests, `docs/keybr-ui-diff.md`; AltGr-Zeichen erlaubt. **Offen:** `WordListLesson`, `BooksLesson`, `CodeLesson` (begründet), vollständiger InputHandler (Dead Keys/IME/Einfügen), DE-Dead-Key-Kombinationen, `TextDisplay`-Props, `result.layout`/`textType`, Sondermodus-Darstellung auf Kapitel-/Algorithmus-Sicht | überwiegend umgesetzt |
| 5 | **Tastaturlayouts und Fingerhinweise** | Layoutmodell `src/lib/layouts.ts`, DE QWERTZ + US QWERTY, Tastendaten mit Shift/AltGr/Finger/Hand/Reihe, Engine-/Sprachtrennung, Layout-Auswahl, Layout-Hinweise, Tests, `docs/layouts.md` | **umgesetzt**; F15–F17 (Konsistenz Lernanzeigen/Doku) bleiben offen |
| 6 | Design, Kontraste, Barrierefreiheit | F18–F28 | offen |
| 7 | Architektur, Bundle, Robustheit | F29–F36 inkl. F8 (200-ms-Intervall) und F32 | offen |
| 8 | Tests, Validierung, Werkzeuge | F37, F38 | offen |
| 9 | Lizenz und Quellcodeangebot | F39: Dateiköpfe und README-Hinweis **erledigt**; neue Dateien `textfilter.ts`/`customtext.ts`/`lessonmodes.ts` mit Quellen-/Änderungshinweis; `license`-Feld, Footer-Link, Quellcode veröffentlichen offen | teilweise |
| 10 | Veröffentlichung, Betrieb, Offline-PWA | F40, Lernübersicht veröffentlichen | offen |

Gesamtzuordnung bleibt 7 P1 und 33 P2 = 40 Befunde.

> **Hinweis zum Abschluss (Prompt 10):** Die Statusspalte dieser Tabelle zeigt den Planungsstand nach dem Audit (Prompt 1) mit der damaligen Follow-up-Nummerierung. Umgesetzt und abgeschlossen sind die Nutzer-Prompts 1–10; die Nachweise stehen in den Abschnitten 11–14 und in [docs/final-report.md](final-report.md).

> **Nummerierung:** Der Audit-Folgeprompt 6 (Design, Kontraste, Barrierefreiheit) bleibt offen. Der umgesetzte Nutzer-Prompt 6 („Persönliche Statistikseite“) ist davon unabhängig und in den Abschnitten 1, 8 und 10 dokumentiert.

## 4. Entscheidungen aus Prompt 2 (Kurzfassung, unverändert)

1. **Umfang:** Engine (`src/lib/keybr/`, `keybrProgress.ts`) plus nötige Korrekturen in `Trainer.tsx` und `trainerLogic.ts`; keine UI-Umbauten (Zahlen-UI → Prompt 4).
2. **Upstream-Stand:** `aradzie/keybr.com`, Commit `05a37bc5265f65ff538c59c613db29442f345d51`; AGPL-3.0, lokale `LICENSE` byte-identisch.
3. **Lizenzhinweise:** Alle 25 Dateien unter `src/lib/keybr/` inkl. `data/` tragen einen Herkunfts-/Änderungshinweis (22 portierte Dateien mit Quelle, Commit, Copyright, AGPL-3.0 und Änderungsdatum 2026-12-21; 2 Datendateien; 1 lokale Erweiterung `lessonmodes.ts` mit Änderungshinweis). `README.md` nennt Commit und Datenlizenz; `"license": "AGPL-3.0-only"` wurde in Prompt 10 in `package.json` ergänzt; Footer-Quellcode-/Lizenzlink bleibt offen (Begründung Abschnitt 14).
4. **Testkatalog-Korrekturen:** `repeatWords` ohne Rundung; T18 (repeat 3 → 25 Wörter/124 Zeichen); `Letter.programming` 32 Einträge; `LessonKey.from` startet ausgeschlossen; T9 `lines` bewusst nicht portiert; T31 mit optionalem Modell; T37 nur `numbersBenford`.
5. **D2 bleibt:** Backspace + nächstes richtiges Zeichen = „Recovered“/Miss ist Upstream-identisch.
6. **`numbersBenford` flach:** lokales Boolean (Default `true`), `parseSettings` liest sicher.
7. **Cache:** `prepareLesson` hält Lesson-Instanzen pro Settings-JSON (Map mit 16 Einträgen, FIFO); `lessonKeys` pro Profil neu.
8. **E9 live:** `TextInput.applySettings` wirkt auf Eingabe-Flags sofort; Text/`currentKeys` bleiben eingefroren; unberührte Lektionen laden mit neuen Settings sofort neu.
9. **E8 Sitzungen:** separater Sitzungszähler; Finish/Skip zählen hoch, Restart nicht, Start auf unberührter Lektion nicht; Ergebnis bleibt nur bei Finish sichtbar.
10. **E6 Zeitmessung:** `TimeToType` wie Upstream; keydown/keyup auch für Modifikatoren; jede Eingabe setzt Zeitstempel zurück.
11. **Keine Rückfragen, keine Commits/Pushes/Deploys, keine neuen Pakete.**

## 5. Entscheidungen aus Prompt 3a (Persistenz, Export/Import)

1. **Store gekapselt:** `src/lib/progressStore.ts` besitzt Schlüssel, Profiltypen, Defaults, Parsen/Migration, Storage-I/O, Export/Import; `keybrProgress.ts` re-exportiert die bisherigen Namen; `App.tsx` nutzt den Store direkt.
2. **Speichern tolerant:** Version 2, Version 1 und versionlose Profile mit bekannten Feldern; fehlende/falsche Felder und Einstellungen → Defaults, Proben geprüft, Ergebnisse über `recoverResults` repariert, 500er-Limit; Zukunftsversionen/fremde Daten → Standardprofil; alter Schlüssel `tipp10-progress-v1` wird entfernt.
3. **Fehlerfälle:** injizierbarer Storage; `loadProgress`/`saveProgress` fangen fehlenden/blockierten Storage, kaputtes JSON und Quota; `loadProgress` liefert gültigen Zustand, `saveProgress` wirft nie; kaputter Storage wird nicht sofort überschrieben.
4. **Exportformat:** `{ format: "tipp10-progress", version: 2, exportedAt, results, settings, lessons, bestWpm }`, Dateiname `tipp10-lernprofil-JJJJ-MM-TT.json`, Blob + `<a download>` + `revokeObjectURL`, keine neuen Pakete.
5. **Importprüfung:** Export-Dateien brauchen Format, Zeitstempel, Version 1/2, Ergebnisliste, Einstellungen und Zähler; rohe Backups mit mindestens einem Profilfeld; Ergebnisse streng validiert; Duplikate entfernt, 500er-Limit; `ProgressImportError` mit deutschen Meldungen.
6. **Merge/Replace:** Merge vereinigt Ergebnisse über Inhalts-Schlüssel, sortiert nach `timeStamp`, behält neueste 500, lässt eigene Einstellungen stehen; `lessons = max(importiert, aktuell + neue eindeutige Ergebnisse)`; `bestWpm` Maximum; Replace übernimmt alles; beide mit Bestätigung.
7. **Bedienung:** Bereich „Lerndaten“ im standardmäßig geschlossenen `details.trainer-panel`, kein Zwischenschirm; Vorschau, Merge/Replace-Auswahl, Bestätigung; Fehler `role="alert"`, Erfolg `role="status"`; Dateien > 5 MB abgelehnt.
8. **Zustand nach Import:** `onProgressChange`, Sitzungsnummer `lessons + 1`, altes Ergebnis aus, neue Lektion mit importierten Einstellungen.
9. **Tests:** `tests/keybr/progressStore.test.ts` deckt Runde, ungültige Dateien, v1/fehlende Felder, Merge ohne Duplikate, 500er-Limit, kaputtes JSON/Storage, fehlenden/blockierten Storage und Quota ab.

## 6. Entscheidungen aus Prompt 4 (Einstellungen, Modi, eigener Text)

1. **Kombiniertes Modusmodell:** Ein flaches Enum `lessonMode` (`adaptive`, `duration`, `words`, `characters`, `numbers`, `custom`) statt der verschachtelten Upstream-Props. Upstream `guided` entspricht `adaptive`; `numbers` und `custom` nutzen die portierten Upstream-Klassen. Dauer, Wortanzahl und Zeichenanzahl sind lokale Limitmodi auf dem geführten Generator (Upstream hat dafür keine eigenen `LessonType`s; die Typing-Test-Ideen 15/30/60 s bzw. 100/500/1000 Zeichen sind als Presets vorhanden).
2. **Defaults und Validierung:** `durationSeconds` 30 (5–300, gerundet), `wordCount` 25 (5–200, gerundet), `characterCount` 100 (20–1000, gerundet), `customText` leer (≤ 10.000 Zeichen), `customLettersOnly` true, `customLowercase` true, `customRandomize` false, `lessonMode` `adaptive`. `makeSettings` klemmt/rundet und fällt bei ungültigen Werten auf Defaults; `parseSettings` ist tolerant; `parseImport` lehnt falsche Typen, unbekannte Modi, nicht-ganzzahlige Limits und zu langen Text mit deutschen Meldungen ab. Export bleibt Version 2, alte Dateien erhalten Defaults.
3. **Engine-Fabrik:** `prepareLesson` wählt je `lessonMode` `GuidedLesson`, `NumbersLesson` oder `CustomTextLesson` und cached pro Settings-JSON (16 Einträge). `generateLessonText` erzeugt den Text für Limitmodi aus wiederholten geführten Fragmenten (Wörter exakt, Zeichen auf Codepunkte geschnitten ohne Rand-Leerzeichen, Dauer-Puffer `max(250, ceil(sekunden × 750 / 60) + 100)`). Adaptive/numbers/custom rufen direkt `lesson.generate` auf; bestehende Cache- und Guided-Tests bleiben unverändert.
4. **Custom-Text-Engine:** `textfilter.ts` portiert die benötigte `filterText`/`expand`-Logik (NFC, Whitespace-Trenner, kombinierende Diakritika entfernt, Akzente/Ligaturen expandiert, typografische Ersetzung über `replace`, keine Rand-/Doppel-Leerzeichen); `DE_LANGUAGE` erhält `lowerCase`, `includes`, `test`. `CustomTextLesson` nutzt `LessonKeys.includeAll`, `wordSequence` mit Cursor/Wrap-around oder `uniqueWords(randomWords)`, und `generateFragment` mit `repeatWords: 1` (Upstream); die lokale `generateFragment`-Signatur behält `settings.repeatWords` als Default für geführte Lektionen.
5. **Inline-Bedienung:** Modusleiste und eigener-Text-Bereich sitzen unter der Tastatur in `.trainer-modes` (kein Zwischenschirm, kein Overlay). „Eigener Text“ zeigt Textfeld, drei Optionen, Live-Prüfung mit Wort-/Zeichenzahl bzw. Alert und Start-/Rückkehr-Schaltflächen. „Eigene Lektion starten“ und „Zurück zum adaptiven Modus“ sind ausdrückliche Aktionen und laden sofort über die Start-Transition (unberührte Lektion behält Sitzungsnummer, berührte zählt hoch, altes Ergebnis wird ausgeblendet).
6. **Bestehendes Verhalten:** Einstellungs- und Moduswechsel über `changeSettings` laden unberührte Lektionen sofort neu; in berührten Lektionen bleiben Text und `LessonKeys` eingefroren, Eingabe-Flags wirken sofort, Modus-/Limitänderungen gelten ab nächster Lektion mit Hinweis in der Modusleiste. Esc/Ctrl+←, Ctrl+→, Backspace/Ctrl+Backspace, Fehlerkorrektur, fortlaufende Lektion und Inline-Ergebnis bleiben erhalten; ein Fokus in Textfeld/Select blockiert Lektionskürzel weiterhin. AltGr (Ctrl+Alt) wird als Zeichen angenommen.
7. **Dauer-Timer:** startet mit der ersten druckbaren Taste; bei Ablauf wird die Lektion mit vorhandenen Schritten abgeschlossen und gespeichert; der Timer wird bei Neustart, Skip, Abschluss und Unmount gelöscht. Browserprüfung mit 15 s bestätigt Ablauf, Ergebnis und nächste Dauer-Lektion.
8. **Zahlen-UI:** `NumbersLesson` ist über die Modusleiste bedienbar; `numbersBenford` im Modus und in den Weitern Einstellungen; Lernübersicht zeigt „Ziffern“.
9. **Lernübersicht/Ergebnis:** Modusgerechte Texte für Zahlen/eigenen Text (kein Fokus, Hinweis auf pausierenden Fokus); Abschlussnotiz für eigenen Text und Zahlen; Weak-Key-Chips bleiben.
10. **Bewusst offen:** `wordlist`, `books`, `code` (keine eigene Wortlistenauswahl gefordert, keine Buchinhalte, Syntax-Generatoren außerhalb des Auftrags); tote Tasten/Dead-Key-Kombinationen, IME/Einfügen und vollständiger InputHandler; `textDisplay`; `dailyGoal`/Statistik; `result.layout`/`textType`; Sondermodus-Darstellung in Kapitel-/Algorithmusansicht. Details in `docs/keybr-ui-diff.md`.
11. **Tests:** neue Datei `tests/keybr/modes.test.ts` (17 Tests) für Einstellungen, `filterText`, `CustomTextLesson`, `analyzeCustomText`, modusabhängiges `prepareLesson`/`generateLessonText`, Persistenz/Importprüfung und `TextInput` mit eigenen Texten; `tests/keybr/helpers.ts` um die neuen `Language`-Methoden ergänzt.
12. **Keine Rückfragen, keine Commits/Pushes/Deploys, keine neuen Pakete.**

## 7. Entscheidungen aus Prompt 5 (Tastaturlayouts und Fingerhinweise)

1. **Layoutmodell:** `src/lib/layouts.ts` ist die einzige Quelle für Tastaturdaten. `KEYBOARD_LAYOUT_IDS = ['de-qwertz', 'us-qwerty']`, `DEFAULT_KEYBOARD_LAYOUT = 'de-qwertz'`. `KeyboardLayout` enthält `rows`, `keys` und ein `WeightedCodePointSet`; `LayoutKey` enthält `id`, `row`, `unshifted`, `shifted`, optional `altGr`/`altGrShift`, `finger`, `hand`, `wide`, `label`, `dead`. `FINGERS`/`FINGER_LABELS` beschreiben die neun Zonen (0–7 Finger, 8 Daumen mit Hand `both`); die Hand steht zusätzlich an jeder Taste.
2. **Deutsch QWERTZ und US QWERTY:** DE hat 13/12/12/11 Tasten in Zahl-/Ober-/Grund-/Unterreihe plus Leertaste, inkl. physischer ISO-Taste `<>|` und `ß`/`ẞ`, Umlauten, AltGr-Zeichen (`@`, `€`, `{`, `}`, `[`, `]`, `~`, `|`, `\`, `µ`). US hat 13/13/11/10 Tasten plus Leertaste (inkl. `\|` in der Oberreihe), keine Umlaute/ß/€. Tote DE-Tasten `^`/`´` werden angezeigt und gefunden, ihr unshifted-Zeichen ist aber nicht tippbar; `°` und `` ` `` bleiben tippbar. Gewichte: Grundreihe 1, Zahl-/Oberreihe 2, Unterreihe/Leertaste 1000. `layout-de.ts` exportierte `DE_DE_ROWS` nur noch als Kompatibilitätssicht (in Prompt 8 entfernt); `germanCodePoints()` liefert `layoutCodePoints('de-qwertz')`.
3. **Einstellung und Persistenz:** Neues Setting `keyboardLayout` (Default `de-qwertz`). `makeSettings` fällt bei unbekanntem Wert auf DE zurück; `parseSettings` ist tolerant; `validateImportSettings` lehnt ungültige Layout-IDs mit Meldung zu `keyboardLayout` ab; Export/Import und Merge/Replace führen das Feld mit; alte Profile ohne Feld erhalten DE. UI: Auswahl „Tastaturlayout“ (Deutsch QWERTZ / US QWERTY) in den Trainer-Einstellungen.
4. **Sprache und Wörterbuch getrennt:** `DE_LANGUAGE`, `DE_ALPHABET`, `germanModel()` und `WORDS_DE` bleiben unverändert deutsch. `GuidedLesson` und `CustomTextLesson` nehmen ihre Code-Punkte standardmäßig aus `layoutCodePoints(settings.keyboardLayout)`; `prepareLesson` übergibt die Layout-Code-Punkte explizit und cached weiter pro Settings-JSON. Auf US nutzen geführte Lektionen 26 Buchstaben, Wörter ohne Umlaute/ß und nur US-Zeichen; `CustomTextLesson` beschränkt auch seine Lernbuchstaben auf das Layout; `analyzeCustomText`/`buildCustomWordList` nutzen das gewählte Layout. Eigene Texte werden per `filterText`/`expand` angepasst (z. B. „Übung Straße“ → „ubung strasse“), damit keine fehlenden Zeichen im Text stehen.
5. **Tastaturanzeige und Hinweise:** `TypingKeyboard` bekommt `layout` und rendert Reihen/Tasten aus dem Modell; jede Taste zeigt Haupt- und Shift-Zeichen, die Leertaste bleibt „Leertaste“. `keyForChar`, `fingerForChar`, `shiftNeeded` und neu `altGrNeeded` sind layoutabhängig (Standard DE) und werden aus `TypingKeyboard.tsx` weiter exportiert. Der Trainer nutzt das aktive Layout der laufenden Lektion für erwartete Taste, gedrückte Taste, Fingerhinweis und Modifikatorhinweis („Shift halten“, „AltGr halten“, „Shift + AltGr halten“); `TypingKeyboard` bleibt `aria-hidden`.
6. **Wechsel ab nächster Lektion:** Der Trainer hält `activeLayoutId` der angezeigten Lektion getrennt von `settings.keyboardLayout`. Bei unberührter Lektion lädt ein Wechsel sofort neu (bestehendes Verhalten); bei berührter Lektion bleiben Text, aktive Tastatur und Hinweise beim alten Layout, die Einstellung wird gespeichert, und ein Statushinweis nennt „… gilt ab der nächsten Lektion. Aktuell: …“. Mit der nächsten Lektion (Ctrl+→, Finish, Start) wird das neue Layout aktiv. Fokus in Select/Textfeld blockiert Lektionskürzel weiterhin.
7. **Kapitelanzeigen:** `chapterStatus` zählt nur Buchstaben, die im aktiven Layout/der Lektion vorhanden sind (US: 26 statt 30, Grundreihe 7 statt 8), damit Kapitelkarten auf US keine fehlenden Buchstaben als offen zählen.
8. **Tests/Doku:** Neue Datei `tests/keybr/layouts.test.ts` mit 15 Tests: Datenvollständigkeit pro Taste, Finger-/Hand-Zuordnung für beide Layouts, Zeichen-zu-Taste für alle Ebenen, QWERTZ/QWERTY-Tausch, fehlende US-Zeichen, Shift-/AltGr-Erkennung, Code-Punkte/Gewichte, Settings/Persistenz/Import, US-Guided/Custom-Text ohne Umlaute/ß, Engine-Standard aus Settings, Kapitelzahlen. `docs/layouts.md` dokumentiert Regeln und alle Tastendaten.
9. **Bewusst offen:** Nur zwei Layouts mit sauberen Daten (DE, US) – weitere Layouts nur mit geprüften Daten; Dead-Key-Kombinationen und vollständiger InputHandler bleiben wie bei Prompt 4 offen. Keine Rückfragen, keine Commits/Pushes/Deploys, keine neuen Pakete.

## 8. Entscheidungen aus Prompt 6 (Persönliche Statistikseite)

1. **Eine Berechnungsquelle:** `src/lib/statistics.ts` enthält alle reinen Funktionen (`dayKeyFor`, `computeStreak`, `computeSummary`, `computeHistory`, `computeLetterProgress`, `computeWeakestKeys`, `computeUnlockedLetters`, `computeStatistics`) und die deutschen Formatierer (`formatNumber`, `formatInteger`, `formatPercent`, `formatPracticeTime`). Seite und Diagramme (`StatisticsPage.tsx`, `StatisticsCharts.tsx`) konsumieren nur diese Werte aus dem gespeicherten Profil; keine zusätzliche Speicherung, keine neuen Pakete. Konzept: `docs/statistik-konzept.md` (zentral erstellt, kein Subagent nötig).
2. **Kennzahlen:** Lektionen `max(lessons, results.length)`, Übungszeit Summe `result.time`, bestes Tempo `max(progress.bestWpm, Ergebnisse)`, letztes Tempo neuestes Ergebnis nach `timeStamp`, Ø-Genauigkeit über `makeSummaryStats`, aktive Tage und Serien aus Tageschlüsseln. Leere Daten liefern `null`/`0` und den leeren Zustand.
3. **Tagesgrenzen/Zeitzone:** `dayKeyFor` nutzt lokale Zeit ohne Zeitzone oder `Intl.DateTimeFormat` mit IANA-Zeitzone; Tagesdifferenzen über UTC-Datumsmaß (DST-sicher). Aktuelle Serie zählt, wenn letzter aktiver Tag heute oder gestern ist; Lücken unterbrechen; längste Serie kommt aus der gesamten gespeicherten Historie. Tests für `UTC`, `Europe/Berlin` (Sommer/Winter), `America/New_York`, Tagesgrenzen, Lücken, Duplikate und „gestern zählt noch“.
4. **Verlauf:** letzte 30 Ergebnisse (`HISTORY_LIMIT`) chronologisch; zwei responsive SVG/CSS-Diagramme (Tempo in WPM, Genauigkeit in %), eigene Y-Skala, Fläche/Linie/Punkte, Datumsbeschriftung, Titel/Desc für Screenreader; bei einem Ergebnis einzelner Punkt, bei Tagesgleichstand ein zentriertes Datumslabel. Bei mehr als 30 Ergebnissen weist die Seite auf den Ausschnitt hin; kein Chart-Paket.
5. **Buchstaben/Freischaltungen:** immer adaptiver Lernpfad des aktiven Layouts (`lessonMode: 'adaptive'` intern, Ergebnisse vorher chronologisch sortiert); damit bleiben Buchstabenwerte und Freischaltungen auch nach Zahlen/eigenem Text stabil. Stärke = Keybr-Konfidenz aus geglätteter Tippzeit (`makeLessonStats`/`Target.confidence`); Fehlerquote = `missCount/(hitCount+missCount)` aus den Histogrammen; ohne Messung `null`/„–“. Schwächste Tasten: max. 5 gemessene, Stärke aufsteigend, dann Fehlerquote absteigend. Freischaltungen aus `findIncludedKeys`/`findExcludedKeys`.
6. **Seite/Navigation:** Route `/statistik` in `router.ts`, Titel in `App.tsx`, Seiten-Switch; fünfter Header-Link (Desktop + mobiles Menü), Footer-Link unter „Lernen“, CTA-Link auf der Startseite. Aufbau: `PageIntro`, leerer Zustand mit Trainer-Link, KPI-Raster, Verlauf, Buchstabenraster, Panels für schwächste Tasten und Freischaltungen; Omarchy-Tokens, flache Karten, `minmax(0,1fr)`/`min-width:0` gegen Überlauf.
7. **Deutsch/Format:** `Intl.NumberFormat('de-DE')` (Komma, Tausenderpunkt), Dauer „s“/„Min.“/„Std.“, Datum `TT.MM.JJJJ`; WPM bleibt etablierte Einheit. Diagrammachsen und Oberfläche durchgehend deutsch.
8. **Bewusste Grenzen:** Serie/aktive Tage nur aus max. 500 gespeicherten Ergebnissen; Verlauf zeigt max. 30; Seite nutzt lokale Browserzeitzone (keine Zeitzonenauswahl); keine Prognose, kein Vergleich, keine neuen Layouts. Keine Rückfragen, keine Commits/Pushes/Deploys, keine neuen Pakete.

## 9. Offene Punkte

- **Prompt 3 (Rest):** `dailyGoal`/`DailyStatsMap`/`Today`, `LearningRate`/`findSession`/Polynomregression, `ResultGroups`/Streaks, `layout`/`textType` in `Result`, Preset-Konstanten (F12), Prognoseansichten; F9/F10. Die persönliche Statistikseite (Nutzer-Prompt 6) ist umgesetzt; darüber hinausgehende Prognosen bleiben offen. **In Prompt 10 bewusst nicht nachgeholt** (Begründung in `docs/final-report.md`, Abschnitt 6): `dailyGoal` und Prognose waren nicht Teil der Nutzer-Prompts; F12 wurde bereits in Prompt 8 durch Entfernen der toten Preset-Konstanten erledigt.
- **Prompt 4 (Rest, begründet offen):** `WordListLesson` (+ `wordListSize`/`longWordsOnly`), `BooksLesson`/`CodeLesson`; tote Tasten im DE-Layout + `combineDiacritic`; vollständiger `InputHandler` (Dead Keys/IME/Einfügen; AltGr-Zeichen sind erlaubt); `TextDisplay`-Props; Sondermodus-Darstellung in Kapitel-/Algorithmusansicht.
- **Prompt 6 (Statistik, bewusst offen):** Verlauf nur letzte 30 Ergebnisse, Serie/aktive Tage nur aus den max. 500 gespeicherten Ergebnissen, lokale Zeitzone ohne Auswahl, keine Prognose-/Vergleichsansichten; der Audit-Folgeprompt 6 (Design/Kontraste/Barrierefreiheit) bleibt separat offen.
- **Konsistenz (F15–F17):** **erledigt.** F15 in Prompt 10 geschlossen: gemeinsame `confidenceFor`-Hilfe in `src/lib/trainerLogic.ts` für Lernübersicht, `/methode` und Kapitelanzeige, Erklärsatz angepasst, Test ergänzt. F16 (ThemePreview-Mocktext) in Prompt 7 (D10) geschlossen, F17 (README) in Prompt 8 geschlossen. Weitere Layouts nur mit sauberen Daten (bewusst offen).
- **Audit-Folgeprompt 7 (Architektur, Bundle, Robustheit):** Chunk-Splitting (F32) wurde in Prompt 9 durch `React.lazy`/`Suspense` erledigt (keine Chunk-Warnung >500 kB mehr); das 200-ms-Intervall (F8) bleibt, ist durch Memoisierung aber auf die Live-Werte isoliert.
- **Lizenz (Audit-Folgepunkt):** `license`-Feld in `package.json` in Prompt 10 ergänzt (`AGPL-3.0-only`). **Weiterhin offen:** Footer-Quellcode-/Lizenzlink (AGPL §13) und öffentliches Quellcodeangebot; beides setzt eine öffentliche Quellcode-URL/Veröffentlichung voraus, die Prompt 10 ausdrücklich ausschließt (kein Commit, kein Push, kein Deploy). Vor öffentlichem Betrieb nachholen.
- **Prompt 7 (Omarchy-Design, bewusst offen):** Der Ergebnis-Slot im Trainer ist konstant hoch; ein Wechsel der Lektionslänge kann weiterhin die Zeilenzahl des Übungstexts und damit die Trainerhöhe zwischen zwei Lektionen verändern (nicht der Ergebnis-Slot). Der Erfolgsstil bleibt bewusst neutral (`--t-text-secondary`) und die 8 Fingerfarben bleiben als Zuordnungssystem erhalten. Details in Abschnitt 11.
- **Prompt 8/9 (bewusst offen/für später):** `useKeybrSession.ts` bleibt der größte Baustein (fachlich zusammenhängend; eine weitere Aufteilung z. B. in `useTypingProcessor`/`useLessonLifecycle` ist optional); `styles.css` wurde nicht aufgeteilt. Es gibt keine Lint-/Format-Konfiguration und keine E2E-Tests im Repository. Das 200-ms-Live-Intervall bleibt, aktualisiert durch Memoisierung aber nur die Live-Werte. `prefers-reduced-motion`-Laufzeitwechsel wird in CSS und `PixelField` beachtet; `TypewriterTail` und `Figures` lesen die Einstellung beim Mounten. Die Chunk-Warnung >500 kB (F32) ist durch Code-Splitting geschlossen.

## 10. Nachweis

- **Neu (Prompt 6):** `src/lib/statistics.ts`, `src/components/StatisticsPage.tsx`, `src/components/StatisticsCharts.tsx`, `tests/keybr/statistics.test.ts`, `docs/statistik-konzept.md`.
- **Geändert (Prompt 6):** `src/lib/router.ts` (`/statistik`), `src/App.tsx` (Import, Seitentitel, Seiten-Switch, CTA-Link auf Startseite), `src/components/Header.tsx` (Nav-Link), `src/components/Footer.tsx` (Footer-Link), `src/components/Icons.tsx` (`ChartIcon`, `CalendarIcon`), `src/styles.css` (Statistik-Styles inkl. Diagramme, KPI, Buchstaben, Panels, leerer Zustand, CTA-Link), `docs/status.md` (diese Datei).
- **Frühere Dateien (Prompt 5, weiterhin vorhanden):** `src/lib/layouts.ts`, `tests/keybr/layouts.test.ts`, `docs/layouts.md`; Änderungen aus Prompt 5 an `layout-de.ts`, `german.ts`, `guided.ts`, `customtext.ts`, `settings.ts`, `progressStore.ts`, `TypingKeyboard.tsx`, `Trainer.tsx`, `chapters.ts` bleiben erhalten.
- **Frühere Dateien (Prompt 4, unverändert vorhanden):** `src/lib/keybr/textfilter.ts`, `src/lib/keybr/lessonmodes.ts`, `tests/keybr/modes.test.ts`, `docs/keybr-ui-diff.md`.
- **Tests:** 168 bestanden / 0 fehlgeschlagen / 35.024 `expect()`-Aufrufe / 16 Dateien; 12 neue Statistik-Tests (87 `expect()`-Aufrufe) decken leere Daten, ein Ergebnis, Tagesgrenzen/Zeitzonen, Serie mit Lücken, Verlauf, Buchstabenstärke/Fehlerquote, Freischaltungen, Modus-Unabhängigkeit und deutsche Formatierung ab; alle 156 bisherigen Tests bleiben grün.
- **Prüflauf:** `bun run typecheck` Exit 0; `bun test` Exit 0 (168/16, ca. 2,4 s); `bun run build` Exit 0 (83 Module, 1,64 s, bekannte Chunk-Warnung > 500 kB; JS 571,53 kB/gzip 190,54 kB, CSS 73,50 kB/gzip 14,62 kB).
- **Browsercheck:** siehe Abschnitt 1; leer + gefüllt mit 3 echten Trainer-Ergebnissen, Startseite/Header/Footer, mobil 390/360 px ohne Überlauf, keine JS-Fehler; Dev-Server beendet (Port 3000 nicht erreichbar), Prüfprofile per `localStorage.clear()` frisch aufgesetzt.
- Keine neuen npm-Pakete, keine Commits, kein Push, kein Deploy.

## 11. Prompt 7 – Omarchy-Design: Feinschliff und Konsistenz

### 11.1 Grundlage und Entscheidungen

- **Berichte:** [docs/design-review.md](design-review.md) (Gestaltungsregeln, D1–D16) und [docs/theme-contrast.md](theme-contrast.md) (22 Themes, P1–P3) wurden von zwei nur lesenden Subagents erstellt; die Umsetzung lag zentral beim Hauptagenten.
- **Paletten 1:1 erhalten:** `THEMES` in `src/themes.ts` enthält weiterhin alle 22 Themes mit ihren 21 Farbwerten; kein Palettenwert wurde geändert. Kontrastkorrekturen laufen ausschließlich über abgeleitete CSS-Tokens und Overrides in `themeVars()`:
  - **Muted-Overrides:** Catppuccin `#9da3bd`, Everforest `#b0aea3`, Gruvbox `#b4a792`, Miasma `#9c9c92`, Nord `#adb5c2`, Osaka Jade `#a5a889`.
  - **Brand-Text-Overrides (`--t-brand-text`):** Miasma `#96a55f`, Nord `#a2bfdc`, Osaka Jade `#7bb89a`, Catppuccin Latte `#1750bf`, Lupine `#274eb7`, Rosé Pine `#2f5157`; `--t-brand` bleibt für Flächen, Balken, Rahmen und Fokusfüllungen.
  - **Rosé Pine:** `--t-brand-text:#2f5157`, `--t-focus-ring:#2f5157`, `--t-brand-ink:#0c0e10`.
  - **Danger-Overrides:** Everforest, Gruvbox und Nord erhalten `--t-danger:#ff92a4` und `--t-danger-soft:rgba(255,146,164,0.14)` (Nord/Gruvbox zusätzlich zur Vorlage, weil der Recheck dort 4,38 bzw. 3,80:1 ergab).
  - **Danger-Ink (`--t-danger-ink`):** neu pro Theme (`#0c0e10` dunkel, `#fff` hell) für `.key--wrong`; nötig, weil Rosé Pines `--t-brand-ink` auf `#0c0e10` steht und sonst auf dunklem Rot zu schwach wäre.
  - **Abgeleitete Defaults:** `--t-brand-text:var(--t-brand)`, `--t-focus-ring:var(--t-brand)`, `--t-control-border` (Mix aus `border-strong` 30 % und `text-secondary` 70 %), `--t-line` (Mix `border-strong` 35 % / `border-subtle`), `--t-scroll-thumb`, `--t-img-outline`; `:root`-Fallback mit Tokyo-Night-Tokens, Theme-Blöcke als `html[data-theme="…"]`.
- **Erfolgsfarbe:** Es bleibt beim bewusst neutralen Erfolgsstil; `.trainer-data-message--success` nutzt `--t-text-secondary` (Minimum 5,40:1), `.result-icon--pass` nutzt `--t-brand-text` auf `--t-brand-soft`. Kein eigenes `--t-success` eingeführt.
- **Fingerfarben:** Die 8 dekorativen Fingerfarben bleiben als Zuordnungssystem erhalten (keine semantischen Statusfarben).

### 11.2 Status der Befunde aus `docs/design-review.md`

| ID | Status | Umsetzung / Nachweis |
| --- | --- | --- |
| D1 | umgesetzt | `index.html`: früher Hintergrund + `color-scheme` für alle 22 Themes, Inline-Skript validiert gegen die 22 IDs; `themes.ts`: `:root`-Fallback, `initTheme()`/`applyTheme()`, `theme-color`; `main.tsx`: `initTheme()` vor `createRoot`. |
| D2 | umgesetzt | `--t-line` für strukturelle Rahmen/Raster; `--t-elevation`/`--t-elevation-hover` auf Karten, Panels, Quote, Themes, Picker, Statistik; Brand-Ring bei Auswahl bleibt. |
| D3 | umgesetzt | Stets vorhandener `.trainer-result-slot` (248 px, ≤600 px: 408 px); `.lesson-result` ohne Eigen-Margin; `tabular-nums` für Ergebnis, Verlauf, Unlock; Messung: Tastatur-Oberkante 1440 px vor/nach Ergebnis identisch (893,39 px), `modesTop`-Delta 0 bei 768/390/360 px auch mit langer Fehlernotiz. |
| D4 | umgesetzt | Global `touch-action: manipulation`; unter `(pointer: coarse), (max-width: 699px)` primäre Ziele ≥44 px, dichte Textlinks ≥36 px (inkl. Mindestbreite 36 px). |
| D5 | umgesetzt | Interaktive Übergänge 150 ms `ease-out`; Balken/Fortschritt 200–220 ms; Hero-Rise 420 ms / 60 ms Staffel; Theme-Wipe 400 ms `ease-out`; vollständiger Reduced-Motion-Block (Animationen/Transitions 0,01 ms, Carets/Overlay/Logo-Wipe aus, Wipe aus). |
| D6 | umgesetzt | `ThemePicker`: `header.site-header`, `main`, `footer.site-footer` beim Öffnen `inert`; Tab/Shift+Tab zyklisch im Dialog; Escape, Overlay-Klick, Fokus-Rückgabe und Scroll-Sperre bleiben. |
| D7 | umgesetzt | `.btn` 40 px, `.btn--lg` 44 px, `.btn--sm` 34 px; Primary-Hover über `color-mix` statt `filter`; einheitliches aktives `translateY(1px)`; Nav-Hover mit Fläche `--t-surface-2`; Link-Hover vereinheitlicht. |
| D8 | umgesetzt | `LEARN_PATHS` entfernt, `aria-current="page"`/aktive Klasse nur bei exakter Route; Theme-Tooltip ohne `(T)` im Trainer; Picker-Fußtext im Trainer „Im Trainer tippt T den Buchstaben T …“; `T` bleibt außerhalb des Trainers aktiv, im Trainer typisiert es. |
| D9 | umgesetzt | Lernübersicht-/Ergebnis-/Statistik-Kleintexte angehoben (u. a. Chip-Werte 10,5 px, Labels 11–12 px, Chart-Ticks 12,5 px mobil / 10,5 px Desktop, Fußzeile 12 px); `tabular-nums` ergänzt. |
| D10 | umgesetzt | `ThemePreview`: ein Fokusbuchstabe `r`, Konfidenz `0,62`, Genauigkeit `96 %`, „lektion 08 · fokus t“, Werte in Prozent; nur `r` als aktive Taste; `<p>`-Reihenfolge für die Kompaktausblendung erhalten. |
| D11 | umgesetzt | `.footer-cols` durchgehend 2 Spalten, auf Desktop ruhige `max-width: 34rem`. |
| D12 | umgesetzt | Retry-Icon auf `--t-danger`/`--t-danger-soft`, doppelte Regel entfernt; `.algo-row-fill--low` auf `--t-danger`; `.key--wrong` auf `--t-danger-ink`; Scrollbar-Tokens für `html`/`.picker`/`.keyboard-scroll`; `--t-img-outline` auf Theme-Previews. |
| D13 | umgesetzt | Sichtbarer Trenner in `.stats-chart-foot`; Layout-Hinweis als `.pill` im Kicker „Buchstaben“; Brand-Prozentwerte auf `--t-brand-text`; Linien/Elevation in Diagramm- und Panelkarten. |
| D14 | umgesetzt | Modus-Tabs 32 px (Touch 44 px), Selects 32/44 px, Checkbox-Zeilen 28/40 px, Summaries 44 px; Lernübersicht als `h2`; Panel-Innenblöcke bewusst zentriert belassen. |
| D15 | umgesetzt | Tote Trainer-/Ergebnis-Regeln entfernt (`.trainer-idle`, `.trainer-headline`, `.trainer-lead`, `.trainer-actions--center`, `.trainer-idle-note`, `.trainer-result`-Reste, `.result-head`, `.result-cell--wide`, `.trainer-key-details`, `.about-heading + .about-copy`, doppelte Retry-Regel, `#home`-Ausnahmen); `.trainer-actions` bleibt. |
| D16 | umgesetzt | Skip-Link vor dem Header zu `<main id="main" tabIndex={-1}>`; Fehlerhinweis im Trainer als Live-Region bei `lastMistake`; `.typing-area` als `role="group"` mit `aria-roledescription="Übungstext"` ohne redundantes Label; Karten-/Abschnittsüberschriften auf `h2`. |

### 11.3 Status der Befunde aus `docs/theme-contrast.md`

| ID | Status | Umsetzung / Nachweis |
| --- | --- | --- |
| P1-1 | umgesetzt | `.key--wrong`/`.key--wide.key--wrong` nutzen `--t-danger-ink` statt Weiß: dunkel `#0c0e10` auf `#f7768e`/`#ff92a4`, hell `#fff` auf `#b3261e`; Minimum 6,54:1 (statt 2,65:1). |
| P1-2 | umgesetzt | Rosé Pine: `--t-brand-text`/`--t-focus-ring` `#2f5157`, `--t-brand-ink` `#0c0e10`; `.hero-callout-link:hover` nutzt `--t-brand-ink`; `.result-icon--pass` nutzt `--t-brand-text`. |
| P1-3 | umgesetzt | `.ch--wrong` Textfarbe `--t-text`; rote `--t-danger-soft`-Fläche und Wellenlinie bleiben; Minimum Text auf Soft 4,93:1. |
| P1-4 | umgesetzt | Everforest Muted `#b0aea3` und Danger `#ff92a4`; zusätzlich Gruvbox/Nord Danger-Overrides (Recheck). |
| P2-1 | umgesetzt | `--t-brand-text`-Overrides für Miasma, Nord, Osaka Jade, Catppuccin Latte, Lupine, Rosé Pine; Text-/Icon-Verwendungen umgestellt, Füllflächen behalten `--t-brand`. |
| P2-2 | umgesetzt | Muted-Overrides für sechs Themes; `ThemePreview` nutzt aufgelöste Farben (`getThemePreviewColors`). |
| P2-3 | umgesetzt | `.result-icon--retry` auf Danger-Tokens; neutraler Erfolgsstil dokumentiert; Danger-Overrides auch für Everforest/Gruvbox/Nord. |
| P2-4 | umgesetzt | `--t-focus-ring` Default `var(--t-brand)`, Rosé-Pine-Override `#2f5157`; `:focus-visible`, `.trainer-custom-input:focus`, `.trainer-data-file:focus-within` darauf umgestellt. |
| P2-5 | umgesetzt | `--t-control-border` für `.btn--outline`, Formular-/Trainer-Selects, Textarea, `.picker-close`, `.trainer-data-file`; dekorative Rahmen bleiben `border-subtle`/`border-strong`/`--t-line`. |
| P2-6 | umgesetzt | Frühe Hintergründe + `color-scheme` für alle 22 Themes, ID-Validierung, `initTheme()` vor React, `:root`-Fallback, `meta[name=theme-color]` beim Start/Wechsel. |
| P3-1 | umgesetzt | `ThemePreview` trägt `--d-brand-text` und aufgelöste `--d-muted`/`--d-ink`; Mocktext an reales Lernmodell angepasst (D10). |
| P3-2 | umgesetzt | Retry-/Low-Balken-Farben auf Danger-Tokens; Fingerfarben bewusst unverändert als dekoratives Zuordnungssystem. |
| P3-3 | umgesetzt | `.ch--wrong` mit `--t-text` löst Alpha-Fehlerflächen für Text; Danger-Icons auf Soft ≥3,83:1 (Icon-Schwelle 3:1). |

**Kontrast-Recheck (WCAG-2.x, Minimum über `bg`/`bgDeep`/`surface`/`surface2`, alle 22 Themes):** Text 5,93:1; Muted 4,68:1; Brand-Text 4,67:1; Danger 4,74:1; Ink auf Brand 4,69:1; Danger-Ink 6,54:1; Text auf Danger-Soft 4,93:1; Danger-Icon auf Soft 3,83:1; **0 Fehlschläge** (Text≥4,5, UI-Icons≥3,0).

### 11.4 Nachweis Prompt 7

| Prüfung | Ergebnis | Anmerkung |
| --- | --- | --- |
| `bun run typecheck` | Exit 0, keine Meldungen | `tsc --noEmit` |
| `bun test` | 168 bestanden, 0 fehlgeschlagen, 35.024 `expect()`-Aufrufe, 16 Dateien | ca. 1,80 s; keine Tests geändert/entfernt |
| `bun run build` | Exit 0, 83 Module, 1,40 s | bekannte Chunk-Warnung >500 kB (F32, Audit-Folgeprompt 7) |
| Browserprüfung (Dev-Server, Playwright) | bestanden, 0 JS-/Konsolenfehler, 0 Überlauf-Funde | 5 Themes × 4 Breiten × Kernrouten + 5 Infoseiten; Details unten |

Bundle (`dist/`): `assets/index-CVMEND50.js` 574,81 kB (gzip 191,50 kB), `assets/index-BUFzXpqC.css` 75,08 kB (gzip 14,87 kB), `index.html` 3,36 kB, 10 Schriftdateien.

Browserprüfung Prompt 7 (Dev-Server, Playwright, keine Seiten-/Konsolenfehler):
- **Überlauf/Responsive:** Tokio Night, Last Horizon, White, Rosé Pine und Catppuccin Latte × 1440/1024/768/390 px × `/`, `/trainer`, `/statistik`, `/themes` sowie `/ueber`, `/lernen`, `/methode`, `/zahlen`, `/prinzipien` bei 1440/1024/768/390 px: `scrollWidth ≤ innerWidth`, keine überstehenden Elemente.
- **Theme-Start/Fallback:** ungültiger `localStorage`-Wert → `tokyo-night`, Hintergrund `rgb(26,27,38)`, `color-scheme: dark`, `theme-color #0e0e14`; White → früher Hintergrund `#fff`, `color-scheme: light`, `theme-color #e8e8e8`; Rosé Pine → `#faf4ed`, Tokens `#2f5157`/`#0c0e10`, `theme-color #e1dbd5`. Alle 22 Theme-Blöcke liefern im Browser nicht-leere Tokens (`--t-brand-text`, `--t-focus-ring`, `--t-text-muted`, `--t-danger`, `--t-danger-ink`, `--t-control-border`, `--t-line`).
- **ThemePicker/Tastatur:** Header, `main`, Footer beim Öffnen `inert`; Fokus startet auf Schließen; Shift+Tab springt auf die letzte Karte (23 Buttons im Dialog), Tab zurück auf Schließen; Escape schließt, hebt `inert` auf und gibt Fokus an „Theme wechseln“ zurück. Tooltip auf `/trainer` „Theme wechseln“ (ohne T), Picker-Fuß „Im Trainer tippt T den Buchstaben T …“; `T` wechselt außerhalb des Trainers das Theme und typisiert im Trainer den Buchstaben.
- **Trainer-Layout (D3):** 1440 px Tastatur-Oberkante vor/nach Ergebnis 893,39 px (Δ 0), Body-Höhe Δ 0; 768/390/360 px mit langer Fehlernotiz `modesTop`-Δ 0; Slot 248 px (≤600 px: 408 px), größte gemessene Karte 385,55 px. Kein Layoutsprung durch das Inline-Ergebnis.
- **Touch-Ziele 390 px:** Header-CTA 78×44, Icon-Buttons/Logo 44×44, Hero-Callout 327×50, Section-Links 44 hoch, Footer-/Theme-Textlinks 36 hoch (Mindestbreite 36), Modus-Tabs 74–112×44, Selects 44, Panel-Summary 68/Summary 44, Checkbox-Zeilen 40, `.btn--sm` 44, Picker-Schließen 44×44, Picker-Karten 310×211, Theme-Karten 166×127.
- **Reduced Motion/Fokus:** Bei `prefers-reduced-motion: reduce` Hero-Animation `none 0s`, Button-Transition `1e-05s`; Fokusring `solid 2px`, Offset 2 px; Skip-Link nach Tab sichtbar (Top 8 px, 44 px hoch).
- **Screenshots (temporär):** dunkles Theme (Tokyo Night), helles Theme (Rosé Pine), Trainer mit Ergebnis, Einstellungen/Lernübersicht, Themes-Seite, Picker, Statistik (oben/Diagramme), mobil 390 px Trainer/Statistik; visuell geprüft, danach gelöscht. Dev-Server beendet (Port 3000 nicht erreichbar).

**Geänderte Dateien Prompt 7:** `index.html`, `src/themes.ts`, `src/main.tsx`, `src/styles.css`, `src/App.tsx`, `src/components/Header.tsx`, `src/components/ThemePicker.tsx`, `src/components/ThemePreview.tsx`, `src/components/Trainer.tsx`, `src/components/AlgorithmSection.tsx`, `src/components/StatisticsPage.tsx`, `src/components/StatisticsCharts.tsx`, `docs/status.md`; neu: `docs/design-review.md`, `docs/theme-contrast.md`. Keine neuen npm-Pakete, keine Commits, kein Push, kein Deploy.

## 12. Prompt 8 – Architektur und Codequalität

### 12.1 Ergebnis und neue Struktur

- **App aufgeteilt:** `src/App.tsx` (218 Zeilen, vorher 665) enthält nur noch Router-Glue, Profil-/Theme-Zustand, Start-Übergang und Seitenwechsel. Die Seiten liegen unter `src/pages/` (`HomePage`, `LearnPage`, `MethodPage`, `ThemesPage`, `AboutPage`, `NumbersPage`, `PrinciplesPage`, `TrainerPage`); das globale `T`-Kürzel liegt in `src/hooks/useThemeShortcut.ts`. Die Statistikseite bleibt in `src/components/StatisticsPage.tsx`.
- **Trainer aufgeteilt:** `src/components/Trainer.tsx` (143 Zeilen, vorher 1731) ist eine schmale Hülle. Unter `src/components/trainer/` liegen:
  - Hooks: `useKeybrSession.ts` (558 Zeilen; Sitzung, Eingabe, Timer, Einstellungen, Modi, Transitionen), `useProgressTransfer.ts` (111; Export/Import, Vorschau, Merge/Replace), `useTrainerShortcuts.ts` (88; globale Tastenbehandlung inklusive Guards).
  - Komponenten: `TrainerLesson.tsx` (173), `TrainerResult.tsx` (85), `TrainerModes.tsx` (185), `TrainerCustomPanel.tsx` (105), `TrainerOverview.tsx` (173), `TrainerSettings.tsx` (248), `TrainerData.tsx` (95), `TrainerHistory.tsx` (48), `TrainerSummary.tsx` (41), `TrainerFooter.tsx` (92), `TrainerFields.tsx` (60).
  - Hilfen/Typen: `trainerHelpers.ts` (66), `types.ts` (37).
- **DOM und Abläufe erhalten:** Alle CSS-Klassen, Rollen, `aria-*`/`data-*`-Attribute und die Reihenfolge der Trainerblöcke bleiben erhalten. Tastenkürzel (Esc/Ctrl+←, Ctrl+→, Backspace/Ctrl+Backspace, AltGr-Zeichen), fortlaufende Lektion, Inline-Ergebnis, Einstellungs-/Moduswechsel, Import/Export und der 80-ms-Start-Übergang sind unverändert.

### 12.2 Toten Code entfernen (Suchbelege)

- **Alte CSS-Klassen:** Die Suche nach `.trainer-idle*`, `.trainer-headline`, `.trainer-lead*`, `.trainer-actions--center`, `.trainer-result` (nicht `-slot`/`--`), `.result-head`, `.result-cell--wide`, `.trainer-key-details` und `.about-heading` ergibt in `src/` und `index.html` keine Treffer mehr; die Regeln wurden bereits in Prompt 7 (D15) entfernt. Übrig sind nur historische Erwähnungen in `docs/status.md`.
- **CSS-Klassen-Scan:** Keine echte ungenutzte Klasse. Die acht im statischen Abgleich fehlenden Namen sind dynamisch belegt: `ch--todo/_current/_correct/_wrong` (`ch--${state}`), `td-bar-fill--dim/_mid` (`td-bar-fill--${bar.tone}`), `trainer-data-message--error/_success` (`trainer-data-message--${kind}`). Keine ungenutzten `@keyframes`.
- **Komponenten/Icons:** Alle Dateien unter `src/components/` und `src/pages/` werden importiert; alle 20 Icon-Exporte in `src/components/Icons.tsx` werden referenziert.
- **Entfernt:** `src/lib/keybr/layout-de.ts` mit `DE_DE_ROWS` (einzige verbliebene Referenz war die Datei selbst; Dokumentation in `docs/layouts.md` angepasst), `KeyCap`-Typalias in `TypingKeyboard.tsx`, `TARGET_WPM_STEPS`/`CAPITAL_STEPS`/`PUNCTUATOR_STEPS` in `keybrProgress.ts`.
- **Interne Exporte zurückgenommen:** `EXPORT_FORMAT`, `ProgressExport`, `createProgressExport` (`progressStore.ts`), `applyTheme` (`themes.ts`), `parseLocation`, `NAVIGATE_EVENT`, `RouteLocation` (`router.ts`), `TransitionResult` (`trainerLogic.ts`), `customTextCodePoints` (`keybr/customtext.ts`), `MAX_TYPING_SPEED_CPM` (`keybr/lessonmodes.ts`), Grenzwert-Konstanten in `keybr/settings.ts`, `ChartMetric` (`StatisticsCharts.tsx`), `NUMBER_LOCALE` (`format.ts`) und ein ungenutzter Session-Typ. `LessonSummary` und `CustomTextAnalysis` werden exportiert, weil die neuen Komponenten sie importieren.
- **Bewusst öffentlich:** 19 Typnamen ohne externen Import sind Teil exportierter Signaturen (Engine, Layouts, Statistik, Themes) und kein toter Code; sie wurden nicht unexportiert. Details im Architektur-Review.

### 12.3 Wiederholungen zusammengeführt

- **Zahlen- und Labelformat:** `src/lib/format.ts` bündelt `formatNumber`, `formatInteger`, `formatPercent`, `formatPracticeTime`, `formatClock`, `formatWholePercent`, `formatProbability`, `formatConfidence`, `barPercent`, `confidenceWidth`, `formatDelta`, `formatDurationLabel` und `plural`. `statistics.ts` re-exportiert die bisherigen Statistik-Formatierer (Tests und Importe bleiben kompatibel); Trainer, Statistik, Diagramme, Algorithmus und Einstellungen nutzen dieselben Helfer.
- **Buttons:** `src/components/Button.tsx` kapselt `.btn`-Varianten und -Größen sowie `keepFocus` (ersetzt wiederholtes `onMouseDown.preventDefault()`); verwendet in Header, Footer, Seiten und Trainer.
- **Abschnitte/Karten:** `Section.tsx` (Standard-`section`/`container`), `ThemeNameList.tsx` (Theme-Namensliste in Footer und Showcase), `TrainerFields.tsx` (`RangeSetting`, `CheckSetting`), `AlgorithmCard` (Methode), `LearningCard` (Lernübersicht) und `StatsPanel` (Statistikpanels) führen wiederholtes Markup zusammen, ohne DOM-Klassen zu ändern.
- **Layout-Labels:** `StatisticsPage` nutzt `KEYBOARD_LAYOUT_LABELS` statt eigener Layoutnamen; `barPercent`/`plural` ersetzen lokale Duplikate.

### 12.4 README, Werkzeuge, Review

- **README:** vollständig aktualisiert (Funktionen, 9 Routen, 22 Themes, Engine-Herkunft und AGPL-3.0-Hinweis, zwei Tastaturlayouts, Speicherformat mit Schlüssel/Version/Feldern/500er-Limit/Migration, Export/Import mit Format/Dateiname/5-MB-Grenze/Merge/Replace, Statistik, Tests, Aufbau und bekannte Grenzen). Die Angaben wurden gegen Code und Tests geprüft; die im Review gefundene Zeile zu `src/pages/` wurde korrigiert.
- **Werkzeuge:** Es sind keine Lint- oder Formatwerkzeuge im Projekt konfiguriert (keine Konfigurationsdateien, keine Skripte, keine globalen Binaries). Es wurden keine Pakete ergänzt; geprüft wird weiter mit `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`.
- **Architektur-Review:** Der nur lesende Subagent hat `docs/architektur-review.md` erstellt (Struktur, tote Exporte/Typen/Komponenten/Icons/CSS, Duplikate, Zustandsflüsse, README-Abgleich). Ergebnis: Prompt 8 erfüllt, keine blockierenden Mängel, keine Verhaltensänderung gefunden. Die zwei Textbefunde (README-Seitenliste, Hook-Kommentar) und die zwei optionalen Konsistenzpunkte (`StatsPanel`, zwei Plural-Ternaries) wurden vom Hauptagenten behoben.

### 12.5 Nachweis Prompt 8

| Prüfung | Ergebnis | Anmerkung |
| --- | --- | --- |
| `bun run typecheck` | Exit 0, keine Meldungen | `tsc --noEmit`, strenge Einstellungen unverändert |
| `bun test` | 168 bestanden, 0 fehlgeschlagen, 35.024 `expect()`-Aufrufe, 16 Dateien | 1,47 s; keine Tests geändert/entfernt |
| `bun run build` | Exit 0, 111 Module, 1,27 s | bekannte Chunk-Warnung >500 kB (F32) |
| Browser-Kurzprüfung (Dev-Server, Playwright) | bestanden, 0 JS-/Konsolenfehler | Start, Tippen, Esc, Ctrl+→, Lektionsabschluss, Theme-Wechsel, Statistik, Export/Import |

Bundle (`dist/`): `assets/index-C7co9Jk_.js` 576,98 kB (gzip 192,60 kB), `assets/index-BUFzXpqC.css` 75,08 kB (gzip 14,87 kB), `index.html` 3,36 kB, 10 Schriftdateien. Die Modulzahl stieg durch die neuen Dateien von 83 auf 111; das JS-Bundle wächst durch die zusätzlichen Modulgrenzen leicht (574,81 → 576,98 kB).

Browserprüfung Prompt 8 (Dev-Server, Playwright, eigenes Profil, keine Seiten-/Konsolenfehler):
- **Start/Tippen:** `/trainer` mit frischem Profil startet mit `lektion-01.txt`, Modus „Adaptiv“, Fokus `e`, fertigem Text. Erstes `i` → 1 `.ch--correct`, 1 Cursor, Hinweis „n rechter Zeigefinger“.
- **Esc:** Gleicher Text, `lektion-01.txt`, 0 korrekt, Cursor auf Position 1.
- **Ctrl+→:** Neuer Text, `lektion-02.txt`, kein Ergebnis sichtbar, 0 korrekt.
- **Lektionsabschluss:** Lektion 2 getippt → `lektion-03.txt`, Inline-Ergebnis „Lektion 1 · geschafft“, „Neu freigeschaltet: H … Fokus h“, 68 WPM, 100 %, 0 Fehler, Score 5812; gespeichert: 1 Lektion, 1 Ergebnis, Bestwert 68 WPM.
- **Theme-Wechsel:** Auf `/` wechselt `T` von `tokyo-night` zu `vantablack`; `localStorage['tipp10-theme'] = vantablack`.
- **Statistik:** Navigation zu `/statistik` per Header-Link; 7 Kennzahlen, 2 Diagramme, 30 Buchstabenkarten, kein leerer Zustand; nach der Panel-Zusammenführung weiterhin 2 `.stats-panel` („Schwächste Tasten“, „Freischaltungen“) mit korrekten Notizen und ohne horizontalen Überlauf.
- **Export:** Klick „Lerndaten exportieren“ lädt `tipp10-lernprofil-2026-12-22.json`; Meldung „Lerndaten als JSON-Datei exportiert.“; heruntergeladene Datei geprüft: `format: tipp10-progress`, `version: 2`, 1 Ergebnis, 1 Lektion, 22 Einstellungen, Ergebnisfelder `timeStamp/length/time/errors/histogram`.
- **Import:** Datei `import-test.json` mit 2 Ergebnissen/2 Lektionen ausgewählt → Vorschau „2 Ergebnisse · 2 Lektionen · Bestwert 68 WPM“; „Import bestätigen“ (Zusammenführen) → „Lerndaten importiert (zusammengeführt): 2 Lektionen, 2 Ergebnisse, Bestwert 68 WPM.“, Vorschau geschlossen, gespeichert 2 Ergebnisse/2 Lektionen, Lektion `lektion-03.txt`.
- **Aufräumen:** Temporäre Exportdatei `_tmp8-export.json` gelöscht; Dev-Server beendet (Port 3000 nicht erreichbar).

**Geänderte/neue Dateien Prompt 8:** neu `src/components/Button.tsx`, `Section.tsx`, `ThemeNameList.tsx`, `src/hooks/useThemeShortcut.ts`, `src/pages/*.tsx` (8), `src/components/trainer/*` (16), `src/lib/format.ts`, `docs/architektur-review.md`; geändert `src/App.tsx`, `src/components/Trainer.tsx`, `src/components/Header.tsx`, `Footer.tsx`, `ThemeShowcase.tsx`, `TypingKeyboard.tsx`, `AlgorithmSection.tsx`, `StatisticsPage.tsx`, `StatisticsCharts.tsx`, `src/lib/statistics.ts`, `src/lib/keybrProgress.ts`, `progressStore.ts`, `router.ts`, `trainerLogic.ts`, `themes.ts`, `src/lib/keybr/customtext.ts`, `lessonmodes.ts`, `settings.ts`, `README.md`, `docs/layouts.md`, `docs/status.md`; gelöscht `src/lib/keybr/layout-de.ts`. Keine neuen npm-Pakete, keine Commits, kein Push, kein Deploy.

## 13. Prompt 9 – Barrierefreiheit, Performance und Stabilität

### 13.1 Umsetzung

- **Bestandsaufnahme:** Der nur lesende Subagent „A11y-Performance“ prüfte Semantik, Fokus, ARIA, Kontraste, Tastatur, Bundle, Renderarbeit, Timer/Listener und legte `docs/a11y-perf.md` mit Vorher-Werten an; die Korrekturen erfolgten durch den Hauptagenten (Editor), danach wurden Nachher-Werte und Browserprüfung in `docs/a11y-perf.md` ergänzt.
- **Screenreader-Ansagen:** Neue `src/lib/announcements.ts` (Formatierer, Normalisierung, Limiter mit Dedupe 3 s, Mindestabstand 400 ms, Budget 6 pro 10 s) und `src/hooks/useLiveAnnouncer.ts`; eine dauerhaft vorhandene, visuell verborgene `p.sr-only[aria-live=polite][aria-atomic=true][data-trainer-announcer]` im Trainer. Ansagen für initiale/neue Lektion, Neustart, Ergebnis + nächste Lektion kombiniert, Fehlerhinweise und Pause; keine Ansage bei korrekten Tasten. `TrainerResult` und `TrainerFooter` sind nicht mehr live; `TrainerCustomPanel` nutzt `aria-describedby="trainer-custom-message"`/`aria-invalid` und keine Live-Zählung mehr. Fehlerhinweise sind textlich eindeutig und zusätzlich mit wavy Unterstreichung markiert.
- **Tastatur/Fokus:** `ThemePicker` setzt auch `a.skip-link` auf `inert`; Fokusfalle bleibt ausschließlich im Overlay, Fokusrückgabe zum Trigger. Mobiles Menü gibt den Fokus bei Escape an den Menü-Button zurück und öffnet den Picker mit rückführbarem Fokus. Alle sichtbaren Bedienelemente sind per Tab erreichbar; globale `:focus-visible`-Regel (2 px `--t-focus-ring`) bleibt sichtbar, Datei-Input über `:focus-within`.
- **Bewegung:** `prefers-reduced-motion` über CSS und JS; Trainer-Cursor ist statisch, kompakte Theme-Vorschauen haben keinen blinkenden Caret, unter `reduce` sind `.typed-caret`, `.td-caret`, Picker-Overlay und Theme-Wipe aus. `PixelField` reagiert auf Laufzeitwechsel per `MediaQueryList`-Listener.
- **Pause:** Neue reine Logik `src/lib/practicePause.ts` (30 Minuten sichtbare Zeit, nur sichtbarer Tab zählt, Reset) und Hook `src/hooks/usePracticePause.ts`; `TrainerPauseHint` als ruhiger Inline-Hinweis (kein Modal, keine Fokusfalle, Tippen bleibt möglich, „Weiter üben“ schließt per Maus/Tastatur). Timer/`visibilitychange` werden beim Verlassen aufgeräumt.
- **Stabilität:** Neue `ErrorBoundary` in `src/main.tsx` um `<App />` mit deutscher Meldung, `role="alert"`, `aria-labelledby` und „Neu laden“; fängt auch fehlgeschlagene Lazy-Chunks. `App` räumt den 30-ms-Theme-Timer auf, `useProgressTransfer` die `revokeObjectURL`-Timer, `PixelField` das `fonts.ready`-Promise; bestehende Trainer-/Header-/Router-/PixelField-Cleanups bleiben erhalten.
- **Performance:** Alle 9 Routen und `StatisticsPage` werden per `React.lazy`/`Suspense` geladen; `prepareLesson` liegt jetzt in `LearnPage`, damit die keybr-Engine (eigener Chunk `keybrProgress`) nicht im Start-Entry liegt. `React.memo` für `TrainerModes`, `TrainerOverview`, `TrainerSettings`, `TrainerFooter`, `TrainerResult`, `TypingKeyboard`, `TypingText` und `TrainerPauseHint`; `handleSkip` in `Trainer.tsx` ist stabil. Routen-Fallback `Seite wird geladen …` (`.route-loading`, `role=status`).

### 13.2 Messwerte Vorher/Nachher

| Messpunkt | Vorher | Nachher |
| --- | --- | --- |
| `bun test` | 168 bestanden, 0 fehlgeschlagen, 35.024 `expect()`-Aufrufe, 16 Dateien | **179 bestanden, 0 fehlgeschlagen, 35.066 `expect()`-Aufrufe, 17 Dateien** (11 neue Tests / 42 `expect()` in `tests/keybr/a11y.test.ts`) |
| Module / Chunks | 111 Module, 1 JS-Chunk, Chunk-Warnung >500 kB | **118 Module, 15 JS-Chunks, keine Warnung** |
| Entry-JS / gzip | 576,98 kB / 192,60 kB | **373,97 kB / 124,83 kB** (−203,01 kB / −67,77 kB, −35,2 %) |
| CSS / gzip | 75,08 kB / 14,87 kB | 76,68 kB / 15,12 kB |
| Summe aller JS-Chunks / gzip | 576,98 kB / 192,60 kB | 589,61 kB / 203,72 kB (Chunk-Grenzen; pro Route kleiner) |
| DOM-Mutationen pro falscher/richtiger Taste (Dev) | 184 / 183 | **15 / 15** (−91,8 % / −91,8 %) |
| `INPUT`-Attributschreibungen pro Taste | 168 | **0** |
| Mutationen Leerlauf 500 ms | nicht separat gemessen (ganzer Trainer neu gerendert) | **1 `characterData`**, 0 Attribute |
| Live-Regionen Trainer-Ruhezustand | 0 | **1** |
| DOM gesamt / `.trainer-shell` | 1.033 / 486 | 1034 / 487 (+1 Live-Region) |
| Sichtbare Bedienelemente mit negativem `tabIndex` | nicht geprüft | **0** (65 sichtbare native im Trainer; geöffnete Einstellungen 18, keines negativ) |

### 13.3 Nachweis Prompt 9

| Prüfung | Ergebnis | Anmerkung |
| --- | --- | --- |
| `bun run typecheck` | Exit 0, keine Meldungen | strenge Einstellungen unverändert |
| `bun test` | 179 bestanden, 0 fehlgeschlagen, 35.066 `expect()`-Aufrufe, 17 Dateien | ca. 1,45 s; 11 neue Tests für Ansagen/Limiter/Pause |
| `bun run build` | Exit 0, 118 Module, 1,33 s | **keine Chunk-Warnung**; Entry `index-C4VE7ZVb.js` 373,97 kB/gzip 124,83 kB, CSS `index-TgyyUQpN.css` 76,68 kB/gzip 15,12 kB, 15 JS-Chunks |
| Browser-Kurzprüfung (Dev + Produktions-Preview, Playwright) | bestanden, 0 JS-/Konsolenfehler/-warnungen in normalen Abläufen | Tastatur, ARIA, reduzierte Bewegung, Pause, Fehlergrenze, Routen |

Bundle (`dist/`): Entry `assets/index-C4VE7ZVb.js` 373,97 kB/gzip 124,83 kB; `keybrProgress-DngdMPc8.js` 120,12 kB/gzip 45,70 kB; `TrainerPage-Cj4E-7kD.js` 51,69 kB/gzip 15,48 kB; `StatisticsPage-nFaoPCJK.js` 17,76 kB/gzip 5,91 kB; weitere Routen-/Shared-Chunks 0,26–6,42 kB; `index.html` 3,36 kB; 10 Schriftdateien. `/` lädt im Produktions-Preview nur `index` + `HomePage` (376.618 Bytes); `/trainer` lädt zusätzlich Trainer-/Engine-Chunks (549.964 Bytes gesamt), `/statistik` zusätzlich nur den Statistik-Chunk (567.726 Bytes gesamt).

Browserprüfung Prompt 9 (Dev-Server + Produktions-Preview, Playwright, eigenes Profil, `localStorage.clear()`):
- **Ansagen Trainer:** Ruhezustand genau 1 Live-Region (`aria-live=polite`, `aria-atomic=true`): „Neue Lektion 1 ist bereit. Fokus auf e.“ Richtige Taste `e` ändert den Live-Text nicht. Falsche Taste `x`: sichtbarer Hinweis „Statt i kam x – nochmal.“ ohne `role`/`aria-live` mit wavy Unterstreichung, Ansage „Falsche Taste: Statt i kam x. Nochmal.“; `Ctrl+→` → `lektion-02.txt`, Ansage „Neue Lektion 2 ist bereit. Fokus auf e.“; `Esc` → gleiche Datei, 0 korrekt, Ansage „Lektion 2 neu gestartet. Fokus auf e.“; Lektionsabschluss (120 Zeichen) → sichtbares Ergebnis „Lektion 1 · geschafft“ (77 WPM, 100 %, 0 Fehler), Ansage einmal kombiniert „Lektion 1 geschafft: 77 WPM, 100 Prozent Genauigkeit, 0 Fehler. Neu freigeschaltet: H. Fokus auf h. Nächste Lektion 2 ist bereit.“; Ergebnis und Fingerhinweis ohne `role`/`aria-live`; weiterhin 1 Live-Region.
- **Eigener Text:** Textarea `aria-describedby=trainer-custom-message`, Zählung ohne `role=status`; ungültiger Text `🍬` → `aria-invalid=true`, `role=alert`-Fehlermeldung mit wavy Unterstreichung; Live-Text unverändert.
- **Tastatur/Theme:** Tab startet mit Skip-Link, geprüfte Stationen alle mit 2-px-Outline; Picker `role=dialog`, `aria-modal=true`, `aria-labelledby=picker-title`, 22 Karten, 1 `aria-pressed=true`; Skip-Link/Header/main/Footer `inert=true`; Fokus startet auf „Schließen“, `Shift+Tab` → letzte Karte, `Tab` → zurück zu „Schließen“; zweite Karte per Enter → Theme `catppuccin-latte` gespeichert, Picker zu, Fokus zurück auf „Theme wechseln“ (2-px-Outline), `inert` aufgehoben; Escape schließt und fokussiert zurück; mobiles Menü (390 × 844) gibt Fokus bei Escape und nach Picker-Schließen an den Menü-Button zurück.
- **Reduzierte Bewegung:** `emulateMedia({ reducedMotion: 'reduce' })`: `/ueber` `.typed-caret` `animation-name:none`, `0s`, Titel statisch; `/themes` kompakte und große `.td-caret` `none`; `/trainer` `.ch--current` `animation-name:none`; Picker-Overlay `animation-name:none`, `0s`.
- **Pause (Playwright-Uhr):** initial 0 Hinweise; nach 31 min 1 `.trainer-pause-hint` („Kurze Pause? Du übst seit 30 Minuten …“), kein Dialog, `main` nicht `inert`, Fokus bleibt `BODY`, Tippen funktioniert weiter; zentrale Ansage „Du übst seit 30 Minuten. Gönn dir eine kurze Pause …“; „Weiter üben“ per Tab fokussierbar (2-px-Outline), Enter schließt; nach 16 min kein Hinweis, nach weiteren 16 min erneut 1 Hinweis.
- **Fehlergrenze:** Blockierter Lazy-Chunk `LearnPage-*.js` bei `/lernen` → `.error-panel` mit `role=alert`, `aria-labelledby=error-title`, Titel „Diese Ansicht konnte nicht geladen werden.“, Text und Button „Neu laden“ (`tabIndex=0`); nach Aufheben der Blockade + „Neu laden“ → `/lernen` mit „Dein Lernpfad in vier Stufen“. Nur der absichtlich abgebrochene Netzwerk-Request erzeugt die erwartete Browser-Meldung `net::ERR_FAILED`, kein `pageerror`.
- **Routen/Konsole:** Alle 9 Routen normal geladen (Titel/`h1` korrekt, kein `.route-loading`, kein horizontaler Überlauf bei 1280 × 720), 0 Fehler, 0 Warnungen. Produktions-Preview bestätigt das Laden der Routen-Chunks erst bei Navigation.
- **Aufräumen:** Dev- und Preview-Server beendet (Port 3000 nicht erreichbar); keine temporären Dateien im Workspace.

**Geänderte/neue Dateien Prompt 9:** neu `src/lib/announcements.ts`, `src/lib/practicePause.ts`, `src/hooks/useLiveAnnouncer.ts`, `src/hooks/usePracticePause.ts`, `src/components/ErrorBoundary.tsx`, `src/components/trainer/TrainerPauseHint.tsx`, `tests/keybr/a11y.test.ts`, `docs/a11y-perf.md`; geändert `src/main.tsx`, `src/App.tsx`, `src/pages/LearnPage.tsx`, `src/components/Trainer.tsx`, `src/components/Header.tsx`, `ThemePicker.tsx`, `ThemePreview.tsx`, `TypingKeyboard.tsx`, `PixelField.tsx`, `src/components/trainer/useKeybrSession.ts`, `useProgressTransfer.ts`, `TrainerLesson.tsx`, `TrainerResult.tsx`, `TrainerFooter.tsx`, `TrainerModes.tsx`, `TrainerOverview.tsx`, `TrainerSettings.tsx`, `TrainerCustomPanel.tsx`, `src/styles.css`, `README.md`, `docs/status.md`. Keine neuen npm-Pakete, keine Commits, kein Push, kein Deploy.

## 14. Prompt 10 – Abschluss: Integration, vollständiger Testlauf, Bewertung

### 14.1 Prüferberichte (nur lesend)

- **Prüfer A – Keybr-Vollständigkeit:** [docs/final/keybr-check.md](final/keybr-check.md). Bestätigt alle als erledigt geführten Punkte aus `docs/keybr-diff.md` und `docs/keybr-ui-diff.md` im Code (E1–E10, Engine-Bausteine, Modi, Layouts, eigene Texte, Persistenz/Import, Statistik, Prompt-9-Maßnahmen). Kein neuer P0-/P1-Befund, kein Widerspruch bei umgesetzten Punkten. Offen wie dokumentiert: `dailyGoal`, `LearningRate`/Prognose, `wordlist`/`books`/`code`, Dead-Key-Kombinationen/IME, `TextInput.lines`, `Result.layout`/`textType`, `ResultGroups`, `Ngram1/2`, `TextDisplay`, F39-Rest. P2/P3-Hinweise: F15 nur teilweise geschlossen, Testzahl nicht unabhängig geprüft, Doku-Kleinigkeiten (F16/F17 noch als offen gelistet, Dateizahl 23 statt 25, doppelter Nachtrag in `keybr-diff.md`).
- **Prüfer B – Design und UX:** [docs/final/design-check.md](final/design-check.md). Bestätigt D1, D3–D15 und alle Kontrastpunkte P1-1 bis P3-3; 22 Paletten vollständig (je 21 Tokens, Stichproben unverändert), Korrekturen nur über `THEME_OVERRIDES`/abgeleitete Tokens, alle 22 frühen Hintergründe in `index.html` stimmen mit `THEMES[].colors.bg` überein. Niedrige Befunde: D16 (redundantes `aria-label` an `.typing-area`), D2 (Elevation fehlte auf `.trainer-custom`, `.trainer-import-preview`, `.stats-weak-list`). Prompt-9-Stile nutzen nur Theme-Tokens und passen ins Design.

### 14.2 Abschlusskorrekturen des Hauptagenten

1. **F15 geschlossen:** `confidenceFor` in `src/lib/trainerLogic.ts` zentralisiert; genutzt von Lernübersicht, `/methode` (`AlgorithmSection.tsx`) und Kapitelanzeige (`chapters.ts`); Erklärsatz auf die Fokuslogik abgestimmt; neuer Test in `tests/keybr/progress.test.ts` (Kapitelzählung mit `bestConfidence` vs. `confidence`).
2. **D16:** `aria-label="Übungstext"` an `.typing-area` entfernt (`role="group"`, `aria-roledescription="Übungstext"` bleiben).
3. **D2:** `box-shadow: var(--t-elevation)` für `.trainer-custom`, `.trainer-import-preview`, `.stats-weak-list` ergänzt.
4. **F39 teilweise:** `"license": "AGPL-3.0-only"` in `package.json`; Footer-Quellcode-/Lizenzlink und öffentliches Quellcodeangebot bleiben offen, weil Prompt 10 keine Veröffentlichung erlaubt und keine öffentliche Quellcode-URL existiert.
5. **Doku:** doppelter Nachtrag in `docs/keybr-diff.md` entfernt; Abschnitt 6.2 (25 Keybr-Dateien), Abschnitt 9 (F15–F17, F39, Prompt-3-Rest) und Abschnitt 3 (Hinweis zur historischen Statusspalte) aktualisiert; README-Zahlen (Tests, Entry-Größe, Lizenzfeld) aktualisiert.

### 14.3 Nachweis Prompt 10

| Prüfung | Ergebnis | Anmerkung |
| --- | --- | --- |
| `bun run typecheck` | Exit 0, keine Meldungen | `tsc --noEmit` |
| `bun test` | **180 bestanden, 0 fehlgeschlagen, 35.069 `expect()`-Aufrufe, 17 Dateien** | 2,05 s; +1 Test / +3 `expect()` durch F15-Test |
| `bun run build` | Exit 0, **118 Module, 1,60 s, keine Chunk-Warnung** | 16 JS-Chunks, 1 CSS-Datei, 10 Schriftdateien; `dist/` gesamt 830.681 Bytes |
| Browser-Rundgang (Dev-Server, Playwright, eigenes Profil) | bestanden, 0 `pageerror`/`console.error`/`console.warn` | 9 Routen, Trainer-Abläufe, Einstellungen, Export/Import, Layout-/Theme-Wechsel, Statistik leer/gefüllt, 390 px; Details in `docs/final-report.md` Abschnitt 3.3 |

Bundle (`dist/`): Entry `assets/index-DlDXHUWs.js` 374,01 kB (gzip 124,85 kB); `keybrProgress-DeeXHZC5.js` 120,12 kB (gzip 45,70 kB); `TrainerPage-XwcZTETa.js` 51,31 kB (gzip 15,41 kB); `StatisticsPage-CAp25FAz.js` 17,76 kB (gzip 5,92 kB); `MethodPage-DiEXlm9G.js` 6,52 kB (gzip 2,51 kB); `trainerLogic-aNPsOnLe.js` 0,47 kB (gzip 0,22 kB); CSS `index-BjIOj6rk.css` 76,77 kB (gzip 15,12 kB); `index.html` 3,36 kB (gzip 1,18 kB).

Browser-Rundgang Prompt 10 (Kurzfassung, Details im Abschlussbericht):
- **9 Routen:** `/`, `/lernen`, `/trainer`, `/methode`, `/themes`, `/ueber`, `/zahlen`, `/prinzipien`, `/statistik` mit korrektem Titel/`h1`, ohne `.route-loading`, ohne Überlauf, 0 Fehler/Warnungen.
- **Trainer:** Start mit 116 Zeichen und Ansage; Lektion abgeschlossen (284 WPM, 100 %, 0 Fehler, Folgelektion `lektion-02.txt`, 1 Ergebnis gespeichert); `Esc` (Neustart, Ansage, Ergebnis weg); `Ctrl+→` (neue Lektion); falsche Taste `x` (Hinweis + Ansage), `Backspace` (Hinweis zurück), richtige Taste (Cursor weiter; Recovered-Markierung wie Upstream); Schnellschutz „zu kurz oder zu schnell“ bei 6 ms/Zeichen bestätigt, gültiges Ergebnis bei 16 ms/Zeichen (230 WPM); Leertaste-Skip springt von Index 1 auf 4; eigener Text „Hallo Welt. Übung Straße!“ → „4 Wörter · 23 Zeichen“, Lektion `lektion-07.txt`, 5 korrekt.
- **Einstellungen/Layout:** 18 sichtbare Bedienelemente, 0 negativ; US-QWERTY-Wechsel auf unberührter Lektion → `data-layout="us-qwerty"`, keine Umlaute/ß, gespeichert; zurück auf DE → `de-qwertz`.
- **Export/Import:** Export `tipp10-lernprofil-2026-12-22.json` (1.791 Bytes; Format `tipp10-progress`, Version 2, 1 Ergebnis, 2 Lektionen, Bestwert 230, 22 Einstellungen); Import mit 2 Ergebnissen/3 Lektionen/240 WPM → Vorschau, Merge, Erfolgsmeldung „3 Lektionen, 2 Ergebnisse, Bestwert 240 WPM“, neue Lektion, gespeichert 3/2/240.
- **Statistik:** leer mit `.stats-empty`, 0 KPIs/Diagramme, Link `/trainer`; gefüllt mit 7 KPI-Karten, 2 Diagrammen (4 Punkte), 30 Buchstabenkarten, 2 Panels, kein Überlauf.
- **Themes:** `tokyo-night` dunkel → `T` → `vantablack`; Picker (22 Karten, 1 aktiv, Skip-Link/Header/`main`/Footer `inert`, Fokus im Dialog); Rosé Pine hell (`rgb(250,244,237)`, `color-scheme: light`, `theme-color #e1dbd5`), White hell, zurück Tokyo Night; `Escape` schließt und fokussiert „Theme wechseln“ (2-px-Outline); erster `Tab` auf `/` fokussiert den Skip-Link.
- **Mobil 390 × 844:** alle 9 Routen ohne Seiten-Überlauf (`scrollWidth 375 ≤ 390`, `main`-Überlauf 0; ein `.td-todo`-Span ragt innerhalb der geclippten Theme-Vorschau auf 423 px, ohne Seiten-Überlauf); mobiles Menü öffnet 5 Links, `Escape` schließt und fokussiert „Menü öffnen“; Trainer zeigt Gerätehinweis, Tastatur ausgeblendet, kein Überlauf.
- **Nicht geprüft:** keine Screenshots/visuelle Abnahme, kein echter Screenreader, kein zweiter Browser/kein echtes Mobilgerät, keine erneute Produktions-Preview (Build geprüft, Preview-Prüfung aus Prompt 9).

### 14.4 Offene P0-/P1-Punkte und Aufräumen

- **P0:** keine.
- **P1-Reste mit Begründung:** F9 nur `dailyGoal`/Tageswerte (Statistikseite deckt Tagesaktivität ab; neues Setting/UI/Export nötig, nicht Teil der Nutzer-Prompts); F10 Lernrate/Prognose (nicht Teil der Nutzer-Prompts, bewusst keine Prognose in der Statistik); F13 `wordlist`/`books`/`code` (keine Wortlistenauswahl gefordert, keine Buchinhalte, Syntax-Generatoren außerhalb des Auftrags); F39 Footer-Quellcode-/Lizenzlink und öffentliches Quellcodeangebot (keine Veröffentlichung in Prompt 10 erlaubt; keine öffentliche Quellcode-URL). Alle anderen P1 (F1, F2, F18) und F15 sind geschlossen.
- **Aufräumen:** `tmp-export.json`, `tmp-import.json` (Workspace) sowie `/tmp/tipp10-dev.log`, `/tmp/tipp10-dev.pid` gelöscht; keine Screenshots angelegt; Dev-Server beendet (Port 3000 nicht erreichbar); `git status` nur mit erwarteten Projektänderungen (keine Temp-Dateien; Altdateien der früheren Erweiterung weiterhin als gelöscht markiert); keine neuen npm-Pakete, kein Commit, kein Push, kein Deploy.
- **Abschluss:** `docs/final-report.md` liegt vor; `docs/status.md` steht auf **abgeschlossen**.

**Geänderte/neue Dateien Prompt 10:** neu `docs/final/keybr-check.md`, `docs/final/design-check.md`, `docs/final-report.md`; geändert `src/lib/trainerLogic.ts`, `src/lib/chapters.ts`, `src/components/AlgorithmSection.tsx`, `src/components/trainer/TrainerLesson.tsx`, `src/components/trainer/TrainerOverview.tsx`, `src/components/trainer/trainerHelpers.ts`, `src/styles.css`, `package.json`, `tests/keybr/progress.test.ts`, `README.md`, `docs/status.md`, `docs/keybr-diff.md`. Keine neuen npm-Pakete, keine Commits, kein Push, kein Deploy.
