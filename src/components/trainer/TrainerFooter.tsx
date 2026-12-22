import { memo } from 'react'
import { Button } from '../Button'
import { RefreshIcon } from '../Icons'
import { FINGER_LABELS, formatKeyLabel } from '../TypingKeyboard'
import type { LayoutKey } from '../../lib/layouts'
import { modifierHint } from './trainerHelpers'
import type { MistakeHint } from './types'

type TrainerFooterProps = {
  lastMistake: MistakeHint | null
  expectedChar: string | null
  expectedCap: LayoutKey | null
  nextFinger: string | null
  needsShift: boolean
  needsAltGr: boolean
  onRestart: () => void
  onSkip: () => void
}

/** Finger hint, mistake hint and the restart/skip actions under the panel. */
export const TrainerFooter = memo(function TrainerFooter({
  lastMistake,
  expectedChar,
  expectedCap,
  nextFinger,
  needsShift,
  needsAltGr,
  onRestart,
  onSkip,
}: TrainerFooterProps) {
  const mistakeActive =
    lastMistake != null && lastMistake.kind !== 'space-off' && lastMistake.kind !== 'space-start'

  return (
    <div className="trainer-footer">
      <span className={`finger-hint${mistakeActive ? ' finger-hint--mistake' : ''}`}>
        {lastMistake ? (
          lastMistake.kind === 'wrong' ? (
            <>
              Statt <kbd>{formatKeyLabel(lastMistake.expected)}</kbd> kam{' '}
              <kbd>{formatKeyLabel(lastMistake.typed)}</kbd> – nochmal.
            </>
          ) : lastMistake.kind === 'garbage' ? (
            <>
              {lastMistake.count === 1 ? '1 falsches Zeichen' : `${lastMistake.count} falsche Zeichen`}{' '}
              – <kbd>Backspace</kbd> löscht {lastMistake.count === 1 ? 'es' : 'sie'}, dann nochmal.
            </>
          ) : lastMistake.kind === 'space-off' ? (
            <>Leertaste ist aus – tippe den Rest des Wortes.</>
          ) : (
            <>Erst einen Buchstaben tippen – dann überspringt die Leertaste den Rest.</>
          )
        ) : expectedCap ? (
          <>
            <span className="finger-dot" data-finger={expectedCap.finger} aria-hidden="true" />
            <span>
              <kbd>{formatKeyLabel(expectedChar ?? ' ')}</kbd>{' '}
              {nextFinger ?? FINGER_LABELS[expectedCap.finger]}
              {needsShift || needsAltGr ? ` · ${modifierHint(needsShift, needsAltGr)}` : ''}
            </span>
          </>
        ) : (
          'Tippe das Zeichen einfach direkt.'
        )}
      </span>
      <div className="trainer-footer-actions">
        <Button
          variant="ghost"
          size="sm"
          keepFocus
          onClick={onRestart}
          title="Neu starten (Esc)"
        >
          <RefreshIcon size={14} />
          Neu starten <kbd>Esc</kbd>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          keepFocus
          onClick={onSkip}
          title="Überspringen (Ctrl + →)"
        >
          Überspringen <kbd>Ctrl + →</kbd>
        </Button>
      </div>
    </div>
  )
})
