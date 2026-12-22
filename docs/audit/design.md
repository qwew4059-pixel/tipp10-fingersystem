# Audit C – UI/UX und Omarchy-Design

- **Datum:** 21.12.2026
- **Umfang:** Nur Lesen. Keine Code-Änderungen. Dies ist die einzige Datei, die dieser Agent geschrieben hat.
- **Geprüfte Dateien:** `src/App.tsx`, `src/main.tsx`, `src/components/Header.tsx`, `Footer.tsx`, `ThemePicker.tsx`, `ThemePreview.tsx`, `ThemeShowcase.tsx`, `Trainer.tsx`, `TypingKeyboard.tsx`, `AlgorithmSection.tsx`, `Figures.tsx`, `PageIntro.tsx`, `TypewriterTail.tsx`, `PixelWordmark.tsx`, `PixelField.tsx`, `Icons.tsx`, `src/styles.css` (alle 3838 Zeilen), `src/themes.ts`, `src/lib/chapters.ts`, `src/lib/glyphs.ts`, `index.html`, `README.md`.
- **Externe Quellen (abgerufen am 21.12.2026):**
  - `https://omarchy.org/` (HTML mit Theme-Umschalter und Theme-Liste)
  - `https://omarchy.org/_astro/page-seo.BtpIeUei.css` (Theme-Blöcke `[data-theme=…]` und `:root,[data-theme=tokyo-night]`)
  - Inhalt der Startseite: 22 Themes in der Reihenfolge Catppuccin … White, Standard `tokyo-night`.
- **Methode Theme-Abgleich:** Die 22 Theme-Blöcke aus `src/themes.ts` wurden per Skript Token für Token (21 gemappte Tokens) gegen die 22 CSS-Blöcke von omarchy.org verglichen. Zusätzlich wurden die 11 übrigen omarchy-Tokens und die Schriftschnitte geprüft.

---

## 1. Theme-Abgleich mit omarchy.org

**Ergebnis: 22 von 22 Themes vorhanden, 0 Farbabweichungen bei den 21 gemappten Tokens, Standard `tokyo-night` stimmt mit omarchy.org überein, alle 5 hellen Themes (`light: true`) stimmen mit `color-scheme:light` bei omarchy.org überein.**

Verglichene Tokens: `bgDeep`, `bg`, `surface`, `surface2`, `borderSubtle`, `borderStrong`, `text`, `textSecondary`, `textMuted`, `brand`, `brandSoft`, `brandInk`, `selection`, `fieldBg`, `fieldDim`, `fieldMid`, `fieldLit`, `fieldHover`, `fieldCrest`, `elevation`, `elevationHover` (omarchy: `--t-bg-deep` … `--t-elevation-hover`).

| Theme | In Projekt (`src/themes.ts`) | In omarchy.org | 21 Tokens identisch | Modus | Bemerkung |
|---|---|---|---|---|---|
| Catppuccin | ja, Zeile 34 | ja, `[data-theme=catppuccin]` | ja (21/21) | dunkel | exakt |
| Catppuccin Latte | ja, Zeile 61 | ja, `[data-theme=catppuccin-latte]` | ja (21/21) | hell | exakt |
| Ethereal | ja, Zeile 89 | ja, `[data-theme=ethereal]` | ja (21/21) | dunkel | exakt |
| Everforest | ja, Zeile 116 | ja, `[data-theme=everforest]` | ja (21/21) | dunkel | exakt |
| Flexoki Light | ja, Zeile 143 | ja, `[data-theme=flexoki-light]` | ja (21/21) | hell | exakt |
| Gruvbox | ja, Zeile 171 | ja, `[data-theme=gruvbox]` | ja (21/21) | dunkel | exakt |
| Hackerman | ja, Zeile 198 | ja, `[data-theme=hackerman]` | ja (21/21) | dunkel | exakt |
| Kanagawa | ja, Zeile 225 | ja, `[data-theme=kanagawa]` | ja (21/21) | dunkel | exakt |
| Last Horizon | ja, Zeile 252 | ja, `[data-theme=last-horizon]` | ja (21/21) | dunkel | exakt |
| Lumon | ja, Zeile 279 | ja, `[data-theme=lumon]` | ja (21/21) | dunkel | exakt |
| Lupine | ja, Zeile 306 | ja, `[data-theme=lupine]` | ja (21/21) | hell | exakt |
| Matte Black | ja, Zeile 334 | ja, `[data-theme=matte-black]` | ja (21/21) | dunkel | exakt |
| Miasma | ja, Zeile 361 | ja, `[data-theme=miasma]` | ja (21/21) | dunkel | exakt |
| Nord | ja, Zeile 388 | ja, `[data-theme=nord]` | ja (21/21) | dunkel | exakt |
| Osaka Jade | ja, Zeile 415 | ja, `[data-theme=osaka-jade]` | ja (21/21) | dunkel | exakt |
| Retro 82 | ja, Zeile 442 | ja, `[data-theme=retro-82]` | ja (21/21) | dunkel | exakt |
| Ristretto | ja, Zeile 469 | ja, `[data-theme=ristretto]` | ja (21/21) | dunkel | exakt |
| Rosé Pine | ja, Zeile 496 | ja, `[data-theme=rose-pine]` | ja (21/21) | hell | exakt |
| Solitude | ja, Zeile 524 | ja, `[data-theme=solitude]` | ja (21/21) | dunkel | exakt |
| Tokyo Night | ja, Zeile 551 | ja, `:root,[data-theme=tokyo-night]` | ja (21/21) | dunkel | Standard auf beiden Seiten |
| Vantablack | ja, Zeile 578 | ja, `[data-theme=vantablack]` | ja (21/21) | dunkel | exakt |
| White | ja, Zeile 605 | ja, `[data-theme=white]` | ja (21/21) | hell | exakt |

