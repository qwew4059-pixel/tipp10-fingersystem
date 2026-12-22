import { describe, expect, test } from 'bun:test'
import { GuidedLesson, Histogram, LessonKey, LessonKeys, Result, makeSettings } from '../../src/lib/keybr'
import {
  LEGACY_STORAGE_KEY,
  STORAGE_KEY,
  createProgress,
  makeLessonStats,
  parseProgress,
  prepareLesson,
  recentLessons,
  recordResult,
  updateSettings,
} from '../../src/lib/keybrProgress'
import { CHAPTERS, chapterForLetter, chapterStatus } from '../../src/lib/chapters'

function makeResult(length: number, time: number, letters: string[]): Result {
  // A char of one letter takes the whole lesson time, so the smoothing has a value.
  const samples = letters.map((char) => ({
    codePoint: char.codePointAt(0)!,
    hitCount: Math.max(1, Math.round(length / letters.length)),
    missCount: 0,
    timeToType: Math.round(time / letters.length),
  }))
  return new Result(Date.now(), length, time, 0, new Histogram(samples))
}

describe('learning profile (keybrProgress)', () => {
  test('starts empty with keybr defaults and exposes the stored key', () => {
    const progress = createProgress()
    expect(progress.version).toBe(2)
    expect(progress.settings).toEqual(makeSettings())
    expect(progress.lessons).toBe(0)
    expect(progress.results).toEqual([])
    expect(STORAGE_KEY).toBe('tipp10-keybr-v2')
    expect(LEGACY_STORAGE_KEY).toBe('tipp10-progress-v1')
  })

  test('keeps settings when patching them', () => {
    const progress = updateSettings(createProgress(), { targetSpeed: 250, capitals: 0.25 })
    expect(progress.settings.targetSpeed).toBe(250)
    expect(progress.settings.capitals).toBe(0.25)
    expect(progress.settings.punctuators).toBe(0)
  })

  test('records valid results, updates the best tempo and feeds the key stats', () => {
    let progress = createProgress()
    const result = makeResult(120, 24_000, ['e', 'n', 't', 'i', 'r', 'l'])
    expect(result.validate()).toBe(true)
    expect(result.speed).toBeCloseTo(300, 6)
    progress = recordResult(progress, result)
    expect(progress.lessons).toBe(1)
    expect(progress.results.length).toBe(1)
    expect(progress.bestWpm).toBe(60)
    expect(recentLessons(progress)).toEqual([
      { timeStamp: result.timeStamp, wpm: 60, accuracy: 100 },
    ])

    const lesson = new GuidedLesson(progress.settings)
    const keys = lesson.update(makeLessonStats(progress, lesson.letters))
    const included = keys.findIncludedKeys()
    expect(included.length).toBeGreaterThanOrEqual(6)
    expect(included[0].confidence).not.toBeNull()
    expect(included[0].confidence!).toBeGreaterThan(0)
  })

  test('ignores invalid, too fast results except for the lesson count', () => {
    let progress = recordResult(
      createProgress(),
      makeResult(120, 24_000, ['e', 'n', 't', 'i', 'r', 'l']),
    )
    const tooFast = makeResult(120, 500, ['e', 'n', 't', 'i', 'r', 'l'])
    expect(tooFast.validate()).toBe(false)
    progress = recordResult(progress, tooFast)
    expect(progress.lessons).toBe(2)
    expect(progress.results.length).toBe(1)
    expect(progress.bestWpm).toBe(60)
  })

  test('parses its own saved data and rejects foreign or broken data', () => {
    let progress = createProgress()
    progress = updateSettings(progress, {
      targetSpeed: 250,
      capitals: 0.1,
      punctuators: 0.25,
      alphabetSize: 0.5,
      keyboardOrder: true,
      stopOnError: false,
      spaceSkipsWords: true,
    })
    progress = recordResult(progress, makeResult(120, 24_000, ['e', 'n', 't', 'i', 'r', 'l']))
    const roundtrip = parseProgress(JSON.stringify(progress))
    expect(roundtrip).toEqual(progress)
    expect(parseProgress(null).lessons).toBe(0)
    expect(parseProgress('not json').lessons).toBe(0)
    expect(parseProgress('{"version":1,"keys":{}}').lessons).toBe(0)
    expect(parseProgress('{"version":2,"results":[{"bad":true}],"lessons":3}').results).toEqual([])
  })

  test('rejects broken stored samples and recovers valid results (F11/T27)', () => {
    const validSamples = [
      { codePoint: 0x61, hitCount: 40, missCount: 0, timeToType: 100 },
      { codePoint: 0x62, hitCount: 40, missCount: 0, timeToType: 100 },
      { codePoint: 0x63, hitCount: 40, missCount: 0, timeToType: 100 },
    ]
    const rawResult = (overrides: Record<string, unknown> = {}) => ({
      timeStamp: 1,
      length: 120,
      time: 24000,
      errors: 0,
      histogram: validSamples.map((sample) => ({ ...sample })),
      ...overrides,
    })
    const raw = {
      version: 2,
      lessons: 2.7,
      bestWpm: 60.4,
      settings: {},
      results: [
        rawResult(),
        rawResult({
          timeStamp: 2,
          histogram: [...validSamples, { codePoint: 0x78, hitCount: 1, missCount: 0, timeToType: 20 }],
        }),
        rawResult({
          timeStamp: 3,
          histogram: [{ codePoint: 0x78, hitCount: 1, missCount: 0, timeToType: 20 }],
        }),
        rawResult({
          timeStamp: 4,
          histogram: [
            ...validSamples,
            { codePoint: 0x31, hitCount: 1, missCount: 0, timeToType: -5 },
            { codePoint: 0x32, hitCount: 1, missCount: 0, timeToType: 20000 },
            { codePoint: 0x33, hitCount: 1, missCount: 0, timeToType: null },
            { codePoint: 0x34, hitCount: -1, missCount: 0, timeToType: 100 },
            { codePoint: 0x35, hitCount: 1.5, missCount: 0, timeToType: 100 },
            { codePoint: 54.5, hitCount: 1, missCount: 0, timeToType: 100 },
          ],
        }),
        rawResult({ timeStamp: 5, histogram: [] }),
        rawResult({ timeStamp: 6, length: 0, time: 0, histogram: [] }),
      ],
    }
    const progress = parseProgress(JSON.stringify(raw))
    expect(progress.results.map(({ timeStamp }) => timeStamp)).toEqual([1, 2, 4])
    expect(progress.results.every(({ histogram }) => histogram.length === 3)).toBe(true)
    expect(progress.lessons).toBe(3)
    expect(progress.bestWpm).toBe(60)
    expect(progress.settings).toEqual(makeSettings())

    const negative = parseProgress(JSON.stringify({ version: 2, lessons: -3, bestWpm: -5 }))
    expect(negative.lessons).toBe(0)
    expect(negative.bestWpm).toBe(0)
  })

  test('parses numbersBenford and keeps broken values safe (T37)', () => {
    expect(makeSettings().numbersBenford).toBe(true)
    expect(makeSettings({ numbersBenford: false }).numbersBenford).toBe(false)
    const off = updateSettings(createProgress(), { numbersBenford: false })
    expect(parseProgress(JSON.stringify(off)).settings.numbersBenford).toBe(false)
    expect(
      parseProgress('{"version":2,"settings":{"numbersBenford":"nein"}}').settings
        .numbersBenford,
    ).toBe(true)
  })

  test('caches one GuidedLesson per settings and keeps keys per profile (F1/E2)', () => {
    const empty = createProgress()
    const first = prepareLesson(empty)
    expect(prepareLesson(createProgress()).lesson).toBe(first.lesson)
    expect(prepareLesson(createProgress()).lessonKeys).not.toBe(first.lessonKeys)
    expect(prepareLesson(updateSettings(empty, { targetSpeed: 250 })).lesson).not.toBe(
      first.lesson,
    )

    const result = makeResult(120, 24_000, ['e', 'n', 't', 'i', 'r', 'l'])
    const after = prepareLesson(recordResult(empty, result))
    expect(after.lesson).toBe(first.lesson)
    expect(after.lessonKeys.findIncludedKeys().some((key) => key.confidence != null)).toBe(true)
    expect(first.lessonKeys.findIncludedKeys().every((key) => key.samples.length === 0)).toBe(true)

    for (let i = 0; i < 20; i++) {
      prepareLesson(updateSettings(createProgress(), { targetSpeed: 80 + i }))
    }
    expect(prepareLesson(createProgress()).lesson).not.toBe(first.lesson)
  })

  test('limits the profile to 500 results and keeps rounded totals (T29)', () => {
    const histogram = new Histogram(
      [0x61, 0x62, 0x63].map((codePoint) => ({
        codePoint,
        hitCount: 40,
        missCount: 0,
        timeToType: 100,
      })),
    )
    let progress = createProgress()
    for (let i = 0; i < 505; i++) {
      progress = recordResult(progress, new Result(i, 120, 24_000, 0, histogram))
    }
    expect(progress.results).toHaveLength(500)
    expect(progress.results[0].timeStamp).toBe(5)
    expect(progress.results[499].timeStamp).toBe(504)
    expect(progress.lessons).toBe(505)
    expect(progress.bestWpm).toBe(60)
    expect(Number.isInteger(progress.lessons)).toBe(true)
    const roundtrip = parseProgress(JSON.stringify(progress))
    expect(roundtrip).toEqual(progress)
    expect(roundtrip.results).toHaveLength(500)
  })
})

