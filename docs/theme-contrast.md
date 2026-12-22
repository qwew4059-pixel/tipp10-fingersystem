# Theme- und Kontrastprüfung (Prompt 7)

- **Datum:** 21.12.2026
- **Umfang:** Subagent 2 (Themes und Kontrast), nur lesend. Geprüft wurden `src/themes.ts`, `index.html`, `src/main.tsx`, `src/styles.css` und die theme-nahen Komponenten (`ThemePicker.tsx`, `ThemeShowcase.tsx`, `ThemePreview.tsx`, `Trainer.tsx`, `Header.tsx`, `Footer.tsx`, `StatisticsPage.tsx`, `StatisticsCharts.tsx`). Keine Dateien durch den Subagent geändert.
- **Ergebnis:** Alle 22 Themes sind vorhanden (17 dunkel, 5 hell). Handlungsfelder: Fehlertexte auf dunklen Themes, Rosé Pine als helles Theme mit zu schwachem Akzent, gedämpfte Texte in sechs Themes, Brand-Text in fünf weiteren Themes, interaktive Borders sowie frühe Theme-Initialisierung in `index.html`.

## 1. Methode

- Berechnung nach **WCAG 2.x** mit relativer Luminanz (`sRGB`, Kanalwerte 0–255, Schwellenwert 0,03928, Gamma 2,4), Kontrastverhältnis `(L1 + 0,05) / (L2 + 0,05)`.
- **Schwellen:** 4,5:1 für normalen Text; 3:1 für großen Text (ab 24 px bzw. 18,66 px fett) sowie für Icons, Fokusindikatoren und UI-Grenzen; 3:1 für den Fokusring gegen die angrenzende Fläche.
- **Geprüfte Hintergründe:** `--t-bg`, `--t-bg-deep`, `--t-surface`, `--t-surface-2`. Die Tabellenwerte sind das **Minimum über diese vier Flächen**.
- **Alpha-Mischung:** `--t-brand-soft` (`#rrggbb1f`, etwa 12,2 % Deckung) und `--t-danger-soft` (`rgba(..., 0.14)` dunkel bzw. `rgba(..., 0.12)` hell) wurden vor der Kontrastberechnung über die jeweilige Fläche komponiert.
- **Fehlerfarbe:** `--t-danger` steht in `styles.css`: `#f7768e` als Default für dunkle Themes, `#b3261e` für die fünf hellen Themes (`[data-theme='rose-pine']`, `catppuccin-latte`, `flexoki-light`, `lupine`, `white`).
- **Erfolgsfarbe:** Es gibt kein `--t-success`. `.trainer-data-message--success` nutzt `--t-text-secondary` (Minimum 5,40:1 in Rosé Pine, sonst höher), `.result-icon--pass` nutzt `--t-brand` auf `--t-brand-soft`.
- **Textauswahl:** `--t-text` auf `--t-selection` liegt in allen 22 Themes mindestens bei 4,70:1 (Rosé Pine); alle Auswahlwerte bestehen 4,5:1.
- **Grenze:** Reine Kontrastmathematik, kein Rendering- oder Screenshot-Test; Sichtbarkeit im Browser prüft der Hauptagent.

## 2. Übersicht aller 22 Themes

Spalten: `Text` = `--t-text`, `Muted` = `--t-text-muted`, `Brand` = `--t-brand`, `Ink/Brand` = `--t-brand-ink` auf `--t-brand`, `Danger` = `--t-danger`, `Danger-Soft` = `--t-danger` auf `--t-danger-soft`, `Border` = `--t-border-strong`. Alle Werte sind Minima über `bg`, `bgDeep`, `surface`, `surface2` und auf zwei Nachkommastellen gerundet.