**Reihenfolge und Namen:** Die Reihenfolge in `THEMES` entspricht der Liste im Theme-Umschalter von omarchy.org (alphabetisch, `tokyo-night` an Position 20). Alle Anzeigenamen stimmen überein, inklusive „Rosé Pine“, „Retro 82“, „Osaka Jade“, „Catppuccin Latte“, „Flexoki Light“.

**Schriften:** omarchy.org nutzt `--font-sans:"Geist Variable", sans-serif; --font-mono:"JetBrains Mono Variable", monospace;`. Das Projekt nutzt dieselben Schriftfamilien über `@fontsource-variable/geist` und `@fontsource-variable/jetbrains-mono` (`src/styles.css:7-8`, `src/main.tsx:1-2`).

**Bewusste oder fehlende Zusatz-Tokens:** omarchy.org definiert über die 21 gemappten Tokens hinaus 11 weitere Tokens, die das Projekt nicht abbildet: `--t-img-outline`, `--t-scroll-thumb`, `--t-hdr-text`, `--t-hdr-text-2`, `--t-hdr-brand`, `--t-hdr-ink`, `--t-hdr-surface`, `--t-hdr-surface-2`, `--t-partner-37signals`, `--t-partner-basecamp`, `--t-partner-hey`. Die Palette selbst ist vollständig 1:1; siehe C4.

**Ableitung im Projekt:** `buildThemeCss()` erzeugt pro Theme einen Block `[data-theme="…"]{…;color-scheme:…}` (`src/themes.ts:664-671`), eingefügt in `src/main.tsx:9-12`. `index.html:39-40` setzt `data-theme` vor dem ersten Rendern aus `localStorage`.

---

## 2. Seiten- und Komponentenübersicht (UX)

