/**
 * Learning rate and tempo forecast, based on keybr.com
 * (https://github.com/aradzie/keybr.com), commit
 * 05a37bc5265f65ff538c59c613db29442f345d51, packages/keybr-lesson/lib/
 * learningrate.ts and the MIT-licensed polynomial regression from
 * @keybr/math (Copyright (c) Tom Alexander).
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: safe result object instead of NaN fields, explicit status for
 * insufficient, scattered, stagnant, declining and reached data, minimum
 * 5 samples after the session cut, shifted x axis for numeric stability,
 * WPM units, guards against singular systems; modified 2026-12-24.
 */
import type { KeySample } from './keystats'
import { DEFAULT_SETTINGS, type Target } from './settings'
import { findSession } from './learningsession'

/** Only the newest samples of a letter are used, as in keybr. */
export const LEARNING_RATE_RECENT_SAMPLES = 30
/** A trend needs at least 5 recent samples (keybr's hasData). */
export const LEARNING_RATE_MIN_SAMPLES = 5
/** findSession keeps at least 4 samples after a slowdown; fewer are too few. */
export const LEARNING_RATE_MIN_SESSION_SAMPLES = 4
/** R² must be at least 0.5 (keybr's threshold). */
export const LEARNING_RATE_MIN_CERTAINTY = 0.5
/**
 * Rates below 0.05 WPM per lesson are treated as stagnant. The display
 * rounds to 0.1 WPM, so smaller changes are not visible in the UI.
 */
export const LEARNING_RATE_MIN_RATE_WPM = 0.05
/** keybr searches the target crossing within the next 50 lessons. */
export const LEARNING_RATE_HORIZON = 50

const CPM_PER_WPM = 5
const FLAT_EPSILON = 1e-9

export type LearningRateStatus =
  | 'insufficient'
  | 'uncertain'
  | 'stagnant'
  | 'declining'
  | 'reached'
  | 'projected'
  | 'beyond_horizon'

/**
 * Safe forecast for one letter. Every numeric field is either null or a
 * finite, non-negative value; the status carries the direction and the
 * reason when no number is shown.
 */
export type LearningRateResult = {
  status: LearningRateStatus
  /** Valid target speed in characters per minute. */
  targetSpeed: number
  /** Samples in the analyzed current session (or recent samples if too few). */
  sampleCount: number
  /** R² of the fit from 0 to 1, or null when no reliable fit exists. */
  certainty: number | null
  /** Speed gain or loss per lesson in WPM (magnitude), or null if not reliable. */
  learningRate: number | null
  /** Estimated lessons to the target (0..50), or null when no estimate is shown. */
  remainingLessons: number | null
  /** Latest smoothed speed in WPM, or null when no valid sample exists. */
  currentSpeed: number | null
}

type Fit = {
  readonly coef: readonly number[]
  readonly certainty: number
}

function isValidSample(sample: KeySample): boolean {
  return (
    Number.isFinite(sample.index) &&
    sample.index >= 0 &&
    Number.isFinite(sample.timeStamp) &&
    Number.isFinite(sample.filteredTimeToType) &&
    sample.filteredTimeToType > 0
  )
}

/** Samples in chronological order, malformed entries dropped. */
function validSamples(samples: readonly KeySample[]): KeySample[] {
  return samples.filter(isValidSample).sort((a, b) => a.index - b.index || a.timeStamp - b.timeStamp)
}

function speedCpm(timeToType: number): number {
  return 60_000 / timeToType
}

function evaluate(coef: readonly number[], x: number): number {
  let value = 0
  for (let i = coef.length - 1; i >= 0; i -= 1) {
    value = value * x + coef[i]
  }
  return value
}

function slopeAt(coef: readonly number[], x: number): number {
  let value = 0
  for (let i = coef.length - 1; i >= 1; i -= 1) {
    value = value * x + coef[i] * i
  }
  return value
}

