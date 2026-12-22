import { memo } from 'react'
import {
  DEFAULT_LAYOUT,
  FINGER_LABELS,
  altGrNeeded,
  fingerForChar,
  keyForChar,
  shiftNeeded,
  type KeyboardLayout,
  type LayoutKey,
} from '../lib/layouts'

export { FINGER_LABELS, altGrNeeded, fingerForChar, keyForChar, shiftNeeded }
export type { KeyboardLayout, LayoutKey }

/** Rows of the default (German QWERTZ) layout, including the space row. */
export const KEY_ROWS: readonly (readonly LayoutKey[])[] = DEFAULT_LAYOUT.rows.map(
  (row) => row.keys,
)

/** Nice label for focus chips ("Leertaste" instead of a blank). */
export function formatKeyLabel(key: string): string {
  if (key === ' ') return 'Leertaste'
  return key
}

type KeyboardProps = {
  expectedChar: string | null
  pressed: { id: string; wrong: boolean } | null
  layout?: KeyboardLayout
}

export const TypingKeyboard = memo(function TypingKeyboard({
  expectedChar,
  pressed,
  layout = DEFAULT_LAYOUT,
}: KeyboardProps) {
  const expected = expectedChar ? keyForChar(expectedChar, layout) : null

  return (
    <div className="keyboard-scroll" aria-hidden="true" data-layout={layout.id}>
      <div className="keyboard">
        {layout.rows.map((row) => (
          <div className={`keyboard-row keyboard-row--${row.id}`} key={row.id}>
            {row.keys.map((cap) => {
              const classes = ['key', `key--finger-${cap.finger}`]
              if (cap.wide) classes.push('key--wide')
              if (cap.row === 'space') classes.push('key--space')
              if (expected?.id === cap.id) classes.push('key--expected')
              if (pressed?.id === cap.id) {
                classes.push('key--pressed')
                if (pressed.wrong) classes.push('key--wrong')
              }
              return (
                <span
                  key={cap.id}
                  className={classes.join(' ')}
                  data-finger={cap.finger}
                  data-key-id={cap.id}
                  data-row={cap.row}
                >
                  {cap.label ? (
                    cap.label
                  ) : (
                    <>
                      <span className="key-main">{cap.unshifted}</span>
                      {cap.shifted != null && <span className="key-shift">{cap.shifted}</span>}
                    </>
                  )}
                </span>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
})
