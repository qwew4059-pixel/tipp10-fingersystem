import { formatGoalMinutes, plural } from '../lib/format'
import type { TodayGoal as TodayGoalState } from '../lib/statistics'

/** Compact, non-interactive daily goal line for the trainer. */
export function TodayGoalCompact({ today }: { today: TodayGoalState }) {
  if (!today.enabled) return null
  const width = `${Math.round(today.progress * 100)}%`
  return (
    <div className="today-goal" role="group" aria-label="Tagesziel heute">
      <span className="today-goal-kicker">Heute</span>
      <span className="today-goal-text">
        {formatGoalMinutes(today.timeMs)} von {today.goalMinutes} Min.
      </span>
      <span className="today-goal-bar" aria-hidden="true">
        <span style={{ width }} />
      </span>
      {today.reached ? <span className="today-goal-done">Ziel erreicht</span> : null}
    </div>
  )
}

/** Compact daily goal card for the statistics page. */
export function TodayGoalCard({ today }: { today: TodayGoalState }) {
  if (!today.enabled) return null
  const width = `${Math.round(today.progress * 100)}%`
  const lessons = `${today.lessons} ${plural(today.lessons, 'Lektion', 'Lektionen')} heute`
  const note = today.reached
    ? `Tagesziel erreicht · ${lessons}`
    : today.lessons === 0
      ? 'Noch keine Übungszeit heute.'
      : `Noch ${formatGoalMinutes(today.remainingMs)} Min. · ${lessons}`
  return (
    <article className="stats-kpi stats-kpi--today" aria-label="Tagesziel heute">
      <div className="stats-kpi-head">
        <span className="stats-kpi-label">Heute · Tagesziel</span>
        <span className="stats-today-status">
          {today.reached ? 'Ziel erreicht' : `${Math.round(today.progress * 100)} %`}
        </span>
      </div>
      <p className="stats-kpi-value">
        {formatGoalMinutes(today.timeMs)}{' '}
        <span className="stats-today-goal">von {today.goalMinutes} Min.</span>
      </p>
      <span className="bar stats-today-bar" aria-hidden="true">
        <span style={{ width }} />
      </span>
      <p className="stats-kpi-note">{note}</p>
    </article>
  )
}
