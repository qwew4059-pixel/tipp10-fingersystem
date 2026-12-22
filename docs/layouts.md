# Tastaturlayouts und Fingerzuordnung

- **Datum:** 21.12.2026
- **Modell:** `src/lib/layouts.ts` (`KEYBOARD_LAYOUTS`, `getKeyboardLayout`, `layoutCodePoints`, `keyForChar`, `fingerForChar`, `shiftNeeded`, `altGrNeeded`)
- **Standard:** `de-qwertz` (Deutsch QWERTZ); zweites Layout: `us-qwerty` (US QWERTY)
- **Einstellung:** `keyboardLayout` in `KeybrSettings` (Standard `de-qwertz`, tolerant beim Laden, streng beim Import); ein Wechsel gilt bei berührten Lektionen ab der nächsten Lektion, unberührte Lektionen werden sofort neu geladen.

## Quellen und Regeln

- Die Tastendaten orientieren sich an den Keybr-Layouts `de_de` und `en_us` (Commit `05a37bc5265f65ff538c59c613db29442f345d51`) sowie an der üblichen Zehn-Finger-Zuordnung (Grundreihe ASDF / JKLÖ bzw. ASDF / JKL;, Zeigefinger für die mittleren Spalten, kleiner Finger für die Außenspalten).
- Jede Taste hat `id`, `row`, Zeichen ohne Shift (`unshifted`), Zeichen mit Shift (`shifted`), optionale AltGr-Ebenen (`altGr`, `altGrShift`), `finger`, `hand`, optional `wide`, `label` und `dead`.
- **Fingerzonen:** 0 linker kleiner Finger, 1 linker Ringfinger, 2 linker Mittelfinger, 3 linker Zeigefinger, 4 rechter Zeigefinger, 5 rechter Mittelfinger, 6 rechter Ringfinger, 7 rechter kleiner Finger, 8 Daumen (Leertaste, Hand `both`). Die Hand wird aus der Fingerzone abgeleitet und steht zusätzlich an jeder Taste.
- **Zehn-Finger-Zuordnung:** Die Grundreihe ist die Ruheposition; Zahl- und Oberreihe werden fingerweise nach oben, die Unterreihe nach unten geführt. QWERTZ und QWERTY tauschen Y und Z (DE: Z oben rechts am linken Zeigefinger, Y unten links am linken kleinen Finger; US umgekehrt).
- **Tote Tasten:** Auf DE sind `^` (ohne Shift) und `´` (ohne Shift) tote Tasten. Sie werden auf der Tastatur angezeigt und für die Tastenfindung erkannt, ihr unshifted-Zeichen ist aber nicht Teil der tippbaren Code-Punkte. `°` (Shift+^), `` ` `` (Shift+´) und die AltGr-Zeichen sind tippbar; Dead-Key-Kombinationen bleiben wie in Prompt 4 offen.
- **Gewichte für die Engine:** Grundreihe 1, Zahl- und Oberreihe 2, Unterreihe und Leertaste 1000. Die deutschen Code-Punkte und Gewichte entsprechen dem bisherigen `germanCodePoints()`. Die frühere Kompatibilitätsdatei `layout-de.ts` mit `DE_DE_ROWS` wurde in Prompt 8 entfernt, weil sie nirgends mehr verwendet wurde; `src/lib/layouts.ts` ist die einzige Quelle der Layoutdaten.
- **Sprache getrennt vom Layout:** `DE_LANGUAGE`, `DE_ALPHABET`, `germanModel()` und `WORDS_DE` bleiben deutsch. Das Layout bestimmt über `layoutCodePoints(...)` die erlaubten Zeichen der Lektion. Auf US fehlen ä, ö, ü, ß (und ẞ): geführte Lektionen nutzen 26 Buchstaben und filtern Wörter ohne Umlaute/ß; eigene Texte werden mit `filterText`/`expand` angepasst (ü → u, ß → ss), sodass keine nicht tippbaren Zeichen im Übungstext bleiben.

## Fingerzonen

| Index | Finger | Hand |
| --- | --- | --- |
| 0 | linker kleiner Finger | links |
| 1 | linker Ringfinger | links |
| 2 | linker Mittelfinger | links |
| 3 | linker Zeigefinger | links |
| 4 | rechter Zeigefinger | rechts |
| 5 | rechter Mittelfinger | rechts |
| 6 | rechter Ringfinger | rechts |
| 7 | rechter kleiner Finger | rechts |
| 8 | Daumen | beide |

## Tastendaten

### Deutsch QWERTZ (`de-qwertz`)

| Reihe | Key-ID | ohne Shift | mit Shift | AltGr | Shift+AltGr | Finger | Hand |
| --- | --- | --- | --- | --- | --- | --- | --- |
| number | `de-num-0` | ^ | ° | – | – | linker kleiner Finger | links |
| number | `de-num-1` | 1 | ! | – | – | linker kleiner Finger | links |
| number | `de-num-2` | 2 | " | ² | – | linker Ringfinger | links |
| number | `de-num-3` | 3 | § | ³ | – | linker Mittelfinger | links |
| number | `de-num-4` | 4 | $ | – | – | linker Zeigefinger | links |
| number | `de-num-5` | 5 | % | – | – | linker Zeigefinger | links |
| number | `de-num-6` | 6 | & | – | – | rechter Zeigefinger | rechts |
| number | `de-num-7` | 7 | / | { | – | rechter Zeigefinger | rechts |
| number | `de-num-8` | 8 | ( | [ | – | rechter Mittelfinger | rechts |
| number | `de-num-9` | 9 | ) | ] | – | rechter Ringfinger | rechts |
| number | `de-num-10` | 0 | = | } | – | rechter kleiner Finger | rechts |
| number | `de-num-11` | ß | ? | \\ | ẞ | rechter kleiner Finger | rechts |
| number | `de-num-12` | ´ | ` | – | – | rechter kleiner Finger | rechts |
| top | `de-top-0` | q | Q | @ | – | linker kleiner Finger | links |
| top | `de-top-1` | w | W | – | – | linker Ringfinger | links |
| top | `de-top-2` | e | E | € | – | linker Mittelfinger | links |
| top | `de-top-3` | r | R | – | – | linker Zeigefinger | links |
| top | `de-top-4` | t | T | – | – | linker Zeigefinger | links |
| top | `de-top-5` | z | Z | – | – | rechter Zeigefinger | rechts |
| top | `de-top-6` | u | U | – | – | rechter Zeigefinger | rechts |
| top | `de-top-7` | i | I | – | – | rechter Mittelfinger | rechts |
| top | `de-top-8` | o | O | – | – | rechter Ringfinger | rechts |
| top | `de-top-9` | p | P | – | – | rechter kleiner Finger | rechts |
| top | `de-top-10` | ü | Ü | – | – | rechter kleiner Finger | rechts |
| top | `de-top-11` | + | * | ~ | – | rechter kleiner Finger | rechts |
| home | `de-home-0` | a | A | – | – | linker kleiner Finger | links |
| home | `de-home-1` | s | S | – | – | linker Ringfinger | links |
| home | `de-home-2` | d | D | – | – | linker Mittelfinger | links |
| home | `de-home-3` | f | F | – | – | linker Zeigefinger | links |
| home | `de-home-4` | g | G | – | – | linker Zeigefinger | links |
| home | `de-home-5` | h | H | – | – | rechter Zeigefinger | rechts |
| home | `de-home-6` | j | J | – | – | rechter Zeigefinger | rechts |
| home | `de-home-7` | k | K | – | – | rechter Mittelfinger | rechts |
| home | `de-home-8` | l | L | – | – | rechter Ringfinger | rechts |
| home | `de-home-9` | ö | Ö | – | – | rechter kleiner Finger | rechts |
| home | `de-home-10` | ä | Ä | – | – | rechter kleiner Finger | rechts |
| home | `de-home-11` | # | ' | – | – | rechter kleiner Finger | rechts |
| bottom | `de-bottom-0` | < | > | \| | – | linker kleiner Finger | links |
| bottom | `de-bottom-1` | y | Y | – | – | linker kleiner Finger | links |
| bottom | `de-bottom-2` | x | X | – | – | linker Ringfinger | links |
| bottom | `de-bottom-3` | c | C | – | – | linker Mittelfinger | links |
| bottom | `de-bottom-4` | v | V | – | – | linker Zeigefinger | links |
| bottom | `de-bottom-5` | b | B | – | – | linker Zeigefinger | links |
| bottom | `de-bottom-6` | n | N | – | – | rechter Zeigefinger | rechts |
| bottom | `de-bottom-7` | m | M | µ | – | rechter Zeigefinger | rechts |
| bottom | `de-bottom-8` | , | ; | – | – | rechter Mittelfinger | rechts |
| bottom | `de-bottom-9` | . | : | – | – | rechter Ringfinger | rechts |
| bottom | `de-bottom-10` | - | _ | – | – | rechter kleiner Finger | rechts |
| space | `space` | Leertaste | – | – | – | Daumen | beide |