| Route / Komponente | Aufbau | Bewertung |
|---|---|---|
| `/` (App.tsx:613-618) | Hero mit Pixel-Feld, Pixel-Wordmark (`TIPP10`), Callout, H1, CTA, darunter CTA-Band | Klarer Einstieg, gute Hierarchie, ein primaerer und ein sekundaerer CTA. Typografie (Mono-H1, Kicker) und Pixel-Optik treffen den Omarchy-Stil. |
| `/lernen` (App.tsx:468-482) | PageIntro + 4 Stufenkarten (`chapterStatus`) + Hinweis | Die Karten erklaeren den Unterschied zwischen Anzeige und Engine. Die Aktion „Zum Live-Trainer“ verschwindet unter 640 px (C7). |
| `/trainer` (App.tsx:486-508) | PageIntro + `Trainer` (immer `data-status="running"`) + Lernuebersicht + eingeklapptes Panel + Hinweis | Kernfunktion vollstaendig vorhanden: Sofort tippbar, Inline-Ergebnis, Tastatur, Lernuebersicht (Im Fokus / Noch schwach / Freigeschaltet), Einstellungen im `<details>`. Unter 700 px keine Tastatur und kein Touch-Input (C7). |
| `/methode` (App.tsx:512-527) | PageIntro + `AlgorithmSection` mit 4 Karten und Live-Beispielen | Gute Erklaerung, nutzt echte Profilwerte. Die Schwaeche-Messung weicht von der Fokus-Logik ab (C2). |
| `/themes` (App.tsx:529-558) | PageIntro + `ThemeShowcase`: grosses aktives Desktop-Preview, 6 Schnellwahl-Karten, Liste aller 22 Namen | Sehr anschaulich; Theme-Wechsel per Karte, Liste, Picker und Taste `T`. Aktion „Alle Themes“ unter 640 px ausgeblendet (C7). |
| `/ueber` (App.tsx:561-579) | PageIntro mit Typewriter-Titel + About-Absaetze + Zitatkarte | Typwriter respektiert `prefers-reduced-motion` und hat einen `sr-only`-Ersatztext. |
| `/zahlen` (App.tsx:581-595) | PageIntro + 3 Zaehler (`Figures`) | Zaehler starten bei Sichtbarkeit, respektieren reduzierte Bewegung. |
| `/prinzipien` (App.tsx:597-611) | PageIntro + 3 Prinzipien mit Visuals | Konsistent, gute Lesbarkeit. |
| Header (`Header.tsx`) | Sticky, transparent ueber Hero, solide auf Unterseiten, Mobile-Menue, Theme-Button, CTA | Sauber; `aria-expanded`, `aria-controls`, Escape schliesst. `aria-current` auf Nebenrouten falsch (C9). |
| Footer (`Footer.tsx`) | Pixel-Feld, Wortmarke, 2 Link-Spalten, Theme-Liste aller 22 Themes, Rechtstext, CTA | Vollstaendig, „Themes · 22“ dynamisch. 3-Spalten-Raster fuer 2 Spalten (C15). |
| ThemePicker (`ThemePicker.tsx`) | Overlay, Dialog mit 22 Live-Previews, Escape, Fokus-Wiederherstellung, Body-Scroll-Sperre | Gute Basis; Fokusfalle fehlt (C6), `T`-Hinweis auf `/trainer` irrefuehrend (C10). |
| ThemePreview (`ThemePreview.tsx`) | Reine CSS-Miniatur (Bar, Terminal, Tippfenster, Tastatur), `aria-hidden` | Echte Farbvorschau ohne Bilder. Mock-Text weicht vom Lernmodell ab (C12). |
| PixelField (`PixelField.tsx`) | Canvas-Pixel-Feld fuer Hero und Footer, Intro-Reveal, Pointer-Glow, Stempel, Theme-Listener | Ruhig bei `prefers-reduced-motion` (statisches Bild), pausiert ausserhalb des Sichtbereichs, raeumt Listener und Observer auf. |
| Lernuebersicht (`Trainer.tsx:563-687`) | Drei Karten: „Im Fokus“, „Noch schwach“, „Freigeschaltet“ + Fusszeile + Kopf „X von 30 Buchstaben freigeschaltet“ | Verstaendlich und nah an der Engine: nutzt dieselbe Konfidenz-Metrik wie `findFocusedKey()` (C2 nur auf `/methode`). Einspaltig unter 760 px (`styles.css:2131-2149`). |

**Staerken des Designs**

- Die 22 Paletten und die beiden Schriftschnitte sind exakt wie auf omarchy.org; Tokens werden fast durchgaengig verwendet.
- Der Omarchy-Stil ist erkennbar uebernommen: Pixel-Wordmark, Mono-Kicker, eckige Buttons, Theme-Vorschaukarten, Split-Wipe-Transition (`styles.css:3731-3797`), Theme-Taste `T`, Footer-Themenliste mit `/`-Trennern.
- Barrierefreiheit ist an vielen Stellen bedacht: globaler `:focus-visible`-Rahmen (`styles.css:91-95`), `prefers-reduced-motion` in CSS und JS (`styles.css:3803-3838`, `PixelField.tsx`, `TypewriterTail.tsx`, `Figures.tsx`, `themes.ts:711-714`), `role="status"` am Inline-Ergebnis (`Trainer.tsx:761-762`), `aria-pressed` an Theme-Buttons, `aria-hidden` an dekorativer Tastatur und Canvas.
- Die Lernuebersicht ist inhaltlich an die Engine gekoppelt (`confidenceFor` in `Trainer.tsx:569-570`) und erklaert den Algorithmus in einem Satz.
- Die Picker- und Menue-Grundlogik (Escape, Fokus zurueck, Scroll-Sperre, saubere Listener-Cleanups) ist solide.

---

## 3. Befunde

Prioritaet: **P0** = Fehler/Blocker, **P1** = wichtige Qualitaet/fehlende Funktion, **P2** = Politur.
Aufwand: **S** = klein, **M** = mittel, **L** = gross.

### P0

Keine P0-Befunde. Alle acht Seiten sind erreichbar, die 22 Themes sind vollstaendig und farbexakt, der Trainer ist funktional beschrieben und das Layout ist responsiv angelegt.

### P1