/** Least-squares polynomial fit with partial pivoting, or null if singular. */
function fitPolynomial(xs: readonly number[], ys: readonly number[], degree: number): number[] | null {
  const size = degree + 1
  if (xs.length < size) return null
  const matrix = Array.from({ length: size }, () => new Array<number>(size + 1).fill(0))
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      let sum = 0
      for (let i = 0; i < xs.length; i += 1) sum += xs[i] ** (row + col)
      matrix[row][col] = sum
    }
    let sumY = 0
    for (let i = 0; i < xs.length; i += 1) sumY += xs[i] ** row * ys[i]
    matrix[row][size] = sumY
  }

  for (let col = 0; col < size; col += 1) {
    let pivot = col
    for (let row = col + 1; row < size; row += 1) {
      if (Math.abs(matrix[row][col]) > Math.abs(matrix[pivot][col])) pivot = row
    }
    const pivotValue = matrix[pivot][col]
    if (!Number.isFinite(pivotValue) || Math.abs(pivotValue) < 1e-12) return null
    if (pivot !== col) {
      const swap = matrix[col]
      matrix[col] = matrix[pivot]
      matrix[pivot] = swap
    }
    for (let row = col + 1; row < size; row += 1) {
      const factor = matrix[row][col] / matrix[col][col]
      if (!Number.isFinite(factor)) return null
      for (let c = col; c <= size; c += 1) {
        matrix[row][c] -= factor * matrix[col][c]
      }
    }
  }

  const coef = new Array<number>(size).fill(0)
  for (let row = size - 1; row >= 0; row -= 1) {
    let sum = matrix[row][size]
    for (let c = row + 1; c < size; c += 1) sum -= matrix[row][c] * coef[c]
    const denominator = matrix[row][row]
    if (!Number.isFinite(denominator) || Math.abs(denominator) < 1e-12) return null
    coef[row] = sum / denominator
    if (!Number.isFinite(coef[row])) return null
  }
  return coef
}

function coefficientOfDetermination(
  xs: readonly number[],
  ys: readonly number[],
  coef: readonly number[],
): number | null {
  const mean = ys.reduce((sum, value) => sum + value, 0) / ys.length
  let total = 0
  let residual = 0
  for (let i = 0; i < xs.length; i += 1) {
    const predicted = evaluate(coef, xs[i])
    if (!Number.isFinite(predicted)) return null
    const diffTotal = ys[i] - mean
    const diffResidual = ys[i] - predicted
    total += diffTotal * diffTotal
    residual += diffResidual * diffResidual
  }
  if (!Number.isFinite(total) || !Number.isFinite(residual) || total <= 0) return null
  const r2 = 1 - residual / total
  return Number.isFinite(r2) ? r2 : null
}

function fitTrend(samples: readonly KeySample[]): Fit | null {
  const baseIndex = samples[0].index + 1
  const xs = samples.map((sample) => sample.index + 1 - baseIndex)
  const ys = samples.map((sample) => speedCpm(sample.filteredTimeToType))
  if (ys.some((value) => !Number.isFinite(value) || value <= 0)) return null
  const degree = samples.length > 20 ? 3 : samples.length > 10 ? 2 : 1
  const coef = fitPolynomial(xs, ys, degree)
  if (coef == null) return null
  const certainty = coefficientOfDetermination(xs, ys, coef)
  if (certainty == null) return null
  return { coef, certainty: Math.min(1, Math.max(0, certainty)) }
}

function result(
  status: LearningRateStatus,
  targetSpeed: number,
  sampleCount: number,
  currentSpeed: number | null,
  fields: Partial<Pick<LearningRateResult, 'certainty' | 'learningRate' | 'remainingLessons'>> = {},
): LearningRateResult {
  return {
    status,
    targetSpeed,
    sampleCount,
    certainty: fields.certainty ?? null,
    learningRate: fields.learningRate ?? null,
    remainingLessons: fields.remainingLessons ?? null,
    currentSpeed,
  }
}

/**
 * Learning rate and lessons-to-target forecast from the smoothed samples of
 * one letter. Follows keybr's method (last 30 samples, current session,
 * polynomial fit degree 1–3 by sample count, R² >= 0.5, crossing within 50
 * lessons) and returns a safe status object for every case.
 */
