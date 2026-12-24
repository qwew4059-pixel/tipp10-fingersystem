/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
import {
  DEFAULT_KEYBOARD_LAYOUT,
  isKeyboardLayoutId,
  type KeyboardLayoutId,
} from '../layouts'
import { speedToTime } from './stats'
import {
  CODE_LANGUAGES,
  isCodeLanguage,
  isWordListId,
  WORD_LIST_IDS,
  type CodeLanguage,
  type WordListId,
} from './contentids'

/** Lesson modes offered by the trainer. */
export const LESSON_MODES = [
  'adaptive',
  'duration',
  'words',
  'characters',
  'numbers',
  'custom',
  'wordlist',
  'code',
] as const

export type LessonMode = (typeof LESSON_MODES)[number]

export const LESSON_MODE_LABELS: Readonly<Record<LessonMode, string>> = Object.freeze({
  adaptive: 'Adaptiv',
  duration: 'Dauer',
  words: 'Wortanzahl',
  characters: 'Zeichenanzahl',
  numbers: 'Zahlen',
  custom: 'Eigener Text',
  wordlist: 'Wortliste',
  code: 'Code',
})

const DURATION_SECONDS_MIN = 5
const DURATION_SECONDS_MAX = 300
const WORD_COUNT_MIN = 5
const WORD_COUNT_MAX = 200
const CHARACTER_COUNT_MIN = 20
const CHARACTER_COUNT_MAX = 1000
export const CUSTOM_TEXT_MAX_LENGTH = 10_000
/** Daily goal in minutes of active typing time; 0 turns the goal off. */
export const DAILY_GOAL_DEFAULT_MINUTES = 10
export const DAILY_GOAL_MIN_MINUTES = 0
export const DAILY_GOAL_MAX_MINUTES = 120

export const LESSON_MODE_PRESETS = Object.freeze({
  durationSeconds: [15, 30, 60, 120] as const,
  wordCount: [10, 25, 50, 100] as const,
  characterCount: [100, 250, 500, 1000] as const,
})

/** The guided-lesson settings, named like keybr's lesson props. */
export type KeybrSettings = {
  /** Target speed in characters per minute. */
  targetSpeed: number
  /** Daily goal in minutes of active typing time (0 = off). */
  dailyGoal: number
  /** 0 = unlock letters as you go, 1 = force the full alphabet right away. */
  alphabetSize: number
  /** When true a weak key blocks new letters until it recovers. */
  recoverKeys: boolean
  /** Mix real dictionary words with pseudo words. */
  naturalWords: boolean
  /** Prefer letters from the home row first. */
  keyboardOrder: boolean
  /** Stop the cursor on an error instead of keeping typed garbage. */
  stopOnError: boolean
  /** Forgive simple errors like replaced or skipped characters. */
  forgiveErrors: boolean
  /** Space skips the rest of the current word. */
  spaceSkipsWords: boolean
  /** Probability (0..1) of capitalizing a word. */
  capitals: number
  /** Probability (0..1) of adding a punctuator to a word. */
  punctuators: number
  /** How often each word is repeated. */
  repeatWords: number
  /** Lesson length from 0 (100 chars) to 1 (200 chars). */
  length: number
  /** Physical keyboard layout used for lessons, hints and typing checks. */
  keyboardLayout: KeyboardLayoutId
  /** Numbers lesson: first digit follows Benford's law (keybr numbers.benford). */
  numbersBenford: boolean
  /** Active lesson mode (guided/adaptive is the default). */
  lessonMode: LessonMode
  /** Duration mode: lesson duration in seconds. */
  durationSeconds: number
  /** Word-count mode: number of words in the lesson. */
  wordCount: number
  /** Character-count mode: target number of characters in the lesson. */
  characterCount: number
  /** Custom text mode: raw practice text (max. 10,000 characters). */
  customText: string
  /** Custom text mode: drop characters that are not letters. */
  customLettersOnly: boolean
  /** Custom text mode: convert the practice text to lowercase. */
  customLowercase: boolean
  /** Custom text mode: shuffle the words instead of reading them in order. */
  customRandomize: boolean
  /** Word-list mode: selected built-in word list. */
  wordListId: WordListId
  /** Code mode: selected snippet language. */
  codeLanguage: CodeLanguage
}

