/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
import type { Letter } from './letter'
import type { Result } from './stats'

/** Per-letter statistics across all valid lesson results. */
export type KeySample = {
  readonly index: number
  readonly timeStamp: number
  readonly hitCount: number
  readonly missCount: number
  readonly timeToType: number
  readonly filteredTimeToType: number
}

export type KeyStats = {
  readonly letter: Letter
  readonly samples: readonly KeySample[]
  /** Smoothed time to type the letter in milliseconds, or null. */
  readonly timeToType: number | null
  /** Best smoothed time to type the letter in milliseconds, or null. */
  readonly bestTimeToType: number | null
}

export type KeyStatsMap<T extends KeyStats = KeyStats> = {
  readonly letters: readonly Letter[]
  readonly results: readonly Result[]
  get(letter: Letter): T
} & Iterable<T>

export function makeKeyStatsMap(
  letters: readonly Letter[],
  results: readonly Result[],
): KeyStatsMap {
  const map = new MutableKeyStatsMap(letters)
  for (const result of results) {
    map.append(result)
  }
  return map.copy()
}

/** Exponential smoothing, the same filter keybr applies to time samples. */
function makeFilter(alpha: number): { add(value: number): number } {
  let count = 0
  let value = NaN
  return {
    add(next: number): number {
      count++
      value = count > 1 ? alpha * next + (1 - alpha) * value : next
      return value
    },
  }
}

const SMOOTHING = 0.1

export class MutableKeyStatsMap implements KeyStatsMap<MutableKeyStats> {
  readonly #letters: Letter[]
  readonly #results: Result[] = []
  readonly #map: Map<Letter, MutableKeyStats>

  constructor(letters: readonly Letter[]) {
    this.#letters = [...letters]
    this.#map = new Map(letters.map((letter) => [letter, new MutableKeyStats(letter)]))
  }

  get letters(): readonly Letter[] {
    return this.#letters
  }

  get results(): readonly Result[] {
    return this.#results
  }

  get(letter: Letter): MutableKeyStats {
    return this.#map.get(letter)!
  }

  [Symbol.iterator](): IterableIterator<MutableKeyStats> {
    return this.#map.values()
  }

  append(result: Result): void {
    this.#results.push(result)
    for (const item of this.#map.values()) {
      item.append(result)
    }
  }

  copy(): KeyStatsMap {
    const letters = [...this.#letters]
    const results = [...this.#results]
    const map = new Map(
      [...this.#map].map(([key, value]) => [key, value.copy()]),
    )
    return {
      get letters(): readonly Letter[] {
        return letters
      },
      get results(): readonly Result[] {
        return results
      },
      get(letter): KeyStats {
        return map.get(letter)!
      },
      [Symbol.iterator](): IterableIterator<KeyStats> {
        return map.values()
      },
    }
  }
}

export class MutableKeyStats implements KeyStats {
  readonly #letter: Letter
  readonly #samples: KeySample[] = []
  readonly #filter = makeFilter(SMOOTHING)
  #index = 0
  #timeToType: number | null = null
  #bestTimeToType: number | null = null

  constructor(letter: Letter) {
    this.#letter = letter
  }

  get letter(): Letter {
    return this.#letter
  }

  get samples(): readonly KeySample[] {
    return this.#samples
  }

  get timeToType(): number | null {
    return this.#timeToType
  }

  get bestTimeToType(): number | null {
    return this.#bestTimeToType
  }

  append(result: Result): this {
    const { timeStamp, histogram } = result
    const sample = histogram.get(this.#letter.codePoint)
    if (sample != null) {
      const { hitCount, missCount, timeToType } = sample
      if (timeToType > 0) {
        const filteredTimeToType = this.#filter.add(timeToType)
        this.#samples.push({
          index: this.#index,
          timeStamp,
          hitCount,
          missCount,
          timeToType,
          filteredTimeToType,
        })
        this.#timeToType = filteredTimeToType
        this.#bestTimeToType = Math.min(
          this.#bestTimeToType ?? Infinity,
          filteredTimeToType,
        )
      }
    }
    this.#index += 1
    return this
  }

  copy(): KeyStats {
    return {
      letter: this.#letter,
      samples: [...this.#samples],
      timeToType: this.#timeToType,
      bestTimeToType: this.#bestTimeToType,
    }
  }
}
