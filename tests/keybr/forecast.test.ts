import { describe, expect, test } from 'bun:test'
import {
  Histogram,
  LearningRate,
  Letter,
  MutableKeyStatsMap,
  Result,
  Target,
  analyzeLearningRate,
  findSession,
  makeSettings,
  type KeySample,
  type LearningRateResult,
} from '../../src/lib/keybr'
import { recordResult } from '../../src/lib/keybrProgress'
import {
  LEARNING_RATE_HORIZON,
  LEARNING_RATE_MIN_CERTAINTY,
  LEARNING_RATE_MIN_RATE_WPM,
  LEARNING_RATE_MIN_SAMPLES,
} from '../../src/lib/keybr/learningrate'
import { formatForecast } from '../../src/lib/forecastText'
import {
  computeLetterProgress,
  computeWeakestKeys,
} from '../../src/lib/statistics'
import { createProgress, type KeybrProgress } from '../../src/lib/progressStore'
import type { StoredResult } from '../../src/lib/progressStore'

const LETTER_E = new Letter(0x0065, 1, 'E')

function sample(
  index: number,
  filteredTimeToType: number,
  overrides: Partial<KeySample> = {},
): KeySample {
  return {
    index,
    timeStamp: 1_000 + index * 60_000,
    hitCount: 10,
    missCount: 0,
    timeToType: filteredTimeToType,
    filteredTimeToType,
    ...overrides,
  }
}

function series(times: readonly number[], startIndex = 0, step = 1): KeySample[] {
  return times.map((time, i) => sample(startIndex + i * step, time))
}

/** Samples exactly as the trainer's key statistics produce them (EWMA α = 0.1). */
function statsSamples(rawTimes: readonly number[]): KeySample[] {
  const map = new MutableKeyStatsMap([LETTER_E])
  rawTimes.forEach((time, i) => {
    map.append(
      new Result(
        1_000 + i * 60_000,
        100,
        20_000,
        0,
        new Histogram([{ codePoint: LETTER_E.codePoint, hitCount: 10, missCount: 0, timeToType: time }]),
      ),
    )
  })
  return [...map.copy().get(LETTER_E).samples]
}

function target(cpm = 175): Target {
  return new Target(makeSettings({ targetSpeed: cpm }))
}

function expectSafe(result: LearningRateResult): void {
  expect(Number.isFinite(result.targetSpeed)).toBe(true)
  expect(result.targetSpeed).toBeGreaterThan(0)
  expect(Number.isInteger(result.sampleCount)).toBe(true)
  expect(result.sampleCount).toBeGreaterThanOrEqual(0)
  for (const value of [result.certainty, result.learningRate, result.remainingLessons, result.currentSpeed]) {
    if (value != null) {
      expect(Number.isFinite(value)).toBe(true)
      expect(value).toBeGreaterThanOrEqual(0)
    }
  }
  if (result.certainty != null) {
    expect(result.certainty).toBeLessThanOrEqual(1)
  }
  if (result.remainingLessons != null) {
    expect(result.remainingLessons).toBeLessThanOrEqual(LEARNING_RATE_HORIZON)
    expect(Number.isInteger(result.remainingLessons)).toBe(true)
  }
  const text = formatForecast(result)
  for (const value of [text.rate, text.estimate, text.compact, text.basis]) {
    if (value == null) continue
    expect(value).not.toMatch(/NaN|Infinity|undefined/)
    expect(value).not.toMatch(/[-−]\s*\d/)
  }
}

function stored(timeStamp: number, rawTime: number, codePoint = LETTER_E.codePoint): StoredResult {
  return {
    timeStamp,
    length: 100,
    time: 20_000,
    errors: 0,
    histogram: [{ codePoint, hitCount: 12, missCount: 0, timeToType: rawTime }],
  }
}

function progressWith(
  results: StoredResult[],
  overrides: Parameters<typeof createProgress>[0] = {},
): KeybrProgress {
  return { ...createProgress(overrides), results, lessons: results.length }
}