#### C1 – Kontraste unter WCAG AA in mehreren Themes (kleiner Text und Primaerbuttons)
- **Beschreibung:** Mehrere Token-Kombinationen erreichen 4,5:1 nicht. Am deutlichsten: Rosé Pine `brand #56949f` auf `bg #faf4ed` = **3,14:1**, auf `surface #fffaf3` = **3,30:1**, auf `bgDeep #ede7e1` = **2,79:1**; `brandInk #fff` auf `brand` = **3,42:1**. Everforest `textMuted #918f84` auf `bg #2d353b` = **3,84:1**, auf `surface` = **3,58:1**, auf `surface2` = **3,33:1**. Miasma `brand #78824b` auf `bg #222` = **3,86:1**, auf `surface` = **3,62:1**. Catppuccin Latte `brand #1e66f5` auf `bgDeep #e3e4e8` = **3,87:1**, auf `bg` = **4,34:1**. Lupine `brand` auf `bgDeep` = **4,28:1**. Nord `brand` auf `surface` = **4,18:1**. Osaka Jade `brand` auf `surface` = **4,17:1**.
- **Betroffene Verwendungen:** `brand` als Textfarbe bei 10–14 px, z. B. `.btn--primary` (styles.css:194-198, 14 px), `.hero-callout-link` (styles.css:650-667, 13 px), `.figure-link` (styles.css:3324-3334, 13 px), `.theme-list-button--selected` (styles.css:2789-2792), `.theme-card-active`, `.learning-card-note kbd`, Fokus-Key in `.lesson-result`. `textMuted` als Fliesstext bei 11–13 px, z. B. `.mono-kicker` (styles.css:125-132), `.learning-card-note` (styles.css:2043-2051), `.trainer-hint` (styles.css:1497-1505), `.chapter-next`.
- **Datei:Zeile:** `src/themes.ts:128` (Everforest `textMuted`), `src/themes.ts:374` (Miasma `brand`), `src/themes.ts:510-512` (Rosé Pine `brand`/`brandInk`), `src/themes.ts:75-77` (Catppuccin Latte `brand`/`brandInk`), `src/themes.ts:320` (Lupine `brand`), `src/themes.ts:401` (Nord `brand`), `src/themes.ts:428` (Osaka Jade `brand`); Verwendung `src/styles.css:194-198`, `650-667`, `3324-3334`, `2789-2792`, `2043-2051`.
- **Schwere:** P1
- **Aufwand:** M
- **Vorschlag:** Die Palettenwerte nicht aendern (sie sind 1:1 von omarchy.org). Stattdessen abgeleitete Verwendungs-Tokens einfuehren, z. B. `--t-brand-text` (pro Theme mindestens 4,5:1 auf `bg`, `surface`, `bgDeep`) und `--t-muted-text` (mindestens 4,5:1 auf `bg`/`surface`) oder im CSS `color-mix(in srgb, var(--t-brand) …, var(--t-text))` fuer Text verwenden. Fuer `.btn--primary` in Rosé Pine `brandInk` durch einen dunklen Ink-Wert ersetzen oder den Button-Hintergrund abdunkeln. Kontrast automatisiert fuer alle 22 Themes pruefen.

### P2

#### C2 – `/methode` zeigt eine andere „schwaechste Taste“ als Fokus und Lernuebersicht
- **Beschreibung:** `AlgorithmSection` berechnet die Schwaeche-Tabelle aus `key.confidence` (aktueller Wert) und sortiert danach (`AlgorithmSection.tsx:39-51`). Der Fokus kommt aus `lessonKeys.findFocusedKey()` (`AlgorithmSection.tsx:32`). Die Engine waehlt den Fokus aber bei `recoverKeys = false` nach `bestConfidence`; nur die Lernuebersicht im Trainer bildet das korrekt ab (`Trainer.tsx:569-573`). Folge: Auf `/methode` kann oben ein anderer Buchstabe als „schwach“ mit niedrigem Prozentwert stehen als der Fokus, obwohl der Text sagt „Der Fokus liegt immer auf der schwaechsten“ (`AlgorithmSection.tsx:75`). Nach einer schlechten Lektion mit gutem Bestwert ist das reproduzierbar.
- **Datei:Zeile:** `src/components/AlgorithmSection.tsx:32`, `39-52`, `75`; Vergleich: `src/components/Trainer.tsx:567-574`.
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Dieselbe `confidenceFor(key) = settings.recoverKeys ? key.confidence : key.bestConfidence`-Logik wie in der Lernuebersicht verwenden (gemeinsame Hilfsfunktion, z. B. in `keybrProgress.ts` oder `guided.ts`) und den Fokus in der Tabelle markieren. Zusaetzlich den Satz „Der Fokus liegt immer auf der schwaechsten“ an die Bestwert-Logik anpassen.

