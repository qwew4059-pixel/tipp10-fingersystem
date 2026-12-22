import { describe, expect, test } from 'bun:test'
import {
  Histogram,
  Letter,
  MutableKeyStatsMap,
  Result,
  Target,
  makeSettings,
} from '../../src/lib/keybr'

describe('key statistics (keybr MutableKeyStatsMap)', () => {
  test('smooths time to type and keeps the best value', () => {
    const l1 = new Letter(0x0061, 1, 'A')
    const l2 = new Letter(0x0062, 1, 'B')
    const makeResult = (timeStamp: number, codePoint: number, timeToType: number) =>
      new Result(
        timeStamp,
        1,
        1,
        0,
        new Histogram([{ codePoint, hitCount: 1, missCount: 0, timeToType }]),
      )

    const r1 = makeResult(1000, l1.codePoint, 500)
    const r2 = makeResult(2000, l2.codePoint, 200)
    const r3 = makeResult(3000, l1.codePoint, 100)

    const map = new MutableKeyStatsMap([l1, l2])
    expect(map.copy().get(l1)).toEqual({
      letter: l1,
      samples: [],
      timeToType: null,
      bestTimeToType: null,
    })

    map.append(r1)
    map.copy()
    const afterFirst = map.copy().get(l1)
    expect(afterFirst.samples).toHaveLength(1)
    expect(afterFirst.timeToType).toBe(500)
    expect(afterFirst.bestTimeToType).toBe(500)

    map.append(r2)
    map.append(r3)
    const afterThird = map.copy().get(l1)
    // Exponential smoothing with alpha 0.1: 0.1 * 100 + 0.9 * 500 = 460.
    expect(afterThird.samples.map(({ index, timeToType, filteredTimeToType }) => [index, timeToType, filteredTimeToType])).toEqual([
      [0, 500, 500],
      [2, 100, 460],
    ])
    expect(afterThird.timeToType).toBe(460)
    expect(afterThird.bestTimeToType).toBe(460)
    expect(map.copy().get(l2).timeToType).toBe(200)
  })

  test('keeps sample details and the best time as the minimum (T24)', () => {
    const l1 = new Letter(0x0061, 1, 'A')
    const l2 = new Letter(0x0062, 1, 'B')
    const makeResult = (timeStamp: number, codePoint: number, timeToType: number) =>
      new Result(
        timeStamp,
        1,
        1,
        0,
        new Histogram([{ codePoint, hitCount: 1, missCount: 0, timeToType }]),
      )
    const map = new MutableKeyStatsMap([l1, l2])
    map.append(makeResult(1000, l1.codePoint, 500))
    expect(map.copy().get(l1)).toEqual({
      letter: l1,
      samples: [
        {
          index: 0,
          timeStamp: 1000,
          hitCount: 1,
          missCount: 0,
          timeToType: 500,
          filteredTimeToType: 500,
        },
      ],
      timeToType: 500,
      bestTimeToType: 500,
    })
    map.append(makeResult(2000, l2.codePoint, 200))
    map.append(makeResult(3000, l1.codePoint, 100))
    const afterThird = map.copy().get(l1)
    expect(afterThird.samples[1]).toEqual({
      index: 2,
      timeStamp: 3000,
      hitCount: 1,
      missCount: 0,
      timeToType: 100,
      filteredTimeToType: 460,
    })
    expect(afterThird.timeToType).toBe(460)
    expect(afterThird.bestTimeToType).toBe(460)

    map.append(makeResult(4000, l1.codePoint, 500))
    const afterFourth = map.copy().get(l1)
    expect(afterFourth.timeToType).toBeCloseTo(464, 9)
    expect(afterFourth.samples[2].filteredTimeToType).toBeCloseTo(464, 9)
    expect(afterFourth.bestTimeToType).toBe(460)
  })
})

describe('confidence (keybr Target)', () => {
  test('time to confidence at the target speed', () => {
    const target = new Target(makeSettings({ targetSpeed: 250 }))
    expect(() => target.confidence(Number.NaN)).toThrow()
    expect(() => target.confidence(0)).toThrow()
    expect(target.confidence(null)).toBeNull()
    expect(target.confidence(1000 / (500 / 60))).toBe(2)
    expect(target.confidence(1000 / (250 / 60))).toBe(1)
    expect(target.confidence(1000 / (125 / 60))).toBe(0.5)
  })
})