Code-Punkte: 108; Gewichte: Grundreihe 1, Zahl-/Oberreihe 2, Unterreihe/Leertaste 1000.

### US QWERTY (`us-qwerty`)

| Reihe | Key-ID | ohne Shift | mit Shift | AltGr | Shift+AltGr | Finger | Hand |
| --- | --- | --- | --- | --- | --- | --- | --- |
| number | `us-num-0` | ` | ~ | – | – | linker kleiner Finger | links |
| number | `us-num-1` | 1 | ! | – | – | linker kleiner Finger | links |
| number | `us-num-2` | 2 | @ | – | – | linker Ringfinger | links |
| number | `us-num-3` | 3 | # | – | – | linker Mittelfinger | links |
| number | `us-num-4` | 4 | $ | – | – | linker Zeigefinger | links |
| number | `us-num-5` | 5 | % | – | – | linker Zeigefinger | links |
| number | `us-num-6` | 6 | ^ | – | – | rechter Zeigefinger | rechts |
| number | `us-num-7` | 7 | & | – | – | rechter Zeigefinger | rechts |
| number | `us-num-8` | 8 | * | – | – | rechter Mittelfinger | rechts |
| number | `us-num-9` | 9 | ( | – | – | rechter Ringfinger | rechts |
| number | `us-num-10` | 0 | ) | – | – | rechter kleiner Finger | rechts |
| number | `us-num-11` | - | _ | – | – | rechter kleiner Finger | rechts |
| number | `us-num-12` | = | + | – | – | rechter kleiner Finger | rechts |
| top | `us-top-0` | q | Q | – | – | linker kleiner Finger | links |
| top | `us-top-1` | w | W | – | – | linker Ringfinger | links |
| top | `us-top-2` | e | E | – | – | linker Mittelfinger | links |
| top | `us-top-3` | r | R | – | – | linker Zeigefinger | links |
| top | `us-top-4` | t | T | – | – | linker Zeigefinger | links |
| top | `us-top-5` | y | Y | – | – | rechter Zeigefinger | rechts |
| top | `us-top-6` | u | U | – | – | rechter Zeigefinger | rechts |
| top | `us-top-7` | i | I | – | – | rechter Mittelfinger | rechts |
| top | `us-top-8` | o | O | – | – | rechter Ringfinger | rechts |
| top | `us-top-9` | p | P | – | – | rechter kleiner Finger | rechts |
| top | `us-top-10` | [ | { | – | – | rechter kleiner Finger | rechts |
| top | `us-top-11` | ] | } | – | – | rechter kleiner Finger | rechts |
| top | `us-top-12` | \\ | \| | – | – | rechter kleiner Finger | rechts |
| home | `us-home-0` | a | A | – | – | linker kleiner Finger | links |
| home | `us-home-1` | s | S | – | – | linker Ringfinger | links |
| home | `us-home-2` | d | D | – | – | linker Mittelfinger | links |
| home | `us-home-3` | f | F | – | – | linker Zeigefinger | links |
| home | `us-home-4` | g | G | – | – | linker Zeigefinger | links |
| home | `us-home-5` | h | H | – | – | rechter Zeigefinger | rechts |
| home | `us-home-6` | j | J | – | – | rechter Zeigefinger | rechts |
| home | `us-home-7` | k | K | – | – | rechter Mittelfinger | rechts |
| home | `us-home-8` | l | L | – | – | rechter Ringfinger | rechts |
| home | `us-home-9` | ; | : | – | – | rechter kleiner Finger | rechts |
| home | `us-home-10` | ' | " | – | – | rechter kleiner Finger | rechts |
| bottom | `us-bottom-0` | z | Z | – | – | linker kleiner Finger | links |
| bottom | `us-bottom-1` | x | X | – | – | linker Ringfinger | links |
| bottom | `us-bottom-2` | c | C | – | – | linker Mittelfinger | links |
| bottom | `us-bottom-3` | v | V | – | – | linker Zeigefinger | links |
| bottom | `us-bottom-4` | b | B | – | – | linker Zeigefinger | links |
| bottom | `us-bottom-5` | n | N | – | – | rechter Zeigefinger | rechts |
| bottom | `us-bottom-6` | m | M | – | – | rechter Zeigefinger | rechts |
| bottom | `us-bottom-7` | , | < | – | – | rechter Mittelfinger | rechts |
| bottom | `us-bottom-8` | . | > | – | – | rechter Ringfinger | rechts |
| bottom | `us-bottom-9` | / | ? | – | – | rechter kleiner Finger | rechts |
| space | `space` | Leertaste | – | – | – | Daumen | beide |

Code-Punkte: 95; Gewichte: Grundreihe 1, Zahl-/Oberreihe 2, Unterreihe/Leertaste 1000.

