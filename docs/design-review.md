# Design-Review – Omarchy-Feinschliff (Prompt 7)

- **Datum:** 21.12.2026
- **Umfang:** Subagent 1 (Omarchy-Referenz), nur lesend. Keine Dateien durch den Subagent geändert.
- **Vergleichsstand:** `docs/audit/design.md`, `src/styles.css`, `src/themes.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `Header.tsx`, `Footer.tsx`, `PageIntro.tsx`, `Trainer.tsx`, `TypingKeyboard.tsx`, `AlgorithmSection.tsx`, `StatisticsPage.tsx`, `StatisticsCharts.tsx`, `ThemeShowcase.tsx`, `ThemePicker.tsx`, `ThemePreview.tsx`, `Figures.tsx`, `PixelField.tsx`, `TypewriterTail.tsx`, `PixelWordmark.tsx`.
- **Externe Referenz (abgerufen am 21.12.2026):**
  - `https://omarchy.org/` (Live-HTML und CSS)
  - `https://omarchy.org/_astro/page-seo.BtpIeUei.css` (Theme-Tokens, Utilities, Fokus-, Link-, Button- und Elevation-Regeln)
  - `https://omarchy.org/news/2026/09/omarchy-org-redesign-launches-with-29-languages/` (Redesign-Beschreibung: „More pixels, fewer soft gradients“)
  - `https://omarchy.org/themes/`, `https://omarchy.org/doctrine/`
- **Methode:** Statischer Abgleich von HTML/CSS der Live-Seite mit dem lokalen Quellstand; Kontrastwerte und Token-Ableitungen stehen in [docs/theme-contrast.md](theme-contrast.md).

## 1. Gestaltungsregeln aus omarchy.org

1. **Harte Kanten, null Radius.** Die Radius-Tokens sind durchgehend `0px` (`--radius-sm` bis `--radius-4xl`). Keine weichen Karten, Pillen oder Buttons; die Pixel-/Terminal-Optik bleibt eckig.
2. **Zwei Schriften mit klarer Rolle.** Geist Variable für Überschriften und Lesetexte, JetBrains Mono für Kicker, Metadaten, Terminal-/Zahleninhalte und Tastaturdetails. Überschriften `font-semibold` mit leicht negativem Tracking; Prosa ca. 15 px mit `leading-relaxed` (1,625) und `text-wrap: pretty`; Mono-Labels ca. 12 px in `text-muted`.
3. **Ruhiges 4-px-Raster.** Container `max-w-6xl` = 1152 px mit 16/24 px Innenabstand; Sektionen `py-12`/`lg:py-24` = 48/96 px; Header 56 px; Kartenpadding meist 24 px.
4. **Haarlinien und Theme-Elevation statt schwerer Schatten.** Struktur entsteht durch 1-px-Linien in `border-subtle`/`border-strong` und `ring-elevation` (`box-shadow: var(--t-elevation)`); Hover nutzt `--t-elevation-hover`.
5. **Farben sind semantische Theme-Rollen.** Kein festes „Omarchy-Grün“: `--t-brand` ist je Theme Grün, Blau, Teal, Orange oder Grau. Alle 22 Paletten sind 1:1 aus den System-Themes übernommen; Hell/Dunkel bestimmt das Theme inklusive `color-scheme`.
6. **Links und Buttons folgen einem Muster.** Links: `underline-offset-4`, Dekoration transparent → `currentColor`/Brand bei Hover; aktive Seite `aria-[current=page]` in Brand. Buttons: flach, ca. 40 px hoch, `font-medium`, `150ms ease-out`, aktive Rückmeldung `scale(.96)`, Fokus `outline: 2px solid var(--t-brand)` mit 2 px Offset.
7. **Bewegung kurz und ruhig.** Standardübergänge 150 ms `ease-out`; Reveals und Theme-Wipe sind die bewussten Ausnahmen. `prefers-reduced-motion` schaltet Animationen und Smooth Scrolling ab.
8. **Pixel als Markenzeichen, sparsam eingesetzt.** Pixel-Wordmark, Pixel-Feld, Mono-Kicker und Terminal-Fenster erzeugen die Identität; Inhalte bleiben klar und lesbar. „More pixels, fewer soft gradients.“
9. **Hell und Dunkel früh und vollständig.** Jedes Theme setzt `color-scheme` und seine Flächen; Scrollbalken, Selektion und Bild-/Vorschaurahmen sind mitgestaltet.
10. **Direkte, technische Sprache.** Kurze, konkrete Sätze statt Marketing-Floskeln; Tastenkürzel und Zustände werden benannt.

