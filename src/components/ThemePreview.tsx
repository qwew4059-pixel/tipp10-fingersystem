import type { CSSProperties } from 'react'
import { getThemePreviewColors, type Theme } from '../themes'

type Props = {
  theme: Theme
  compact?: boolean
}

const KEY_ROWS = ['1234567890ß', 'qwertzuiopü', 'asdfghjklöä', 'yxcvbnm,.-']

const TERMINAL_BARS = [
  { key: 'r', width: 62, tone: 'brand' },
  { key: 'e', width: 84, tone: 'mid' },
  { key: 'n', width: 48, tone: 'dim' },
  { key: 'i', width: 71, tone: 'dim' },
]

/**
 * A miniature tiled desktop drawn entirely with CSS. It wears the colours of
 * the theme it previews, so every card in the picker is a real preview.
 */
export function ThemePreview({ theme, compact = false }: Props) {
  const c = getThemePreviewColors(theme)
  const style = {
    '--d-deep': c.bgDeep,
    '--d-bg': c.bg,
    '--d-surface': c.surface,
    '--d-surface2': c.surface2,
    '--d-border': c.borderSubtle,
    '--d-strong': c.borderStrong,
    '--d-text': c.text,
    '--d-muted': c.textMuted,
    '--d-brand': c.brand,
    '--d-brand-text': c.brandText,
    '--d-ink': c.brandInk,
    '--d-lit': c.fieldLit,
    '--d-mid': c.fieldMid,
    '--d-dim': c.fieldDim,
    '--d-crest': c.fieldCrest,
  } as CSSProperties

  return (
    <div
      className={`theme-desktop${compact ? ' theme-desktop--compact' : ''}`}
      style={style}
      aria-hidden="true"
    >
      <div className="td-bar">
        <span className="td-logo">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="td-workspaces">
          <b>1</b>
          <span>2</span>
          <span>3</span>
          <span>4</span>
        </span>
        <span className="td-clock">tipp10 · 09:41</span>
      </div>

      <div className="td-body">
        <div className="td-window td-window--term">
          <div className="td-title">
            <span>tipp10 — lernprofil</span>
            <span className="td-title-dots">▪ ▪ ▪</span>
          </div>
          <div className="td-term">
            <p>
              <span className="td-prompt">$</span> tipp10 status
            </p>
            <p className="td-dim">lektion 07 · fokus r</p>
            <p>
              <span className="td-brand-text">konfidenz</span> r · 0,62
            </p>
            <p>
              <span className="td-brand-text">tempo</span> 42 wpm · genauigkeit 96 %
            </p>
            <div className="td-bars">
              {TERMINAL_BARS.map((bar) => (
                <div className="td-bar-row" key={bar.key}>
                  <span className="td-bar-label">{bar.key}</span>
                  <span className="td-bar-track">
                    <span
                      className={`td-bar-fill td-bar-fill--${bar.tone}`}
                      style={{ width: `${bar.width}%` }}
                    />
                  </span>
                  <span className="td-bar-value">{bar.width} %</span>
                </div>
              ))}
            </div>
            <p>
              <span className="td-prompt">$</span> tipp10 next
            </p>
            <p className="td-brand-text">→ lektion 08 · fokus t</p>
            <p>
              <span className="td-prompt">$</span> <span className="td-caret" aria-hidden="true">▮</span>
            </p>
          </div>
        </div>

        <div className="td-side">
          <div className="td-window td-window--typing">
            <div className="td-title">
              <span>lektion-07.txt</span>
              <span className="td-title-dots">42 wpm</span>
            </div>
            <div className="td-typing">
              <p>
                <span className="td-done">der fuchs jagt den </span>
                <span className="td-cur">i</span>
                <span className="td-todo">gel über die wiese</span>
              </p>
              <p>
                <span className="td-todo">und der igel läuft schnell nach</span>
              </p>
              <p>
                <span className="td-todo">hause zurück.</span>
              </p>
            </div>
          </div>

          <div className="td-window td-window--keys">
            <div className="td-title">
              <span>tastatur</span>
              <span className="td-title-dots">qwertz</span>
            </div>
            <div className="td-keys">
              {KEY_ROWS.map((row, rowIndex) => (
                <div className="td-key-row" key={rowIndex}>
                  {[...row].map((key, keyIndex) => (
                    <span
                      className={`td-key${key === 'r' ? ' td-key--active' : ''}`}
                      key={`${rowIndex}-${keyIndex}`}
                    >
                      {key}
                    </span>
                  ))}
                </div>
              ))}
              <div className="td-key-row">
                <span className="td-key td-key--space">leertaste</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
