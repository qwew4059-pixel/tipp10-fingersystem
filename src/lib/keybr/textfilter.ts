/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * packages/keybr-keyboard/lib/filter.ts and packages/keybr-unicode/lib/normalize.ts
 * (expand/filterText subsets), commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, simplified API, no keyboard class;
 * modified 2026-12-21.
 */
import { replace } from './normalize'
import type { CodePoint, CodePointSet } from './types'

const LIGATURES = new Map<string, string>([
  ['æ', 'ae'],
  ['Æ', 'AE'],
  ['œ', 'oe'],
  ['Œ', 'OE'],
  ['ø', 'o'],
  ['Ø', 'O'],
  ['đ', 'd'],
  ['Đ', 'D'],
  ['ð', 'd'],
  ['Ð', 'D'],
  ['ł', 'l'],
  ['Ł', 'L'],
  ['ħ', 'h'],
  ['Ħ', 'H'],
  ['ı', 'i'],
  ['ŋ', 'n'],
  ['Ŋ', 'N'],
  ['ŧ', 't'],
  ['Ŧ', 'T'],
  ['þ', 'th'],
  ['Þ', 'TH'],
  ['ß', 'ss'],
  ['ẞ', 'SS'],
])

function isDiacritic(codePoint: CodePoint): boolean {
  return codePoint >= 0x0300 && codePoint <= 0x036f
}

function isIgnored(codePoint: CodePoint): boolean {
  return (
    codePoint === 0x200c ||
    codePoint === 0x200d ||
    (codePoint >= 0xfe00 && codePoint <= 0xfe0f)
  )
}

function isLinebreakOrWhitespace(char: string, codePoint: CodePoint): boolean {
  return /\s/u.test(char) || isIgnored(codePoint) || (codePoint < 0x20 && codePoint !== 0x09)
}

/**
 * Expands accented Latin letters and ligatures to their base letters, like
 * keybr's unicode expand(). Returns null when there is no simple expansion.
 */
export function expand(codePoint: CodePoint): readonly CodePoint[] | null {
  const char = String.fromCodePoint(codePoint)
  const ligature = LIGATURES.get(char)
  if (ligature != null) {
    return Array.from(ligature, (part) => part.codePointAt(0)!)
  }
  if (codePoint < 0x00c0) return null
  if (!/\p{Script=Latin}/u.test(char)) return null
  const decomposed = char.normalize('NFD').replace(/\p{M}/gu, '')
  if (decomposed.length === 0 || decomposed === char) return null
  return Array.from(decomposed, (part) => part.codePointAt(0)!)
}

/**
 * Filters text to the characters a keyboard can type. Whitespace and
 * unknown characters become word separators, combining marks are dropped,
 * accented letters and ligatures expand to base letters, and typographic
 * punctuation is replaced like the input normalizer. The result has no
 * leading, trailing or repeated spaces.
 */
export function filterText(input: string, codePoints: CodePointSet): string {
  const out: CodePoint[] = []
  let pendingSpace = false

  const flushSpace = () => {
    if (out.length > 0 && out[out.length - 1] !== 0x20) {
      out.push(0x20)
    }
  }
  const push = (codePoint: CodePoint) => {
    if (pendingSpace) {
      flushSpace()
      pendingSpace = false
    }
    out.push(codePoint)
  }

  for (const char of input.normalize('NFC')) {
    const codePoint = char.codePointAt(0)!
    if (isDiacritic(codePoint)) {
      continue
    }
    if (isLinebreakOrWhitespace(char, codePoint)) {
      pendingSpace = true
      continue
    }
    if (codePoints.has(codePoint)) {
      push(codePoint)
      continue
    }
    const expanded = expand(codePoint)
    if (expanded != null) {
      let appended = false
      for (const base of expanded) {
        if (codePoints.has(base)) {
          push(base)
          appended = true
        }
      }
      if (appended) continue
    }
    const replaced = replace(codePoint)
    if (replaced != null && codePoints.has(replaced)) {
      push(replaced)
      continue
    }
    pendingSpace = true
  }

  while (out.length > 0 && out[out.length - 1] === 0x20) {
    out.pop()
  }
  return String.fromCodePoint(...out)
}
