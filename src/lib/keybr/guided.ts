/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
import { layoutCodePoints } from '../layouts'
import { Dictionary, filterWordList } from './dictionary'
import { Filter } from './filter'
import { DE_LANGUAGE, WORDS_DE, germanModel } from './german'
import { LessonKey, LessonKeys } from './key'
import type { KeyStatsMap } from './keystats'
import {
  PUNCTUATORS,
  frequencyOrder,
  restrictLetters,
  weightedFrequencyOrder,
} from './letter'
import { PhoneticModel } from './phoneticmodel'
import { lessonRng } from './rand'
import { makeSettings, Target, type KeybrSettings } from './settings'
import type { Language, RNG, WeightedCodePointSet } from './types'
import { generateFragment, mangledWords, phoneticWords, randomWords, uniqueWords } from './words'

const MIN_ALPHABET_SIZE = 6

/**
 * The guided lesson from keybr: picks the active letters from the learner's
 * confidence, focuses the weakest one and generates a text from real and
 * pseudo words.
 */
export class GuidedLesson {
  readonly settings: KeybrSettings
  readonly codePoints: WeightedCodePointSet
  readonly model: PhoneticModel
  readonly dictionary: Dictionary
  readonly language: Language

  constructor(
    settings: KeybrSettings = makeSettings(),
    model: PhoneticModel = germanModel(),
    wordList: readonly string[] = WORDS_DE,
    codePoints: WeightedCodePointSet = layoutCodePoints(settings.keyboardLayout),
    language: Language = DE_LANGUAGE,
  ) {
    this.settings = settings
    this.codePoints = codePoints
    this.model = PhoneticModel.restrict(model, codePoints)
    this.language = language
    this.dictionary = new Dictionary(
      filterWordList(wordList, codePoints).filter((word) => word.length > 2),
    )
  }

  get letters() {
    return this.model.letters
  }

  /**
   * Decide which letters belong to the next lesson and which one is focused.
   * The rules are keybr's: at least six letters are active, more letters join
   * when the alphabet size allows it, when they are already confident, or
   * when every active letter reached the target speed.
   */
  update(keyStatsMap: KeyStatsMap): LessonKeys {
    const { alphabetSize, recoverKeys } = this.settings
    const letters = this.#getLetters()

    const minSize = MIN_ALPHABET_SIZE
    const maxSize = minSize + Math.round((letters.length - minSize) * alphabetSize)

    const target = new Target(this.settings)
    const lessonKeys = new LessonKeys(
      letters.map((letter) => LessonKey.from(keyStatsMap.get(letter), target)),
    )

    for (const lessonKey of lessonKeys) {
      const includedKeys = lessonKeys.findIncludedKeys()

      if (includedKeys.length < minSize) {
        // Meet the minimal required alphabet size.
        lessonKeys.include(lessonKey.letter)
        continue
      }

      if (includedKeys.length < maxSize) {
        // Meet the maximal required alphabet size.
        lessonKeys.force(lessonKey.letter)
        continue
      }

      if ((lessonKey.bestConfidence ?? 0) >= 1) {
        // Must include all confident keys.
        lessonKeys.include(lessonKey.letter)
        continue
      }

      if (recoverKeys) {
        if (includedKeys.every((key) => (key.confidence ?? 0) >= 1)) {
          // Include a new key only when all the previous keys
          // are now above the target speed.
          lessonKeys.include(lessonKey.letter)
          continue
        }
      } else {
        if (includedKeys.every((key) => (key.bestConfidence ?? 0) >= 1)) {
          // Include a new key only when all the previous keys
          // were once above the target speed.
          lessonKeys.include(lessonKey.letter)
          continue
        }
      }
    }

    // Focus the least confident of all included keys.
    const confidenceOf = (key: LessonKey): number =>
      recoverKeys ? (key.confidence ?? 0) : (key.bestConfidence ?? 0)
    const weakestKeys = lessonKeys
      .findIncludedKeys()
      .filter((key) => confidenceOf(key) < 1)
      .sort((a, b) => confidenceOf(a) - confidenceOf(b))
    if (weakestKeys.length > 0) {
      lessonKeys.focus(weakestKeys[0].letter)
    }

    return lessonKeys
  }

  generate(lessonKeys: LessonKeys, rng: RNG = lessonRng()): string {
    const filter = new Filter(
      lessonKeys.findIncludedKeys(),
      lessonKeys.findFocusedKey(),
    )
    const wordGenerator = this.#makeWordGenerator(filter, rng)
    const words = mangledWords(
      uniqueWords(wordGenerator),
      this.language,
      restrictLetters(PUNCTUATORS, this.codePoints),
      {
        withCapitals: this.settings.capitals,
        withPunctuators: this.settings.punctuators,
      },
      rng,
    )
    return generateFragment(this.settings, words)
  }

  #getLetters() {
    const { letters } = this.model
    const { codePoints } = this
    if (this.settings.keyboardOrder) {
      return weightedFrequencyOrder(letters, ({ codePoint }) =>
        codePoints.weight(codePoint),
      )
    }
    return frequencyOrder(letters)
  }

  #makeWordGenerator(filter: Filter, rng: RNG) {
    const pseudoWords = phoneticWords(this.model, filter, rng)
    if (this.settings.naturalWords) {
      const words = this.dictionary.find(filter).slice(0, 1000)
      while (words.length < 15) {
        const word = pseudoWords()
        if (word != null) {
          words.push(word)
        } else {
          break
        }
      }
      if (words.length === 0) {
        words.push('?')
      }
      return randomWords(words, rng)
    }
    return pseudoWords
  }
}
