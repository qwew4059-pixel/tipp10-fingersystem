/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * packages/keybr-lesson/lib/customtext.ts (CustomTextLesson),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, flat settings, German defaults,
 * validation helper for the trainer; modified 2026-12-21.
 */
import { layoutCodePoints, type KeyboardLayoutId } from '../layouts'
import { DE_LANGUAGE, germanModel } from './german'
import { LessonKeys } from './key'
import type { KeyStatsMap } from './keystats'
import type { Letter } from './letter'
import { PhoneticModel } from './phoneticmodel'
import { lessonRng } from './rand'
import {
  CUSTOM_TEXT_MAX_LENGTH,
  makeSettings,
  Target,
  type KeybrSettings,
} from './settings'
import { filterText } from './textfilter'
import type { CodePoint, Language, RNGStream, WeightedCodePointSet } from './types'
import { generateFragment, randomWords, uniqueWords, wordSequence } from './words'

export const CUSTOM_TEXT_EMPTY_ERROR = 'Bitte eigenen Text eingeben.'
export const CUSTOM_TEXT_TOO_LONG_ERROR =
  'Der Text darf höchstens 10.000 Zeichen lang sein.'
export const CUSTOM_TEXT_UNUSABLE_ERROR =
  'Nach dem Filtern bleibt kein tippbarer Text übrig. Prüfe den Text oder schalte „Nur Buchstaben“ aus.'

export type CustomTextAnalysis = {
  error: string | null
  words: readonly string[]
  wordCount: number
  charCount: number
  text: string
}

/** The code points a custom text may use (letters only when requested). */
function customTextCodePoints(
  settings: Pick<KeybrSettings, 'customLettersOnly'> & { keyboardLayout?: KeyboardLayoutId },
  codePoints: WeightedCodePointSet = layoutCodePoints(settings.keyboardLayout),
  language: Language = DE_LANGUAGE,
): Set<CodePoint> {
  const allowed = new Set<CodePoint>(codePoints)
  if (settings.customLettersOnly) {
    for (const codePoint of [...allowed]) {
      if (!language.includes(codePoint)) {
        allowed.delete(codePoint)
      }
    }
  }
  return allowed
}

/** Filters the custom text and returns the words the lesson draws from. */
export function buildCustomWordList(
  settings: Pick<
    KeybrSettings,
    'customText' | 'customLettersOnly' | 'customLowercase' | 'customRandomize'
  > & { keyboardLayout?: KeyboardLayoutId },
  codePoints: WeightedCodePointSet = layoutCodePoints(settings.keyboardLayout),
  language: Language = DE_LANGUAGE,
): string[] {
  const allowed = customTextCodePoints(settings, codePoints, language)
  let text = filterText(settings.customText, allowed)
  if (settings.customLowercase) {
    text = language.lowerCase(text)
  }
  return text.split(' ').filter((word) => word.length > 0)
}

/** Validates a draft and reports the filtered word/character counts. */
export function analyzeCustomText(
  settings: KeybrSettings,
  codePoints: WeightedCodePointSet = layoutCodePoints(settings.keyboardLayout),
  language: Language = DE_LANGUAGE,
): CustomTextAnalysis {
  const empty: CustomTextAnalysis = {
    error: null,
    words: [],
    wordCount: 0,
    charCount: 0,
    text: '',
  }
  if (settings.customText.trim() === '') {
    return { ...empty, error: CUSTOM_TEXT_EMPTY_ERROR }
  }
  if (settings.customText.length > CUSTOM_TEXT_MAX_LENGTH) {
    return { ...empty, error: CUSTOM_TEXT_TOO_LONG_ERROR }
  }
  const words = buildCustomWordList(settings, codePoints, language)
  if (words.length === 0) {
    return { ...empty, error: CUSTOM_TEXT_UNUSABLE_ERROR }
  }
  const text = words.join(' ')
  return {
    error: null,
    words,
    wordCount: words.length,
    charCount: Array.from(text).length,
    text,
  }
}

/**
 * The custom text lesson from keybr: all model letters are active, the words
 * come from the user's filtered text, either in sequence (wrapping around)
 * or shuffled. Every generated fragment is 100 to 200 characters long.
 */
export class CustomTextLesson {
  readonly settings: KeybrSettings
  readonly model: PhoneticModel
  readonly language: Language
  readonly codePoints: WeightedCodePointSet
  readonly wordList: readonly string[]
  #wordCursor = { wordIndex: 0 }

  constructor(
    settings: KeybrSettings = makeSettings(),
    model: PhoneticModel = germanModel(),
    codePoints: WeightedCodePointSet = layoutCodePoints(settings.keyboardLayout),
    language: Language = DE_LANGUAGE,
  ) {
    this.settings = settings
    this.model = PhoneticModel.restrict(model, codePoints)
    this.language = language
    this.codePoints = codePoints
    this.wordList = buildCustomWordList(settings, codePoints, language)
  }

  get letters(): readonly Letter[] {
    return this.model.letters
  }

  update(keyStatsMap: KeyStatsMap): LessonKeys {
    return LessonKeys.includeAll(keyStatsMap, new Target(this.settings))
  }

  generate(_lessonKeys: LessonKeys, rng: RNGStream = lessonRng()): string {
    const nextWord = this.settings.customRandomize
      ? uniqueWords(randomWords(this.wordList, rng))
      : wordSequence(this.wordList, this.#wordCursor)
    return generateFragment(this.settings, nextWord, { repeatWords: 1 })
  }
}
