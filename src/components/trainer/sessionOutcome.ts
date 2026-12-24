import type { LessonKeys } from '../../lib/keybr'
import type { Result, Stats } from '../../lib/keybr/stats'
import type { LessonMode } from '../../lib/keybr'
import { cpmToWpm } from '../../lib/progressStore'
import type { LessonOutcome } from './types'

/** Letters newly included by the adaptive plan after a finished lesson. */
export function newlyUnlockedLetters(
  prevKeys: LessonKeys | null,
  nextKeys: LessonKeys,
): string[] {
  const prevIncluded = new Set(
    prevKeys ? prevKeys.findIncludedKeys().map(({ letter }) => letter.codePoint) : [],
  )
  return nextKeys
    .findIncludedKeys()
    .filter(({ letter, isForced }) => !prevIncluded.has(letter.codePoint) && !isForced)
    .map(({ letter }) => letter.label)
}

type OutcomeInput = {
  mode: LessonMode
  accepted: boolean
  stats: Stats
  result: Result
  unlocked: string[]
  focus: { letter: { codePoint: number }; confidence: number | null } | null
  lessonNumber: number
}

/** Summary of a finished lesson for the inline result above the keyboard. */
export function buildLessonOutcome({
  mode,
  accepted,
  stats,
  result,
  unlocked,
  focus,
  lessonNumber,
}: OutcomeInput): LessonOutcome {
  return {
    mode,
    accepted,
    chars: stats.length,
    score: accepted ? Math.round(result.score) : 0,
    unlocked,
    focus: focus
      ? { char: String.fromCodePoint(focus.letter.codePoint), confidence: focus.confidence }
      : null,
    lesson: lessonNumber,
    wpm: Math.round(cpmToWpm(stats.speed)),
    accuracy: Math.round(stats.accuracy * 100),
    errors: stats.errors,
    elapsedMs: stats.time,
  }
}
