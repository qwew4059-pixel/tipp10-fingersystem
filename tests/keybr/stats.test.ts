import { describe, expect, test } from 'bun:test'
import {
  Histogram,
  Result,
  computeSpeed,
  makeStats,
  recoverResults,
  speedToTime,
  timeToSpeed,
  validateSample,
  type Step,
} from '../../src/lib/keybr'

const A = 0x0061
const B = 0x0062
const C = 0x0063
const X = 0x0078
const Space = 0x0020

describe('typing statistics (keybr makeStats)', () => {
  test('compute stats, speed, accuracy and histogram', () => {
    const stats = makeStats([
      { timeStamp: 100.1, codePoint: X, timeToType: 900.1, typo: false }, // Trigger is ignored.
      { timeStamp: 200.1, codePoint: A, timeToType: 100.1, typo: false },
      { timeStamp: 300.1, codePoint: B, timeToType: 100.1, typo: false },
      { timeStamp: 400.1, codePoint: C, timeToType: 100.1, typo: false },
      { timeStamp: 500.2, codePoint: Space, timeToType: 100.1, typo: true },
    ])

    expect(stats.time).toBe(400)
    expect(stats.speed).toBe(750)
    expect(stats.length).toBe(5)
    expect(stats.errors).toBe(1)
    expect(stats.accuracy).toBe(0.8)
    expect([...stats.histogram]).toEqual([
      { codePoint: Space, hitCount: 1, missCount: 1, timeToType: 0 },
      { codePoint: A, hitCount: 1, missCount: 0, timeToType: 100 },
      { codePoint: B, hitCount: 1, missCount: 0, timeToType: 100 },
      { codePoint: C, hitCount: 1, missCount: 0, timeToType: 100 },
    ])
  })

  test('empty stats and accuracy', () => {
    expect(makeStats([])).toMatchObject({ time: 0, speed: 0, length: 0, errors: 0, accuracy: 0 })
    expect(makeStats([]).histogram.complexity).toBe(0)
    expect(
      makeStats([
        { timeStamp: 100, codePoint: X, timeToType: 900, typo: true },
        { timeStamp: 200, codePoint: A, timeToType: 100, typo: true },
        { timeStamp: 300, codePoint: B, timeToType: 100, typo: true },
        { timeStamp: 400, codePoint: C, timeToType: 100, typo: true },
      ]).accuracy,
    ).toBe(0)
    expect(
      makeStats([
        { timeStamp: 100, codePoint: X, timeToType: 900, typo: false },
        { timeStamp: 200, codePoint: A, timeToType: 100, typo: false },
        { timeStamp: 300, codePoint: B, timeToType: 100, typo: true },
        { timeStamp: 400, codePoint: C, timeToType: 100, typo: true },
      ]).accuracy,
    ).toBe(0.5)
  })

  test('speed and time conversions', () => {
    expect(computeSpeed(750, 60_000)).toBe(750)
    expect(timeToSpeed(1000)).toBe(60)
    expect(speedToTime(250)).toBeCloseTo(240, 9)
    expect(() => timeToSpeed(0)).toThrow()
    expect(() => speedToTime(Number.NaN)).toThrow()
  })
})

describe('histogram (keybr Histogram)', () => {
  test('aggregates strokes and ignores invalid timings', () => {
    const histogram = Histogram.from([
      { timeStamp: 100, codePoint: A, timeToType: 100.1, typo: false },
      { timeStamp: 200, codePoint: B, timeToType: 100.1, typo: false },
      { timeStamp: 300, codePoint: C, timeToType: 100.1, typo: false },
      { timeStamp: 600, codePoint: A, timeToType: 300.1, typo: false },
      { timeStamp: 700, codePoint: A, timeToType: 100.1, typo: true },
      { timeStamp: 801, codePoint: X, timeToType: 1, typo: false }, // Too fast.
    ])
    expect(histogram.complexity).toBe(3)
    expect([...histogram]).toEqual([
      { codePoint: A, hitCount: 3, missCount: 1, timeToType: 200 },
      { codePoint: B, hitCount: 1, missCount: 0, timeToType: 100 },
      { codePoint: C, hitCount: 1, missCount: 0, timeToType: 100 },
    ])
  })

  test('typos only count as misses', () => {
    const histogram = Histogram.from([
      { timeStamp: 100, codePoint: A, timeToType: 100, typo: true },
      { timeStamp: 200, codePoint: B, timeToType: 100, typo: true },
      { timeStamp: 300, codePoint: C, timeToType: 100, typo: true },
    ])
    expect([...histogram].map(({ missCount, timeToType }) => [missCount, timeToType])).toEqual([
      [1, 0],
      [1, 0],
      [1, 0],
    ])
  })

  test('validates samples and complexity', () => {
    expect(validateSample({ codePoint: A, hitCount: 1, missCount: 0, timeToType: 39 })).toBe(false)
    expect(validateSample({ codePoint: A, hitCount: 1, missCount: 0, timeToType: 12001 })).toBe(false)
    expect(validateSample({ codePoint: A, hitCount: 1, missCount: 0, timeToType: 0 })).toBe(true)
    expect(new Histogram([]).validate()).toBe(false)
    const valid = Histogram.from([
      { timeStamp: 1, codePoint: A, timeToType: 100, typo: false },
      { timeStamp: 2, codePoint: B, timeToType: 100, typo: false },
      { timeStamp: 3, codePoint: C, timeToType: 100, typo: false },
    ])
    expect(valid.validate()).toBe(true)
  })
})

