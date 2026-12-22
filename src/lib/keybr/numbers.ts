/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * packages/keybr-lesson/lib/numbers.ts (NumbersLesson),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, flat settings, German defaults and
 * local RNG stream; modified 2026-12-21.
 */
import type { KeyStatsMap } from './keystats'
import { LessonKeys } from './key'
import { Letter } from './letter'
import type { PhoneticModel } from './phoneticmodel'
import { lessonRng, randomSample, weightedRandomSample } from './rand'
import { makeSettings, Target, type KeybrSettings } from './settings'
import type { RNGStream } from './types'

/**
 * The numbers lesson from keybr: all digits are active, numbers have 3 to 6
 * digits, no two equal digits follow each other, and the first digit follows
 * Benford's law unless that setting is off. The lesson text has at least 50
 * digits.
 */
export class NumbersLesson {
  readonly settings: KeybrSettings

  constructor(settings: KeybrSettings = makeSettings(), _model?: PhoneticModel) {
    // keybr passes keyboard and model too; numbers only need the settings.
    this.settings = settings
  }

  get letters(): readonly Letter[] {
    return Letter.digits
  }

  update(keyStatsMap: KeyStatsMap): LessonKeys {
    return LessonKeys.includeAll(keyStatsMap, new Target(this.settings))
  }

  generate(_lessonKeys: LessonKeys, rng: RNGStream = lessonRng()): string {
    const words: string[] = []
    let wordsLength = 0
    while (true) {
      const word = this.nextWord(rng)
      words.push(word)
      wordsLength += word.length
      if (wordsLength >= 50) {
        break
      }
    }
    return words.join(' ')
  }

  nextWord(rng: RNGStream = lessonRng()): string {
    const benford = this.settings.numbersBenford
    const [zeroDigit, ...nonZeroDigits] = Letter.digits
    const allDigits = [zeroDigit, ...nonZeroDigits]
    const length = Math.floor(3 + rng() * 4)
    const word: Letter[] = []
    let last: Letter | null = null
    for (let i = 0; i < length; i++) {
      while (true) {
        const digit =
          i === 0
            ? benford
              ? weightedRandomSample(nonZeroDigits, ({ f }) => f, rng)
              : randomSample(nonZeroDigits, rng)
            : randomSample(allDigits, rng)
        if (digit !== last) {
          word.push(digit)
          last = digit
          break
        }
      }
    }
    return String.fromCodePoint(...word.map(({ codePoint }) => codePoint))
  }
}
