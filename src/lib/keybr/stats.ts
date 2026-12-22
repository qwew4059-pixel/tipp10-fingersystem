/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
import type { CodePoint } from './types'

/** One keystroke as captured by the trainer. */
export type Step = {
  readonly timeStamp: number
  readonly codePoint: CodePoint
  readonly timeToType: number
  readonly typo: boolean
}

export type Sample = {
  readonly codePoint: CodePoint
  readonly hitCount: number
  readonly missCount: number
  readonly timeToType: number
}

/**
 * Per-character statistics of one lesson: hit and miss counts and the mean
 * time to type a correct character.
 */
export class Histogram implements Iterable<Sample> {
  static readonly empty = Histogram.from([])

  readonly #data: Map<CodePoint, Sample>

  constructor(samples: readonly Sample[]) {
    this.#data = new Map(
      Array.from(samples)
        .sort((a, b) => a.codePoint - b.codePoint)
        .map((sample) => [sample.codePoint, sample]),
    )
  }

  [Symbol.iterator](): IterableIterator<Sample> {
    return this.#data.values()
  }

  get complexity(): number {
    return this.#data.size
  }

  has(codePoint: CodePoint): boolean {
    return this.#data.has(codePoint)
  }

  get(codePoint: CodePoint): Sample | null {
    return this.#data.get(codePoint) ?? null
  }

  validate(): boolean {
    if (this.#data.size < 3) {
      return false // Too few characters.
    }
    for (const sample of this.#data.values()) {
      if (!validateSample(sample)) {
        return false
      }
    }
    return true
  }

  static from(steps: readonly Step[]): Histogram {
    const samples = new Map<
      CodePoint,
      { hitCount: number; missCount: number; time: number; count: number }
    >()
    for (const { codePoint, timeToType, typo } of steps) {
      let sample = samples.get(codePoint)
      if (sample == null) {
        samples.set(
          codePoint,
          (sample = { hitCount: 0, missCount: 0, time: 0, count: 0 }),
        )
      }
      sample.hitCount += 1
      if (typo) {
        sample.missCount += 1
      } else if (timeToType > 0) {
        sample.time += timeToType
        sample.count += 1
      }
    }
    return new Histogram(
      [...samples.entries()]
        .map(([codePoint, { hitCount, missCount, time, count }]) => ({
          codePoint,
          hitCount,
          missCount,
          timeToType: time > 0 && count > 0 ? Math.round(time / count) : 0,
        }))
        .filter(validateSample),
    )
  }
}

export function validateSample({ timeToType }: Sample): boolean {
  if (timeToType > 0) {
    if (timeToType < /* 300 WPM / 1500 CPM */ 40) {
      return false // Too fast.
    }
    if (timeToType > /* 1 WPM / 5 CPM */ 12000) {
      return false // Too slow.
    }
  }
  return true
}

export type Stats = {
  readonly time: number
  readonly speed: number
  readonly length: number
  readonly errors: number
  readonly accuracy: number
  readonly histogram: Histogram
}

/** Statistics of a finished lesson. The first step starts the timer. */
export function makeStats(steps: readonly Step[]): Stats {
  if (steps.length >= 2) {
    const { timeStamp: startedAt } = steps[0]
    const { timeStamp: endedAt } = steps[steps.length - 1]
    const { length } = steps
    const time = Math.round(endedAt - startedAt)
    const speed = computeSpeed(length, time)
    const errors = countErrors(steps)
    const accuracy = (length - errors) / length
    return {
      time,
      speed,
      length,
      errors,
      accuracy,
      histogram: Histogram.from(steps.slice(1)), // The trigger step is ignored.
    }
  }
  return {
    time: 0,
    speed: 0,
    length: 0,
    errors: 0,
    accuracy: 0,
    histogram: Histogram.empty,
  }
}

function countErrors(steps: readonly Step[]): number {
  let errors = 0
  for (const item of steps) {
    if (item.typo) {
      errors += 1
    }
  }
  return errors
}

/** Characters per minute. */
export function computeSpeed(length: number, time: number): number {
  return time > 0 ? (length / (time / 1000)) * 60 : 0
}

/** Time to type in milliseconds -> characters per minute. */
export function timeToSpeed(v: number): number {
  if (!Number.isFinite(v) || v === 0) {
    throw new Error('Invalid time to type')
  }
  return (60 * 1000) / v
}

/** Characters per minute -> time to type in milliseconds. */
export function speedToTime(v: number): number {
  if (!Number.isFinite(v) || v === 0) {
    throw new Error('Invalid speed')
  }
  return 1000 / (v / 60)
}

/**
 * One finished lesson, reduced to what the learning model needs. Results
 * that fail validation never enter the key statistics.
 */
export type ResultFilter = {
  minLength: number
  minTime: number
  minComplexity: number
  minSpeed: number
  maxSpeed: number
}

export class Result {
  static readonly filter: ResultFilter = {
    minLength: 10,
    minTime: 1000,
    minComplexity: 1,
    minSpeed: 1,
    maxSpeed: Infinity,
  }

  static fromStats(timeStamp: number, stats: Stats): Result {
    return new Result(timeStamp, stats.length, stats.time, stats.errors, stats.histogram)
  }

  readonly complexity: number
  readonly speed: number
  readonly accuracy: number
  readonly score: number

  constructor(
    readonly timeStamp: number,
    readonly length: number,
    readonly time: number,
    readonly errors: number,
    readonly histogram: Histogram,
  ) {
    const { complexity } = histogram
    let speed = 0
    let accuracy = 0
    let score = 0
    if (length > 0 && time > 0 && complexity > 0) {
      speed = (length / (time / 1000)) * 60
      accuracy = (length - errors) / length
      score = ((speed * complexity) / (errors + 1)) * (length / 50)
    }
    this.complexity = complexity
    this.speed = speed
    this.accuracy = accuracy
    this.score = score
  }

  validate(filter: Partial<ResultFilter> = {}): boolean {
    const {
      minLength = Result.filter.minLength,
      minTime = Result.filter.minTime,
      minComplexity = Result.filter.minComplexity,
      minSpeed = Result.filter.minSpeed,
      maxSpeed = Result.filter.maxSpeed,
    } = filter
    return (
      this.length >= minLength &&
      this.time >= minTime &&
      this.complexity >= minComplexity &&
      this.speed >= minSpeed &&
      this.speed <= maxSpeed &&
      this.histogram.validate()
    )
  }
}

/**
 * Fixes validation errors in the given results where possible, like keybr's
 * recoverResults: invalid samples are removed and a result is kept only when
 * it passes validation again.
 */
export function recoverResults(raw: readonly Result[]): Result[] {
  const results: Result[] = []
  for (const result of raw) {
    if (result.validate()) {
      results.push(result)
    } else {
      const recovered = new Result(
        result.timeStamp,
        result.length,
        result.time,
        result.errors,
        new Histogram([...result.histogram].filter(validateSample)),
      )
      if (recovered.validate()) {
        results.push(recovered)
      }
    }
  }
  return results
}
