import { makeSummaryStats, Target } from './keybr'
import { makeLessonStats, prepareLesson } from './keybrProgress'
import {
  cpmToWpm,
  storedToResult,
  type KeybrProgress,
  type StoredResult,
} from './progressStore'

/** Maximum number of lessons shown in the history charts. */
export const HISTORY_LIMIT = 30

const DAY_MS = 86_400_000

export type StatisticsOptions = {
  /** Reference time for "today" in the streak calculation. */
  now?: number | Date
  /** IANA time zone for calendar days. Defaults to the local time zone. */
  timeZone?: string
}

export type HistoryOptions = StatisticsOptions & {
  /** Maximum number of points, newest last. */
  limit?: number
}

export type StreakStats = {
  /** Consecutive active days ending today or yesterday. */
  current: number
  /** Longest consecutive run in the stored history. */
  longest: number
  lastActiveDay: string | null
}

export type StatisticsSummary = {
  totalLessons: number
  resultCount: number
  practiceTimeMs: number
  bestWpm: number | null
  lastWpm: number | null
  averageAccuracy: number | null
  currentStreakDays: number
  longestStreakDays: number
  activeDays: number
  isEmpty: boolean
}

export type HistoryPoint = {
  /** 1-based position in the whole stored result list. */
  index: number
  timeStamp: number
  /** Calendar day (YYYY-MM-DD) in the selected time zone. */
  day: string
  wpm: number
  /** Fraction from 0 to 1. */
  accuracy: number
  errors: number
  timeMs: number
  length: number
}

export type LetterProgress = {
  codePoint: number
  label: string
  char: string
  /** Keybr confidence: target time divided by measured time, or null. */
  strength: number | null
  /** Misses divided by all strokes for this letter, or null. */
  errorRate: number | null
  hits: number
  misses: number
  timeToType: number | null
}

export type UnlockSummary = {
  included: readonly string[]
  excluded: readonly string[]
  total: number
}

export type Statistics = {
  summary: StatisticsSummary
  history: readonly HistoryPoint[]
  letters: readonly LetterProgress[]
  weakestKeys: readonly LetterProgress[]
  unlocks: UnlockSummary
}

function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

function localDayKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

/**
 * Calendar day of a timestamp as YYYY-MM-DD. Without a time zone the local
 * calendar day is used; with an IANA time zone (for example Europe/Berlin)
 * the day boundaries follow that zone, including daylight saving time.
 */
export function dayKeyFor(timestamp: number, timeZone?: string): string {
  const date = new Date(timestamp)
  if (!timeZone) return localDayKey(date)
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date)
    const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? ''
    const year = pick('year')
    const month = pick('month')
    const day = pick('day')
    if (year && month && day) return `${year}-${month}-${day}`
  } catch {
    // Unknown time zone: fall back to the local calendar day.
  }
  return localDayKey(date)
}

function dayNumber(dayKey: string): number {
  const [year, month, day] = dayKey.split('-').map(Number)
  return Math.floor(Date.UTC(year, month - 1, day) / DAY_MS)
}

/**
 * Current and longest run of consecutive active days. The current streak
 * stays alive through the day after the last activity, so it is still shown
 * on a day before the next lesson. Gaps reset the run.
 */
export function computeStreak(
  activeDays: Iterable<string>,
  now: number | Date = Date.now(),
  timeZone?: string,
): StreakStats {
  const days = [...new Set(activeDays)].filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day)).sort()
  if (days.length === 0) return { current: 0, longest: 0, lastActiveDay: null }

  let longest = 1
  let run = 1
  for (let index = 1; index < days.length; index += 1) {
    if (dayNumber(days[index]) === dayNumber(days[index - 1]) + 1) {
      run += 1
      longest = Math.max(longest, run)
    } else {
      run = 1
    }
  }

  const nowMs = now instanceof Date ? now.getTime() : now
  const today = dayNumber(dayKeyFor(nowMs, timeZone))
  const lastActiveDay = days[days.length - 1]
  const last = dayNumber(lastActiveDay)
  let current = 0
  if (last === today || last === today - 1) {
    current = 1
    for (let index = days.length - 1; index > 0; index -= 1) {
      if (dayNumber(days[index - 1]) === dayNumber(days[index]) - 1) current += 1
      else break
    }
  }

  return { current, longest, lastActiveDay }
}

function orderedResults(stored: readonly StoredResult[]): StoredResult[] {
  return [...stored].sort((a, b) => a.timeStamp - b.timeStamp)
}

function adaptivePlanProgress(progress: KeybrProgress): KeybrProgress {
  if (progress.settings.lessonMode === 'adaptive') return progress
  return {
    ...progress,
    settings: { ...progress.settings, lessonMode: 'adaptive' },
  }
}

/** Adaptive plan with results in chronological order (imports may be unsorted). */
function orderedAdaptiveProgress(progress: KeybrProgress): KeybrProgress {
  const adaptive = adaptivePlanProgress(progress)
  const results = orderedResults(adaptive.results)
  const sorted = results.some((entry, index) => entry !== adaptive.results[index])
  return sorted ? { ...adaptive, results } : adaptive
}

function nowMs(options: StatisticsOptions): number {
  if (options.now == null) return Date.now()
  return options.now instanceof Date ? options.now.getTime() : options.now
}

