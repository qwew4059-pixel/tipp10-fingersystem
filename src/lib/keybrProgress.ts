import { layoutCodePoints } from './layouts'
import {
  CustomTextLesson,
  DE_LANGUAGE,
  GuidedLesson,
  NumbersLesson,
  WORDS_DE,
  germanModel,
  makeKeyStatsMap,
  makeSummaryStats,
  type KeybrSettings,
  type KeyStatsMap,
  type LessonKeys,
  type LessonModeLesson,
  type Result,
  type SummaryStats,
} from './keybr'
import {
  MAX_RESULTS,
  cpmToWpm,
  resultToStored,
  storedToResult,
  type KeybrProgress,
} from './progressStore'

export {
  CPM_PER_WPM,
  LEGACY_STORAGE_KEY,
  PROGRESS_VERSION,
  STORAGE_KEY,
  createProgress,
  cpmToWpm,
  loadProgress,
  parseProgress,
  saveProgress,
  updateSettings,
  wpmToCpm,
} from './progressStore'
export type { KeybrProgress, ProgressStorage, StoredResult } from './progressStore'

export type LessonSummary = {
  timeStamp: number
  wpm: number
  accuracy: number
}

/** The most recent valid lessons, newest first, for the trainer history. */
export function recentLessons(progress: KeybrProgress, limit = 8): LessonSummary[] {
  return progress.results
    .slice(-limit)
    .reverse()
    .map((stored) => {
      const result = storedToResult(stored)
      return {
        timeStamp: stored.timeStamp,
        wpm: Math.round(cpmToWpm(result.speed)),
        accuracy: Math.round(result.accuracy * 100),
      }
    })
}

/** Aggregate stats (last value, delta to average) over all stored results. */
export function progressSummary(progress: KeybrProgress): SummaryStats {
  return makeSummaryStats(progress.results.map(storedToResult))
}

/** Per-letter statistics over all stored (valid) results. */
export function makeLessonStats(
  progress: KeybrProgress,
  letters: Parameters<typeof makeKeyStatsMap>[0],
): KeyStatsMap {
  return makeKeyStatsMap(letters, progress.results.map(storedToResult))
}

const MAX_LESSON_CACHE = 16
const lessonCache = new Map<string, LessonModeLesson>()

/**
 * One lesson instance per settings combination: building a guided lesson
 * filters the word list, custom text filters its text, numbers are cheap.
 */
function lessonFor(settings: KeybrSettings): LessonModeLesson {
  const key = JSON.stringify(settings)
  let lesson = lessonCache.get(key)
  if (lesson == null) {
    if (lessonCache.size >= MAX_LESSON_CACHE) {
      const oldest = lessonCache.keys().next().value
      if (oldest != null) lessonCache.delete(oldest)
    }
    const codePoints = layoutCodePoints(settings.keyboardLayout)
    switch (settings.lessonMode) {
      case 'numbers':
        lesson = new NumbersLesson(settings)
        break
      case 'custom':
        lesson = new CustomTextLesson(settings, germanModel(), codePoints, DE_LANGUAGE)
        break
      default:
        lesson = new GuidedLesson(
          settings,
          germanModel(),
          WORDS_DE,
          codePoints,
          DE_LANGUAGE,
        )
        break
    }
    lessonCache.set(key, lesson)
  }
  return lesson
}

/** The active lesson plus its current lesson keys for a saved profile. */
export function prepareLesson(progress: KeybrProgress): {
  lesson: LessonModeLesson
  lessonKeys: LessonKeys
} {
  const lesson = lessonFor(progress.settings)
  const lessonKeys = lesson.update(makeLessonStats(progress, lesson.letters))
  return { lesson, lessonKeys }
}

/**
 * Add a finished lesson to the profile. Only valid results — the same checks
 * keybr applies — enter the learning model and the best tempo. Every finished
 * lesson counts in the lesson total.
 */
export function recordResult(progress: KeybrProgress, result: Result): KeybrProgress {
  const valid = result.validate()
  return {
    ...progress,
    results: valid
      ? [...progress.results, resultToStored(result)].slice(-MAX_RESULTS)
      : progress.results,
    lessons: progress.lessons + 1,
    bestWpm: valid
      ? Math.max(progress.bestWpm, Math.round(cpmToWpm(result.speed)))
      : progress.bestWpm,
  }
}