| Theme | ID | Modus | `color-scheme` | `--t-bg` | Text | Muted | Brand | Ink/Brand | Danger | Danger-Soft | Border | Bewertung |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Catppuccin | `catppuccin` | dunkel | dark | `#1e1e2e` | 8,69 | **4,45** | 5,97 | 9,18 | 4,75 | **3,85** | **1,88** | Muted auf `surface2` knapp unter 4,5; Fehler auf Soft/Border schwach |
| Catppuccin Latte | `catppuccin-latte` | hell | light | `#eff1f5` | 6,29 | 4,92 | **3,87** | 4,91 | 5,14 | 4,28 | **1,70** | Brand-Text auf bg/bgDeep/surface2 unter 4,5; Border < 3 |
| Ethereal | `ethereal` | dunkel | dark | `#060b1e` | 11,87 | 7,35 | 4,91 | 5,59 | 6,42 | 5,23 | 4,25 | Gut |
| Everforest | `everforest` | dunkel | dark | `#2d353b` | 6,40 | **3,33** | 4,98 | 8,90 | **4,09** | **3,39** | **1,35** | Muted überall < 4,5; Danger auf Flächen/Soft zu schwach |
| Flexoki Light | `flexoki-light` | hell | light | `#fffcf0` | 16,63 | 6,59 | 5,68 | 6,54 | 5,68 | 4,70 | **1,79** | Kontraste gut, Border < 3 |
| Gruvbox | `gruvbox` | dunkel | dark | `#282828` | 6,42 | **4,17** | 4,67 | 7,79 | **4,38** | **3,57** | **1,78** | Muted auf `surface2`, Danger auf `surface2`/Soft schwach |
| Hackerman | `hackerman` | dunkel | dark | `#0b0c16` | 15,78 | 8,21 | 13,60 | 14,94 | 6,65 | 5,40 | **1,44** | Kontraste gut, Border < 3 |
| Kanagawa | `kanagawa` | dunkel | dark | `#1f1f28` | 8,93 | 5,16 | 8,93 | 13,33 | 4,90 | **4,01** | **1,77** | Danger-Soft auf `surface`/`surface2` < 4,5 |
| Last Horizon | `last-horizon` | dunkel | dark | `#0c0b0c` | 19,07 | 8,06 | 7,29 | 7,18 | 7,43 | 6,21 | **2,45** | Gut, Border knapp < 3 |
| Lumon | `lumon` | dunkel | dark | `#16242d` | 13,47 | 7,43 | 7,79 | 10,73 | 5,31 | **4,34** | **1,48** | Danger-Soft auf `surface2` < 4,5 |
| Lupine | `lupine` | hell | light | `#fafafa` | 17,78 | 7,74 | **4,28** | 5,05 | 5,53 | 4,58 | **2,27** | Brand auf bgDeep/surface2 knapp < 4,5 |
| Matte Black | `matte-black` | dunkel | dark | `#121212` | 13,86 | 4,83 | 6,54 | 7,59 | 6,30 | 5,06 | **1,32** | Kontraste gut, Border < 3 |
| Miasma | `miasma` | dunkel | dark | `#222` | 7,74 | **4,12** | **3,39** | 4,69 | 5,28 | **4,24** | **2,43** | Muted und Brand-Text auf Flächen < 4,5 |
| Nord | `nord` | dunkel | dark | `#2e3440` | 7,45 | **4,15** | **3,74** | 7,18 | **3,80** | **3,18** | **1,36** | Muted, Brand-Text, Danger auf Flächen/Soft zu schwach |
| Osaka Jade | `osaka-jade` | dunkel | dark | `#111c18` | 10,37 | **4,31** | **3,53** | 5,37 | 4,80 | **3,95** | **2,12** | Muted auf `surface2`, Brand-Text auf Flächen, Danger-Soft schwach |
| Retro 82 | `retro-82` | dunkel | dark | `#05182e` | 11,65 | 7,06 | 8,09 | 10,07 | 5,87 | 4,86 | **2,57** | Gut, Border knapp < 3 |
| Ristretto | `ristretto` | dunkel | dark | `#2c2525` | 9,35 | 5,11 | 5,40 | 8,15 | 4,84 | **3,88** | **2,41** | Danger-Soft auf `surface`/`surface2` < 4,5 |
| Rosé Pine | `rose-pine` | hell | light | `#faf4ed` | 5,93 | 4,68 | **2,79** | **3,42** | 5,33 | 4,43 | **1,32** | Brand/Fokus/Ink auf Brand deutlich zu schwach |
| Solitude | `solitude` | dunkel | dark | `#101315` | 11,56 | 5,59 | 4,70 | 4,88 | 7,05 | 5,79 | **2,24** | Gut, Border < 3 |
| Tokyo Night | `tokyo-night` | dunkel | dark | `#1a1b26` | 9,02 | 4,83 | 7,97 | 10,58 | 5,51 | **4,43** | **1,63** | Danger-Soft auf `surface2` knapp < 4,5 |
| Vantablack | `vantablack` | dunkel | dark | `#000` | 17,40 | 7,32 | 5,24 | 5,83 | 6,58 | 5,31 | 4,05 | Gut |
| White | `white` | hell | light | `#fff` | 19,26 | 8,13 | 4,68 | 5,10 | 6,00 | 4,94 | **1,67** | Kontraste gut, Border < 3 |

**Farbpaletten:** `THEMES` enthält weiterhin alle 22 Themes mit je 21 Tokens. `buildThemeCss()` erzeugt für jedes Theme die Variablen und `color-scheme:light` bzw. `dark` korrekt aus `theme.light`. Aufteilung: hell = `catppuccin-latte`, `flexoki-light`, `lupine`, `rose-pine`, `white`; alle übrigen 17 sind dunkel.

## 3. Befunde (priorisiert)

### P1 – direkt sichtbare Kontrastfehler

