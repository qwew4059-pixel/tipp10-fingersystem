/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * packages/keybr-unicode/lib/normalize.ts (replaceMap and replace),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, only the input replacement table;
 * modified 2026-12-21.
 */
import type { CodePoint } from './types'

/**
 * Maps typographic characters to the ASCII character keybr expects. The
 * table is the replaceMap from keybr-unicode.
 */
const replaceMap = new Map<CodePoint, CodePoint>([
  [0x00a1, 0x0021], // ¡ -> !
  [0x00ab, 0x0022], // « -> "
  [0x00bb, 0x0022], // » -> "
  [0x201c, 0x0022], // “ -> "
  [0x201d, 0x0022], // ” -> "
  [0x201e, 0x0022], // „ -> "
  [0x201f, 0x0022], // ‟ -> "
  [0x2039, 0x0022], // ‹ -> "
  [0x203a, 0x0022], // › -> "
  [0x2018, 0x0027], // ‘ -> '
  [0x2019, 0x0027], // ’ -> '
  [0x2010, 0x002d], // ‐ -> -
  [0x2011, 0x002d], // ‑ -> -
  [0x2012, 0x002d], // ‒ -> -
  [0x2013, 0x002d], // – -> -
  [0x2014, 0x002d], // — -> -
  [0x00bf, 0x003f], // ¿ -> ?
])

/** Returns the ASCII replacement for a typographic code point, or null. */
export function replace(codePoint: CodePoint): CodePoint | null {
  return replaceMap.get(codePoint) ?? null
}
