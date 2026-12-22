import type { LessonSummary } from '../../lib/keybrProgress'

type TrainerHistoryProps = {
  history: LessonSummary[]
  targetWpm: number
}

/** Bar list of the most recent lessons (speed and accuracy). */
export function TrainerHistory({ history, targetWpm }: TrainerHistoryProps) {
  if (history.length === 0) return null

  const historyMaxWpm = Math.max(targetWpm, ...history.map((entry) => entry.wpm), 1)

  return (
    <div className="lesson-history">
      <div className="lesson-history-head">
        <span>Letzte Lektionen</span>
        <span>Tempo · Genauigkeit</span>
      </div>
      <ol className="lesson-history-list">
        {history.map((entry, index) => {
          const wpmWidth = Math.max(2, Math.min(100, Math.round((entry.wpm / historyMaxWpm) * 100)))
          const accuracyWidth = Math.max(2, Math.min(100, entry.accuracy))
          const when = new Date(entry.timeStamp).toLocaleString('de-DE')
          return (
            <li className="lesson-history-row" key={`${entry.timeStamp}-${index}`} title={when}>
              <span className="lesson-history-cell">
                <span className="lesson-history-bar" aria-hidden="true">
                  <span style={{ width: `${wpmWidth}%` }} />
                </span>
                <span className="lesson-history-value">{entry.wpm} WPM</span>
              </span>
              <span className="lesson-history-cell">
                <span
                  className="lesson-history-bar lesson-history-bar--accuracy"
                  aria-hidden="true"
                >
                  <span style={{ width: `${accuracyWidth}%` }} />
                </span>
                <span className="lesson-history-value">{entry.accuracy} %</span>
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