#### P1-1: Weiße Fehlertaste auf `--t-danger` in allen 17 dunklen Themes
- **Ort:** `src/styles.css` `.key--wrong` und `.key--wide.key--wrong`: `color: #fff; background: var(--t-danger);`.
- **Wert:** In allen dunklen Themes ist `--t-danger` `#f7768e`. Kontrast `#fff` auf `#f7768e`: **2,65:1** (17 Themes). Text auf Tastaturtasten ist normaler Text – 4,5:1 erforderlich.
- **Vorschlag:** `color: var(--t-brand-ink);` einsetzen. Damit: dunkle Themes `#0c0e10` auf `#f7768e` = **7,31:1**; helle Themes `#fff` auf `#b3261e` = **6,54:1**. `.key--wrong .key-shift` erbt die Farbe und ist ebenfalls korrigiert.
- **Begründung:** Nutzt vorhandenes semantisches Token, keine neue Farbe, behebt alle 17 Themes.

#### P1-2: Rosé Pine – Akzent, Fokus, Button-Ink und Erfolgs-Icon zu schwach
- **Ort:** `--t-brand` `#56949f`, `--t-brand-ink` `#fff` in `themes.ts`; betroffen `:focus-visible`, `.btn--primary`, `.hero-callout-link:hover`, `.ch--current`, `.key--expected`, `.result-icon--pass`, `.theme-card-active`, `.theme-list-button--selected`.
- **Werte:** `--t-brand` auf `--t-bg` **3,14:1**, `--t-surface` **3,30:1**, `--t-bg-deep`/`--t-surface-2` **2,79:1** → Text auf Flächen < 4,5:1; Fokusring auf bgDeep/surface2 < 3:1. `--t-brand-ink` `#fff` auf `--t-brand` **3,42:1** → `.btn--primary`, `.ch--current`, `.key--expected`, `.td-cur`, `.td-key--active` betroffen. `.result-icon--pass`: `--t-brand` auf `--t-brand-soft` über `--t-bg` **2,78:1**. `.hero-callout-link:hover`: `--t-bg` auf `--t-brand` **3,14:1**.
- **Vorschlag (Palette erhalten):** Abgeleitete Tokens:
  - `[data-theme='rose-pine']`: `--t-brand-text: #2f5157` (vorhandener `fieldCrest`), `--t-focus-ring: #2f5157`, `--t-brand-ink: #0c0e10`.
  - Kontraste `#2f5157`: bg **7,89**, bgDeep **7,03**, surface **8,30**, surface2 **7,03**; `#0c0e10` auf `#56949f` **5,65:1**; `#fff` auf `#2f5157` **8,62:1**.
  - `.hero-callout-link:hover` auf `color: var(--t-brand-ink)` umstellen.
- **Alternative:** `--t-brand` für Rosé Pine auf `#2f5157` setzen und `brandInk` `#fff` lassen (8,62:1); `#43737c` reicht nicht ganz (4,30:1 auf bgDeep/surface2).
- **Begründung:** Rosé Pine ist das einzige helle Theme mit Fokusring < 3:1 und das einzige Theme mit `brandInk` < 4,5:1. Die abgeleitete Variante lässt die sichtbare Palette unverändert.

#### P1-3: `.ch--wrong` – Fehlertext auf `--t-danger-soft` zu schwach
- **Ort:** `src/styles.css` `.ch--wrong` (`color: var(--t-danger); background: var(--t-danger-soft); text-decoration: underline wavy var(--t-danger)`).
- **Werte auf tatsächlichem Trainer-Hintergrund `--t-bg`:** Everforest **3,84:1**, Gruvbox **4,46:1**, Nord **3,84:1** (< 4,5). Auf `--t-surface`/`--t-surface-2` fallen zusätzlich Catppuccin (4,38/3,85), Kanagawa (4,01), Lumon (4,34), Miasma (4,24), Osaka Jade (3,95), Ristretto (3,88/4,20), Tokyo Night (4,43) aus.
- **Vorschlag:** `.ch--wrong { color: var(--t-text); }`; `--t-danger-soft` und gewellte Unterstreichung als Fehlersignal beibehalten. `--t-text` auf `--t-danger-soft` hat über alle 22 Themes/Flächen ein Minimum von **4,92:1** (Rosé Pine).
- **Begründung:** Rote Fläche und Unterstreichung bleiben sichtbar; Text wird lesbar. Keine Palettenänderung nötig.

