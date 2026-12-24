import {
  DAILY_GOAL_DEFAULT_MINUTES,
  DAILY_GOAL_MAX_MINUTES,
  DAILY_GOAL_MIN_MINUTES,
  analyzeLearningRate,
  makeSummaryStats,
  Target,
  type LearningRateResult,
} from './keybr'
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

export type DailyStats = {
  /** Calendar day (YYYY-MM-DD) in the selected time zone. */
  day: string
  /** Active typing time attributed to this day in milliseconds. */
  timeMs: number
  /** Lessons that ended on this day. */
  lessons: number
}

export type DailyStatsMap = ReadonlyMap<string, DailyStats>

export type TodayGoal = {
  /** Local calendar day used for "today". */
  day: string
  timeMs: number
  lessons: number
  /** False when the daily goal is turned off (0 minutes). */
  enabled: boolean
  goalMinutes: number
  goalMs: number
  /** Fraction of the goal from 0 to 1, capped at 1. */
  progress: number
  reached: boolean
  remainingMs: number
  exceededMs: number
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
  /** Learning rate and lessons-to-target forecast for this letter. */
  forecast: LearningRateResult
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

const dayPartFormatters = new Map<string, Intl.DateTimeFormat>()

function dayPartFormatter(timeZone: string): Intl.DateTimeFormat {
  let formatter = dayPartFormatters.get(timeZone)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
    dayPartFormatters.set(timeZone, formatter)
  }
  return formatter
}

function normalizedTimeZone(timeZone?: string): string | undefined {
  if (!timeZone) return undefined
  try {
    dayPartFormatter(timeZone).format(0)
    return timeZone
  } catch {
    // Unknown time zone: fall back to the local calendar day.
    return undefined
  }
}

function timeZoneOffsetMs(timestamp: number, timeZone: string): number {
  const parts = dayPartFormatter(timeZone).formatToParts(new Date(timestamp))
  const pick = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0)
  const asUtc = Date.UTC(
    pick('year'),
    pick('month') - 1,
    pick('day'),
    pick('hour'),
    pick('minute'),
    pick('second'),
  )
  return asUtc - Math.floor(timestamp / 1000) * 1000
}

function addDays(dayKey: string, days: number): string {
  const [year, month, day] = dayKey.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + days))
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`
}

/**
 * First millisecond of a calendar day, either in the local time zone or in an
 * IANA time zone. Handles DST days with 23 or 25 hours.
 */
function dayStartFor(dayKey: string, timeZone?: string): number {
  const [year, month, day] = dayKey.split('-').map(Number)
  const guess = Date.UTC(year, month - 1, day)
  if (!timeZone) return new Date(year, month - 1, day).getTime()

  let timestamp = guess
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const next = guess - timeZoneOffsetMs(timestamp, timeZone)
    if (next === timestamp) break
    timestamp = next
  }
  let guard = 0
  while (guard < 96 && dayKeyFor(timestamp, timeZone) !== dayKey) {
    timestamp += dayKeyFor(timestamp, timeZone) < dayKey ? 15 * 60_000 : -15 * 60_000
    guard += 1
  }
  while (guard < 192 && dayKeyFor(timestamp - 60_000, timeZone) === dayKey) {
    timestamp -= 60_000
    guard += 1
  }
  while (guard < 288 && dayKeyFor(timestamp, timeZone) !== dayKey) {
    timestamp += 60_000
    guard += 1
  }
  return timestamp
}

/** Calendar days with active typing time and finished lessons from saved results. */
export function computeDailyStats(
  progress: KeybrProgress,
  options: StatisticsOptions = {},
): DailyStatsMap {
  const timeZone = normalizedTimeZone(options.timeZone)
  const byDay = new Map<string, { timeMs: number; lessons: number }>()
  const touch = (day: string) => {
    let entry = byDay.get(day)
    if (!entry) {
      entry = { timeMs: 0, lessons: 0 }
      byDay.set(day, entry)
    }
    return entry
  }

  for (const stored of progress.results) {
    const end = stored.timeStamp
    const duration = Number.isFinite(stored.time) && stored.time > 0 ? stored.time : 0
    const endDay = dayKeyFor(end, timeZone)
    if (duration > 0) {
      const start = end - duration
      let day = dayKeyFor(start, timeZone)
      let guard = 0
      while (guard < 20_000) {
        const segmentStart = Math.max(start, dayStartFor(day, timeZone))
        const segmentEnd = Math.min(end, dayStartFor(addDays(day, 1), timeZone))
        const overlap = Math.max(0, segmentEnd - segmentStart)
        if (overlap > 0) touch(day).timeMs += overlap
        if (day === endDay) break
        day = addDays(day, 1)
        guard += 1
      }
    }
    // A lesson counts for the day on which it ended.
    touch(endDay).lessons += 1
  }

  return new Map(
    [...byDay.entries()]
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([day, entry]) => [day, { day, ...entry }]),
  )
}

/** Progress of today's active typing time against the saved daily goal. */
export function computeToday(
  progress: KeybrProgress,
  options: StatisticsOptions = {},
): TodayGoal {
  const timeZone = normalizedTimeZone(options.timeZone)
  const now = nowMs(options)
  const day = dayKeyFor(now, timeZone)
  const rawGoal = progress.settings?.dailyGoal
  const goalMinutes = Number.isFinite(rawGoal)
    ? Math.min(
        DAILY_GOAL_MAX_MINUTES,
        Math.max(DAILY_GOAL_MIN_MINUTES, Math.round(rawGoal as number)),
      )
    : DAILY_GOAL_DEFAULT_MINUTES
  const enabled = goalMinutes > 0
  const goalMs = enabled ? goalMinutes * 60_000 : 0
  const todayStats = computeDailyStats(progress, { timeZone }).get(day)
  const timeMs = todayStats?.timeMs ?? 0
  const lessons = todayStats?.lessons ?? 0
  const goalProgress = enabled && goalMs > 0 ? Math.min(1, Math.max(0, timeMs / goalMs)) : 0
  return {
    day,
    timeMs,
    lessons,
    enabled,
    goalMinutes,
    goalMs,
    progress: goalProgress,
    reached: enabled && timeMs >= goalMs,
    remainingMs: enabled ? Math.max(0, goalMs - timeMs) : 0,
    exceededMs: enabled ? Math.max(0, timeMs - goalMs) : 0,
  }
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
        forecast: analyzeLearningRate(keyStats.samples, target.targetSpeed),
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

export {
  formatGoalMinutes,
  formatInteger,
  formatNumber,
  formatPercent,
  formatPracticeTime,
} from './format'