## 2. Bestandsaufnahme je Bereich

| Bereich | Bestand | Einordnung |
| --- | --- | --- |
| **Kopfbereich** | 56 px hoch, transparent über dem Hero, auf Unterseiten/gescrollt `color-mix` + Backdrop-Blur, Logo, Theme-Button, „Loslegen“-CTA, Mobile-Menü. | Sehr nah an omarchy.org (`h-14`, Blur-Header). Abweichungen: Nav-Hover ohne Flächenwechsel, aktive Seite auf Infoseiten falsch markiert, einige Ziele unter 44 px. |
| **Navigation** | 5 Links ab 768 px (`Lernen`, `Trainer`, `Methode`, `Themes`, `Statistik`), aktiver Link mit 2-px-Brand-Unterlinie; mobil Aufklappmenü. | Klar und konsistent. `LEARN_PATHS` setzt `aria-current="page"` für `/ueber`, `/zahlen`, `/prinzipien` auf „Lernen“ (falsch). `T`-Tooltip widerspricht dem Trainer. |
| **Startseite** | Hero mit Canvas-Pixel-Feld, Pixel-Wordmark, Callout, H1, CTA-Paar; darunter CTA-Band mit zweitem CTA-Paar und Statistik-Link. | Starke Identität, gute Hierarchie, großzügiger Weißraum. Reveal (550 ms + 90 ms Staffel) und Callout-/Button-Hover können ruhiger werden. |
| **Trainer – Grundfläche** | Shell mit Pfadzeile, 2-px-Fortschritt, 4 Live-Kennzahlen, Typing-Bereich (min. 280/310 px), Tastatur ab 700 px, Modusleiste, Lernübersicht, eingeklapptes Einstellungs-/Datenpanel, Footer mit Fingerhinweis und Aktionen. | Funktional und dicht; guter Omarchy-/Terminal-Look. **Wichtigster Bruch:** das Inline-Ergebnis wächst im `.trainer-body` und schiebt Tastatur und folgende Bereiche nach unten, während die nächste Lektion bereits läuft. |
| **Trainer – Lernübersicht** | 3-spaltiges Raster (Im Fokus / Noch schwach / Freigeschaltet), Chips mit winzigen Werten, 4-px-Meter, Fußnote. | Inhaltlich stark an die Engine gekoppelt. Typografie ist teils zu klein (8,5–10,5 px für funktionale Labels); Überschrift ist `h3` nach `h1`. |
| **Trainer – Ergebnis** | Inline-Karte mit Icon, Kicker, Notiz, 4 Ergebniszellen, Fokus-Chip; bleibt nach Abschluss stehen. | Klar lesbar, gute Zahlenhierarchie. Retry-Farbe hartcodiert (`#e5c07b`) und doppelt definiert; Ergebniszellen ohne `tabular-nums`; Layoutsprung siehe oben. |
| **Trainer – Einstellungen** | `<details class="trainer-panel">` mit Summary-Meta, Gauges, Layout-/Tempo-/Zeichen-Reglern, weiteren keybr-Optionen, Lerndaten-Export/Import, Verlauf, Reset. | Gut gruppiert und standardmäßig geschlossen. Sehr kompakte Bedienung (Selects/Tabs/Summary ~26–30 px hoch), auf Touch zu klein; Fokus über den globalen Ring sichtbar. |
| **Statistikseite** | PageIntro, 7 KPI-Karten, 2 SVG-Diagramme, 30 Buchstabenkarten, Panels „Schwächste Tasten“ und „Freischaltungen“, leerer Zustand. | Sehr konsistent mit dem Rest. Kartenstruktur verschwindet in Themes mit `borderSubtle === bg`; Chart-Ticks sind mobil sehr klein; KPI-/Panel-Raster nutzt `border-subtle` als Trenner. |
| **Themes-Seite** | Großes aktives Preview, 6 Schnellwahlkarten (3/6 Spalten), vollständige 22er-Namensliste mit `/`-Trennern. | Entspricht dem offiziellen Theme-Bereich. Auswahlzustand Brand-Rahmen plus 1-px-Ring; Karten brauchen in grenzlosen Themes Elevation. |
| **Theme-Auswahl (Picker)** | Overlay mit Blur, Dialog bis 980 px, 1/2/3-spaltige Karten, Schließen-Button, Escape, Fokus-Rückgabe, Scroll-Sperre, Fußhinweis. | Gute Basis und Live-Vorschauen. Fokusfalle/`inert` fehlt; `T`-Hinweis stimmt auf `/trainer` nicht; `ThemePreview` zeigt Mockdaten, die dem Lernmodell widersprechen. |
| **Footer** | Pixel-Feld, Wortmarke, Claim, 3 Fakten, 2 Linkspalten, alle 22 Themes als Textliste mit `/`, Rechtstext, CTA. | Vollständig und atmosphärisch stimmig. `.footer-cols` nutzt ab 640 px drei Spalten für zwei Linkgruppen; Textlinks sind auf Touch zu klein. |
| **Infoseiten** (`/lernen`, `/methode`, `/ueber`, `/zahlen`, `/prinzipien`) | Einheitliche PageIntro, Karten/Prinzipien/Figuren/Zitat, Typewriter auf `/ueber`, Zähler auf `/zahlen`. | Ruhig und konsistent. Karten mit `border-subtle` verlieren in Last Horizon/Solitude ihre Kante; Kartenüberschriften sind `h3` nach `h1`; Seitenaktionen sind auf Mobil sichtbar (`.page-intro .section-heading-action`). |