#### P1-4: Everforest – `textMuted` und `danger` auf Flächen zu schwach
- **Ort:** `themes.ts` Everforest `textMuted: '#918f84'`; `styles.css` Default `--t-danger: #f7768e`.
- **Werte:** `textMuted`: bg **3,84**, bgDeep 4,65, surface **3,58**, surface2 **3,33**. `danger` auf Flächen: surface **4,40**, surface2 **4,09** (< 4,5); danger auf danger-soft: bg 3,84, surface 3,61, surface2 3,39.
- **Vorschlag:** Everforest `textMuted` auf `#b0aea3` anheben → bg **5,60**, bgDeep **6,78**, surface **5,22**, surface2 **4,86**. Everforest-Override `[data-theme='everforest'] { --t-danger: #ff8a9e; }` → bg **5,57**, bgDeep **6,74**, surface **5,20**, surface2 **4,83**; Danger-Soft optional `rgba(255, 138, 158, 0.14)`.
- **Begründung:** Everforest ist das einzige Theme, in dem gedämpfter Text auf allen drei Hauptflächen und Fehlertext auf normalen Flächen unter 4,5:1 liegen.

### P2 – wichtige Korrekturen für Text, Fokus, Fehler und frühe Darstellung

#### P2-1: Brand-Text auf normalen Flächen in fünf weiteren Themes
- **Ort:** `color: var(--t-brand)` in `styles.css` (u. a. `.section-link:hover`, `.hero-callout-link`, `.figure-link`, `.figure-icon`, `.algo-card-icon`, `.theme-card-active`, `.theme-list-button--selected`, `.picker-card-tag`, `.learning-chip--focus kbd`, `.learning-chip-tag`, `.result-icon--pass`, `.stats-kpi-icon`).
- **Werte < 4,5:1:**

| Theme | Brand | Betroffene Flächen | Min |
| --- | --- | --- | --- |
| Miasma | `#78824b` | bg 3,86, bgDeep 4,26, surface 3,62, surface2 3,39 | **3,39** |
| Nord | `#81a1c1` | surface 4,18, surface2 3,74 | **3,74** |
| Osaka Jade | `#509475` | surface 4,17, surface2 3,53 | **3,53** |
| Catppuccin Latte | `#1e66f5` | bg 4,34, bgDeep 3,87, surface2 3,87 | **3,87** |
| Lupine | `#3264eb` | bgDeep 4,28, surface2 4,28 | **4,28** |

- **Fokusringe:** Bei diesen fünf Themes liegt `--t-brand` gegen alle vier Flächen noch bei ≥ 3,0:1 (Miasma 3,39, Osaka 3,53, Nord 3,74, Latte 3,87, Lupine 4,28). Fokus ist dort mathematisch ausreichend, Text aber nicht.
- **Vorschlag:** Abgeleitetes Token `--t-brand-text` (Default `var(--t-brand)`) für Text/Icons statt `--t-brand`; `--t-brand` bleibt für Flächen, Balken, Rahmen und Fokusfüllungen. Overrides:

| Theme | `--t-brand-text` | Kontraste bg / bgDeep / surface / surface2 |
| --- | --- | --- |
| Miasma | `#96a55f` | 5,94 / 6,57 / 5,58 / 5,22 |
| Nord | `#a2bfdc` | 6,56 / 7,87 / 5,90 / 5,28 |
| Osaka Jade | `#7bb89a` | 7,62 / 8,10 / 6,55 / 5,55 |
| Catppuccin Latte | `#1750bf` | 6,32 / 5,63 / 6,79 / 5,63 |
| Lupine | `#274eb7` | 7,04 / 6,22 / 7,34 / 6,22 |
| Rosé Pine (siehe P1-2) | `#2f5157` | 7,89 / 7,03 / 8,30 / 7,03 |

- **Begründung:** `--t-brand` bleibt Palette- und Füllfarbe; nur Text wird bei betroffenen Themes auf einen verwandten, kontraststärkeren Ton umgelenkt. Alternativ direkte Brand-Werte in `themes.ts`, was die sichtbare Akzentfarbe stärker verändert.

#### P2-2: `--t-text-muted` auf erhöhten Flächen in fünf weiteren Themes
- **Ort:** `themes.ts` `textMuted`; verwendet für Kicker, Notizen, Pfade, Tastatur-/Lernübersicht, Diagrammachsen, `--d-muted`.

| Theme | Aktuell | Fails | Vorschlag | Neue Minima bg / bgDeep / surface / surface2 |
| --- | --- | --- | --- | --- |
| Catppuccin | `#9399b2` | surface2 4,45 | `#9da3bd` | 6,57 / 7,17 / 5,79 / 5,03 |
| Everforest | `#918f84` | bg 3,84, surface 3,58, surface2 3,33 | `#b0aea3` | 5,60 / 6,78 / 5,22 / 4,86 |
| Gruvbox | `#a89984` | surface2 4,17 | `#b4a792` | 6,24 / 7,05 / 5,55 / 4,90 |
| Miasma | `#8c8c82` | surface 4,40, surface2 4,12 | `#9c9c92` | 5,75 / 6,35 / 5,39 / 5,04 |
| Nord | `#9fa7b4` | surface2 4,15 | `#adb5c2` | 6,05 / 7,26 / 5,44 / 4,87 |
| Osaka Jade | `#969978` | surface2 4,31 | `#a5a889` | 7,12 / 7,57 / 6,12 / 5,18 |

