/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
import { layoutCodePoints } from '../layouts'
import { MODEL_DE_BASE64 } from './data/model-de'
import { WORDS_DE } from './data/words-de'
import { makePhoneticModel, type PhoneticModel } from './phoneticmodel'
import type { CodePoint, Language, WeightedCodePointSet } from './types'

export { WORDS_DE }

/** German alphabet as defined by keybr (lowercase, includes umlauts and ß). */
export const DE_ALPHABET: readonly CodePoint[] = [...'aäbcdefghijklmnoöpqrstuüvwxyzß'].map(
  (char) => char.codePointAt(0)!,
)

/** Locale rules of the German language model. */
export const DE_LANGUAGE: Language = {
  id: 'de',
  capitalCase: (value) =>
    value.substring(0, 1).toLocaleUpperCase('de-DE') +
    value.substring(1).toLocaleLowerCase('de-DE'),
  // German uppercase Eszett has its own code point.
  letterName: (codePoint) =>
    codePoint === 0x00df
      ? 'ẞ'
      : String.fromCodePoint(codePoint).toLocaleUpperCase('de-DE'),
  lowerCase: (value) => value.toLocaleLowerCase('de-DE'),
  includes: (codePoint) =>
    /^\p{Script=Latin}$/u.test(String.fromCodePoint(codePoint)),
  test: (value) =>
    Array.from(value.toLocaleLowerCase('de-DE')).every((char) =>
      DE_ALPHABET.includes(char.codePointAt(0)!),
    ),
}

/**
 * Typeable characters of the German QWERTZ layout, weighted like keybr's
 * keyboard model: home row 1, number/top row 2, everything else 1000.
 * The language model and the layout stay independent: callers that use a
 * different layout pass that layout's code points to the lesson classes.
 */
export function germanCodePoints(): WeightedCodePointSet {
  return layoutCodePoints('de-qwertz')
}

function decodeBase64(base64: string): Uint8Array {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

let cachedModel: PhoneticModel | null = null

/** The German phonetic model, decoded once on first use. */
export function germanModel(): PhoneticModel {
  if (cachedModel == null) {
    cachedModel = makePhoneticModel(DE_LANGUAGE, decodeBase64(MODEL_DE_BASE64))
  }
  return cachedModel
}