**Bereits gut gelöst (nicht anfassen):** 22 Paletten 1:1, `color-scheme` in den Theme-Blöcken, Tokens für Flächen/Texte/Brand, 1152-px-Container, 48/96-px-Sektionen, 56-px-Header, harte Kanten, Fokusringe mit 2 px Brand, `::selection`, Blur-Header, reduzierte Bewegung in PixelField/Typewriter/Figures, Fokus-Rückgabe im Picker, Theme-Wipe, mobile Aufklappnavigation.

## 3. Priorisierte Änderungen

### P1 – wichtige Konsistenz- und Qualitätslücken

#### D1 – Theme-Start: frühe Hintergründe, `color-scheme`, ungültige Werte, `theme-color`
- **Ort:** `index.html`, `src/themes.ts`, `src/main.tsx`.
- **Aktuell:** Frühe `<style>`-Regel setzt Hintergründe nur für die 5 hellen Themes; alle anderen starten mit Tokyo-Night-Hintergrund, auch Vantablack/Last Horizon. Frühes `color-scheme` fehlt. Inline-Skript übernimmt jeden String aus `localStorage['tipp10-theme']` ungeprüft; `buildThemeCss()` erzeugt nur `[data-theme="…"]`-Blöcke ohne `:root`-Fallback. Bei ungültigem Wert bleiben alle `--t-*`-Variablen undefiniert. `<meta name="theme-color">` ist statisch `#0e0e14` und wird erst beim Wechsel aktualisiert.
- **Vorschlag:** Früh `color-scheme: dark` auf `html` und `light` für helle Themes setzen; frühe Hintergründe für alle 22 Themes aus `THEMES` ableiten (z. B. Vite-Plugin `transformIndexHtml` oder synchron gehaltene Liste); Inline-Skript nur bekannte Theme-IDs setzen; `:root`-Fallback mit Tokyo-Night-Tokens bzw. valides `applyTheme(readTheme())` beim Mount; `meta[name=theme-color]` passend setzen.
- **Begründung:** Verlangt korrekte frühe Hintergründe/`color-scheme`; verhindert Flash und unlesbare Seite bei kaputtem Storage.

#### D2 – Karten und Trennlinien in grenzlosen Themes sichtbar halten
- **Ort:** `src/styles.css`: `.chapter-card`, `.algo-card`, `.theme-main`, `.theme-card`, `.picker-card`, `.stats-chart-card`, `.stats-panel`, `.stats-kpi-grid`, `.stats-weak-list`, `.stats-empty`, `.lesson-result`, `.quote-card`, `.trainer-custom`, `.trainer-import-preview`, `.section + .section`; Elevation bisher nur `.trainer-shell` und `.figure-card`.
- **Aktuell:** Fast alle Karten und Zellraster nutzen `border: 1px solid var(--t-border-subtle)` bzw. `background: var(--t-border-subtle)` als Trenner. In **Last Horizon** und **Solitude** verschwinden Rahmen und Rasterlinien; in weißen Themes sind sie blass.
- **Vorschlag:** Einheitliches Panel-Muster wie `ring-elevation`: `box-shadow: var(--t-elevation)` zusätzlich zum Rand, bei interaktiven Karten Hover `var(--t-elevation-hover)`. Für strukturelle Linien und Zellraster eine abgeleitete Linienfarbe nutzen, z. B. `--t-line: color-mix(in srgb, var(--t-border-strong) 35%, var(--t-border-subtle))`, statt rohem `border-subtle` als Fläche. Ausgewählte Karten behalten Brand-Ring plus Elevation. Palettenwerte unverändert lassen; Last Horizon, Solitude, White, Rosé Pine und Tokyo Night prüfen.
- **Begründung:** Alle 22 Themes zeigen dieselbe räumliche Struktur; omarchy.org nutzt dafür Elevation-Tokens.