#### C3 – Ungueltiger/alter Theme-Wert in `localStorage` laesst die Seite ohne Palette; `theme-color` wird beim Laden nicht gesetzt
- **Beschreibung:** Das Inline-Skript in `index.html:39-40` uebernimmt jeden String aus `localStorage['tipp10-theme']` ungeprueft in `document.documentElement.dataset.theme`. `readTheme()` (`themes.ts:677-685`) prueft zwar und faellt auf `tokyo-night` zurueck, aber `App` schreibt den geprueften Wert beim Start nie ins DOM (`applyTheme` ist nur intern und wird nur ueber `switchTheme` aufgerufen). Da `buildThemeCss()` nur `[data-theme="…"]`-Bloecke erzeugt (`themes.ts:664-671`) und es keinen `:root`-Fallback fuer die Tokens gibt, bleiben bei einem veralteten/ungueltigen Wert alle `--t-*`-Variablen undefiniert (unlesbare Seite), bis der Nutzer ein Theme wechselt. Zusaetzlich steht `<meta name="theme-color" content="#0e0e14">` fest auf dem dunklen Tokyo-Night-Wert (`index.html:10`); `applyTheme` aktualisiert es erst beim Wechsel (`themes.ts:696-697`).
- **Datei:Zeile:** `index.html:10`, `16-30`, `38-41`; `src/themes.ts:635`, `664-671`, `677-685`, `687-703`; `src/App.tsx:326-327`.
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** `buildThemeCss()` zusaetzlich einen `:root`-Block mit dem Tokyo-Night-Palette voranstellen oder in `App` einmalig nach dem Mount `applyTheme(readTheme())` (ohne Event/Storage) aufrufen; das Inline-Skript sollte nur bekannte IDs uebernehmen. `theme-color` beim Anwenden des gespeicherten Themes mit setzen.

#### C4 – 11 zusaetzliche omarchy.org-Tokens werden nicht abgebildet
- **Beschreibung:** omarchy.org definiert fuer die Themes neben den 21 gemappten Tokens noch `--t-img-outline`, `--t-scroll-thumb`, `--t-hdr-text`, `--t-hdr-text-2`, `--t-hdr-brand`, `--t-hdr-ink`, `--t-hdr-surface`, `--t-hdr-surface-2` sowie `--t-partner-37signals`, `--t-partner-basecamp`, `--t-partner-hey`. Das Projekt bildet 21 von 32 Tokens ab. Sichtbar ist das vor allem beim Scrollbalken (Browser-Standard statt Theme-Daumen) und bei Fokus-/Bildrahmen; die Header-Varianten `--t-hdr-*` sind eine omarchy.org-spezifische Kopfzeilen-Palette, die das Projekt nicht nutzt.
- **Datei:Zeile:** `src/themes.ts:1-25` (`ThemeColors`), `src/themes.ts:640-662` (`TOKEN_MAP`), `src/styles.css` (keine `scrollbar-color`-Regel).
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Mindestens `--t-scroll-thumb` und `--t-img-outline` in `ThemeColors`/`TOKEN_MAP` aufnehmen und in `styles.css` (`scrollbar-color`, `img`-Outline) verwenden. Die `--t-hdr-*`- und `--t-partner-*`-Tokens koennen als bewusste Auslassung im README dokumentiert werden.

#### C5 – Hartcodierte Farben ausserhalb der Theme-Tokens
- **Beschreibung:** `--t-danger` ist auf `#f7768e` (Tokyo-Night-Rot) festgelegt und nur fuer die fuenf hellen Themes ueberschrieben (`styles.css:10-21`). Dadurch tragen alle 17 dunklen Themes dieselbe Fehlerfarbe statt einer eigenen. Weitere harte Werte: `#e5c07b` fuer Fingerfarben, den Retry-Zustand und niedrige Konfidenzbalken (`styles.css:1336-1338`, `1469`, `1704-1708`, `2492-2494`), `#fff` auf `.key--wrong` (`styles.css:1390-1394`, `1412-1416`, Kontrast zu `#f7768e` ca. 2,6:1, allerdings dekorativ/`aria-hidden`), `rgba(229, 192, 123, …)` bei `.result-icon--retry` (`styles.css:1704-1708`). Der gelbe Balken `.algo-row-fill--low` hat in hellen Themes auf `bgDeep` sehr wenig Kontrast (z. B. `#e5c07b` auf `#ede7e1` ca. 1,8:1). Ausserdem ist `.result-icon--retry` doppelt definiert (`styles.css:1536-1540` und `1704-1708`).
- **Datei:Zeile:** `src/styles.css:10-21`, `1336-1338`, `1390-1394`, `1469`, `1536-1540`, `1704-1708`, `2492-2494`.
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Fehlerfarbe pro Theme aus vorhandenen Tokens ableiten (z. B. `--t-danger` in `themes.ts` ergaenzen oder `color-mix` mit `--t-text`), Gelbtoene durch `--t-brand`/`--t-field-mid` ersetzen oder themeabhaengig abdunkeln, weissen Text auf `.key--wrong` durch `--t-brand-ink`/`--t-bg` ersetzen und die doppelte Retry-Regel entfernen.