/** Aggregate key figures derived only from the saved profile. */
export function computeSummary(
  progress: KeybrProgress,
  options: StatisticsOptions = {},
): StatisticsSummary {
  const stored = orderedResults(progress.results)
  const results = stored.map(storedToResult)
  const summary = makeSummaryStats(results)
  const days = new Set(stored.map((entry) => dayKeyFor(entry.timeStamp, options.timeZone)))
  const streak = computeStreak(days, nowMs(options), options.timeZone)
  const derivedBest = results.reduce((best, result) => Math.max(best, cpmToWpm(result.speed)), 0)
  const isEmpty = stored.length === 0

  return {
    totalLessons: Math.max(progress.lessons, stored.length),
    resultCount: stored.length,
    practiceTimeMs: results.reduce((total, result) => total + result.time, 0),
    bestWpm: isEmpty
      ? null
      : Math.round(Math.max(derivedBest, Number.isFinite(progress.bestWpm) ? progress.bestWpm : 0)),
    lastWpm: isEmpty ? null : Math.round(cpmToWpm(results[results.length - 1].speed)),
    averageAccuracy: isEmpty ? null : summary.accuracy.avg,
    currentStreakDays: streak.current,
    longestStreakDays: streak.longest,
    activeDays: days.size,
    isEmpty,
  }
}

/** Chronological speed and accuracy points for the history charts. */
export function computeHistory(
  progress: KeybrProgress,
  options: HistoryOptions = {},
): HistoryPoint[] {
  const limit = Math.max(1, Math.floor(options.limit ?? HISTORY_LIMIT))
  const all = orderedResults(progress.results).map((stored, index) => {
    const result = storedToResult(stored)
    return {
      index: index + 1,
      timeStamp: result.timeStamp,
      day: dayKeyFor(result.timeStamp, options.timeZone),
      wpm: cpmToWpm(result.speed),
      accuracy: result.accuracy,
      errors: result.errors,
      timeMs: result.time,
      length: result.length,
    }
  })
  return all.slice(-limit)
}

/**
 * Strength and error rate per letter of the active layout. Strength is the
 * keybr confidence against the saved target speed; error rate is misses
 * divided by all strokes of that letter across the stored results.
 */
export function computeLetterProgress(progress: KeybrProgress): LetterProgress[] {
  // Letter strength and unlocks always describe the adaptive alphabet of the
  // active layout, even when the last lesson used numbers or a custom text.
  const planProgress = orderedAdaptiveProgress(progress)
  const { lesson } = prepareLesson(planProgress)
  const letters = lesson.letters
  const stats = makeLessonStats(planProgress, letters)
  const results = planProgress.results.map(storedToResult)
  const counts = new Map<number, { hits: number; misses: number }>()
  for (const result of results) {
    for (const sample of result.histogram) {
      const entry = counts.get(sample.codePoint) ?? { hits: 0, misses: 0 }
      entry.hits += sample.hitCount
      entry.misses += sample.missCount
      counts.set(sample.codePoint, entry)
    }
  }
  const target = new Target(progress.settings)

  return [...stats]
    .map((keyStats): LetterProgress => {
      const { letter, timeToType } = keyStats
      const countsForLetter = counts.get(letter.codePoint) ?? { hits: 0, misses: 0 }
      const total = countsForLetter.hits + countsForLetter.misses
      return {
        codePoint: letter.codePoint,
        label: letter.label,
        char: String.fromCodePoint(letter.codePoint),
        strength: timeToType != null ? target.confidence(timeToType) : null,
        errorRate: total > 0 ? countsForLetter.misses / total : null,
        hits: countsForLetter.hits,
        misses: countsForLetter.misses,
        timeToType,
      }
    })
    .sort((a, b) => a.label.localeCompare(b.label, 'de'))
}

/** Weakest measured letters: lowest strength first, then highest error rate. */
export function computeWeakestKeys(
  letters: readonly LetterProgress[],
  limit = 5,
): LetterProgress[] {
  const measured = letters.filter((letter) => letter.hits + letter.misses > 0)
  const score = (letter: LetterProgress): number => {
    if (letter.strength != null) return letter.strength
    return letter.misses > 0 ? 0 : Number.POSITIVE_INFINITY
  }
  return [...measured]
    .sort((a, b) => {
      const difference = score(a) - score(b)
      if (difference !== 0) return difference
      return (b.errorRate ?? 0) - (a.errorRate ?? 0)
    })
    .slice(0, Math.max(0, Math.floor(limit)))
}

/** Letters included in the current lesson plan (unlocked by the learner). */
export function computeUnlockedLetters(progress: KeybrProgress): UnlockSummary {
  const { lessonKeys } = prepareLesson(orderedAdaptiveProgress(progress))
  const all = [...lessonKeys]
  return {
    included: lessonKeys.findIncludedKeys().map(({ letter }) => letter.label),
    excluded: lessonKeys.findExcludedKeys().map(({ letter }) => letter.label),
    total: all.length,
  }
}

/** All statistics for the page, calculated from the saved profile only. */
export function computeStatistics(
  progress: KeybrProgress,
  options: StatisticsOptions = {},
): Statistics {
  const summary = computeSummary(progress, options)
  const history = computeHistory(progress, { ...options, limit: HISTORY_LIMIT })
  const letters = computeLetterProgress(progress)
  return {
    summary,
    history,
    letters,
    weakestKeys: computeWeakestKeys(letters),
    unlocks: computeUnlockedLetters(progress),
  }
}

export { formatInteger, formatNumber, formatPercent, formatPracticeTime } from './format'