#### D3 – Trainer: kein Layoutsprung beim Erscheinen des Inline-Ergebnisses
- **Ort:** `src/components/Trainer.tsx` (`renderOutcome`, `.trainer-body`), `src/styles.css` (`.trainer-body`, `.lesson-result`, Ergebnisraster).
- **Aktuell:** Nach Abschluss wird `.lesson-result` im normalen Fluss unter `.typing-area` eingefügt, während `finishLesson()` sofort die nächste Lektion lädt. Die Karte erhöht `.trainer-body` und schiebt Tastatur, Modusleiste und Lernübersicht nach unten – genau beim Start der nächsten Eingabe. Mobil ist der Sprung größer.
- **Vorschlag:** Festen Ergebnis-Slot im `.trainer-body` reservieren (z. B. CSS-Grid mit `.typing-area` und `.trainer-result-slot` mit konstanter Mindesthöhe) oder Karte als Overlay/Toast innerhalb der bestehenden Höhe ohne Textverdeckung. `min-height` von `.trainer-body` so setzen, dass Trainer mit/ohne Ergebnis gleich hoch bleibt. `.result-cell-value` und `.lesson-history-value` auf `font-variant-numeric: tabular-nums`; für `.finger-hint`/`.trainer-footer` Zeilenreserve prüfen.
- **Begründung:** „Keine Layoutsprünge beim Tippen“; einziger größerer Sprung im Tippablauf. Messung: Oberkante `.trainer-keyboard` vor/nach Abschluss.

#### D4 – Touch-Ziele und Touch-Verhalten
- **Ort:** `src/styles.css`: `.btn`, `.btn--sm`, `.btn--lg`, `.icon-btn`, `.logo-link`, `.header-cta`, `.quote-play`, `.trainer-mode-tab`, `.trainer-setting select`, `.trainer-advanced summary`, `.picker-close`, `.footer-link`, `.theme-list-button`, `.footer-theme-button`, `.trainer-check`.
- **Aktuell:** Viele primäre Bedienelemente sind 30–36 px hoch; Textlisten im Footer/Themes-Seite haben nur Zeilenhöhe (~22–24 px). `touch-action: manipulation` fehlt global.
- **Vorschlag:** Global `a, button, input, select, textarea, [role='button'] { touch-action: manipulation; }`. Unter `@media (pointer: coarse), (max-width: 699px)` primäre Ziele auf mindestens 44 px bringen (Buttons, Icon-Buttons, Logo-Link, Header-CTA, Section-Link, Modus-Tabs, Footer-Aktionen, Panel-/Advanced-Summary, Quote-Play, Picker-Close, Selects/Checkbox-Labels). Dichte Textlinks auf Touch mindestens 36 px hoch mit `padding-block` und größerem Zeilenabstand; Trennzeichen bleiben ausgerichtet. Desktop kompakt.
- **Begründung:** Touch-Bedienung an 390 px; offizielle Links/Buttons liegen bei 40 px.

#### D5 – Übergänge vereinheitlichen und `prefers-reduced-motion` vollständig machen
- **Ort:** `src/styles.css`: `.btn`, `.bar > span`, `.site-header`, `.hero-intro [data-hero-stagger]`, `.algo-row-fill`, `.lesson-history-bar`/`.learning-meter`, Theme-Wipe, Reduced-Motion; JS-Prüfungen in `PixelField.tsx`, `TypewriterTail.tsx`, `Figures.tsx`, `themes.ts` bereits vorhanden.
- **Aktuell:** Viele Übergänge nutzen `ease` statt `ease-out`, Balken animieren 400–500 ms, Hero-Rise 550 ms + 90 ms Staffel. Reduced-Motion deaktiviert nur einige Elemente; Balken, Fortschritt, Header-/Footer-/Theme-Listen-Transitions usw. laufen weiter.
- **Vorschlag:** Interaktive Farb-/Rand-/Schattenübergänge auf `150ms ease-out` vereinheitlichen; Balken/Fortschritt auf 200–240 ms begrenzen; Hero-Rise ca. 420 ms mit 60 ms Staffel; Theme-Wipe ca. 380–420 ms `ease-out`. Reduced Motion mit breiter Regel absichern: `*, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }` plus gezieltes `animation: none` für Caret/Overlay/Logo-Wipe; JS-Static-Pfade bleiben.
- **Begründung:** „Übergänge kurz und ruhig“, vollständige Reduced-Motion-Unterstützung; omarchy.org nutzt 150 ms `ease-out`.