#### C6 – ThemePicker hat keine Fokusfalle und blendet den Hintergrund nicht aus
- **Beschreibung:** Der Dialog setzt `aria-modal="true"` (`ThemePicker.tsx:47`), fokussiert den Schliessen-Button und stellt den Fokus nach dem Schliessen wieder her (`ThemePicker.tsx:18-35`). Es gibt aber keine Tab-Falle und kein `inert`/`aria-hidden` fuer Header, Hauptinhalt und Footer. Mit Tab verlassen Nutzer den Dialog und landen auf Seitenelementen hinter dem Overlay; der Screenreader-Hintergrund bleibt erreichbar.
- **Datei:Zeile:** `src/components/ThemePicker.tsx:18-35`, `41-48`; `src/styles.css:3127-3148`.
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Beim Oeffnen `document.querySelector('.site')`-Geschwister oder Header/Main/Footer auf `inert` setzen (React-Portal nicht noetig) und im `onKeyDown` Tab am ersten/letzten fokussierbaren Element im Dialog zyklisch halten.

#### C7 – Mobile: Seitenaktionen verschwinden, Trainer ohne Tastatur/Touch, kleine Touch-Ziele
- **Beschreibung:** `.section-heading-action` ist unter 640 px `display: none` (`styles.css:374-384`). Damit fehlen auf `/lernen` der Link „Zum Live-Trainer“, auf `/methode` „Lektion starten“ und auf `/themes` „Alle Themes“. Die Tastatur ist unter 700 px ausgeblendet (`styles.css:1275-1284`), stattdessen erscheint der Hinweis „Für den PC gedacht“ (`styles.css:971-981`, `Trainer.tsx:823-825`). Es gibt keine Bildschirmtastatur und keinen Touch-Eingabeweg; auf Smartphones/Tablets ist der Trainer zwar sichtbar, aber nicht bedienbar. Kleine Touch-Ziele: `.btn--sm` 30 px hoch (`styles.css:235-239`), Theme-Listeneintraege nur Textzeilen.
- **Datei:Zeile:** `src/styles.css:374-384`, `971-981`, `1275-1284`, `235-239`; `src/components/Trainer.tsx:823-825`; `src/App.tsx:470-480`, `517-525`, `530-557`.
- **Schwere:** P2
- **Aufwand:** M
- **Vorschlag:** Die Seitenaktion auf Mobil nicht ausblenden, sondern unter die Beschreibung setzen (nur das Layout umschalten). Den Trainer-Hinweis beibehalten, aber auf Mobil einen klaren Link auf eine Erklaerung oder eine Bildschirmtastatur anbieten; Touch-Ziele in Menue, Picker und Footer auf mindestens 44 px Hoehe bringen.

#### C8 – Ueberschriftenhierarchie springt von `h1` auf `h3`
- **Beschreibung:** Jede Unterseite beginnt mit einem `<h1>` (`PageIntro.tsx:20`). Danach folgen direkt `<h3>`-Elemente: Kapitelkarten (`App.tsx:177`), Algo-Karten (`AlgorithmSection.tsx:71`, `109`, `154`, `181`), Prinzipien (`App.tsx:285`), und die neue „Lernuebersicht“ ist ebenfalls ein `<h3>` (`Trainer.tsx:585`). Ein `<h2>` fehlt auf allen Unterseiten; Screenreader-Navigation und Gliederung sind dadurch unlogisch.
- **Datei:Zeile:** `src/components/PageIntro.tsx:20`; `src/App.tsx:177`, `285`; `src/components/AlgorithmSection.tsx:71`, `109`, `154`, `181`; `src/components/Trainer.tsx:585`.
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Karten- und Abschnittstitel auf `h2` umstellen (die Karten sind die Hauptabschnitte der Seite); „Lernuebersicht“ als `h2` auszeichnen. Optische Groesse bleibt ueber die vorhandenen Klassen unveraendert.

#### C9 – Header markiert „Lernen“ auf `/ueber`, `/zahlen` und `/prinzipien` als aktuelle Seite
- **Beschreibung:** `isActive('/lernen')` liefert `true`, wenn der Pfad in `LEARN_PATHS` liegt (`Header.tsx:14`, `57-58`). Der Link bekommt dann `aria-current="page"` (`Header.tsx:77`, ebenso im Mobile-Menue `121`), obwohl der Nutzer auf `/zahlen` oder `/ueber` ist. Das ist fuer Screenreader eine falsche Seitenangabe.
- **Datei:Zeile:** `src/components/Header.tsx:14`, `57-58`, `77`, `121`.
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** `aria-current="page"` nur setzen, wenn `path === link.href`; fuer die Nebenrouten hoechstens eine eigene Hervorhebung ohne `aria-current` oder die Links in ein Untermenue aufnehmen.