describe('findSession (keybr port)', () => {
  test('empty, one sample and short data keep the whole list', () => {
    expect(findSession([])).toEqual([])
    const one = series([500])
    expect(findSession(one)).toEqual(one)
    const four = series([300, 500, 490, 480])
    expect(findSession(four)).toEqual(four)
  })

  test('a pause longer than one hour starts a new session', () => {
    const samples = [sample(0, 500), sample(1, 500, { timeStamp: 1_000 + 3_600_001 })]
    expect(findSession(samples)).toEqual(samples.slice(1))
    const exactlyOneHour = [sample(0, 500), sample(1, 500, { timeStamp: 1_000 + 3_600_000 })]
    expect(findSession(exactlyOneHour)).toEqual(exactlyOneHour)
  })

  test('a slowdown followed by at least four samples starts a new session', () => {
    const samples = series([300, 500, 490, 480, 470, 460])
    expect(findSession(samples)).toEqual(samples.slice(1))
    // A slowdown with fewer than four samples after it is not a cut.
    const short = series([300, 500, 490, 480])
    expect(findSession(short)).toEqual(short)
  })
})

describe('learning rate: keybr reference values', () => {
  test('decreasing time to type gives the keybr rate, certainty and remaining lessons', () => {
    const samples = series([400, 390, 380, 370, 360], 100)
    const result = LearningRate.from(samples, target(175))
    expect(result.status).toBe('projected')
    expect(result.sampleCount).toBe(LEARNING_RATE_MIN_SAMPLES)
    expect(result.certainty).toBeCloseTo(0.9990293383742471, 10)
    // keybr's rate is 4.164934 CPM/lesson; the UI works in WPM (÷ 5).
    expect(result.learningRate).toBeCloseTo(4.164934164934164 / 5, 12)
    expect(result.remainingLessons).toBe(3)
    expect(result.currentSpeed).toBeCloseTo(33.33333333333333, 10)
    expectSafe(result)

    const text = formatForecast(result)
    expect(text.rate).toBe('+0,8 WPM je Lektion')
    expect(text.estimate).toBe(
      'Voraussichtlich noch 3 Lektionen bis zum Zieltempo (Schätzung).',
    )
    expect(text.compact).toContain('ca. 3 Lektionen bis zum Zieltempo (Schätzung)')
    expect(text.basis).toContain('R² 100 %')

    const direct = analyzeLearningRate(samples, 175)
    expect(direct).toEqual(result)
  })

  test('fewer than five recent samples are always insufficient', () => {
    for (let count = 0; count < LEARNING_RATE_MIN_SAMPLES; count += 1) {
      const result = analyzeLearningRate(series([400, 390, 380, 370, 360].slice(0, count)), 175)
      expect(result.status).toBe('insufficient')
      expect(result.certainty).toBeNull()
      expect(result.learningRate).toBeNull()
      expect(result.remainingLessons).toBeNull()
      expectSafe(result)
    }
    const five = analyzeLearningRate(series([400, 390, 380, 370, 360]), 175)
    expect(five.status).not.toBe('insufficient')
  })
})

