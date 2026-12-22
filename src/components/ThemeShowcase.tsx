import { getTheme } from '../themes'
import { ThemeNameList } from './ThemeNameList'
import { ThemePreview } from './ThemePreview'

type Props = {
  current: string
  onSelect: (id: string) => void
  onOpenPicker: () => void
}

const FEATURED = ['tokyo-night', 'catppuccin', 'gruvbox', 'nord', 'osaka-jade', 'rose-pine']

/** The current theme as a large desktop, six quick picks, and every name. */
export function ThemeShowcase({ current, onSelect, onOpenPicker }: Props) {
  const active = getTheme(current)
  const featured = FEATURED.map(getTheme).filter((theme) => theme.id !== current)
  const cards = [active, ...featured].slice(0, 6)

  return (
    <div className="theme-showcase">
      <button
        type="button"
        className="theme-main"
        onClick={onOpenPicker}
        aria-label={`Aktives Theme: ${active.name}. Alle Themes öffnen.`}
      >
        <ThemePreview theme={active} />
        <span className="theme-main-badge">
          <span className="theme-main-dot" aria-hidden="true" />
          {active.name}
          <span className="theme-main-hint">Theme wählen</span>
        </span>
      </button>

      <div className="theme-grid" role="group" aria-label="Schnellauswahl Themes">
        {cards.map((theme) => {
          const selected = theme.id === current
          return (
            <button
              type="button"
              key={theme.id}
              className={`theme-card${selected ? ' theme-card--selected' : ''}`}
              aria-pressed={selected}
              onClick={() => onSelect(theme.id)}
            >
              <ThemePreview theme={theme} compact />
              <span className="theme-card-name">
                {theme.name}
                {selected && <span className="theme-card-active">aktiv</span>}
              </span>
            </button>
          )
        })}
      </div>

      <ThemeNameList
        ariaLabel="Alle Themes"
        listClassName="theme-list"
        buttonClassName="theme-list-button"
        activeButtonClassName="theme-list-button--selected"
        currentTheme={current}
        onSelect={onSelect}
      />
    </div>
  )
}