#### D6 – ThemePicker: echte Fokusfalle und Hintergrund `inert`
- **Ort:** `src/components/ThemePicker.tsx`, `src/App.tsx` (Picker liegt innerhalb `.site`).
- **Aktuell:** Dialog hat `role="dialog"`, `aria-modal="true"`, Escape, Fokus auf Schließen-Button, Fokus-Rückgabe und Body-Scroll-Sperre. Es fehlen Tab-Falle und `inert`-Schutz; mit Tab erreicht man Header, Inhalt und Footer hinter dem Overlay. `.site` selbst darf nicht `inert` werden, weil der Picker ein Kind von `.site` ist.
- **Vorschlag:** Beim Öffnen `header.site-header`, `main` und `footer.site-footer` per DOM-Property `inert = true` setzen (im Cleanup zurücksetzen). Im Keydown-Handler `Tab`/`Shift+Tab` auf fokussierbare Elemente innerhalb `.picker` zyklisch halten (Schließen-Button + Karten); Fokus beim Öffnen auf Schließen-Button, Escape/Overlay-Klick bleiben. Schließen-Button auf Touch 44 px.
- **Begründung:** Ein modaler Dialog muss den Fokus führen; zentrale Tastatur-/Fokusqualität.

### P2 – Feinschliff und Konsistenz

#### D7 – Link-, Button- und Hover-Sprache vereinheitlichen
- **Ort:** `src/styles.css`: `.btn`, `.header-nav-link`, `.section-link`, `.figure-link`, `.footer-link`, `.theme-list-button`, `.footer-theme-button`, `.hero-callout-link`.
- **Aktuell:** `.btn--primary:hover` nutzt `filter: brightness(1.08)`; `.btn` 36 px, `.btn--lg` 40 px; aktive Rückmeldung nur bei Primary. Nav-Hover wechselt nur Textfarbe. Link-Hover uneinheitlich. Übergänge nutzen `ease`.
- **Vorschlag:** Buttons: `.btn` 40 px, `.btn--lg` 44 px, `.btn--sm` 34–36 px (Touch separat); Hover über Theme-Token-Mischung statt `filter` (Kontrast mit Theme-Bericht abstimmen), aktive Rückmeldung einheitlich `translateY(1px)`/`scale(.98)`. Header-Nav-Hover: Fläche `var(--t-surface-2)` + Textfarbe, aktive Unterlinie behalten. Links: einheitlich `underline-offset: 4px`, Hover Brand + `text-decoration-color: currentColor`, `150ms ease-out`; Fokus auf Textlinks ggf. `outline-offset: 4px`.
- **Begründung:** Ruhigere, vorhersagbare Interaktion; Filter-Hover kann Kontraste verschlechtern.

#### D8 – Navigation: aktive Seite korrekt markieren, `T`-Hinweis ehrlich machen
- **Ort:** `src/components/Header.tsx` (`LEARN_PATHS`, `isActive`, Tooltip), `src/components/ThemePicker.tsx` (Fußtext), `src/App.tsx` (globaler `T`-Handler).
- **Aktuell:** `LEARN_PATHS` markiert `/ueber`, `/zahlen`, `/prinzipien` als „Lernen“ aktiv inkl. `aria-current="page"`. `T` wechselt auf `/trainer` kein Theme, weil der Trainer dauerhaft `typingActive = true` meldet; auch bei geöffnetem Picker ist `T` gesperrt. Tooltip und Picker-Fußtext versprechen den Shortcut dennoch.
- **Vorschlag:** `aria-current="page"` nur bei `path === link.href`; visuelle Hervorhebung auf exakte Route begrenzen. Tooltip kontextabhängig: „Theme wechseln“ allgemein, `(T)` nur wenn Shortcut aktiv ist; Picker-Fußtext auf `/trainer` ersetzen („Im Trainer tippt T den Buchstaben T.“) oder `T` im Picker erlauben.
- **Begründung:** Falsche `aria-current`-Angaben und ein nicht funktionierender angekündigter Shortcut sind Inkonsistenzen.

