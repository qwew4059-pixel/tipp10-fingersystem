import type { LearningRateResult } from './keybr'
import { LEARNING_RATE_HORIZON } from './keybr'
import { formatNumber, formatPercent, plural } from './format'

export type ForecastText = {
  /** Learning rate label; null when no rate should be shown. */
  rate: string | null
  /** Full sentence for the focus card, marked as an estimate. */
  estimate: string
  /** One-line summary for the statistics list. */
  compact: string
  /** Sample basis and model fit for transparency; null without samples. */
  basis: string | null
}

const NOT_ENOUGH_DATA =
  'Für eine Schätzung gibt es noch nicht genug Daten. Jede weitere Lektion bringt mehr Klarheit.'

function safeRate(result: LearningRateResult): number | null {
  if (result.learningRate == null || !Number.isFinite(result.learningRate)) return null
  if (result.learningRate < 0) return null
  return result.learningRate
}

function safeLessons(result: LearningRateResult): number | null {
  const value = result.remainingLessons
  if (value == null || !Number.isFinite(value) || value < 1) return null
  return Math.min(LEARNING_RATE_HORIZON, Math.round(value))
}

function rateLabel(result: LearningRateResult, compact: boolean): string | null {
  const unit = compact ? 'WPM/Lektion' : 'WPM je Lektion'
  const rate = safeRate(result)
  switch (result.status) {
    case 'projected':
    case 'beyond_horizon':
      return rate == null ? null : `+${formatNumber(rate, 1)} ${unit}`
    case 'declining':
      return rate == null ? null : `Rückgang um ${formatNumber(rate, 1)} ${unit}`
    case 'stagnant':
      return 'unverändert'
    default:
      return null
  }
}

function basisLabel(result: LearningRateResult): string | null {
  if (result.sampleCount <= 0) return null
  const samples = `${result.sampleCount} ${plural(result.sampleCount, 'Lektion', 'Lektionen')}`
  if (result.certainty != null && Number.isFinite(result.certainty)) {
    return `Datenbasis: ${samples} · R² ${formatPercent(result.certainty, 0)}`
  }
  return `Datenbasis: ${samples}`
}

/** German texts for a forecast result; never contains NaN, Infinity or negative numbers. */
export function formatForecast(result: LearningRateResult): ForecastText {
  const rate = rateLabel(result, false)
  const compactRate = rateLabel(result, true)
  const basis = basisLabel(result)

  switch (result.status) {
    case 'reached':
      return {
        rate: null,
        estimate: 'Zieltempo erreicht – gut gemacht.',
        compact: 'Zieltempo erreicht',
        basis,
      }
    case 'stagnant':
      return {
        rate,
        estimate:
          'Noch keine Schätzung in Lektionen: Dein Tempo ist zuletzt gleich geblieben. Kleine Schritte zählen.',
        compact: 'Lernrate unverändert · keine Schätzung in Lektionen',
        basis,
      }
    case 'declining':
      return {
        rate,
        estimate:
          'Noch keine Schätzung in Lektionen: Dein Tempo ist zuletzt langsamer geworden. Bleib dran – auch kleine Fortschritte zählen.',
        compact: `${compactRate ?? 'Rückgang'} · keine Schätzung in Lektionen`,
        basis,
      }
    case 'projected': {
      const lessons = safeLessons(result)
      if (lessons == null) break
      const lessonWord = plural(lessons, 'Lektion', 'Lektionen')
      return {
        rate,
        estimate: `Voraussichtlich noch ${lessons} ${lessonWord} bis zum Zieltempo (Schätzung).`,
        compact: `${compactRate ?? 'Lernrate verfügbar'} · ca. ${lessons} ${lessonWord} bis zum Zieltempo (Schätzung)`,
        basis,
      }
    }
    case 'beyond_horizon':
      return {
        rate,
        estimate: `Voraussichtlich mehr als ${LEARNING_RATE_HORIZON} Lektionen bis zum Zieltempo (Schätzung). Bleib dran.`,
        compact: `${compactRate ?? 'Lernrate verfügbar'} · mehr als ${LEARNING_RATE_HORIZON} Lektionen bis zum Zieltempo (Schätzung)`,
        basis,
      }
    case 'insufficient':
    case 'uncertain':
      break
  }

  return {
    rate: null,
    estimate: NOT_ENOUGH_DATA,
    compact: 'Noch nicht genug Daten für eine Schätzung',
    basis,
  }
}
