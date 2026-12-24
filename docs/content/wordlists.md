# Deutsche Wortlisten (Schritt 4)

- **Datum:** 24.12.2026
- **Status:** in die App übernommen (Trainer-Modus „Wortliste“), per dynamischem Import geladen.
- **Daten:** [`docs/content/wordlists.json`](wordlists.json) (Quelle für `src/content/wordlists.ts`)
- **App-Einbindung:** `src/lib/practiceContent.ts` (`loadPracticeContent`), `src/lib/keybr/wordlist.ts` (`WordListLesson`); Einbindung nur bei Bedarf als eigener Lazy-Chunk `wordlists-*.js`. Auf US QWERTY werden Umlaute/ß wie bei „Eigener Text“ layoutgerecht ersetzt (`ä→a`, `ö→o`, `ü→u`, `ß→ss`, Großschreibung analog); die Inhalte bleiben unverändert. Ergebnisse fließen in die Buchstabenstatistik ein, Fokus und Freischalten pausieren (siehe `docs/roadmap-1.1.md`).
- **Urheber:** TIPP10 Fingersystem-Trainer / Freebuff (Projekt)
- **Lizenz:** AGPL-3.0-only (eigene Inhalte des Projekts, kompatibel mit der Repo-Lizenz)

## Provenienz

Beide Listen sind vollständig selbst erstellt: Wörter und Sätze wurden für dieses Projekt ausgewählt bzw. geschrieben. Es wurden **keine** fremden Wortlisten, Frequenzlisten, Korpora, Wörterbücher oder Buchtexte kopiert oder als Quelle verwendet. Deshalb gibt es keine drittseitigen Urheber- oder Lizenzansprüche; bei Zweifeln an einer Übernahme wurde der Eintrag weggelassen.

## Listen

### 1. `alltag-woerter` – Häufige Wörter

- **Art:** einzelne Wörter (beim Üben mit Leerzeichen zu verbinden).
- **Umfang:** 317 Einträge (Grundwortschatz aus Artikeln, Pronomen, Präpositionen, Konjunktionen, Hilfs- und Vollverben, Nomen, Adjektiven und Adverbien).
- **Rechtschreibung:** Nomen groß, alle übrigen Wörter klein; keine Duplikate (auch nicht in unterschiedlicher Groß-/Kleinschreibung).
- **Quelle:** eigene Zusammenstellung.
- **Lizenz:** AGPL-3.0-only.
- **Datum:** 24.12.2026.

### 2. `satzzeichen-grossschreibung` – Satzzeichen und Großschreibung

- **Art:** kurze Sätze und Fragen (jeweils eine Lektion von ca. 30–120 Zeichen).
- **Umfang:** 30 Einträge.
- **Inhalt:** Großschreibung am Satzanfang und bei Nomen, Umlaute/Großumlaute (Ä, Ö, Ü), ß, Komma, Punkt, Fragezeichen, Ausrufezeichen, Doppelpunkt und Semikolon.
- **Quelle:** eigene, für dieses Projekt geschriebene Sätze.
- **Lizenz:** AGPL-3.0-only.
- **Datum:** 24.12.2026.

## Zeichensatz

Alle Einträge enthalten nur Zeichen, die auf deutscher QWERTZ-Tastatur direkt oder mit Shift tippbar sind:

- Buchstaben: `a–z`, `ä`, `ö`, `ü`, `ß` sowie Großbuchstaben (`A–Z`, `Ä`, `Ö`, `Ü`),
- Leerzeichen,
- Satzzeichen: `.` `,` `?` `!` `:` `;`.

Nicht verwendet werden: Ziffern, Apostroph, Anführungszeichen, Klammern, Schrägstrich, Backslash, geschweifte oder eckige Klammern, Tabulator, Zeilenumbrüche und tote Tasten (`^`, `´`).

## Hinweise für die Einbindung

- Die Daten sind nach Listen getrennt (`id`, `title`, `description`, `source`, `license`, `author`, `createdAt`, `items`); Quelle und Lizenz stehen je Liste im JSON.
- Die Sätze sind eigenständige Lektionen; bei Bedarf können sie mit Leerzeichen verkettet werden. Die Wortliste eignet sich zum Mischen oder für feste Wortfolgen.
- Für das US-Layout müssen Umlaute/ß wie beim Modus „Eigener Text“ angepasst werden (`ä→a`, `ö→o`, `ü→u`, `ß→ss`); die Quelle bleibt dieselbe.
- Keine Buchtexte, keine fremden Inhalte, keine weitere Lizenzdatei nötig.