- **Begründung:** Nur neutrale Sekundärtexte, Farbton und Theme-Identität bleiben erhalten. Die Theme-Vorschau (`--d-muted`) wird automatisch mit korrigiert, wenn die Tokens aus `themes.ts` kommen. Falls die Palette strikt unverändert bleiben soll, ist eine abgeleitete Variable `--t-text-muted-strong` mit denselben Werten möglich.

#### P2-3: Fehler- und Erfolgsfarben
- **Fehlerfarben:**
  - `--t-danger` ist als Default (`#f7768e`) und für helle Themes (`#b3261e`) definiert; `danger` auf normalen Flächen besteht außer Everforest (P1-4) überall 4,5:1.
  - `.key--wrong` und `.ch--wrong` sind die Hauptprobleme (P1-1, P1-3).
  - `.result-icon--retry` nutzt hart codiert `#e5c07b`, `rgba(229, 192, 123, 0.4)` und `rgba(229, 192, 123, 0.1)`. Auf hellen Themes ist der Kontrast gering (z. B. White 1,64:1, Rosé Pine 1,51:1, Catppuccin Latte 1,47:1). Die spezifischere Regel `.lesson-result .result-icon--retry` überschreibt mit `--t-danger`/`--t-danger-soft`, sodass der Inline-Abschluss nicht betroffen ist. Die generische Regel sollte auf `var(--t-danger)`/`var(--t-danger-soft)` umgestellt oder entfernt werden.
  - `.algo-row-fill--low` nutzt ebenfalls hart codiert `#e5c07b`; auf hellen Flächen ist der Balken schwach sichtbar, der Prozentwert daneben bleibt lesbar. Optional auf ein Warn-Token oder `--t-brand` umstellen (P3).
- **Erfolgsfarben:**
  - Es existiert **keine eigene Erfolgsfarbe** (`--t-success` o. ä. nicht vorhanden).
  - `.trainer-data-message--success` nutzt `--t-text-secondary`; Minimum über alle Themes/Flächen ist **5,40:1** (Rosé Pine) → lesbar; semantisch aber farblich neutral.
  - `.result-icon--pass` nutzt `--t-brand` auf `--t-brand-soft`. Als Icon (3:1 erforderlich) besteht es überall außer Rosé Pine (2,78:1, P1-2). Für die Brand-Text-Themes (Miasma 3,14, Nord 3,46, Osaka 3,55, Lupine 4,11, Latte 3,71, White 4,37, Solitude 4,12) liegt es über 3:1, aber unter 4,5:1; bei Textanspruch sollte `--t-brand-text` verwendet werden.
  - **Empfehlung:** Neutralen Erfolgsstil beibehalten und dokumentieren; falls eine farbige Erfolgsmarke gewünscht ist, Token `--t-success` mit mindestens 3:1 für Icons und 4,5:1 für Text definieren und nicht einfach `--t-brand` ungeprüft einsetzen.

#### P2-4: Fokusringe und Tastaturfokus
- **Ort:** Global `:focus-visible` (`outline: 2px solid var(--t-brand); outline-offset: 2px`), `.trainer-custom-input:focus`, `.trainer-data-file:focus-within`. Auswahlzustände `.theme-card--selected` und `.picker-card--selected` nutzen Brand-Rahmen/Box-Shadow.
- **Werte:** 21 von 22 Themes erreichen ≥ 3:1 gegen alle vier Flächen (niedrigste: Miasma 3,39; Osaka Jade 3,53; Nord 3,74; Catppuccin Latte 3,87; Lupine 4,28; Gruvbox 4,67; White 4,68; Solitude 4,70). **Rosé Pine fällt mit 2,79:1** auf bgDeep/surface2 und 3,14:1 auf bg unter 3:1 (P1-2).
- **Vorschlag:** `--t-focus-ring: var(--t-brand)` als Default; für Rosé Pine `#2f5157`. Alle drei `outline`-Regeln auf `outline-color: var(--t-focus-ring, var(--t-brand))` umstellen. 2 px Ringdicke und `outline-offset: 2px` sind ausreichend sichtbar; auf primären Buttons liegt der Ring durch den Offset auf der Seitenfläche und ist dort mit ≥ 3:1 (außer Rosé Pine) abgedeckt.
- **Hinweis:** `.theme-card--selected` ist mit Brand auf bg in allen Themes ≥ 3,14:1 (Rosé Pine knapp ≥ 3), als UI-Grenze ausreichend; mit `--t-brand-text` für Auswahltexte wird auch die kleine „aktiv“-Beschriftung in Miasma/Nord/Osaka/Rosé Pine/Latte/Lupine besser.