#### D9 – Typografie-Untergrenze und Zahlenkonsistenz
- **Ort:** `src/styles.css`: `.learning-chip-value`, `.learning-chip-tag`, `.learning-chip-bar`, `.result-cell-label`, `.lesson-history-value`, `.stats-chart-tick`, `.stats-chart-foot`, `.stats-weak-rank`, `.stats-letter-error`, `.mono-kicker`.
- **Aktuell:** Funktionale Werte/Labels teils 8,5–10 px; Chart-Ticks mobil effektiv ~9 px. Ergebnis- und Verlaufswerte ohne `tabular-nums`. Offizielle Mono-Metadaten liegen bei 12 px.
- **Vorschlag:** Funktionale Kleintexte auf mindestens 11–12 px anheben: `.learning-chip-value` 10,5–11 px, `.learning-chip-tag` 9,5–10 px, `.learning-chip-bar` 3 px; `.result-cell-label` 11,5 px; `.stats-weak-rank` 11 px; `.stats-chart-foot` 12 px; SVG-Ticks so dimensionieren, dass sie auf 360 px Karte mindestens ~10 px sichtbar sind (Basis 12,5 px, Desktop 10,5 px; im Browser messen), `fill` kontrastsicher. `font-variant-numeric: tabular-nums` für `.result-cell-value`, `.lesson-history-value`, `.stats-unlock-number` (KPI hat es). Mikro-Schrift nur in `ThemePreview`.
- **Begründung:** Lesbarkeit in hellen wie dunklen Themes, konsistente Zahlenbreiten.

#### D10 – ThemePreview an das echte Lernmodell angleichen
- **Ort:** `src/components/ThemePreview.tsx` (Balken, Terminaltext, aktive Tasten), `src/styles.css` (kompakte Ausblendung über `p:nth-of-type`).
- **Aktuell:** Mock zeigt „lektion 07 · r und u“, „fokus r u · fällig 3“ und „→ lektion 08: t und z“; suggeriert zwei Fokusbuchstaben und ein Fälligkeitssystem. `f` und `r` sind als aktive Tasten markiert; Balkenwerte rendern `(width/100).toFixed(2)` mit Punkt.
- **Vorschlag:** Text auf reales Modell umstellen, z. B. `lektion 07 · fokus r`, `konfidenz r · 0,62`, `tempo 42 wpm · genauigkeit 96 %`, `→ lektion 08 · fokus t`; nur `r` als aktive Taste markieren. Balkenwerte deutsch formatieren (`0,82` oder `82 %`). Anzahl/Reihenfolge der `<p>`-Kinder sowie `.td-dim`/`.td-brand` beibehalten, damit die kompakte Ausblendung weiter funktioniert.
- **Begründung:** Vorschau soll dieselbe Lernlogik zeigen wie Trainer, Statistik und Methode.

#### D11 – Footer-Raster: zwei Spalten statt leerer dritter Spur
- **Ort:** `src/styles.css` (`.footer-cols`).
- **Aktuell:** Ab 640 px `repeat(3, minmax(0, 1fr))` für zwei Linkgruppen; zwischen 640 und 1023 px bleiben die Gruppen unnötig schmal und rechts leer.
- **Vorschlag:** 3-Spalten-Regel entfernen bzw. `repeat(2, minmax(0, 1fr))`; auf Desktop optional `max-width: 32rem` bzw. ruhige rechte Kante. Auf 390/768/1024/1440 prüfen.
- **Begründung:** Sauberer Rasterabschluss; Spaltenzahl passt zum Inhalt.

#### D12 – Zusatz-Tokens und harte Statusfarben ablösen
- **Ort:** `src/styles.css`: `--t-danger`-Defaults, `.result-icon--retry` (doppelt), `.algo-row-fill--low`, `.key--wrong`, `.key[data-finger]`, `.picker-overlay`/`.picker`; `src/themes.ts` Tokens.
- **Aktuell:** Fehlerfarbe für 17 dunkle Themes identisch Tokyo-Rot; Retry-Gelb und weiße Schrift auf `.key--wrong` theme-unabhängig und teils kontrastarm; doppelte Retry-Regel toter Altcode. Scroll-/Bild-Tokens aus omarchy.org (`--t-scroll-thumb`, `--t-img-outline`) fehlen; `.picker`/`.keyboard-scroll` nutzen Browser-Standard-Scrollbalken.
- **Vorschlag:** Statusfarben aus `docs/theme-contrast.md` übernehmen: semantische Tokens für Danger/Soft/Danger-Ink (und ggf. Success) bzw. abgeleitete Overrides; `.result-icon--retry`, `.algo-row-fill--low`, `.key--wrong` darauf umstellen; doppelte/dunkle Altregel entfernen. Scrollbalken mit `scrollbar-width: thin; scrollbar-color: var(--t-brand) ...` wie omarchy `.scroll-accent`; Theme-Previews mit `outline: 1px solid var(--t-img-outline)` ergänzen. Die 8 Fingerfarben dürfen als bewusstes Zuordnungssystem bleiben, Sichtbarkeit der Labels prüfen.
- **Begründung:** Einheitliche Fehler-/Retry-Darstellung über alle 22 Themes; schließt Audit C5/C4 sinnvoll, ohne Palettenwerte zu ändern.

