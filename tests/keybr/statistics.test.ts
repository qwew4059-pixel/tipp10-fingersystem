import { describe, expect, test } from 'bun:test'
import type { KeybrSettings } from '../../src/lib/keybr'
import { createProgress, type KeybrProgress } from '../../src/lib/keybrProgress'
import type { StoredResult } from '../../src/lib/progressStore'
import {
  HISTORY_LIMIT,
  computeHistory,
  computeLetterProgress,
  computeStatistics,
  computeStreak,
  computeSummary,
  computeUnlockedLetters,
  computeWeakestKeys,
  dayKeyFor,
  formatInteger,
  formatNumber,
  formatPercent,
  formatPracticeTime,
} from '../../src/lib/statistics'

const cp = (char: string) => char.codePointAt(0)!

function sample(char: string, hitCount: number, missCount: number, timeToType: number) {
  return { codePoint: cp(char), hitCount, missCount, timeToType }
}

function defaultHistogram() {
  return [
    sample('e', 50, 0, 300),
    sample('n', 25, 0, 350),
    sample('a', 13, 2, 400),
  ]
}

function stored(
  timeStamp: number,
  overrides: Partial<StoredResult> = {},
): StoredResult {
  return {
    timeStamp,
    length: 100,
    time: 30_000,
    errors: 2,
    histogram: defaultHistogram(),
    ...overrides,
  }
}

function progressWith(
  results: StoredResult[],
  overrides: Partial<KeybrSettings> = {},
): KeybrProgress {
  return {
    ...createProgress(overrides),
    results,
    lessons: results.length,
  }
}