#### P2-5: `--t-border-strong` als Bedienelement-Grenze
- **Ort:** `.btn--outline`, `kbd`, Formular-/Trainer-Controls, `.theme-card`-Hover, `.picker-card`.
- **Werte:** `--t-border-strong` erreicht gegen mindestens eine der vier Flächen in **20 von 22 Themes** nicht 3:1. Nur Ethereal (Minimum 4,25) und Vantablack (4,05) bestehen durchgehend. Beispiele: Rosé Pine 1,32; Matte Black 1,32; Everforest 1,35; Nord 1,36; Hackerman 1,44; Lumon 1,48; Tokyo Night 1,63; White 1,67; Catppuccin Latte 1,70. `--t-border-subtle` ist absichtlich dekorativ.
- **Vorschlag:** Abgeleitetes Token nur für interaktive Grenzen:
  - `--t-control-border: color-mix(in srgb, var(--t-border-strong) 30%, var(--t-text-secondary) 70%);`
  - Geprüftes Minimum über alle 22 Themes und alle vier Flächen: **3,33:1** (Rosé Pine/bgDeep); 33 % BorderStrong ergäbe 3,18:1, 25 % ergäbe 3,60:1.
  - Token auf `.btn--outline`, Eingabefelder/Selects/Textareas, `.trainer-data-file` und andere bedienbare Controls anwenden; dekorative Karten, `kbd`, Trennlinien bleiben bei `--t-border-strong`/`--t-border-subtle`. Fokus bleibt zusätzlich durch Brand-Ring markiert.
- **Begründung:** 3:1 für Erkennbarkeit von Bedienelementen; Mischung bleibt im Theme-Farbschema und ändert keine Palettenwerte.

#### P2-6: `color-scheme`, frühe Hintergründe und Initialisierung in `index.html`
- **Befunde:**
  1. `buildThemeCss()` setzt `color-scheme` für alle 22 Themes korrekt. `index.html` setzt jedoch **kein frühes `color-scheme`** vor dem Laden von `main.tsx`; bei dunklen Themes können native UI-Teile bis zur Token-Injektion hell bleiben.
  2. Die frühe Style-Block in `index.html` kennt `html { background: #1a1b26; }` (Tokyo Night) und die fünf hellen Themes, aber **keine der 16 anderen dunklen Theme-Hintergründe**.
  3. Das Inline-Script übernimmt jeden Wert aus `localStorage['tipp10-theme']` ungeprüft in `dataset.theme`; ein ungültiger Wert führt zu fehlenden Tokens, bis der Nutzer ein Theme wechselt. `readTheme()` fällt zwar auf `tokyo-night` zurück, `App.tsx` ruft aber beim Initialisieren kein `applyTheme` auf.
  4. `applyTheme()` aktualisiert `meta[name="theme-color"]` nur beim Wechsel. Nach einem Reload mit gespeichertem Theme bleibt `content="#0e0e14"` (Tokyo Night `fieldBg`) stehen.
- **Vorschlag:**
  - `index.html`: `html { background: #1a1b26; color-scheme: dark; }`, für die fünf hellen Themes `color-scheme: light` ergänzen und für alle 22 Themes frühe Hintergründe setzen (Map: `catppuccin #1e1e2e`, `catppuccin-latte #eff1f5`, `ethereal #060b1e`, `everforest #2d353b`, `flexoki-light #fffcf0`, `gruvbox #282828`, `hackerman #0b0c16`, `kanagawa #1f1f28`, `last-horizon #0c0b0c`, `lumon #16242d`, `lupine #fafafa`, `matte-black #121212`, `miasma #222`, `nord #2e3440`, `osaka-jade #111c18`, `retro-82 #05182e`, `ristretto #2c2525`, `rose-pine #faf4ed`, `solitude #101315`, `tokyo-night #1a1b26`, `vantablack #000`, `white #fff`).
  - Inline-Script: gespeichertes Theme gegen die 22 IDs validieren; sonst `tokyo-night` belassen.
  - `themes.ts`/`main.tsx`: `applyTheme` exportieren oder `initTheme()` ergänzen, das `readTheme()` anwendet, `dataset.theme` setzt und `meta[name="theme-color"]` auf `theme.colors.fieldBg` aktualisiert; in `main.tsx` vor `createRoot` aufrufen (Persistenz optional nur bei gültigem Wert).
- **Begründung:** Die Anforderung nennt `color-scheme` und frühe Hintergründe ausdrücklich; aktuell ist das Laufzeitverhalten nach JS-Start korrekt, der erste Paint und der Reload-Fall aber nicht vollständig.

