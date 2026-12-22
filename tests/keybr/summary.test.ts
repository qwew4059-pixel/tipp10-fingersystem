import { describe, expect, test } from 'bun:test'
import { Histogram, MutableMetric, MutableSummaryStats, Result } from '../../src/lib/keybr'

function makeResult(length: number, time: number, errors = 0): Result {
  return new Result(Date.now(), length, time, errors, new Histogram([
    { codePoint: 0x61, hitCount: 1, missCount: 0, timeToType: 500 },
  ]))
}

describe('summary stats (keybr-result)', () => {
  test('metric tracks last, delta, avg, min and max', () => {
    const metric = new MutableMetric()
    expect(metric.copy()).toEqual({ last: 0, delta: 0, max: 0, min: 0, avg: 0 })
    metric.append(10)
    expect(metric.copy()).toEqual({ last: 10, delta: 10, max: 10, min: 10, avg: 10 })
    metric.append(20)
    expect(metric.copy()).toEqual({ last: 20, delta: 10, max: 20, min: 10, avg: 15 })
    metric.append(15)
    expect(metric.copy()).toEqual({ last: 15, delta: 0, max: 20, min: 10, avg: 15 })
  })

  test('summary stats aggregate speed, accuracy and score', () => {
    const stats = new MutableSummaryStats()
    stats.append(makeResult(50, 5000))
    stats.append(makeResult(50, 10000, 2))
    expect(stats.copy()).toMatchObject({
      count: 2,
      time: 15000,
      speed: { last: 300, delta: -300, max: 600, min: 300, avg: 450 },
      score: { last: 100, delta: -500, max: 600, min: 100, avg: 350 },
    })
    expect(stats.accuracy.last).toBeCloseTo(0.96, 6)
    expect(stats.accuracy.avg).toBeCloseTo(0.98, 6)
  })
})