#### C10 – Hinweis auf die Theme-Taste `T` widerspricht dem Verhalten auf `/trainer`
- **Beschreibung:** Der Header-Button hat den Tooltip „Theme wechseln (T)“ (`Header.tsx:90`), und der Picker-Footer sagt „Druecke T, um Themes zu wechseln, ohne diesen Dialog zu oeffnen“ (`ThemePicker.tsx:95`). Auf `/trainer` setzt der Trainer beim Mount dauerhaft `typingActive = true` (`Trainer.tsx:236`, `App.tsx:329`, `498`), und der globale Handler bricht bei `typingActive` sofort ab (`App.tsx:358`). Nach dem Schliessen des Pickers tut `T` auf `/trainer` daher nichts, obwohl der Hinweis genau das verspricht; auch der Header-Tooltip ist dort irrefuehrend.
- **Datei:Zeile:** `src/App.tsx:329`, `355-377`, `498`; `src/components/Trainer.tsx:232-240`; `src/components/Header.tsx:90`; `src/components/ThemePicker.tsx:95`.
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Entweder `T` auf `/trainer` ausserhalb der Texteingabe erlauben (z. B. wenn kein Tipp-Fokus aktiv ist) oder den Tooltip/Picker-Hinweis auf `/trainer` ausblenden bzw. anpassen („Im Trainer tippt T den Buchstaben T“).

#### C11 – README beschreibt die alte Trainer-Oberflaeche
- **Beschreibung:** Das README nennt „Buchstaben-Set mit Konfidenz und gesperrten Tasten, Fokus-Details (zuletzt/Best)“ (`README.md:26-27`) und „Ergebnisbildschirm“ (`README.md:30`). Diese Elemente wurden durch die fortlaufende Lektion, das Inline-Ergebnis und die Lernuebersicht ersetzt. Auch die „Lernpfad“-Beschreibung ist allgemein, aber nicht falsch.
- **Datei:Zeile:** `README.md:25-31` (besonders `26-27`, `30`).
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Die Aufzaehlung auf den Ist-Stand bringen: fortlaufende Lektion mit Inline-Ergebnis, Lernuebersicht (Im Fokus / Noch schwach / Freigeschaltet), eingeklapptes Einstellungs- und Profilpanel.

#### C12 – Theme-Vorschau zeigt Mockdaten, die dem Lernmodell widersprechen
- **Beschreibung:** Im Miniatur-Desktop steht „lektion 07 · r und u“, „fokus r u · faellig 3“ und „→ lektion 08: t und z“ (`ThemePreview.tsx:73-75`, `97`). Das suggeriert zwei gleichzeitige Fokusbuchstaben und ein Faelligkeits-/Wiederholungssystem, das es in der keybr-Engine nicht gibt (dort: ein Fokusbuchstabe, Konfidenz pro Taste, kein „faellig“).
- **Datei:Zeile:** `src/components/ThemePreview.tsx:73-75`, `97`.
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Mocktext an das echte Modell angleichen, z. B. „lektion 07 · fokus r“, „konfidenz 0.62“ und „→ lektion 08: fokus t“; die Balkenwerte passend beschriften.

#### C13 – Toter CSS-Code der frueheren Trainer- und Ergebnisansicht
- **Beschreibung:** Folgende Klassen/Regeln werden in keiner TSX-Datei mehr verwendet (per Skript geprueft; `.ch--*` und `.td-bar-fill--*` sind wegen dynamischer Klassennamen faelschlich als „unbenutzt“ erkannt und hier nicht gelistet): `.about-heading + .about-copy` (styles.css:846-848), `.trainer-idle` (1160-1163), `.trainer-headline` (1165-1179), `.trainer-lead` (1181-1188), `.trainer-lead--left` (1190-1193), `.trainer-lead kbd` (1195-1197), `.trainer-actions--center` (1207-1209), `.trainer-idle-note` (1211-1216), `.trainer-result` (1671-1673), `.result-head` (1675-1686), `.result-cell--wide` (1736-1738), `.trainer-key-details` (1871-1879), die Nachfahren-Regeln `.trainer-result .lesson-history` (1804-1806), `.trainer-result .summary-gauges` (1892-1896) und `.result-head .trainer-headline`/`.result-head .trainer-lead` (1710-1717). Ausserdem ist `.result-icon--retry` doppelt definiert (1536-1540 und 1704-1708). Die `#home`-Regel `scroll-margin-top: 0` (161-163) wird von der spaeteren Gruppenregel (363-372) ueberschrieben und ist wirkungslos.
- **Datei:Zeile:** `src/styles.css:846-848`, `1160-1216`, `1536-1540`, `161-163`, `363-372`, `1671-1686`, `1704-1717`, `1736-1738`, `1804-1806`, `1871-1879`, `1892-1896`.
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Die ungenutzten Regeln entfernen und die doppelte Retry-Definition zusammenfuehren; `.trainer-actions` bleibt erhalten, weil es in `App.tsx:234` genutzt wird.