describe('statistics: empty data and one result', () => {
  test('empty profile yields empty summary, no history and unmeasured letters', () => {
    const empty = createProgress()
    const stats = computeStatistics(empty, {
      now: Date.UTC(2026, 0, 15, 12, 0),
      timeZone: 'UTC',
    })
    expect(stats.summary).toEqual({
      totalLessons: 0,
      resultCount: 0,
      practiceTimeMs: 0,
      bestWpm: null,
      lastWpm: null,
      averageAccuracy: null,
      currentStreakDays: 0,
      longestStreakDays: 0,
      activeDays: 0,
      isEmpty: true,
    })
    expect(stats.history).toEqual([])
    expect(stats.weakestKeys).toEqual([])
    expect(stats.letters).toHaveLength(30)
    expect(stats.letters.every((letter) => letter.strength === null && letter.errorRate === null)).toBe(
      true,
    )
    expect(stats.unlocks.total).toBe(30)
    expect(stats.unlocks.included).toHaveLength(6)
  })

  test('one result produces all key figures, one history point and per-letter values', () => {
    const timestamp = Date.UTC(2026, 0, 15, 12, 0)
    const progress = progressWith([stored(timestamp)], { targetSpeed: 175 })
    const stats = computeStatistics(progress, {
      now: Date.UTC(2026, 0, 15, 18, 0),
      timeZone: 'UTC',
    })

    expect(stats.summary).toMatchObject({
      totalLessons: 1,
      resultCount: 1,
      practiceTimeMs: 30_000,
      bestWpm: 40,
      lastWpm: 40,
      currentStreakDays: 1,
      longestStreakDays: 1,
      activeDays: 1,
      isEmpty: false,
    })
    expect(stats.summary.averageAccuracy).toBeCloseTo(0.98, 10)

    expect(stats.history).toHaveLength(1)
    expect(stats.history[0]).toMatchObject({
      index: 1,
      timeStamp: timestamp,
      day: '2026-01-15',
      errors: 2,
      timeMs: 30_000,
      length: 100,
    })
    expect(stats.history[0].wpm).toBeCloseTo(40, 10)
    expect(stats.history[0].accuracy).toBeCloseTo(0.98, 10)

    const a = stats.letters.find((letter) => letter.label === 'A')!
    expect(a).toMatchObject({ char: 'a', hits: 13, misses: 2, timeToType: 400 })
    expect(a.errorRate).toBeCloseTo(2 / 15, 10)
    // Target 175 CPM -> 342.857 ms per char; measured 400 ms for A.
    expect(a.strength).toBeCloseTo(1000 / (175 / 60) / 400, 8)
    const z = stats.letters.find((letter) => letter.label === 'Z')!
    expect(z.strength).toBeNull()
    expect(z.errorRate).toBeNull()
    expect(z.hits).toBe(0)
    expect(z.misses).toBe(0)

    expect(stats.weakestKeys.map((letter) => letter.label)).toEqual(['A', 'N', 'E'])
    expect(stats.weakestKeys[0].strength).toBeCloseTo(a.strength!, 10)
  })

  test('several results are sorted by time and average accuracy uses all lessons', () => {
    const first = stored(Date.UTC(2026, 0, 1, 10, 0), {
      length: 100,
      time: 30_000,
      errors: 2,
    })
    const second = stored(Date.UTC(2026, 0, 2, 10, 0), {
      length: 120,
      time: 30_000,
      errors: 0,
      histogram: [sample('e', 60, 0, 280), sample('n', 35, 0, 320), sample('a', 25, 0, 360)],
    })
    const progress = { ...progressWith([second, first]), bestWpm: 50 }
    const summary = computeSummary(progress, {
      now: Date.UTC(2026, 0, 2, 12, 0),
      timeZone: 'UTC',
    })
    expect(summary).toMatchObject({
      totalLessons: 2,
      resultCount: 2,
      practiceTimeMs: 60_000,
      bestWpm: 50,
      lastWpm: 48,
      currentStreakDays: 2,
      longestStreakDays: 2,
      activeDays: 2,
      isEmpty: false,
    })
    expect(summary.averageAccuracy).toBeCloseTo((0.98 + 1) / 2, 10)

    const history = computeHistory(progress, { timeZone: 'UTC' })
    expect(history.map((point) => [point.index, point.day, Math.round(point.wpm)])).toEqual([
      [1, '2026-01-01', 40],
      [2, '2026-01-02', 48],
    ])
    expect(computeHistory(progress, { limit: 1, timeZone: 'UTC' })).toHaveLength(1)
    expect(computeHistory(progress, { limit: 1, timeZone: 'UTC' })[0].index).toBe(2)

    const letters = computeLetterProgress(progress)
    const a = letters.find((letter) => letter.label === 'A')!
    expect(a.hits).toBe(13 + 25)
    expect(a.misses).toBe(2)
    expect(a.errorRate).toBeCloseTo(2 / 40, 10)
    // Newest measured time wins for the smoothed strength, including newer 360 ms.
    expect(a.timeToType).toBeCloseTo(0.1 * 360 + 0.9 * 400, 8)
  })

  test('history is limited to the most recent points', () => {
    const start = Date.UTC(2026, 0, 1, 12, 0)
    const results = Array.from({ length: HISTORY_LIMIT + 5 }, (_, index) =>
      stored(start + index * 86_400_000),
    )
    const history = computeHistory(progressWith(results), { timeZone: 'UTC' })
    expect(history).toHaveLength(HISTORY_LIMIT)
    expect(history[0].index).toBe(6)
    expect(history[history.length - 1].index).toBe(HISTORY_LIMIT + 5)
  })
})

