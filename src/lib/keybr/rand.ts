/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
import type { RNG, RNGStream } from './types'

/** Random element from a uniform list. */
export function randomSample<T>(list: readonly T[], random: RNG = Math.random): T {
  const { length } = list
  if (length === 0) {
    throw new Error('Cannot sample from an empty list')
  }
  return list[(random() * length) | 0]
}

/** Random element from a weighted list. */
export function weightedRandomSample<T>(
  list: readonly T[],
  weight: (value: T) => number,
  random: RNG = Math.random,
): T {
  const { length } = list
  if (length === 0) {
    throw new Error('Cannot sample from an empty list')
  }
  let sum = 0
  for (const value of list) {
    sum += weight(value)
  }
  let roll = random() * sum
  for (const value of list) {
    const w = weight(value)
    if (roll <= w) {
      return value
    }
    roll -= w
  }
  throw new Error('Weighted sample failed')
}

/** Random subset without replacement, like keybr's randomSamples. */
export function randomSamples<T>(
  list: readonly T[],
  size: number,
  random: RNG = Math.random,
): T[] {
  const { length } = list
  if (size > length) {
    throw new Error('Sample size exceeds list length')
  }
  const shuffled = [...list]
  for (let i = 0; i < size; i++) {
    const j = (i + random() * (length - i)) | 0
    const tmp = shuffled[i]
    shuffled[i] = shuffled[j]
    shuffled[j] = tmp
  }
  return shuffled.slice(0, size)
}

/**
 * Linear congruential generator, the same one keybr uses for lessons. The
 * stream can mark a state and reset to it, like upstream's LCG.
 */
export function LCG(seed: number): RNGStream {
  const a = 0x41c64e6d
  const c = 0x00003039
  const m = 0x80000000
  let x = seed ^ 0x3fc28cf6
  const rng: RNGStream = () => {
    x = (a * x + c) & (m - 1)
    return x / m
  }
  rng.mark = () => ({ x })
  rng.reset = (mark) => {
    x = mark.x
  }
  return rng
}

let lessonStream: RNGStream | null = null

/**
 * The shared lesson RNG stream, seeded once like keybr's Lesson.rng. Lessons
 * that do not pass their own generator draw from this stream.
 */
export function lessonRng(): RNGStream {
  if (lessonStream == null) {
    lessonStream = LCG(Date.now())
  }
  return lessonStream
}
