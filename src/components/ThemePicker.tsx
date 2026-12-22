import { useEffect, useRef } from 'react'
import { THEMES } from '../themes'
import { XIcon } from './Icons'
import { ThemePreview } from './ThemePreview'

type Props = {
  open: boolean
  current: string
  onSelect: (id: string) => void
  onClose: () => void
  shortcutDisabled?: boolean
}

/** Full-screen theme picker with a live desktop preview for every theme. */
export function ThemePicker({ open, current, onSelect, onClose, shortcutDisabled = false }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const background = [
      document.querySelector<HTMLElement>('a.skip-link'),
      document.querySelector<HTMLElement>('header.site-header'),
      document.querySelector<HTMLElement>('main'),
      document.querySelector<HTMLElement>('footer.site-footer'),
    ].filter((element): element is HTMLElement => element != null)
    for (const element of background) element.inert = true

    const getFocusable = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.offsetParent !== null || element === document.activeElement)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const focusable = getFocusable()
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (event.shiftKey && (active === first || !dialogRef.current?.contains(active))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !dialogRef.current?.contains(active))) {
        event.preventDefault()
        first.focus()
      }
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      for (const element of background) element.inert = false
      window.removeEventListener('keydown', onKeyDown)
      previouslyFocused?.focus?.()
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="picker-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="picker"
        role="dialog"
        aria-modal="true"
        aria-labelledby="picker-title"
        ref={dialogRef}
      >
        <div className="picker-head">
          <div>
            <p className="mono-kicker">Themes · {THEMES.length} Paletten</p>
            <h2 className="picker-title" id="picker-title">
              Wähle ein Theme
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn picker-close"
            ref={closeRef}
            onClick={onClose}
            aria-label="Theme-Auswahl schließen"
          >
            <XIcon size={20} />
          </button>
        </div>

        <div className="picker-grid">
          {THEMES.map((theme) => {
            const selected = theme.id === current
            return (
              <button
                type="button"
                key={theme.id}
                className={`picker-card${selected ? ' picker-card--selected' : ''}`}
                aria-pressed={selected}
                onClick={() => onSelect(theme.id)}
              >
                <ThemePreview theme={theme} compact />
                <span className="picker-card-name">
                  <span>{theme.name}</span>
                  {selected ? (
                    <span className="picker-card-tag">aktiv</span>
                  ) : (
                    <span className="picker-card-tag picker-card-tag--muted">
                      {theme.light ? 'hell' : 'dunkel'}
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>

        <div className="picker-foot">
          {shortcutDisabled ? (
            <span>
              Im Trainer tippt <kbd>T</kbd> den Buchstaben T – Themes wechselst du hier oder über
              die Palette.
            </span>
          ) : (
            <span>
              Tipp: Drücke <kbd>T</kbd>, um Themes zu wechseln, ohne diesen Dialog zu öffnen.
            </span>
          )}
          <span className="picker-foot-note">Die Auswahl wird auf diesem Gerät gespeichert.</span>
        </div>
      </div>
    </div>
  )
}