describe('statistics: day boundaries, time zones and streaks', () => {
  test('day keys respect zone boundaries and daylight saving time', () => {
    const beforeMidnightBerlin = Date.UTC(2026, 0, 1, 22, 59) // 23:59 CET
    const afterMidnightBerlin = Date.UTC(2026, 0, 1, 23, 0) // 00:00 CET next day
    expect(dayKeyFor(beforeMidnightBerlin, 'Europe/Berlin')).toBe('2026-01-01')
    expect(dayKeyFor(afterMidnightBerlin, 'Europe/Berlin')).toBe('2026-01-02')
    expect(dayKeyFor(afterMidnightBerlin, 'UTC')).toBe('2026-01-01')

    const summer = Date.UTC(2026, 6, 1, 22, 30) // 00:30 CEST on July 2
    expect(dayKeyFor(summer, 'Europe/Berlin')).toBe('2026-07-02')
    expect(dayKeyFor(summer, 'UTC')).toBe('2026-07-01')
    expect(dayKeyFor(Date.UTC(2026, 6, 1, 21, 59), 'Europe/Berlin')).toBe('2026-07-01')

    const winterLate = Date.UTC(2026, 0, 1, 23, 30)
    expect(dayKeyFor(winterLate, 'Europe/Berlin')).toBe('2026-01-02')
    expect(dayKeyFor(winterLate, 'America/New_York')).toBe('2026-01-01')
  })

  test('active days and current streak follow the selected time zone', () => {
    const results = [
      stored(Date.UTC(2026, 0, 1, 22, 30)), // 23:30 Berlin, Jan 1
      stored(Date.UTC(2026, 0, 1, 23, 30)), // 00:30 Berlin, Jan 2
    ]
    const progress = progressWith(results)
    const now = Date.UTC(2026, 0, 2, 12, 0)
    const berlin = computeSummary(progress, { now, timeZone: 'Europe/Berlin' })
    expect(berlin.activeDays).toBe(2)
    expect(berlin.currentStreakDays).toBe(2)
    expect(berlin.longestStreakDays).toBe(2)

    const utc = computeSummary(progress, { now, timeZone: 'UTC' })
    expect(utc.activeDays).toBe(1)
    expect(utc.currentStreakDays).toBe(1)
    expect(utc.longestStreakDays).toBe(1)

    const historyBerlin = computeHistory(progress, { timeZone: 'Europe/Berlin' })
    expect(historyBerlin.map((point) => point.day)).toEqual(['2026-01-01', '2026-01-02'])
  })

  test('streak counts consecutive days, handles gaps and keeps yesterday alive', () => {
    const days = ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-05', '2026-01-06']
    expect(computeStreak(days, Date.UTC(2026, 0, 6, 12, 0), 'UTC')).toEqual({
      current: 2,
      longest: 3,
      lastActiveDay: '2026-01-06',
    })
    // On the next day the streak still counts until the day is over.
    expect(computeStreak(days, Date.UTC(2026, 0, 7, 23, 59), 'UTC')).toEqual({
      current: 2,
      longest: 3,
      lastActiveDay: '2026-01-06',
    })
    expect(computeStreak(days, Date.UTC(2026, 0, 8, 0, 0), 'UTC')).toEqual({
      current: 0,
      longest: 3,
      lastActiveDay: '2026-01-06',
    })
    expect(computeStreak(['2026-01-01', '2026-01-04'], Date.UTC(2026, 0, 4, 12, 0), 'UTC')).toEqual({
      current: 1,
      longest: 1,
      lastActiveDay: '2026-01-04',
    })
    expect(computeStreak([], Date.UTC(2026, 0, 4, 12, 0), 'UTC')).toEqual({
      current: 0,
      longest: 0,
      lastActiveDay: null,
    })
    // Duplicates do not inflate the streak, unsorted input is accepted.
    expect(
      computeStreak(
        ['2026-01-02', '2026-01-01', '2026-01-02'],
        Date.UTC(2026, 0, 2, 12, 0),
        'UTC',
      ),
    ).toEqual({ current: 2, longest: 2, lastActiveDay: '2026-01-02' })
  })

  test('streak day boundary uses the time zone of the calculation', () => {
    expect(
      computeStreak(['2026-01-02'], Date.UTC(2026, 0, 1, 23, 30), 'Europe/Berlin'),
    ).toEqual({ current: 1, longest: 1, lastActiveDay: '2026-01-02' })
    expect(
      computeStreak(['2026-01-02'], Date.UTC(2026, 0, 1, 23, 30), 'UTC'),
    ).toEqual({ current: 0, longest: 1, lastActiveDay: '2026-01-02' })
  })
})