export const DEFAULT_SETTINGS: Readonly<KeybrSettings> = Object.freeze({
  targetSpeed: 175,
  dailyGoal: DAILY_GOAL_DEFAULT_MINUTES,
  alphabetSize: 0,
  recoverKeys: false,
  naturalWords: true,
  keyboardOrder: false,
  capitals: 0,
  punctuators: 0,
  repeatWords: 1,
  length: 0,
  keyboardLayout: DEFAULT_KEYBOARD_LAYOUT,
  numbersBenford: true,
  lessonMode: 'adaptive',
  durationSeconds: 30,
  wordCount: 25,
  characterCount: 100,
  customText: '',
  customLettersOnly: true,
  customLowercase: true,
  customRandomize: false,
  wordListId: WORD_LIST_IDS[0],
  codeLanguage: CODE_LANGUAGES[0],
  stopOnError: true,
  forgiveErrors: true,
  spaceSkipsWords: false,
})

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Number.isFinite(value) ? value : min))

const clampInteger = (value: number, min: number, max: number, fallback: number): number =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback

function parseLessonMode(value: unknown): LessonMode {
  return typeof value === 'string' && (LESSON_MODES as readonly string[]).includes(value)
    ? (value as LessonMode)
    : DEFAULT_SETTINGS.lessonMode
}

export function makeSettings(overrides: Partial<KeybrSettings> = {}): KeybrSettings {
  const merged = { ...DEFAULT_SETTINGS, ...overrides }
  return {
    targetSpeed: clamp(merged.targetSpeed, 75, 750),
    dailyGoal: clampInteger(
      merged.dailyGoal,
      DAILY_GOAL_MIN_MINUTES,
      DAILY_GOAL_MAX_MINUTES,
      DAILY_GOAL_DEFAULT_MINUTES,
    ),
    alphabetSize: clamp(merged.alphabetSize, 0, 1),
    recoverKeys: Boolean(merged.recoverKeys),
    naturalWords: Boolean(merged.naturalWords),
    keyboardOrder: Boolean(merged.keyboardOrder),
    capitals: clamp(merged.capitals, 0, 1),
    punctuators: clamp(merged.punctuators, 0, 1),
    // keybr clamps without rounding: the fragment repeats while i <= repeatWords.
    repeatWords: clamp(merged.repeatWords, 1, 10),
    length: clamp(merged.length, 0, 1),
    keyboardLayout: isKeyboardLayoutId(merged.keyboardLayout)
      ? merged.keyboardLayout
      : DEFAULT_SETTINGS.keyboardLayout,
    numbersBenford: Boolean(merged.numbersBenford),
    lessonMode: parseLessonMode(merged.lessonMode),
    durationSeconds: clampInteger(
      merged.durationSeconds,
      DURATION_SECONDS_MIN,
      DURATION_SECONDS_MAX,
      DEFAULT_SETTINGS.durationSeconds,
    ),
    wordCount: clampInteger(
      merged.wordCount,
      WORD_COUNT_MIN,
      WORD_COUNT_MAX,
      DEFAULT_SETTINGS.wordCount,
    ),
    characterCount: clampInteger(
      merged.characterCount,
      CHARACTER_COUNT_MIN,
      CHARACTER_COUNT_MAX,
      DEFAULT_SETTINGS.characterCount,
    ),
    customText:
      typeof merged.customText === 'string'
        ? merged.customText.slice(0, CUSTOM_TEXT_MAX_LENGTH)
        : DEFAULT_SETTINGS.customText,
    customLettersOnly: Boolean(merged.customLettersOnly),
    customLowercase: Boolean(merged.customLowercase),
    customRandomize: Boolean(merged.customRandomize),
    wordListId: isWordListId(merged.wordListId)
      ? merged.wordListId
      : DEFAULT_SETTINGS.wordListId,
    codeLanguage: isCodeLanguage(merged.codeLanguage)
      ? merged.codeLanguage
      : DEFAULT_SETTINGS.codeLanguage,
    stopOnError: Boolean(merged.stopOnError),
    forgiveErrors: Boolean(merged.forgiveErrors),
    spaceSkipsWords: Boolean(merged.spaceSkipsWords),
  }
}

/**
 * Converts a measured time to type into a confidence value.
 * Confidence 1 means the key is typed at the target speed, below 1 means
 * slower than the target, above 1 faster.
 */
export class Target {
  readonly targetSpeed: number

  constructor(settings: KeybrSettings) {
    this.targetSpeed = settings.targetSpeed
  }

  confidence(timeToType: number): number
  confidence(timeToType: null): null
  confidence(timeToType: number | null): number | null
  confidence(timeToType: number | null): number | null {
    if (timeToType == null) {
      return null
    }
    if (!Number.isFinite(timeToType) || timeToType === 0) {
      throw new Error('Invalid time to type')
    }
    return speedToTime(this.targetSpeed) / timeToType
  }
}
