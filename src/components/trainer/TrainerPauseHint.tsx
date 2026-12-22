import { memo } from 'react'
import { PRACTICE_PAUSE_MINUTES } from '../../lib/practicePause'
import { Button } from '../Button'

/** Calm, non-blocking hint after a long practice session. */
export const TrainerPauseHint = memo(function TrainerPauseHint({
  onDismiss,
}: {
  onDismiss: () => void
}) {
  return (
    <aside className="trainer-pause-hint" aria-labelledby="trainer-pause-title">
      <div className="trainer-pause-hint-copy">
        <h2 className="trainer-pause-title" id="trainer-pause-title">
          Kurze Pause?
        </h2>
        <p className="trainer-pause-text">
          Du übst seit {PRACTICE_PAUSE_MINUTES} Minuten. Locker die Hände und Schultern, schau kurz
          in die Ferne – dein Fortschritt ist gespeichert.
        </p>
      </div>
      <Button variant="ghost" size="sm" keepFocus onClick={onDismiss}>
        Weiter üben
      </Button>
    </aside>
  )
})
