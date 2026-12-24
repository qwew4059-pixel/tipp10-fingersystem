/** Shared German number, time and percentage formatting for the UI. */

const NUMBER_LOCALE = 'de-DE'

const integerFormatter = new Intl.NumberFormat(NUMBER_LOCALE, { maximumFractionDigits: 0 })

/** Formats a number with German thousands separator and decimal comma. */
export function formatNumber(value: number, fractionDigits = 1): string {
  return new Intl.NumberFormat(NUMBER_LOCALE, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value)
}

export function formatInteger(value: number): string {
  return integerFormatter.format(value)
}

/** Formats a fraction (0..1) as a German percentage with comma. */
export function formatPercent(value: number | null, fractionDigits = 1): string {
  if (value == null || !Number.isFinite(value)) return '–'
  return `${formatNumber(value * 100, fractionDigits)} %`
}

/** Formats a duration in milliseconds in German units. */
export function formatPracticeTime(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '0 s'
  if (ms < 60_000) return `${Math.max(1, Math.round(ms / 1000))} s`
  const totalMinutes = Math.round(ms / 60_000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours > 0) return minutes > 0 ? `${hours} Std. ${minutes} Min.` : `${hours} Std.`
  return `${minutes} Min.`
}

/** Formats milliseconds as mm:ss for the live trainer and lesson result. */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

/** Formats a probability (0..1) as a whole percentage, e.g. 62 %. */
export function formatWholePercent(value: number): string {
  return `${Math.round(value * 100)} %`
}

/** Formats a probability slider value; zero means "off". */
export function formatProbability(value: number): string {
  return value <= 0 ? 'Aus' : formatWholePercent(value)
}

/** Formats key confidence for chips; an unmeasured key is "neu". */
export function formatConfidence(confidence: number | null): string {
  return confidence == null ? 'neu' : formatWholePercent(confidence)
}

/** Active practice time in minutes for the daily goal, e.g. "6,5" or "12". */
export function formatGoalMinutes(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '0'
  const rounded = Math.round((ms / 60_000) * 10) / 10
  return Number.isInteger(rounded) ? formatInteger(rounded) : formatNumber(rounded, 1)
}

/** Width in percent for a stats bar (0..100), clamped and rounded. */
export function barPercent(value: number | null): number {
  if (value == null || !Number.isFinite(value)) return 0
  return Math.max(0, Math.min(100, Math.round(value * 100)))
}

/** Width in percent for a confidence meter; unmeasured keys keep a small rest. */
export function confidenceWidth(confidence: number | null): number {
  if (confidence == null) return 4
  return Math.max(4, Math.round(Math.min(1, Math.max(0, confidence)) * 100))
}

/** Formats a difference with an arrow; zero has no arrow. */
export function formatDelta(delta: number, format: (value: number) => string): string {
  if (delta > 0) return `↑ +${format(delta)}`
  if (delta < 0) return `↓ −${format(-delta)}`
  return format(0)
}

/** Formats a duration preset: whole minutes from 60 seconds, otherwise seconds. */
export function formatDurationLabel(seconds: number): string {
  return seconds >= 60 && seconds % 60 === 0 ? `${seconds / 60} Min.` : `${seconds} s`
}

/** Singular for 1, plural otherwise. */
export function plural(count: number, singular: string, pluralForm: string): string {
  return count === 1 ? singular : pluralForm
}
