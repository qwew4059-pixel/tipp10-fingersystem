/**
 * Local TIPP10 extension for keybr lesson modes (duration, word count,
 * character count) on top of the ported keybr engine.
 * Modified 2026-12-21.
 */
import type { CodeLesson } from './code'
import type { CustomTextLesson } from './customtext'
import type { GuidedLesson } from './guided'
import type { LessonKeys } from './key'
import type { NumbersLesson } from './numbers'
import { lessonRng } from './rand'
import type { KeybrSettings } from './settings'
import type { RNGStream } from './types'
import type { WordListLesson } from './wordlist'

export type LessonModeLesson =
  | GuidedLesson
  | NumbersLesson
  | CustomTextLesson
  | WordListLesson
  | CodeLesson

/** Character buffer needed to outlast a timed lesson even at 150 WPM. */
const MAX_TYPING_SPEED_CPM = 750

export function durationCharacterTarget(durationSeconds: number): number {
  return Math.max(250, Math.ceil((durationSeconds * MAX_TYPING_SPEED_CPM) / 60) + 100)
}

function collectWords(
  lesson: LessonModeLesson,
  lessonKeys: LessonKeys,
  rng: RNGStream,
  target: number,
): string[] {
  const words: string[] = []
  let guard = 0
  while (words.length < target && guard < 1000) {
    guard += 1
    const fragment = lesson.generate(lessonKeys, rng).trim()
    if (fragment === '') break
    for (const word of fragment.split(/\s+/u)) {
      if (word !== '') words.push(word)
    }
  }
  return words.slice(0, target)
}

function collectCharacters(
  lesson: LessonModeLesson,
  lessonKeys: LessonKeys,
  rng: RNGStream,
  target: number,
): string {
  let text = ''
  let guard = 0
  while (Array.from(text).length < target && guard < 1000) {
    guard += 1
    const fragment = lesson.generate(lessonKeys, rng).trim()
    if (fragment === '') break
    text = text === '' ? fragment : `${text} ${fragment}`
  }
  if (text === '') return '?'
  const chars = Array.from(text).slice(0, Math.max(1, target))
  while (chars.length > 0 && chars[chars.length - 1] === ' ') {
    chars.pop()
  }
  return chars.join('') || '?'
}

/**
 * Generates the text for the active lesson mode. Adaptive, numbers and custom
 * use the lesson's own generator; the three limit modes draw from the guided
 * engine and cut to the selected duration, word count or character count.
 */
export function generateLessonText(
  lesson: LessonModeLesson,
  lessonKeys: LessonKeys,
  settings: KeybrSettings,
  rng: RNGStream = lessonRng(),
): string {
  switch (settings.lessonMode) {
    case 'duration':
      return collectCharacters(
        lesson,
        lessonKeys,
        rng,
        durationCharacterTarget(settings.durationSeconds),
      )
    case 'words':
      return collectWords(lesson, lessonKeys, rng, settings.wordCount).join(' ') || '?'
    case 'characters': {
      const words = collectWords(lesson, lessonKeys, rng, settings.characterCount)
      const text = words.join(' ')
      const chars = Array.from(text).slice(0, settings.characterCount)
      while (chars.length > 0 && chars[chars.length - 1] === ' ') {
        chars.pop()
      }
      return chars.join('') || '?'
    }
    case 'adaptive':
    case 'numbers':
    case 'custom':
    case 'wordlist':
    case 'code':
    default:
      return lesson.generate(lessonKeys, rng)
  }
}