export function analyzeLearningRate(
  samples: readonly KeySample[],
  targetSpeedCpm: number,
): LearningRateResult {
  const targetSpeed =
    Number.isFinite(targetSpeedCpm) && targetSpeedCpm > 0
      ? targetSpeedCpm
      : DEFAULT_SETTINGS.targetSpeed
  const targetWpm = targetSpeed / CPM_PER_WPM
  const clean = validSamples(samples)
  const recent = clean.slice(-LEARNING_RATE_RECENT_SAMPLES)
  if (recent.length === 0) return result('insufficient', targetSpeed, 0, null)

  const last = recent[recent.length - 1]
  const currentSpeed = speedCpm(last.filteredTimeToType) / CPM_PER_WPM
  if (!Number.isFinite(currentSpeed) || currentSpeed < 0) {
    return result('insufficient', targetSpeed, recent.length, null)
  }
  if (recent.length < LEARNING_RATE_MIN_SAMPLES) {
    return result('insufficient', targetSpeed, recent.length, currentSpeed)
  }

  const session = findSession(recent)
  if (session.length < LEARNING_RATE_MIN_SESSION_SAMPLES) {
    return result('insufficient', targetSpeed, session.length, currentSpeed)
  }
  if (currentSpeed + FLAT_EPSILON >= targetWpm) {
    return result('reached', targetSpeed, session.length, currentSpeed, { remainingLessons: 0 })
  }

  const speeds = session.map((sample) => speedCpm(sample.filteredTimeToType))
  const minSpeed = Math.min(...speeds)
  const maxSpeed = Math.max(...speeds)
  if (!Number.isFinite(minSpeed) || !Number.isFinite(maxSpeed)) {
    return result('uncertain', targetSpeed, session.length, currentSpeed)
  }
  if (maxSpeed - minSpeed <= FLAT_EPSILON) {
    return result('stagnant', targetSpeed, session.length, currentSpeed)
  }

  const fit = fitTrend(session)
  if (fit == null || fit.certainty < LEARNING_RATE_MIN_CERTAINTY) {
    return result('uncertain', targetSpeed, session.length, currentSpeed, {
      certainty: fit?.certainty ?? null,
    })
  }

  const baseIndex = session[0].index + 1
  const lastX = session[session.length - 1].index + 1 - baseIndex
  const slopeCpm = slopeAt(fit.coef, lastX)
  if (!Number.isFinite(slopeCpm)) {
    return result('uncertain', targetSpeed, session.length, currentSpeed, {
      certainty: fit.certainty,
    })
  }
  const slopeWpm = slopeCpm / CPM_PER_WPM
  if (!Number.isFinite(slopeWpm)) {
    return result('uncertain', targetSpeed, session.length, currentSpeed, {
      certainty: fit.certainty,
    })
  }

  if (slopeWpm <= -LEARNING_RATE_MIN_RATE_WPM) {
    return result('declining', targetSpeed, session.length, currentSpeed, {
      certainty: fit.certainty,
      learningRate: Math.abs(slopeWpm),
    })
  }
  if (slopeWpm < LEARNING_RATE_MIN_RATE_WPM) {
    return result('stagnant', targetSpeed, session.length, currentSpeed, {
      certainty: fit.certainty,
    })
  }

  let remainingLessons: number | null = null
  for (let i = 1; i <= LEARNING_RATE_HORIZON; i += 1) {
    const predicted = evaluate(fit.coef, lastX + i)
    if (Number.isFinite(predicted) && predicted >= targetSpeed) {
      remainingLessons = i
      break
    }
  }
  if (remainingLessons == null) {
    return result('beyond_horizon', targetSpeed, session.length, currentSpeed, {
      certainty: fit.certainty,
      learningRate: slopeWpm,
    })
  }
  return result('projected', targetSpeed, session.length, currentSpeed, {
    certainty: fit.certainty,
    learningRate: slopeWpm,
    remainingLessons,
  })
}

/** keybr-style entry point: LearningRate.from(samples, target). */
export class LearningRate {
  static from(samples: readonly KeySample[], target: Target): LearningRateResult {
    return analyzeLearningRate(samples, target.targetSpeed)
  }
}