describe('learning rate: known data series', () => {
  test('improvement shows a positive rate and an estimate in lessons', () => {
    const samples = statsSamples([500, 480, 460, 440, 420, 400, 380, 360])
    const result = analyzeLearningRate(samples, 175)
    expect(result.status).toBe('projected')
    expect(result.sampleCount).toBe(8)
    expect(result.certainty).toBeGreaterThanOrEqual(LEARNING_RATE_MIN_CERTAINTY)
    expect(result.learningRate).toBeGreaterThanOrEqual(LEARNING_RATE_MIN_RATE_WPM)
    expect(result.remainingLessons).toBeGreaterThan(0)
    expect(result.remainingLessons!).toBeLessThanOrEqual(LEARNING_RATE_HORIZON)
    expectSafe(result)
    const text = formatForecast(result)
    expect(text.rate).toMatch(/^\+[0-9]+,[0-9] WPM je Lektion$/)
    expect(text.estimate).toContain('bis zum Zieltempo (Schätzung)')
  })

  test('stagnation shows no estimate and no number in the estimate text', () => {
    const flat = analyzeLearningRate(statsSamples(new Array(8).fill(400)), 175)
    expect(flat.status).toBe('stagnant')
    expect(flat.certainty).toBeNull()
    expect(flat.learningRate).toBeNull()
    expect(flat.remainingLessons).toBeNull()
    expectSafe(flat)
    const flatText = formatForecast(flat)
    expect(flatText.rate).toBe('unverändert')
    expect(flatText.estimate).toContain('gleich geblieben')
    expect(flatText.estimate).not.toMatch(/\d/)
    expect(flatText.compact).not.toMatch(/\d/)
    expect(flatText.compact).not.toContain('NaN')

    // A tiny steady change below the 0.05 WPM threshold is also stagnant.
    const tiny = analyzeLearningRate(series([400, 399.9, 399.8, 399.7, 399.6, 399.5]), 175)
    expect(tiny.status).toBe('stagnant')
    expect(tiny.learningRate).toBeNull()
    expect(tiny.remainingLessons).toBeNull()
    expectSafe(tiny)
  })

  test('deterioration shows a decline without a lessons number or negative value', () => {
    const result = analyzeLearningRate(
      statsSamples([360, 380, 400, 420, 440, 460, 480, 500]),
      175,
    )
    expect(result.status).toBe('declining')
    expect(result.sampleCount).toBe(4)
    expect(result.certainty).toBeGreaterThanOrEqual(LEARNING_RATE_MIN_CERTAINTY)
    expect(result.learningRate).toBeGreaterThan(0)
    expect(result.remainingLessons).toBeNull()
    expectSafe(result)
    const text = formatForecast(result)
    expect(text.rate).toMatch(/^Rückgang um [0-9]+,[0-9] WPM je Lektion$/)
    expect(text.estimate).toContain('langsamer geworden')
    expect(text.estimate).not.toMatch(/\d/)
    expect(text.compact).toContain('keine Schätzung in Lektionen')
    expect(text.compact).toContain('WPM/Lektion')
  })

  test('outliers and strongly scattered data never give a misleading number', () => {
    // A late outlier destroys the trend: enough data? No reliable estimate.
    const lateOutlier = analyzeLearningRate(
      statsSamples([500, 480, 460, 440, 420, 400, 380, 3000]),
      175,
    )
    expect(lateOutlier.status).toBe('uncertain')
    expect(lateOutlier.remainingLessons).toBeNull()
    expect(lateOutlier.learningRate).toBeNull()
    expectSafe(lateOutlier)
    expect(formatForecast(lateOutlier).estimate).toContain('noch nicht genug Daten')

    // A single bad lesson in the middle is damped by the EWMA and gives a
    // conservative, finite estimate (not an absurd jump to the target).
    const middleOutlier = analyzeLearningRate(
      statsSamples([500, 480, 460, 3000, 420, 400, 380, 360]),
      175,
    )
    expect(['projected', 'uncertain', 'beyond_horizon']).toContain(middleOutlier.status)
    expectSafe(middleOutlier)
    if (middleOutlier.remainingLessons != null) {
      expect(middleOutlier.remainingLessons).toBeGreaterThan(1)
    }

    // Alternating slow and fast lessons are strongly scattered (low R²).
    const scattered = analyzeLearningRate(series([400, 600, 380, 620, 370, 630, 360, 640]), 175)
    expect(scattered.status).toBe('uncertain')
    expect(scattered.remainingLessons).toBeNull()
    expect(scattered.learningRate).toBeNull()
    expect(scattered.certainty == null || scattered.certainty < LEARNING_RATE_MIN_CERTAINTY).toBe(true)
    expectSafe(scattered)
    const text = formatForecast(scattered)
    expect(text.estimate).toContain('noch nicht genug Daten')
    expect(text.compact).toBe('Noch nicht genug Daten für eine Schätzung')
  })

  test('one data point shows "noch nicht genug Daten"', () => {
    const result = analyzeLearningRate(series([500]), 175)
    expect(result.status).toBe('insufficient')
    expect(result.sampleCount).toBe(1)
    expect(result.certainty).toBeNull()
    expect(result.learningRate).toBeNull()
    expect(result.remainingLessons).toBeNull()
    expect(result.currentSpeed).toBeCloseTo(24, 10)
    expectSafe(result)
    const text = formatForecast(result)
    expect(text.rate).toBeNull()
    expect(text.estimate).toContain('noch nicht genug Daten')
    expect(text.estimate).not.toMatch(/NaN|Infinity|\d/)
    expect(text.compact).toContain('Noch nicht genug Daten')
  })

  test('reached target shows no lessons number and no rate', () => {
    const result = analyzeLearningRate(statsSamples([340, 330, 320, 310, 300, 300]), 175)
    expect(result.status).toBe('reached')
    expect(result.remainingLessons).toBe(0)
    expect(result.learningRate).toBeNull()
    expect(result.currentSpeed).toBeGreaterThan(35)
    expectSafe(result)
    const text = formatForecast(result)
    expect(text.rate).toBeNull()
    expect(text.estimate).toBe('Zieltempo erreicht – gut gemacht.')
    expect(text.compact).toBe('Zieltempo erreicht')
  })

  test('changing the target tempo changes reached, estimate and horizon', () => {
    const samples = series([400, 390, 380, 370, 360], 100)
    const easy = analyzeLearningRate(samples, 150)
    const normal = analyzeLearningRate(samples, 175)
    const hard = analyzeLearningRate(samples, 250)
    const veryHard = analyzeLearningRate(samples, 600)

    expect(easy.status).toBe('reached')
    expect(easy.remainingLessons).toBe(0)
    expect(easy.targetSpeed).toBe(150)

    expect(normal.status).toBe('projected')
    expect(normal.remainingLessons).toBe(3)
    expect(normal.targetSpeed).toBe(175)

    expect(hard.status).toBe('projected')
    expect(hard.remainingLessons!).toBeGreaterThan(normal.remainingLessons!)
    expect(hard.targetSpeed).toBe(250)

    expect(veryHard.status).toBe('beyond_horizon')
    expect(veryHard.remainingLessons).toBeNull()
    expect(veryHard.learningRate).toBeGreaterThan(0)
    expect(veryHard.targetSpeed).toBe(600)
    for (const result of [easy, normal, hard, veryHard]) expectSafe(result)

    const hardText = formatForecast(hard)
    expect(hardText.estimate).toContain('(Schätzung)')
    const beyondText = formatForecast(veryHard)
    expect(beyondText.estimate).toContain(`mehr als ${LEARNING_RATE_HORIZON} Lektionen`)
    expect(beyondText.estimate).toContain('(Schätzung)')
  })

  test('higher polynomial degrees stay finite and non-negative', () => {
    const twelve = series(
      Array.from({ length: 12 }, (_, i) => 500 - i * 8),
      200,
    )
    const quadratic = analyzeLearningRate(twelve, 500)
    expect(['projected', 'beyond_horizon', 'reached', 'stagnant']).toContain(quadratic.status)
    expectSafe(quadratic)

    const twentyFive = series(
      Array.from({ length: 25 }, (_, i) => 600 - i * 9),
      400,
    )
    const cubic = analyzeLearningRate(twentyFive, 700)
    expect(['projected', 'beyond_horizon', 'reached', 'stagnant']).toContain(cubic.status)
    expect(cubic.sampleCount).toBe(25)
    expectSafe(cubic)
  })

  test('invalid samples and invalid target speeds never yield NaN, Infinity or negatives', () => {
    const broken: KeySample[] = [
      sample(0, Number.NaN),
      sample(1, Number.POSITIVE_INFINITY),
      sample(2, 0),
      sample(3, -100),
      sample(4, 400, { index: Number.NaN }),
      sample(5, 390, { timeStamp: Number.POSITIVE_INFINITY }),
    ]
    const noValid = analyzeLearningRate(broken, 175)
    expect(noValid.status).toBe('insufficient')
    expect(noValid.sampleCount).toBe(0)
    expect(noValid.currentSpeed).toBeNull()
    expectSafe(noValid)

    for (const badTarget of [Number.NaN, Number.POSITIVE_INFINITY, 0, -50]) {
      const result = analyzeLearningRate(series([400, 390, 380, 370, 360]), badTarget)
      expect(result.targetSpeed).toBe(175)
      expect(result.status).toBe('projected')
      expectSafe(result)
    }

    // Valid samples mixed with broken ones still produce safe numbers.
    const mixed = analyzeLearningRate(
      [...broken, ...series([400, 390, 380, 370, 360], 10)],
      175,
    )
    expectSafe(mixed)
  })
})