### P3 – kleinere Punkte und Vorschau

#### P3-1: Theme-Vorschau (`--d-*` in `ThemePreview.tsx` und `.theme-desktop`)
- `--d-text` auf `--d-bg`/`--d-surface`/`--d-surface-2` entspricht den Textwerten der Themes (Minimum 6,29:1) und ist gut.
- `--d-muted` erbt die Muted-Schwächen aus P2-2; `--d-brand` als Text auf `--d-surface` erbt die Brand-Text-Schwächen aus P2-1/P1-2; `--d-ink` auf `--d-brand` erbt Rosé Pine 3,42:1 (P1-2).
- Die Vorschau ist `aria-hidden="true"` und dekorativ; keine harte WCAG-Pflicht für Miniaturtexte. `ThemePreview` sollte die neuen Tokens weitertragen (`--d-brand-text`) oder nach den Token-Korrekturen profitieren. `.td-cur`/`.td-key--active` nutzen `--d-ink` auf `--d-brand` und sind nach Rosé-Pine-Fix korrekt.

#### P3-2: Weitere hart codierte Farben
- `.result-icon--retry` (siehe P2-3) – auf Theme-Fehlerfarben umstellen.
- `.algo-row-fill--low` `#e5c07b` – Balken ohne ausreichenden Kontrast auf hellen Themes; danebensteht der Wert, daher nur P3. Optional `var(--t-brand)`.
- `.finger-dot`-Farben (`#e06c75`, `#e5c07b`, `#98c379`, `#61afef`, `#c678dd`, `#56b6c2`, `#d19a66`, `#d06c63`) sind dekorative Fingerzonen über `--finger-border`/`--finger-bg`; keine semantischen Fehler-/Erfolgsfarben und nicht an Theme-Paletten koppeln. Kontrast der Tastenbeschriftungen aus `--t-text-secondary` auf `--t-surface` ist in allen Themes ausreichend.

#### P3-3: Alpha-Fehlerflächen auf hellen Themes
- `--t-danger-soft` (12 % `#b3261e`) auf `--t-bg-deep`/`--t-surface-2` ergibt für Danger-Text 4,28:1 (Latte, Lupine) bzw. 4,43:1 (Rosé Pine); auf `--t-bg`/`--t-surface` bestehen alle hellen Themes. Mit dem `.ch--wrong`-Fix (Textfarbe `--t-text`) gelöst; für Danger-Icons auf Soft-Flächen bleibt der Kontrast ≥ 3:1 (z. B. Latte 4,77, Lupine 5,15, Rosé Pine 4,94 auf bg). Kein weiterer akuter Handlungsbedarf.

## 4. Konkrete kleine Änderungen (Umsetzungsvorschlag)

### 4.1 `src/themes.ts` (eine Quelle für Theme-Tokens)

1. Muted-Werte gezielt anheben (nur Textton, Farbton bleibt): `catppuccin.textMuted: '#9da3bd'`, `everforest.textMuted: '#b0aea3'`, `gruvbox.textMuted: '#b4a792'`, `miasma.textMuted: '#9c9c92'`, `nord.textMuted: '#adb5c2'`, `osaka-jade.textMuted: '#a5a889'`.
2. Abgeleitete Kontrast-Tokens in einer Override-Map im gleichen Modul ergänzen und in `buildThemeCss()` mit ausgeben (oder in `styles.css` mit höherer Spezifität):
   - `rose-pine`: `--t-brand-text: #2f5157; --t-focus-ring: #2f5157; --t-brand-ink: #0c0e10;`
   - `catppuccin-latte`: `--t-brand-text: #1750bf;`
   - `lupine`: `--t-brand-text: #274eb7;`
   - `miasma`: `--t-brand-text: #96a55f;`
   - `nord`: `--t-brand-text: #a2bfdc;`
   - `osaka-jade`: `--t-brand-text: #7bb89a;`
   - `everforest`: `--t-danger: #ff8a9e;` (optional `--t-danger-soft: rgba(255, 138, 158, 0.14);`).
3. `applyTheme` exportieren oder `initTheme()` ergänzen und in `main.tsx` vor `createRoot` aufrufen; `readTheme()` validieren, `dataset.theme` setzen, `meta[name="theme-color"]` auf `theme.colors.fieldBg` setzen.

### 4.2 `src/styles.css`

1. **Abgeleitete Defaults** in `:root`:
   ```css
   :root {
     --t-focus-ring: var(--t-brand);
     --t-brand-text: var(--t-brand);
     --t-control-border: color-mix(in srgb, var(--t-border-strong) 30%, var(--t-text-secondary) 70%);
   }
   ```