describe('result (keybr Result)', () => {
  function steps(length: number, intervalMs: number): Step[] {
    const steps: Step[] = [{ timeStamp: 0, codePoint: Space, timeToType: 0, typo: false }]
    const chars = 'abcdefghij'
    for (let i = 0; i < length; i++) {
      steps.push({
        timeStamp: (i + 1) * intervalMs,
        codePoint: chars.codePointAt(i % chars.length)!,
        timeToType: intervalMs,
        typo: false,
      })
    }
    return steps
  }

  test('computes score and validates short lessons', () => {
    const result = Result.fromStats(1000, makeStats(steps(20, 250)))
    expect(result.length).toBe(21)
    expect(result.time).toBe(5000)
    expect(result.complexity).toBe(10)
    expect(result.accuracy).toBe(1)
    expect(result.validate()).toBe(true)

    const tooShort = Result.fromStats(1000, makeStats(steps(5, 250)))
    expect(tooShort.validate()).toBe(false)
    const tooFast = Result.fromStats(1000, makeStats(steps(20, 10)))
    expect(tooFast.validate()).toBe(false)
  })
})

describe('validation boundaries and recovery (keybr histogram/result/recover)', () => {
  const sample = (codePoint: number, timeToType: number, hitCount = 1, missCount = 0) => ({
    codePoint,
    hitCount,
    missCount,
    timeToType,
  })

  test('histogram boundaries (T21)', () => {
    expect(new Histogram([sample(A, 100), sample(B, 100)]).validate()).toBe(false)
    expect(
      new Histogram([sample(A, 100), sample(B, 100), sample(C, 39)]).validate(),
    ).toBe(false)
    expect(
      new Histogram([sample(A, 100), sample(B, 100), sample(C, 40)]).validate(),
    ).toBe(true)
    expect(
      new Histogram([sample(A, 100), sample(B, 100), sample(C, 12000)]).validate(),
    ).toBe(true)
    expect(
      new Histogram([sample(A, 100), sample(B, 100), sample(C, 12001)]).validate(),
    ).toBe(false)
    expect(
      new Histogram([
        sample(A, 0, 10, 10),
        sample(B, 0, 10, 10),
        sample(C, 0, 10, 10),
      ]).validate(),
    ).toBe(true)
  })

  test('Result.validate with default and custom filters (T22)', () => {
    const valid = new Result(
      1000,
      10,
      1000,
      0,
      new Histogram([sample(A, 111), sample(B, 222), sample(C, 333)]),
    )
    expect(valid.speed).toBe(600)
    expect(valid.validate()).toBe(true)
    expect(valid.validate({})).toBe(true)
    expect(valid.validate(Result.filter)).toBe(true)
    expect(new Result(1000, 9, 1000, 0, valid.histogram).validate()).toBe(false)
    expect(new Result(1000, 10, 999, 0, valid.histogram).validate()).toBe(false)
    expect(new Result(1000, 10, 1000, 0, Histogram.empty).validate()).toBe(false)
    expect(valid.validate({ minLength: 100 })).toBe(false)
    expect(valid.validate({ minTime: 60000 })).toBe(false)
    expect(valid.validate({ minComplexity: 10 })).toBe(false)
    expect(valid.validate({ minSpeed: 1000 })).toBe(false)
    expect(valid.validate({ maxSpeed: 1 })).toBe(false)
  })

  test('null result, filter values and unit conversions (T23)', () => {
    const empty = new Result(1000, 0, 0, 0, Histogram.empty)
    expect(empty).toMatchObject({ speed: 0, accuracy: 0, score: 0, complexity: 0 })
    expect(empty.validate()).toBe(false)
    expect(Result.filter).toEqual({
      minLength: 10,
      minTime: 1000,
      minComplexity: 1,
      minSpeed: 1,
      maxSpeed: Infinity,
    })
    for (const convert of [timeToSpeed, speedToTime]) {
      expect(() => convert(Infinity)).toThrow()
      expect(() => convert(Number.NaN)).toThrow()
      expect(() => convert(0)).toThrow()
    }
    expect(timeToSpeed(250)).toBe(240)
    expect(timeToSpeed(100)).toBe(600)
    expect(speedToTime(240)).toBe(250)
    expect(speedToTime(600)).toBe(100)
  })

  test('recoverResults removes invalid samples and keeps repair (T28)', () => {
    const make = (timeStamp: number, samples: ReturnType<typeof sample>[]) =>
      new Result(timeStamp, 10, 1000, 0, new Histogram(samples))
    const validSamples = [sample(A, 111), sample(B, 222), sample(C, 333)]
    const r1 = make(1, [...validSamples, sample(X, 1)])
    const r2 = make(2, validSamples)
    const r3 = make(3, [])
    const r4 = new Result(4, 0, 0, 0, Histogram.empty)
    expect(recoverResults([])).toEqual([])
    const repaired = recoverResults([r1])
    expect(repaired).toHaveLength(1)
    expect(repaired[0].validate()).toBe(true)
    expect([...repaired[0].histogram].map(({ codePoint }) => codePoint)).toEqual([A, B, C])
    expect(recoverResults([r2])).toEqual([r2])
    const both = recoverResults([r1, r2])
    expect(both).toHaveLength(2)
    expect(both[0].validate()).toBe(true)
    expect(both[1]).toEqual(r2)
    expect(recoverResults([r3])).toEqual([])
    expect(recoverResults([r4])).toEqual([])
    expect(recoverResults([r3, r4, r2])).toEqual([r2])
  })
})
