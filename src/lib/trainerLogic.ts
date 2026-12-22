/**
 * Pure helpers for the trainer flow. They keep the state rules of the
 * continuous lesson (skip, restart, finish) and the key event guards in one
 * place so tests/keybr/ can cover them without a browser.
 */

export type LessonTransition = 'finish' | 'skip' | 'restart' | 'start' | 'reset'

type TransitionResult = {
  /** Number shown in the lesson file name, e.g. lektion-02.txt. */
  readonly sessionNumber: number
  /** True when the inline result of the previous lesson must be hidden. */
  readonly clearOutcome: boolean
}

/**
 * Session number and result visibility for every way a lesson can change:
 * - finish: next lesson runs, the result of the finished lesson stays visible.
 * - skip: next lesson runs, the old result disappears, the file number grows.
 * - restart: same text and file number, the old result disappears.
 * - start ("Loslegen"): a fresh lesson; an untouched lesson keeps its number.
 * - reset: progress was cleared, start again at lesson 1.
 */
export function lessonTransition(
  current: number,
  kind: LessonTransition,
  touched = false,
): TransitionResult {
  switch (kind) {
    case 'finish':
      return { sessionNumber: current + 1, clearOutcome: false }
    case 'skip':
      return { sessionNumber: current + 1, clearOutcome: true }
    case 'restart':
      return { sessionNumber: current, clearOutcome: true }
    case 'start':
      return { sessionNumber: touched ? current + 1 : current, clearOutcome: true }
    case 'reset':
      return { sessionNumber: 1, clearOutcome: true }
  }
}

/**
 * Confidence measure shared by the guided lesson, learning overview, chapter
 * display and /methode: recoverKeys uses the current confidence, otherwise the
 * best confidence (F15).
 */
export function confidenceFor(
  key: { readonly confidence: number | null; readonly bestConfidence: number | null },
  recoverKeys: boolean,
): number | null {
  return recoverKeys ? key.confidence : key.bestConfidence
}

/** Auto-repeat keydown events must not type a character (keybr inputhandler). */
export function isRepeatEvent(event: { readonly repeat: boolean }): boolean {
  return event.repeat
}

/** Index into a text by code points, not by UTF-16 code units. */
export function charAtCodePoint(text: string, index: number): string | undefined {
  return Array.from(text)[index]
}
