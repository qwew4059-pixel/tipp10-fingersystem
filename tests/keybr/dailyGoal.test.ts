import { describe, expect, test } from 'bun:test'
import { makeSettings } from '../../src/lib/keybr'
import { createProgress, type KeybrProgress } from '../../src/lib/keybrProgress'
import type { StoredResult } from '../../src/lib/progressStore'
import {
  computeDailyStats,
  computeToday,
  formatGoalMinutes,
} from '../../src/lib/statistics'

const MINUTE = 60_000

function stored(timeStamp: number, time: number, overrides: Partial<StoredResult> = {}): StoredResult {
  return {
    timeStamp,
    length: 120,
    time,
    errors: 0,
    histogram: [
      { codePoint: 101, hitCount: 40, missCount: 0, timeToType: 3000 },
      { codePoint: 110, hitCount: 40, missCount: 0, timeToType: 3500 },
      { codePoint: 97, hitCount: 40, missCount: 0, timeToType: 4000 },
    ],
    ...overrides,
  }
}

function progressWith(
  results: StoredResult[],
  overrides: Parameters<typeof createProgress>[0] = {},
): KeybrProgress {
  return {
    ...createProgress(overrides),
    results,
    lessons: results.length,
  }
}

describe('daily goal: calculation from saved results', () => {
  test('no data shows zero progress and the full remaining goal', () => {
    const progress = createProgress()
    expect(progress.settings.dailyGoal).toBe(10)
    const today = computeToday(progress, {
      now: Date.UTC(2026, 0, 15, 12, 0),
      timeZone: 'UTC',
    })
    expect(today).toEqual({
      day: '2026-01-15',
      timeMs: 0,
      lessons: 0,
      enabled: true,
      goalMinutes: 10,
      goalMs: 10 * MINUTE,
      progress: 0,
      reached: false,
      remainingMs: 10 * MINUTE,
      exceededMs: 0,
    })
  })

  test('goal 0 turns the goal off but keeps today\'s practiced time available', () => {
    const timestamp = Date.UTC(2026, 0, 15, 12, 0)
    const progress = progressWith([stored(timestamp, 2 * MINUTE)], { dailyGoal: 0 })
    const today = computeToday(progress, { now: timestamp + MINUTE, timeZone: 'UTC' })
    expect(today).toMatchObject({
      day: '2026-01-15',
      timeMs: 2 * MINUTE,
      lessons: 1,
      enabled: false,
      goalMinutes: 0,
      goalMs: 0,
      progress: 0,
      reached: false,
      remainingMs: 0,
      exceededMs: 0,
    })
  })

  test('reaching the goal exactly and exceeding it caps progress at 1', () => {
    const timestamp = Date.UTC(2026, 0, 15, 12, 0)
    const exact = progressWith([
      stored(timestamp - 15 * MINUTE, 6 * MINUTE),
      stored(timestamp, 4 * MINUTE),
    ])
    expect(computeToday(exact, { now: timestamp, timeZone: 'UTC' })).toMatchObject({
      timeMs: 10 * MINUTE,
      lessons: 2,
      progress: 1,
      reached: true,
      remainingMs: 0,
      exceededMs: 0,
    })

    const over = progressWith([stored(timestamp, 14.5 * MINUTE)])
    const today = computeToday(over, { now: timestamp, timeZone: 'UTC' })
    expect(today).toMatchObject({
      timeMs: 14.5 * MINUTE,
      progress: 1,
      reached: true,
      remainingMs: 0,
      exceededMs: 4.5 * MINUTE,
    })
    expect(today.progress).toBeLessThanOrEqual(1)
  })

  test('goal values are clamped and missing or broken values fall back to 10', () => {
    expect(makeSettings().dailyGoal).toBe(10)
    expect(makeSettings({ dailyGoal: 0 }).dailyGoal).toBe(0)
    expect(makeSettings({ dailyGoal: 500 }).dailyGoal).toBe(120)
    expect(makeSettings({ dailyGoal: -5 }).dailyGoal).toBe(0)
    expect(makeSettings({ dailyGoal: 7.5 }).dailyGoal).toBe(8)
    expect(makeSettings({ dailyGoal: Number.NaN }).dailyGoal).toBe(10)

    const broken = {
      ...createProgress(),
      settings: { ...createProgress().settings, dailyGoal: undefined as unknown as number },
    }
    expect(
      computeToday(broken, { now: Date.UTC(2026, 0, 15, 12, 0), timeZone: 'UTC' }).goalMinutes,
    ).toBe(10)
  })

  test('calendar days follow the local time zone, not UTC', () => {
    // 2026-01-01 23:30 UTC is 2026-01-02 00:30 in Berlin (CET).
    const end = Date.UTC(2026, 0, 1, 23, 30)
    const progress = progressWith([stored(end, 60 * MINUTE)])

    const berlin = computeDailyStats(progress, { timeZone: 'Europe/Berlin' })
    expect(berlin.get('2026-01-01')).toEqual({
      day: '2026-01-01',
      timeMs: 30 * MINUTE,
      lessons: 0,
    })
    expect(berlin.get('2026-01-02')).toEqual({
      day: '2026-01-02',
      timeMs: 30 * MINUTE,
      lessons: 1,
    })

    const utc = computeDailyStats(progress, { timeZone: 'UTC' })
    expect([...utc.values()]).toEqual([
      { day: '2026-01-01', timeMs: 60 * MINUTE, lessons: 1 },
    ])

    const todayBerlin = computeToday(progress, {
      now: Date.UTC(2026, 0, 1, 23, 45),
      timeZone: 'Europe/Berlin',
    })
    expect(todayBerlin).toMatchObject({
      day: '2026-01-02',
      timeMs: 30 * MINUTE,
      lessons: 1,
      reached: true,
    })
    expect(
      computeToday(progress, { now: Date.UTC(2026, 0, 1, 23, 45), timeZone: 'UTC' }),
    ).toMatchObject({ day: '2026-01-01', timeMs: 60 * MINUTE, lessons: 1 })
  })

  test('local day boundaries split a lesson across midnight without a time zone option', () => {
    // Local wall-clock times, so the split works in every host time zone.
    // The lesson ends at 00:30 on Jan 2 and started at 23:50 on Jan 1.
    const end = new Date(2026, 0, 2, 0, 30, 0, 0).getTime()
    const progress = progressWith([stored(end, 40 * MINUTE)])
    const daily = computeDailyStats(progress)
    expect(daily.get('2026-01-01')).toEqual({
      day: '2026-01-01',
      timeMs: 10 * MINUTE,
      lessons: 0,
    })
    expect(daily.get('2026-01-02')).toEqual({
      day: '2026-01-02',
      timeMs: 30 * MINUTE,
      lessons: 1,
    })
    expect(
      computeToday(progress, { now: new Date(2026, 0, 2, 8, 0, 0, 0).getTime() }),
    ).toMatchObject({
      day: '2026-01-02',
      timeMs: 30 * MINUTE,
      lessons: 1,
      reached: true,
    })
  })

  test('daylight saving time handles the 23-hour spring day in Berlin', () => {
    // 2026-03-29 starts at 00:00 CET (23:00 UTC on Mar 28).
    const start = Date.UTC(2026, 2, 28, 23, 0)
    const end = Date.UTC(2026, 2, 29, 21, 59, 59, 999) // 23:59:59.999 CEST
    const springDay = end - start // 23 hours minus 1 ms
    expect(springDay).toBe(23 * 60 * MINUTE - 1)

    const progress = progressWith([stored(end, springDay)])
    const daily = computeDailyStats(progress, { timeZone: 'Europe/Berlin' })
    expect(daily.get('2026-03-28')).toBeUndefined()
    expect(daily.get('2026-03-29')).toEqual({
      day: '2026-03-29',
      timeMs: springDay,
      lessons: 1,
    })
    expect(daily.get('2026-03-30')).toBeUndefined()

    // A lesson crossing midnight into the short day still splits at local midnight.
    const crossingEnd = Date.UTC(2026, 2, 28, 23, 30) // 00:30 CET on Mar 29
    const crossing = progressWith([stored(crossingEnd, 60 * MINUTE)])
    const crossingDaily = computeDailyStats(crossing, { timeZone: 'Europe/Berlin' })
    expect(crossingDaily.get('2026-03-28')).toEqual({
      day: '2026-03-28',
      timeMs: 30 * MINUTE,
      lessons: 0,
    })
    expect(crossingDaily.get('2026-03-29')).toEqual({
      day: '2026-03-29',
      timeMs: 30 * MINUTE,
      lessons: 1,
    })
  })

  test('daylight saving time handles the 25-hour autumn day in Berlin', () => {
    // 2026-10-25 starts at 00:00 CEST (22:00 UTC on Oct 24) and ends at 24:00 CET.
    const start = Date.UTC(2026, 9, 24, 22, 0)
    const end = Date.UTC(2026, 9, 25, 22, 59, 59, 999) // 23:59:59.999 CET
    const autumnDay = end - start // 25 hours minus 1 ms
    expect(autumnDay).toBe(25 * 60 * MINUTE - 1)

    const progress = progressWith([stored(end, autumnDay)])
    const daily = computeDailyStats(progress, { timeZone: 'Europe/Berlin' })
    expect(daily.get('2026-10-24')).toBeUndefined()
    expect(daily.get('2026-10-25')).toEqual({
      day: '2026-10-25',
      timeMs: autumnDay,
      lessons: 1,
    })
    expect(daily.get('2026-10-26')).toBeUndefined()

    // A lesson across the following midnight splits into two 30-minute parts.
    const crossingEnd = Date.UTC(2026, 9, 25, 23, 30) // 00:30 CET on Oct 26
    const crossing = progressWith([stored(crossingEnd, 60 * MINUTE)])
    const crossingDaily = computeDailyStats(crossing, { timeZone: 'Europe/Berlin' })
    expect(crossingDaily.get('2026-10-25')).toEqual({
      day: '2026-10-25',
      timeMs: 30 * MINUTE,
      lessons: 0,
    })
    expect(crossingDaily.get('2026-10-26')).toEqual({
      day: '2026-10-26',
      timeMs: 30 * MINUTE,
      lessons: 1,
    })
  })

  test('unsorted results and zero-duration lessons are handled', () => {
    const noon = Date.UTC(2026, 0, 15, 12, 0)
    const progress = progressWith([
      stored(noon + 5 * MINUTE, 3 * MINUTE),
      stored(noon, 2 * MINUTE),
      stored(noon + MINUTE, 0),
    ])
    const today = computeToday(progress, { now: noon + 10 * MINUTE, timeZone: 'UTC' })
    expect(today).toMatchObject({
      timeMs: 5 * MINUTE,
      lessons: 3,
      progress: 0.5,
      reached: false,
      remainingMs: 5 * MINUTE,
    })
    const local = computeDailyStats(progress, { timeZone: 'Europe/Berlin' })
    expect(local.get('2026-01-15')).toEqual({
      day: '2026-01-15',
      timeMs: 5 * MINUTE,
      lessons: 3,
    })
  })
})

describe('daily goal: formatting', () => {
  test('formats active minutes with a trimmed decimal comma', () => {
    expect(formatGoalMinutes(0)).toBe('0')
    expect(formatGoalMinutes(-500)).toBe('0')
    expect(formatGoalMinutes(Number.NaN)).toBe('0')
    expect(formatGoalMinutes(6_000)).toBe('0,1')
    expect(formatGoalMinutes(30_000)).toBe('0,5')
    expect(formatGoalMinutes(60_000)).toBe('1')
    expect(formatGoalMinutes(390_000)).toBe('6,5')
    expect(formatGoalMinutes(12 * MINUTE)).toBe('12')
    expect(formatGoalMinutes(12.5 * MINUTE)).toBe('12,5')
  })
})