describe('statistics: letters, unlocks and formatting', () => {
  test('letter progress and weakest keys use only measured letters', () => {
    const progress = progressWith([
      stored(Date.UTC(2026, 0, 1, 10, 0), {
        histogram: [
          sample('e', 20, 2, 500),
          sample('n', 20, 0, 250),
          sample('a', 10, 0, 300),
        ],
      }),
    ])
    const letters = computeLetterProgress(progress)
    const weakest = computeWeakestKeys(letters, 2)
    expect(weakest.map((letter) => letter.label)).toEqual(['E', 'A'])
    expect(weakest[0].errorRate).toBeCloseTo(2 / 22, 10)
    expect(computeWeakestKeys(letters, 0)).toEqual([])

    const us = createProgress({ keyboardLayout: 'us-qwerty', alphabetSize: 1 })
    const usStats = computeStatistics(us, {
      now: Date.UTC(2026, 0, 1, 12, 0),
      timeZone: 'UTC',
    })
    expect(usStats.letters).toHaveLength(26)
    expect(usStats.letters.some((letter) => /[ÄÖÜẞ]/.test(letter.label))).toBe(false)
    expect(usStats.unlocks.total).toBe(26)
    expect(computeUnlockedLetters(us).included).toHaveLength(26)
  })

  test('unlocked letters split the active alphabet into included and excluded keys', () => {
    const progress = progressWith([stored(Date.UTC(2026, 0, 1, 10, 0))])
    const unlocks = computeUnlockedLetters(progress)
    expect(unlocks.total).toBe(30)
    expect(unlocks.included.length).toBeGreaterThanOrEqual(6)
    expect(unlocks.included.length + unlocks.excluded.length).toBe(30)
    expect(unlocks.included.every((letter) => /^[A-ZÄÖÜẞ]$/.test(letter))).toBe(true)
  })

  test('letter progress and unlocks stay on the adaptive layout alphabet in other modes', () => {
    const timestamp = Date.UTC(2026, 0, 1, 10, 0)
    const adaptive = progressWith([stored(timestamp)])
    const custom = progressWith([stored(timestamp)], { lessonMode: 'custom' })
    const numbers = progressWith([stored(timestamp)], { lessonMode: 'numbers' })
    expect(computeLetterProgress(custom)).toEqual(computeLetterProgress(adaptive))
    expect(computeUnlockedLetters(custom)).toEqual(computeUnlockedLetters(adaptive))
    expect(computeUnlockedLetters(numbers)).toEqual(computeUnlockedLetters(adaptive))
    expect(computeLetterProgress(numbers)).toHaveLength(30)
    expect(computeLetterProgress(numbers).some((letter) => /^\d$/.test(letter.label))).toBe(false)
  })

  test('German number formatting uses decimal comma and thousands separator', () => {
    expect(formatNumber(3.14159, 2)).toBe('3,14')
    expect(formatNumber(1234.5, 1)).toBe('1.234,5')
    expect(formatInteger(12_345)).toBe('12.345')
    expect(formatPercent(0.9678, 1)).toBe('96,8 %')
    expect(formatPercent(1, 1)).toBe('100,0 %')
    expect(formatPercent(0, 1)).toBe('0,0 %')
    expect(formatPercent(null)).toBe('–')
    expect(formatPracticeTime(0)).toBe('0 s')
    expect(formatPracticeTime(45_000)).toBe('45 s')
    expect(formatPracticeTime(60_000)).toBe('1 Min.')
    expect(formatPracticeTime(90_000)).toBe('2 Min.')
    expect(formatPracticeTime(3_600_000)).toBe('1 Std.')
    expect(formatPracticeTime(3_750_000)).toBe('1 Std. 3 Min.')
    expect(formatPracticeTime(Number.NaN)).toBe('0 s')
  })
})
