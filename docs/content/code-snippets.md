# Code-Snippets (Schritt 4)

- **Datum:** 24.12.2026
- **Status:** in die App übernommen (Trainer-Modus „Code“), per dynamischem Import geladen.
- **Quelle:** alle Snippets selbst erstellt für dieses Projekt (Freebuff, 24.12.2026); keine fremden Vorlagen oder Kopien.
- **Lizenz:** AGPL-3.0-only (Projektlizenz), siehe `LICENSE`. Eigene Inhalte aus diesem Projekt stehen unter derselben Lizenz.
- **Maschinenlesbar:** `docs/content/code-snippets.json` (12 Snippets, je mit `id`, `language`, `title`, `text`, `source`, `license`); Quelle für `src/content/codeSnippets.ts`.
- **App-Einbindung:** `src/lib/practiceContent.ts` (`loadPracticeContent`), `src/lib/keybr/code.ts` (`CodeLesson`); Einbindung nur bei Bedarf als eigener Lazy-Chunk `codeSnippets-*.js`. Die Snippets werden auf beiden Layouts unverändert getippt. Ergebnisse fließen in die Buchstabenstatistik ein, Fokus und Freischalten pausieren (siehe `docs/roadmap-1.1.md`).
- **Sprachen:** JavaScript (4), Python (4), Shell (4).
- **Zeichensatz:** nur Zeichen, die laut `src/lib/layouts.ts` auf **Deutsch QWERTZ** und **US QWERTY** tippbar sind. Keine Zeilenumbrüche in den Snippets; `\n` ist in JavaScript/Python als zwei Zeichen (Backslash + `n`) im Text enthalten.
- **Länge:** 37–66 Zeichen je Snippet (Vorgabe ca. 30–120).

## Snippets

| ID | Sprache | Titel | Text |
| --- | --- | --- | --- |
| `js-summe` | JavaScript | Summe einer Liste | `function summe(liste) { return liste.reduce((a, b) => a + b, 0); }` |
| `js-objekt` | JavaScript | Objekt mit Liste | `const person = { name: "Ada", alter: 36, werte: [1, 2, 3] };` |
| `js-ziffern` | JavaScript | Ziffern aus einem Text filtern | `const zahl = parseInt(text.replace(/\D/g, ""), 10);` |
| `js-erste-zeile` | JavaScript | Erste Zeile eines Textes | `const erste = text.split("\n")[0].trim();` |
| `py-liste` | Python | Liste verdoppeln | `zahlen = [x * 2 for x in range(10)]; print(zahlen)` |
| `py-dict` | Python | Wörterbuch mit Liste | `daten = {"name": "Ada", "werte": [1, 2, 3]}; print(daten)` |
| `py-zeilenumbruch` | Python | Zeilenumbruch ausgeben | `text = "Hallo\nWelt"; print(text.upper())` |
| `py-summe` | Python | Summe einer Liste | `werte = [3, 1, 4]; summe = sum(werte); print(summe)` |
| `sh-schleife` | Shell | Zeilenzahl je Textdatei | `for datei in *.txt; do wc -l "$datei"; done` |
| `sh-test` | Shell | Datei prüfen | `if [ -f "notiz.txt" ]; then echo "gefunden"; fi` |
| `sh-find` | Shell | Zeilenzahl aller TypeScript-Dateien | `find . -name "*.ts" -exec wc -l {} \;` |
| `sh-pipe` | Shell | Treffer in einer Datei suchen | `grep -n "Tagesziel" README.md \| head -5` |

## Sonderzeichen und Modifier

- Auf **Deutsch QWERTZ** liegen `{`, `[`, `]`, `}` und `\` auf AltGr-Ebene: `{` = AltGr+7, `[` = AltGr+8, `]` = AltGr+9, `}` = AltGr+0, `\` = AltGr+ß. `|` = AltGr+<. Diese Zeichen werden vom Trainer über `keyForChar`/`altGrNeeded` dem richtigen Finger und Hinweis zugeordnet.
- Auf **US QWERTY** sind `[`, `]`, `\` direkt tippbar, `{`, `}`, `|` mit Shift.
- Bewusst **nicht** verwendet: Backtick `` ` `` (auf DE nur über tote Taste), Zirkumflex `^` (auf DE tote Taste), Tilde `~`, Umlaute `äöü`, `ß` und `€` (nicht auf US QWERTY bzw. auf DE nur mit Sondertaste). `|` ist auf beiden Layouts tippbar (DE AltGr+<, US Shift+\) und kommt nur in `sh-pipe` vor.

## Prüfung

Die Zeichenabdeckung wurde per Skript gegen `layoutCodePoints('de-qwertz')` und `layoutCodePoints('us-qwerty')` aus `src/lib/layouts.ts` geprüft: Jedes Zeichen aller 12 Snippets ist in beiden Mengen enthalten. Zusätzlich sind alle Snippets einzeilig und ohne Tabulator.