describe('chapter display', () => {
  const settings = makeSettings()

  test('home and rows split the German alphabet, focus picks the stage', () => {
    const home = CHAPTERS.find((chapter) => chapter.id === 'home')!
    const rows = CHAPTERS.find((chapter) => chapter.id === 'rows')!
    expect(home.keys.length).toBe(8)
    expect(home.keys.length + rows.keys.length).toBe(30)
    expect(chapterForLetter('ö').id).toBe('home')
    expect(chapterForLetter('E').id).toBe('rows')
    expect(chapterForLetter('?').id).toBe('signs')
  })

  test('starts with six active letters in the home row, nothing secure yet', () => {
    const lesson = new GuidedLesson(settings)
    const lessonKeys = lesson.update(makeLessonStats(createProgress(), lesson.letters))
    const home = chapterStatus(CHAPTERS[0], { lessonKeys, settings })
    expect(home.total).toBe(8)
    expect(home.done).toBe(0)
    // The focus letter E is not in the home row, so the rows stage is active.
    expect(home.active).toBe(false)
    expect(home.next).toBe('Buchstabe L auf Zieltempo bringen')

    const rows = chapterStatus(CHAPTERS[1], { lessonKeys, settings })
    expect(rows.active).toBe(true)
    expect(rows.next).toBe('Buchstabe E auf Zieltempo bringen')

    const signs = chapterStatus(CHAPTERS[2], { lessonKeys, settings })
    expect(signs).toMatchObject({ done: 0, total: 2, next: 'Großschreibung im Trainer einschalten' })
    const withSigns = chapterStatus(CHAPTERS[2], {
      lessonKeys,
      settings: makeSettings({ capitals: 0.1, punctuators: 0.1 }),
    })
    expect(withSigns).toMatchObject({ done: 2, total: 2, percent: 100, next: null })
  })

  test('counts a letter as secure with the same confidence measure as the focus (F15)', () => {
    const lesson = new GuidedLesson(settings)
    const base = lesson.update(makeLessonStats(createProgress(), lesson.letters))
    const keys = [...base].map((key) =>
      key.letter.codePoint === 0x61
        ? new LessonKey({
            ...key,
            confidence: 0.4,
            bestConfidence: 1.2,
            isIncluded: true,
            isFocused: true,
          })
        : key,
    )
    const lessonKeys = new LessonKeys(keys)
    // Default (recoverKeys off): best confidence counts, so A is secure.
    const best = chapterStatus(CHAPTERS[0], { lessonKeys, settings })
    expect(best.done).toBe(1)
    // With recoverKeys on, the current confidence counts and A stays open.
    const current = chapterStatus(CHAPTERS[0], {
      lessonKeys,
      settings: makeSettings({ recoverKeys: true }),
    })
    expect(current.done).toBe(0)
    expect(current.next).toBe('Buchstabe A auf Zieltempo bringen')
  })
})