#### D13 – Statistikseite: Diagramm- und Panel-Details
- **Ort:** `src/components/StatisticsCharts.tsx`, `src/styles.css` (`.stats-chart-foot`, `.stats-chart-tick`, `.stats-weak-list`, `.stats-unlock-percent`, `.stats-note`).
- **Aktuell:** Chart-Ticks klein; Fußzeile besteht aus zwei Spans ohne sichtbaren Trenner („3 Ergebnisse21.12.2026“ für Screenreader/`innerText`); „Aktives Layout“ steht als Fließtext-Note unter dem Raster statt als Kicker/Pill im Abschnittskopf; Brand-Prozentwerte hängen an Kontrastsicherheit von `--t-brand`.
- **Vorschlag:** In `.stats-chart-foot` expliziten Trenner ergänzen (`<span aria-hidden="true">·</span>` oder „Zeitraum:“) und bei Umbruch mit `row-gap` trennen. Layout-Hinweis als `.pill` neben dem Buchstabenraster-Titel oder als Kicker führen. Karten/Elevation und Linienfarben aus D2 übernehmen; für Prozent-/Link-Akzente kontrastsicheres Brand-Text-Token nutzen.
- **Begründung:** Lesbarkeit und Konsistenz mit anderen Abschnittsköpfen.

#### D14 – Trainer-Details: Lernübersicht und Einstellungspanel lesbarer und taktil sauberer
- **Ort:** `src/components/Trainer.tsx` (Lernübersicht, Einstellungen), `src/styles.css` (Lernübersicht, Modi/Einstellungen).
- **Aktuell:** Dichte, kleine Labels; Modus-Tabs wirken wie Text-Badges; Selects/Ranges/Checkboxen klein; `<summary>` auf Touch knapp. Lernübersicht-Überschrift ist `h3` nach `h1`; Einstellungen innen uneinheitlich zentriert.
- **Vorschlag:** Modus-Tabs auf `min-height: 32px` (Touch 44), `padding: 6px 12px`, Schrift 12,5 px; Selects `padding: 6px 8px`; Checkbox-/Radio-Labels `min-height: 28px` (Touch 40–44) und `gap: 10px`; Summary auf Touch `min-height: 44px`. Panel-Trenner aus D2. Lernübersicht-`h3` zu `h2` (optische Größe bleibt). Panel-Innenblöcke auf gemeinsame Kanten ausrichten oder bewusst zentriert lassen und dokumentieren; keine Funktionsänderung.
- **Begründung:** Häufig benutzte Trainer-Bedienung wird auf Touch und kleinen Displays ruhiger; Überschriftenhierarchie konsistent.

### P3 – Aufräumen und semantische Politur

#### D15 – Toten CSS-Altcode entfernen
- **Ort:** `src/styles.css`: ungenutzte Regeln der früheren Trainer-/Ergebnisansicht (u. a. `.about-heading + .about-copy`, `.trainer-idle`, `.trainer-headline`, `.trainer-lead`, `.trainer-actions--center`, `.trainer-result`, `.result-head`, `.result-cell--wide`, `.trainer-key-details`, doppeltes `.result-icon--retry`, `#home`-Ausnahme). `.trainer-actions` bleibt.
- **Vorschlag:** Entfernen, danach Build/Browser-Sichtprüfung; dynamische Klassen nicht entfernen.
- **Begründung:** Weniger Ballast, klarere Kaskade, konsistente Statusfarben.

#### D16 – Semantik und Tastaturhilfen
- **Ort:** `src/App.tsx` (Site-Rahmen, kein Skip-Link), `src/components/Trainer.tsx` (Fehlerhinweis ohne `aria-live`, `.typing-area`-Label), `App.tsx`/`AlgorithmSection.tsx` (`h3`), `StatisticsPage.tsx` (bereits `h2`).
- **Aktuell:** Kein „Zum Inhalt springen“-Link; Fehlermeldung im Trainer-Footer nicht als Live-Region angekündigt; `.typing-area` trägt redundantes `aria-label` mit dem gesamten Text; Unterseiten springen von `h1` auf `h3`.
- **Vorschlag:** Skip-Link als erstes fokussierbares Element vor dem Header (`.sr-only`-Basis, sichtbar bei Fokus, Ziel `<main id="main">`); Fehlerhinweis mit `role="status"`/`aria-live="polite"`; `.typing-area` als `role="group"` mit `aria-roledescription="Übungstext"` oder ohne redundantes `aria-label`; Karten-/Abschnittsüberschriften auf `h2` (optische Klassen bleiben).
- **Begründung:** Tastatur- und Screenreader-Nutzung werden konsistent; keine Design-Neuerfindung.

