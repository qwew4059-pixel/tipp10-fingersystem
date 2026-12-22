/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
/** Shared types for the keybr engine port. */

export type CodePoint = number
export type RNG = () => number

export type RNGMark = { readonly x: number }

/** Random number generator that can save and restore its state. */
export type RNGStream = RNG & {
  mark(): RNGMark
  reset(mark: RNGMark): void
}

export type CodePointSet = {
  has(codePoint: CodePoint): boolean
}

export type WeightedCodePointSet = CodePointSet & {
  readonly size: number
  weight(codePoint: CodePoint): number
} & Iterable<CodePoint>

/** The parts of a keybr language that lesson generation needs. */
export type Language = {
  readonly id: string
  capitalCase(value: string): string
  letterName(codePoint: CodePoint): string
  lowerCase(value: string): string
  includes(codePoint: CodePoint): boolean
  test(value: string): boolean
}
