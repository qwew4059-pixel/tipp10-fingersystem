/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
import type { Filter } from './filter'
import type { Letter } from './letter'
import type { PhoneticModel } from './phoneticmodel'
import { randomSample, weightedRandomSample } from './rand'
import type { KeybrSettings } from './settings'
import type { Language, RNG } from './types'

export type WordGenerator = () => string | '' | null

/** Words from the phonetic model, restricted by the filter. */
export function phoneticWords(
  model: PhoneticModel,
  filter: Filter,
  random: RNG,
): WordGenerator {
  return () => model.nextWord(filter, random) || null
}

/** Random picks from a fixed word list. */
export function randomWords(
  wordList: readonly string[],
  random: RNG,
): WordGenerator {
  return () => {
    if (wordList.length > 0) {
      return randomSample(wordList, random)
    }
    return null
  }
}

/** Returns the words of a list in order and wraps around at the end. */
export function wordSequence(
  wordList: readonly string[],
  cursor: { wordIndex: number },
): WordGenerator {
  return () => {
    const { length } = wordList
    if (length > 0) {
      let { wordIndex } = cursor
      if (wordIndex >= length) {
        wordIndex = 0
      }
      const word = wordList[wordIndex]
      cursor.wordIndex = wordIndex + 1
      return word
    }
    return null
  }
}

/** Avoids the same word twice in a row. */
export function uniqueWords(nextWord: WordGenerator): WordGenerator {
  let last = ''
  return () => {
    let n = 0
    let word: string | null = null
    while (n < 3) {
      word = nextWord()
      if (word == null || word === '') {
        return null
      }
      if (word !== last) {
        last = word
        return word
      }
      n++
    }
    return word
  }
}

/** Adds capitals and punctuators to words with the given probabilities. */
export function mangledWords(
  nextWord: WordGenerator,
  language: Language,
  punctuators: readonly Letter[],
  {
    withCapitals = 0,
    withPunctuators = 0,
  }: {
    withCapitals?: number
    withPunctuators?: number
  },
  random: RNG,
): WordGenerator {
  return () => {
    let word = nextWord()
    if (word == null || word === '') {
      return null
    }
    if (withCapitals > 0 && withCapitals >= random()) {
      word = language.capitalCase(word)
    }
    if (withPunctuators > 0 && withPunctuators >= random()) {
      const { codePoint } = weightedRandomSample(
        punctuators,
        ({ f }) => f,
        random,
      )
      switch (codePoint) {
        case 33:
          word = `${word}!`
          break
        case 34:
          word = `"${word}"`
          break
        case 39:
          word = `'${word}'`
          break
        case 44:
          word = `${word},`
          break
        case 45:
          word = `${word}-${nextWord()}`
          break
        case 46:
          word = `${word}.`
          break
        case 58:
          word = `${word}:`
          break
        case 59:
          word = `${word};`
          break
        case 63:
          word = `${word}?`
          break
      }
    }
    return word
  }
}

/** Builds a lesson fragment of 100 to 200 characters. */
export function generateFragment(
  settings: Pick<KeybrSettings, 'length' | 'repeatWords'>,
  nextWord: WordGenerator,
  options?: { repeatWords?: number },
): string {
  const length = 100 + Math.round(settings.length * 100)
  const repeatWords = options?.repeatWords ?? settings.repeatWords
  const words: string[] = []
  let wordsLength = 0
  while (true) {
    const word = nextWord() || '?'
    for (let i = 1; i <= repeatWords; i++) {
      words.push(word)
      wordsLength += word.length
      if (wordsLength >= length) {
        return words.join(' ')
      }
    }
  }
}
