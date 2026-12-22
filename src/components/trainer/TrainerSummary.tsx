import { formatDelta, formatWholePercent } from '../../lib/format'
import { cpmToWpm } from '../../lib/keybrProgress'
import type { SummaryStats } from '../../lib/keybr'

type TrainerSummaryProps = {
  summary: SummaryStats
}

/** Summary gauges of the last lesson compared with the average. */
export function TrainerSummary({ summary }: TrainerSummaryProps) {
  if (summary.count === 0) return null

  return (
    <div className="summary-gauges" aria-label="Letzte Lektion im Vergleich zum Durchschnitt">
      <span className="summary-gauge" title="Tempo der letzten Lektion im Vergleich zum Durchschnitt">
        <span className="summary-gauge-name">Tempo</span>
        <span className="summary-gauge-value">{Math.round(cpmToWpm(summary.speed.last))} WPM</span>
        <span className="summary-gauge-delta">
          {formatDelta(summary.speed.delta, (value) => `${Math.round(cpmToWpm(value))} WPM`)}
        </span>
      </span>
      <span
        className="summary-gauge"
        title="Genauigkeit der letzten Lektion im Vergleich zum Durchschnitt"
      >
        <span className="summary-gauge-name">Genauigkeit</span>
        <span className="summary-gauge-value">{formatWholePercent(summary.accuracy.last)}</span>
        <span className="summary-gauge-delta">
          {formatDelta(summary.accuracy.delta, formatWholePercent)}
        </span>
      </span>
      <span className="summary-gauge" title="Score der letzten Lektion im Vergleich zum Durchschnitt">
        <span className="summary-gauge-name">Score</span>
        <span className="summary-gauge-value">{Math.round(summary.score.last)}</span>
        <span className="summary-gauge-delta">
          {formatDelta(summary.score.delta, (value) => `${Math.round(value)}`)}
        </span>
      </span>
    </div>
  )
}
