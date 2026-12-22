/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
import type { Filter } from './filter'
import type { CodePoint, CodePointSet } from './types'

/** A word list indexed by its letters, for fast filtering during lessons. */
export class Dictionary implements Iterable<string> {
  readonly #words: Word[] = []
  readonly #dict = new Map<CodePoint, Word[]>()

  constructor(wordList: readonly string[]) {
    for (const item of wordList) {
      const word = new Word(item)
      this.#words.push(word)
      for (const codePoint of word.codePoints) {
        let list = this.#dict.get(codePoint)
        if (list == null) {
          this.#dict.set(codePoint, (list = []))
        }
        if (!list.includes(word)) {
          list.push(word)
        }
      }
    }
  }

  *[Symbol.iterator](): IterableIterator<string> {
    for (const word of this.#words) {
      yield word.value
    }
  }

  find({ codePoints, focusedCodePoint }: Filter): string[] {
    let words = this.#words
    if (focusedCodePoint != null) {
      words = this.#dict.get(focusedCodePoint) ?? []
    }
    if (codePoints != null) {
      words = words.filter((word) => word.matches(codePoints))
    }
    return words.map(({ value }) => value)
  }
}

class Word {
  readonly value: string
  readonly codePoints: readonly CodePoint[]

  constructor(value: string) {
    this.value = value
    this.codePoints = [...value].map((char) => char.codePointAt(0)!)
  }

  matches(codePoints: CodePointSet): boolean {
    return this.codePoints.every((codePoint) => codePoints.has(codePoint))
  }

  toString(): string {
    return this.value
  }
}

export const filterWordList = (
  words: readonly string[],
  codePoints: CodePointSet,
): string[] =>
  words.filter((word) =>
    [...word].every((char) => codePoints.has(char.codePointAt(0)!)),
  )