2. **Fokusringe:** `:focus-visible`, `.trainer-custom-input:focus`, `.trainer-data-file:focus-within` auf `outline: 2px solid var(--t-focus-ring)`.
3. **Brand-Textfarben:** `color: var(--t-brand)`-Text-/Icon-Verwendungen auf `color: var(--t-brand-text)` umstellen (nicht `background`, `border-color`, `box-shadow`, `outline`), insbesondere `.section-link:hover`, `.hero-callout-link`, `.figure-link`/`.figure-icon`, `.algo-card-icon`, `.theme-card-active`, `.theme-list-button--selected`, `.picker-card-tag`, `.learning-chip--focus kbd`, `.learning-chip-tag`, `.result-icon--pass`, `.stats-kpi-icon`, Footer-/Link-/Badge-Farben. `.hero-callout-link:hover` auf `color: var(--t-brand-ink)`. `.result-icon--pass` auf `color: var(--t-brand-text); border-color: color-mix(in srgb, var(--t-brand-text) 45%, transparent);`.
4. **Tippfehler:** `.ch--wrong` `color: var(--t-text);`; `.key--wrong` und `.key--wide.key--wrong` `color: var(--t-brand-ink);`.
5. **Retry-Icon bereinigen:** `.result-icon--retry` auf `border-color: color-mix(in srgb, var(--t-danger) 40%, transparent); background: var(--t-danger-soft); color: var(--t-danger);`; spezifischere `.lesson-result .result-icon--retry` bleibt konsistent.
6. **Control-Borders:** `border: 1px solid var(--t-control-border)` bei `.btn--outline`, Formular-Inputs/Selects/Textareas, `.trainer-data-file`, ggf. `.picker-card`/`.theme-card`-Hover. Dekorative `border-subtle`/`border-strong` nicht global anheben.
7. **Falls Palette strikt unverändert:** gleiche `textMuted`-Werte als abgeleitetes Token setzen statt `THEMES` zu ändern.

### 4.3 `index.html`

1. Im `<style>`-Block: `html { background: #1a1b26; color-scheme: dark; }` und für alle 22 Themes `html[data-theme='...'] { background: ...; color-scheme: dark|light; }` ergänzen (Liste siehe P2-6; helle Regeln existieren bereits und brauchen `color-scheme: light`).
2. Im Inline-Script Theme-ID gegen die 22 gültigen IDs prüfen; bei ungültigem Wert bleibt `tokyo-night`.
3. `meta[name="theme-color"]` erhält beim Initialisieren den `fieldBg` des gespeicherten Themes (über `initTheme()`/`applyTheme()` in `themes.ts`/`main.tsx`); Default `#0e0e14` bleibt für Tokyo Night korrekt.

## 5. Offene Punkte

- **Palette-Erhalt vs. direkte Farbwerte:** Die abgeleiteten Tokens (`--t-brand-text`, `--t-focus-ring`, `--t-control-border`) plus die sechs `textMuted`-Anpassungen erhalten alle 22 Themes. Wenn „Farben erhalten“ bytegenau gilt, müssen die Muted-Änderungen als zusätzliche Text-Tokens statt als Änderung der `THEMES`-Werte umgesetzt werden. Der Hauptagent entscheidet bewusst und dokumentiert es in `docs/status.md`.
- **Erfolgsfarbe:** Es gibt derzeit keine semantische Erfolgsfarbe; `.trainer-data-message--success` ist mit `--t-text-secondary` kontrastreich, aber neutral. Ob ein eigenes `--t-success` eingeführt wird, ist eine Designentscheidung; falls ja, pro Theme mit ≥ 4,5:1 für Text und ≥ 3:1 für Icons definieren.
- **BorderStrong:** Die 3:1-Verbesserung über `--t-control-border` verändert das Gewicht von Outline-Buttons und Formularrahmen sichtbar; im Browser mit mehreren Themes prüfen. Rein dekorative Rahmen sollten nicht mitgeändert werden.
- **Fokusindikator im Browser:** Die mathematische Prüfung deckt Farbe und Ring ab; Sichtbarkeit auf überlappenden Flächen (z. B. `.theme-card--selected`, fokussierbare Karten, Picker-Overlay) sowie `prefers-reduced-motion`/Übergänge gehören in die visuelle Browserprüfung.
- **Theme-Vorschau:** Kompaktvorschauen sind `aria-hidden` und dekorativ; eine WCAG-Pflicht besteht dort nicht. Nach den Token-Änderungen sollten die Vorschauen stichprobenartig geprüft werden, insbesondere Rosé Pine, Miasma, Nord und Everforest.
- **Index.html-Duplikat:** Die 22 frühen Hintergrundwerte duplizieren die `bg`-Werte aus `themes.ts`. Da `index.html` statisch ist, ist das derzeit nötig; ein späterer Build-Schritt oder ein Test auf Synchronität wäre sinnvoll, ist aber nicht Teil dieses read-only Auftrags.
