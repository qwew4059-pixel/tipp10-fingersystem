import { THEMES } from '../themes'

type ThemeNameListProps = {
  ariaLabel: string
  listClassName: string
  buttonClassName: string
  activeButtonClassName: string
  currentTheme: string
  onSelect: (id: string) => void
}

/** Every theme as a compact slash-separated name list (showcase and footer). */
export function ThemeNameList({
  ariaLabel,
  listClassName,
  buttonClassName,
  activeButtonClassName,
  currentTheme,
  onSelect,
}: ThemeNameListProps) {
  return (
    <ul className={listClassName} aria-label={ariaLabel}>
      {THEMES.map((theme, index) => {
        const selected = theme.id === currentTheme
        return (
          <li className="theme-list-item" key={theme.id}>
            <button
              type="button"
              className={`${buttonClassName}${selected ? ` ${activeButtonClassName}` : ''}`}
              aria-pressed={selected}
              onClick={() => onSelect(theme.id)}
            >
              {theme.name}
            </button>
            {index < THEMES.length - 1 && (
              <span className="theme-list-sep" aria-hidden="true">
                /
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