## 4. Guardrails

- **Alle 22 Themes und ihre Farbwerte in `src/themes.ts` bleiben 1:1 erhalten.** Keine Palettenwerte ändern; nur abgeleitete Verwendungs-Tokens (z. B. `--t-line`, `--t-brand-text`, `--t-focus-ring`, Danger-/Erfolgs-Overrides, `--t-scroll-thumb`, `--t-img-outline`) ergänzen. Kontrastwerte mit [docs/theme-contrast.md](theme-contrast.md) abstimmen.
- **Kein Redesign:** harte Kanten/Radius 0, Pixel-Wordmark/Pixel-Field, Mono-Kicker, Terminal-Ästhetik, bestehende Seitenstruktur und Informationsarchitektur bleiben. Keine neuen Seiten, Routen, Pakete, Fonts, Icons-Bibliotheken oder CSS-Frameworks.
- **Keine neuen dauerhaften Animationen oder dekorativen Farben.** PixelField, Theme-Wipe, Caret und Hero-Reveal bleiben die bewussten Bewegungselemente; `prefers-reduced-motion` muss sie zuverlässig stillstellen.
- **Trainer-Verhalten nicht brechen:** weiterhin sofort tippbar, fortlaufende Lektion, Inline-Ergebnis über der Tastatur, Tastatur ab 700 px, Mobile-Hinweis „Für den PC gedacht“, `T` darf im Trainer niemals beim Tippen stören. Ergebnis-Slot darf Text nicht verdecken.
- **Bestehende Tests/Engine/Persistenz/Import nicht verändern.** CSS-/Markup-Änderungen dürfen Speicherformat, Lernlogik und Import-/Exportverhalten nicht berühren.
- **Mobile nicht mit `overflow-x: hidden` kaschieren:** neue 44-px-Ziele und Footer-Listen müssen bei 390 px ohne Überlauf umbrechen; Tabellen/Charts/Code nicht horizontal abschneiden.
- **Fokus nicht entfernen:** globale `:focus-visible`-Regel behalten; benutzerdefinierte `outline: none` nur mit gleichwertigem Ersatz.
- Keine Commits, kein Push, kein Deploy, keine Rückfragen. Screenshots nur temporär, danach löschen.

## 5. Umsetzungs-Hinweis für den Hauptagenten

1. **Reihenfolge:** D1 + D2 + D12 (Theme-Start, Elevation/Linien, Statusfarben) zuerst, weil sie alle Seiten und Themes betreffen. Danach D3 (Trainer-Layoutstabilität), D4–D6 (Touch, Bewegung, Dialogfokus), dann D7–D14 (Interaktion, Typografie, Vorschau, Footer, Statistik, Trainer-Details), zuletzt D15/D16.
2. **Abhängigkeit zum Schwesterbericht:** Kontraste/Tokenwerte aus [docs/theme-contrast.md](theme-contrast.md) übernehmen; die 22 Paletten nicht doppelt dokumentieren. Bei D1 die frühen Farben aus `THEMES` ableiten oder synchron halten; bei D2/D12 die abgeleiteten Tokens dort dokumentieren.
3. **Abgleich in `docs/status.md`:** Jede ID D1–D16 mit Status „umgesetzt“ oder „begründet offen“ aufführen, inklusive Dateien/Selektoren und Testnachweis. D3-Messung (Tastaturposition vor/nach Ergebnis), D6-Fokusfalle, D1-Fallback bei ungültigem `localStorage`, alle 22 Themes unverändert, Browserprüfung bei mehreren Themes/Breiten dokumentieren.
4. **Browserprüfung:** Dunkel (Tokyo Night, Last Horizon) und hell (White, Rosé Pine), zusätzlich Catppuccin Latte; Breiten 1440/1024/768/390; Seiten `/`, `/trainer` (mit Ergebnis, Lernübersicht, geöffnetem Einstellungsbereich), `/statistik`, `/themes` + Picker, `/ueber`, `/lernen`, `/methode`; Tastaturfokus, `prefers-reduced-motion`, Konsole und Überlauf prüfen; Screenshots temporär speichern und danach löschen.
5. **Bewusst nicht ändern:** mobile Trainer-Bedienbarkeit (Hinweis bleibt), 22-Themes-Auswahl, Pixel-Identität, `T`-Shortcut außerhalb des Trainers, Seitenaktionen auf PageIntro (bereits sichtbar), mobile Aufklappnavigation.
