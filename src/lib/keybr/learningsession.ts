/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, named constants and comments;
 * modified 2026-12-24.
 */
import type { KeySample } from './keystats'

/** A pause longer than this starts a new learning session. */
export const SESSION_BREAK_MS = 3_600_000

/**
 * The current learning session of a letter: samples after the latest long
 * break (more than one hour) or after a slowdown that is followed by at least
 * four samples. Older samples belong to an earlier session and would distort
 * the trend.
 */
export function findSession(samples: readonly KeySample[]): KeySample[] {
  const { length } = samples
  for (let i = length - 1; i > 0; i -= 1) {
    const previous = samples[i - 1]
    const current = samples[i]
    if (current.timeStamp - previous.timeStamp > SESSION_BREAK_MS) {
      return samples.slice(i)
    }
    if (current.filteredTimeToType > previous.filteredTimeToType && length - i + 1 >= 5) {
      return samples.slice(i)
    }
  }
  return samples.slice(0)
}
