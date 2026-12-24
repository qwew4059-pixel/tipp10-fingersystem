import { memo } from 'react'
import { confidenceWidth, formatClock, formatConfidence } from '../../lib/format'
import { CheckIcon, RefreshIcon } from '../Icons'
import { formatKeyLabel } from '../TypingKeyboard'
import type { LessonOutcome } from './types'

type TrainerResultProps = {
  outcome: LessonOutcome
  targetWpm: number
}

/** Inline result of the finished lesson above the keyboard. */
export const TrainerResult = memo(function TrainerResult({ outcome, targetWpm }: TrainerResultProps) {
  const note = !outcome.accepted
    ? 'Diese Lektion war zu kurz oder zu schnell für die Wertung. Sie zählt nicht für dein Profil – es geht direkt weiter.'
    : outcome.mode === 'custom'
      ? 'Eigener Text abgeschlossen. Das Ergebnis wurde gespeichert; der nächste eigene Text ist bereit.'
      : outcome.mode === 'wordlist'
        ? 'Wortlisten-Lektion abgeschlossen. Das Ergebnis wurde gespeichert; die nächste Lektion ist bereit.'
        : outcome.mode === 'code'
          ? 'Code-Lektion abgeschlossen. Das Ergebnis wurde gespeichert; das nächste Snippet ist bereit.'
          : outcome.mode === 'numbers'
        ? 'Zahlen-Lektion abgeschlossen. Das Ergebnis wurde gespeichert; die nächste Zahlenfolge ist bereit.'
        : outcome.unlocked.length > 0
          ? `Neu freigeschaltet: ${outcome.unlocked.join(', ')}. Der Fokus liegt jetzt auf ${outcome.focus ? formatKeyLabel(outcome.focus.char) : 'dem nächsten Buchstaben'}.`
          : outcome.focus
            ? `Der Algorithmus hat deine Konfidenz neu berechnet. Der Fokus bleibt auf ${formatKeyLabel(outcome.focus.char)}.`
            : 'Alle aktiven Buchstaben sind im Zieltempo.'

  return (
    <div className={`lesson-result${outcome.accepted ? '' : ' lesson-result--invalid'}`}>
      <div className="lesson-result-head">
        <span
          className={`result-icon ${outcome.accepted ? 'result-icon--pass' : 'result-icon--retry'}`}
        >
          {outcome.accepted ? <CheckIcon size={18} /> : <RefreshIcon size={18} />}
        </span>
        <div className="lesson-result-copy">
          <p className="mono-kicker">
            Lektion {outcome.lesson} · {outcome.accepted ? 'geschafft' : 'beendet'} · nächste
            Lektion läuft
          </p>
          <p className="lesson-result-note">{note}</p>
        </div>
      </div>

      <div className="result-grid lesson-result-grid">
        <div className="result-cell">
          <span className="result-cell-label">WPM Tempo</span>
          <span className="result-cell-value">{outcome.wpm}</span>
          <span className="result-cell-note">Ziel: {targetWpm} WPM</span>
        </div>
        <div className="result-cell">
          <span className="result-cell-label">Genauigkeit</span>
          <span className="result-cell-value">{outcome.accuracy}%</span>
          <span className="result-cell-note">{outcome.errors} Fehler</span>
        </div>
        <div className="result-cell">
          <span className="result-cell-label">Score</span>
          <span className="result-cell-value">{outcome.score}</span>
          <span className="result-cell-note">schneller und fehlerfrei = mehr</span>
        </div>
        <div className="result-cell">
          <span className="result-cell-label">Zeit</span>
          <span className="result-cell-value">{formatClock(outcome.elapsedMs)}</span>
          <span className="result-cell-note">für {outcome.chars} Zeichen</span>
        </div>
      </div>

      {outcome.focus && (
        <div className="lesson-result-focus">
          <span className="result-cell-label">Nächster Fokus</span>
          <div className="result-focus">
            <span className="focus-chip">
              <kbd>{formatKeyLabel(outcome.focus.char)}</kbd>
              <span className="focus-bar" aria-hidden="true">
                <span style={{ width: `${confidenceWidth(outcome.focus.confidence)}%` }} />
              </span>
              <span className="focus-value">{formatConfidence(outcome.focus.confidence)}</span>
            </span>
          </div>
        </div>
      )}
    </div>
  )
})