describe('statistics integration and excluded results', () => {
  test('letter progress carries forecasts and weakest keys keep them', () => {
    const base = Date.UTC(2026, 0, 10, 12, 0)
    const rawTimes = [500, 480, 460, 440, 420, 400, 380, 360]
    const results = rawTimes.map((time, i) => stored(base + i * 60_000, time))
    const progress = progressWith(results, { targetSpeed: 175 })
    const letters = computeLetterProgress(progress)
    const e = letters.find((letter) => letter.label === 'E')!
    expect(e.forecast.status).toBe('projected')
    expect(e.forecast.remainingLessons).toBeGreaterThan(0)
    expect(e.forecast.learningRate).toBeGreaterThan(0)
    expect(e.forecast.targetSpeed).toBe(175)
    expectSafe(e.forecast)

    const z = letters.find((letter) => letter.label === 'Z')!
    expect(z.forecast.status).toBe('insufficient')
    expect(z.forecast.sampleCount).toBe(0)
    expectSafe(z.forecast)

    const weakest = computeWeakestKeys(letters)
    expect(weakest[0].label).toBe('E')
    expect(weakest[0].forecast).toEqual(e.forecast)
  })

  test('changing the target speed in the profile recalculates the forecast', () => {
    const base = Date.UTC(2026, 0, 10, 12, 0)
    const rawTimes = [500, 480, 460, 440, 420, 400, 380, 360]
    const results = rawTimes.map((time, i) => stored(base + i * 60_000, time))
    const eForecast = (targetSpeed: number) =>
      computeLetterProgress(progressWith(results, { targetSpeed })).find(
        (letter) => letter.label === 'E',
      )!.forecast

    const normal = eForecast(175)
    const easy = eForecast(125)
    const hard = eForecast(250)
    expect(normal.status).toBe('projected')
    expect(easy.status).toBe('reached')
    expect(hard.targetSpeed).toBe(250)
    expect(hard.remainingLessons ?? LEARNING_RATE_HORIZON + 1).toBeGreaterThan(
      normal.remainingLessons ?? 0,
    )
    for (const result of [normal, easy, hard]) expectSafe(result)
  })

  test('numbers lessons and invalid results do not enter the letter forecast', () => {
    const base = Date.UTC(2026, 0, 10, 12, 0)
    const digitResults = Array.from({ length: 8 }, (_, i) =>
      stored(base + i * 60_000, 200 + i * 10, 0x0031 + (i % 6)),
    )
    const withNumbers = progressWith(digitResults, { lessonMode: 'numbers', targetSpeed: 175 })
    const letters = computeLetterProgress(withNumbers)
    const e = letters.find((letter) => letter.label === 'E')!
    expect(e.forecast.status).toBe('insufficient')
    expect(e.forecast.sampleCount).toBe(0)
    expect(e.forecast).toEqual(
      computeLetterProgress(progressWith([])).find((letter) => letter.label === 'E')!.forecast,
    )

    // Lessons that fail keybr validation are never stored and change nothing.
    const invalid = new Result(
      base,
      5,
      2_000,
      0,
      new Histogram([
        { codePoint: LETTER_E.codePoint, hitCount: 2, missCount: 0, timeToType: 500 },
        { codePoint: 0x006e, hitCount: 2, missCount: 0, timeToType: 500 },
        { codePoint: 0x0074, hitCount: 1, missCount: 0, timeToType: 500 },
      ]),
    )
    const afterInvalid = recordResult(createProgress(), invalid)
    expect(afterInvalid.results).toHaveLength(0)
    expect(afterInvalid.lessons).toBe(1)
    expect(
      computeLetterProgress(afterInvalid).find((letter) => letter.label === 'E')!.forecast.status,
    ).toBe('insufficient')
  })
})
