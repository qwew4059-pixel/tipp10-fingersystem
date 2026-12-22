import { describe, expect, test } from 'bun:test'
import {
  LCG,
  lessonRng,
  randomSample,
  randomSamples,
  weightedRandomSample,
} from '../../src/lib/keybr'

// Exact sequence from keybr's lcg.test.ts ("RNG accepts seed zero").
const LCG_ZERO = [
  0.8207141160964966, 0.8991895914077759, 0.26380741596221924, 0.2583709955215454,
  0.42385780811309814, 0.9650942087173462, 0.1808091402053833, 0.6519886553287506,
  0.7223324775695801, 0.956657886505127,
]

describe('random number generator (keybr LCG)', () => {
  test('LCG seed zero matches upstream and mark/reset restores the state', () => {
    const rng = LCG(0)
    const mark = rng.mark()
    const first = Array.from({ length: 10 }, () => rng())
    expect(first).toEqual(LCG_ZERO)
    const continued = rng()
    rng.reset(mark)
    expect(Array.from({ length: 10 }, () => rng())).toEqual(LCG_ZERO)
    expect(rng()).toBe(continued)
  })

  test('LCG(123) produces 10000 distinct values in [0, 1)', () => {
    const rng = LCG(123)
    const values = Array.from({ length: 10_000 }, () => rng())
    expect(values.every((value) => Number.isFinite(value) && value >= 0 && value < 1)).toBe(true)
    expect(new Set(values).size).toBe(10_000)
  })

  test('lessonRng is one shared stream (keybr Lesson.rng)', () => {
    const rng = lessonRng()
    expect(lessonRng()).toBe(rng)
    expect(typeof rng.mark).toBe('function')
    const mark = rng.mark()
    const first = rng()
    rng.reset(mark)
    expect(rng()).toBe(first)
  })
})

describe('sampling (keybr sample)', () => {
  test('randomSample picks elements by seed and rejects empty lists', () => {
    expect(randomSample([0])).toBe(0)
    expect(randomSample([0, 1], LCG(0))).toBe(1)
    expect(randomSample([0, 1, 2], LCG(0))).toBe(2)
    expect(randomSample([0, 1, 2, 3], LCG(0))).toBe(3)
    expect(() => randomSample([], LCG(0))).toThrow()
  })

  test('weightedRandomSample picks the only weighted element', () => {
    const list = ['a', 'b', 'c', 'd', 'e']
    const weight = (value: string) => (value === 'c' ? 1 : 0)
    expect(weightedRandomSample(list, weight)).toBe('c')
    expect(weightedRandomSample(list, weight, LCG(0))).toBe('c')
    expect(() => weightedRandomSample([], weight, LCG(0))).toThrow()
  })

  test('randomSamples samples unique elements without replacement', () => {
    const list = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
    expect(randomSamples(list, 0, LCG(0))).toEqual([])
    expect(randomSamples(list, 1, LCG(0))).toEqual([8])
    expect(randomSamples(list, 3, LCG(0))).toEqual([8, 9, 4])
    expect(randomSamples(list, 10, LCG(1))).toEqual([3, 4, 6, 7, 0, 9, 5, 1, 8, 2])
    expect(() => randomSamples(list, 11, LCG(0))).toThrow()
    const sample = randomSamples(list, 4, LCG(3))
    expect(new Set(sample).size).toBe(4)
    expect(sample.every((value) => list.includes(value))).toBe(true)
  })
})
