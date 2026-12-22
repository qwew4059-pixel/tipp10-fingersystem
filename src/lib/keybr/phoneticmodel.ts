/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
import { Filter } from './filter'
import { Letter, normalizeLetters, restrictLetters } from './letter'
import { randomSample, weightedRandomSample } from './rand'
import { TransitionTable } from './transitiontable'
import type { CodePoint, CodePointSet, Language, RNG } from './types'

const MIN_LENGTH = 3
const MAX_LENGTH = 10
const SPACE = 0x0020

/**
 * Generates pronounceable pseudo words from an n-gram transition table,
 * restricted to the letters allowed by a filter.
 */
export abstract class PhoneticModel {
  constructor(
    readonly language: Language,
    readonly letters: readonly Letter[],
  ) {}

  abstract nextWord(filter: Filter, random?: RNG): string

  /** Same model with its letter list narrowed to a keyboard's characters. */
  static restrict(model: PhoneticModel, codePoints: CodePointSet): PhoneticModel {
    return new (class extends PhoneticModel {
      constructor() {
        super(model.language, restrictLetters(model.letters, codePoints))
      }

      override nextWord(filter: Filter, random?: RNG): string {
        return model.nextWord(filter, random)
      }
    })()
  }
}

export function makePhoneticModel(
  language: Language,
  data: TransitionTable | Uint8Array,
): PhoneticModel {
  const table = data instanceof TransitionTable ? data : TransitionTable.load(data)
  const letters = normalizeLetters(
    table.letters(language.letterName).filter(({ codePoint }) => codePoint !== SPACE),
  )
  const prefixList = new PrefixList(table)

  const nextWord = (filter: Filter, random: RNG): CodePoint[] => {
    const prefixes = prefixList.findPrefixes(filter)
    const word: CodePoint[] = []
    let attempt = 0

    const retry = (): boolean => {
      if (attempt < 5) {
        attempt++
        word.length = 0
        if (prefixes.length > 0) {
          word.push(...randomSample(prefixes, random).codePoints)
        }
        return true
      }
      return false
    }

    retry()

    while (true) {
      const entries = table
        .segment(word)
        .filter(({ codePoint }) => {
          if (codePoint === SPACE) {
            // Do not end a word before it has the minimal length.
            return word.length >= MIN_LENGTH
          }
          return filter.includes(codePoint)
        })
        .map(({ codePoint, frequency }) => {
          if (codePoint === SPACE) {
            // Boost the space character so words do not grow too long.
            frequency = frequency * Math.pow(1.3, word.length)
          }
          return { codePoint, frequency }
        })

      if (entries.length === 0) {
        // Cannot continue this prefix.
        if (retry()) {
          continue
        }
        return word
      }

      const entry = weightedRandomSample(entries, ({ frequency }) => frequency, random)
      if (entry.codePoint === SPACE) {
        return word
      }

      if (word.length > MAX_LENGTH) {
        if (retry()) {
          continue
        }
        return word
      }

      word.push(entry.codePoint)
    }
  }

  return new (class extends PhoneticModel {
    constructor() {
      super(language, letters)
    }

    override nextWord(filter: Filter, random: RNG = Math.random): string {
      return String.fromCodePoint(...nextWord(filter, random))
    }
  })()
}

class Prefix {
  constructor(readonly codePoints: readonly CodePoint[]) {}

  matches(filter: Filter): boolean {
    return this.codePoints.every((codePoint) => filter.includes(codePoint))
  }
}

/** Prefixes up to the minimal word length, grouped by the letters they contain. */
class PrefixList {
  readonly map: Map<CodePoint, Prefix[]>

  constructor(table: TransitionTable) {
    this.map = new Map(table.alphabet.map((codePoint) => [codePoint, []]))
    const walk = (word: CodePoint[]): void => {
      for (const { codePoint } of table.segment(word)) {
        if (codePoint !== SPACE) {
          word.push(codePoint)
          const prefix = new Prefix([...word])
          // Register the prefix once for every distinct letter in it.
          for (let n = new Set(word).size; n > 0; n--) {
            this.map.get(codePoint)!.push(prefix)
          }
          if (word.length < MIN_LENGTH) {
            walk(word)
          }
          word.pop()
        }
      }
    }
    walk([])
  }

  findPrefixes(filter: Filter): Prefix[] {
    const { focusedCodePoint } = filter
    if (focusedCodePoint != null) {
      const prefixes = this.map
        .get(focusedCodePoint)!
        .filter((prefix) => prefix.matches(filter))
      if (prefixes.length > 0) {
        return prefixes
      }
      return [new Prefix([focusedCodePoint])]
    }
    return []
  }
}