#### C14 – Kleinere Barrierefreiheits-Luecken
- **Beschreibung:** (a) Es gibt keinen „Zum Inhalt springen“-Link; `.sr-only` existiert (`styles.css:109-118`), wird dafuer aber nicht genutzt. (b) Der Fehlerhinweis im Trainer-Footer („Statt e kam r – nochmal.“, `Trainer.tsx:1030-1061`) hat kein `aria-live`; nur das Lektionsergebnis ist eine Live-Region (`Trainer.tsx:761-762`). (c) `.typing-area` traegt ein `aria-label` mit dem gesamten Uebungstext auf einem `<div>` ohne Rolle (`Trainer.tsx:875`); die Rolle ist unbestimmt, und der Text wird parallel als Kindertext angeboten. (d) Die Shift-/Fingerhinweise sind rein visuell/textlich vorhanden, aber nicht mit dem Eingabefeld verkuepft (es gibt kein Eingabefeld).
- **Datei:Zeile:** `src/styles.css:109-118`; `src/components/Trainer.tsx:761-762`, `875`, `1029-1061`; `src/App.tsx:622-642` (`<div className="site">` ohne Skip-Link).
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Skip-Link als erstes fokussierbares Element vor dem Header einfuegen; den Fehlerhinweis in einen `role="status"`-Bereich legen; `.typing-area` entweder mit `role="group"`/`aria-roledescription` versehen oder das `aria-label` entfernen und den Text ueber eine sichtbare Ueberschrift kontextualisieren.

#### C15 – Footer-Raster hat bei 640–1023 px drei Spalten fuer zwei Link-Spalten
- **Beschreibung:** Der Footer enthaelt zwei Link-Spalten (`Footer.tsx:13-34`: „Lernen“ und „Mehr“). Ab 640 px stellt `.footer-cols` auf `repeat(3, minmax(0, 1fr))` um (`styles.css:3622-3637`). Die dritte Spalte bleibt leer; die beiden vorhandenen Spalten werden unnoetig schmal, besonders im Bereich 640–1023 px, in dem der Footer noch untereinander steht.
- **Datei:Zeile:** `src/components/Footer.tsx:13-34`, `59-72`; `src/styles.css:3622-3637`.
- **Schwere:** P2
- **Aufwand:** S
- **Vorschlag:** Ab 640 px auf `repeat(2, minmax(0, 1fr))` bleiben oder eine dritte sinnvolle Spalte ergaenzen; eine feste Breite fuer `.footer-brand` ist bereits vorhanden.

---

## 4. Empfehlung: Top 5 fuer Design/UX

1. **Kontraste themeweit absichern (C1, C5):** Abgeleitete Text-Tokens (`--t-brand-text`, `--t-muted-text`, `--t-danger`) einfuehren und fuer alle 22 Themes auf mindestens 4,5:1 pruefen, ohne die 1:1-Palettenwerte anzutasten. Das betrifft besonders Rosé Pine (helles Highlight-Theme) und Everforest.
2. **Theme-Start robust machen (C3, C4):** `:root`-Fallback bzw. validiertes Anwenden beim Mount, `theme-color` mitfuehren, `--t-scroll-thumb` und `--t-img-outline` uebernehmen.
3. **Fokus-Erklaerung konsistent machen (C2, C12):** Dieselbe Konfidenz-Metrik wie die Engine in `AlgorithmSection` und im Theme-Preview-Mocktext verwenden, damit `/methode`, Lernuebersicht und Vorschau dieselbe Geschichte erzaehlen.
4. **Dialog und Navigation barrierefrei schliessen (C6, C8, C9, C14):** Fokusfalle und `inert` im ThemePicker, `h2`-Hierarchie, korrektes `aria-current`, Skip-Link und Live-Fehlerhinweis.
5. **Mobile und Doku aufraeumen (C7, C10, C11, C13, C15):** Seitenaktionen auf Mobil sichtbar lassen, `T`-Hinweis an den Trainer anpassen, README aktualisieren, toten CSS-Code entfernen und das Footer-Raster korrigieren.
