/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
import { toLetter, type LetterLike } from './letter'
import type { CodePoint, CodePointSet } from './types'

/**
 * Restricts word generation to a set of letters and optionally names one
 * letter that must appear in every generated word.
 */
export class Filter {
  static readonly empty = new Filter(null, null)

  /** Code points of the letters to generate words from, or null for all. */
  readonly codePoints: CodePointSet | null
  /** Code point of the letter that must appear in each word, or null. */
  readonly focusedCodePoint: CodePoint | null

  constructor(
    letters0: readonly LetterLike[] | null = null,
    focused0: LetterLike | null = null,
  ) {
    const letters = letters0 && letters0.map(toLetter)
    const focused = focused0 && toLetter(focused0)
    if (letters != null && letters.length === 0) {
      throw new Error('Filter needs at least one letter')
    }
    if (letters != null && focused != null && !letters.includes(focused)) {
      throw new Error('Focused letter must be part of the filter')
    }
    this.codePoints = letters && new Set(letters.map(({ codePoint }) => codePoint))
    this.focusedCodePoint = focused && focused.codePoint
  }

  /** An empty filter allows all characters. */
  includes(codePoint: CodePoint): boolean {
    return this.codePoints == null || this.codePoints.has(codePoint)
  }
}
