import {
  generateLessonText,
  type LessonKeys,
  type LessonMode,
} from '../../lib/keybr'
import { prepareLesson, type KeybrProgress } from '../../lib/keybrProgress'
import { isContentMode, isPracticeContentLoaded } from '../../lib/practiceContent'
import { makeFocus } from './trainerHelpers'
import type { FocusState, LiveStats } from './types'

export const EMPTY_LIVE: LiveStats = { wpm: 0, accuracy: 100, errors: 0, elapsedMs: 0 }

export function labelForChar(char: string): string {
  return char === ' ' ? 'Leertaste' : char
}

export function focusLabelFromKeys(keys: LessonKeys | null): string | null {
  if (!keys) return null
  const focus = keys.findFocusedKey()
  return focus ? labelForChar(String.fromCodePoint(focus.letter.codePoint)) : null
}

export function focusCharLabel(focus: FocusState): string | null {
  return focus ? labelForChar(focus.char) : null
}

export type InitialSessionState = {
  text: string
  lessonKeys: LessonKeys
  focus: FocusState
  sessionNumber: number
  mode: LessonMode
  contentLoading: boolean
}

/**
 * Builds the ready state of the first lesson. Content modes need their lazy
 * content first; until then a neutral include-all preview is shown and the
 * empty lesson waits for the loader, so no wrong text can be typed.
 */
export function makeInitialSession(progress: KeybrProgress): InitialSessionState {
  const mode = progress.settings.lessonMode
  const sessionNumber = progress.lessons + 1
  if (isContentMode(mode) && !isPracticeContentLoaded(mode, progress.settings)) {
    const preview = prepareLesson({
      ...progress,
      settings: { ...progress.settings, lessonMode: 'custom', customText: 'x' },
    })
    return {
      text: '',
      lessonKeys: preview.lessonKeys,
      focus: null,
      sessionNumber,
      mode,
      contentLoading: true,
    }
  }
  const { lesson, lessonKeys } = prepareLesson(progress)
  return {
    text: generateLessonText(lesson, lessonKeys, progress.settings),
    lessonKeys,
    focus: makeFocus(lessonKeys),
    sessionNumber,
    mode,
    contentLoading: false,
  }
}
