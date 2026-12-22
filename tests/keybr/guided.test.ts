import { describe, expect, test } from 'bun:test'
import {
  GuidedLesson,
  makeKeyStatsMap,
  makeSettings,
  type KeybrSettings,
} from '../../src/lib/keybr'
import {
  FakePhoneticModel,
  LETTERS,
  fakeKeyStatsMap,
  printLessonKeys,
} from './helpers'

const [A] = LETTERS

describe('guided lesson key set (keybr GuidedLesson.update)', () => {
  test('starts with the six most frequent letters and focuses the first', () => {
    const model = new FakePhoneticModel(['uno', 'due', 'tre'])
    const lesson = new GuidedLesson(makeSettings(), model, [])
    const lessonKeys = lesson.update(makeKeyStatsMap(lesson.letters, []))
    const included = lessonKeys.findIncludedKeys()
    expect(included.map(({ letter }) => letter.label)).toEqual(['A', 'B', 'C', 'D', 'E', 'F'])
    expect(included.every((key) => key.isIncluded)).toBe(true)
    expect(included[0].isFocused).toBe(true)
    expect(included.slice(1).every((key) => !key.isFocused)).toBe(true)
    expect(lessonKeys.findExcludedKeys().map(({ letter }) => letter.label)).toEqual([
      'G',
      'H',
      'I',
      'J',
    ])
    expect(lessonKeys.findFocusedKey()?.letter).toBe(A)
  })

  // Same cases as keybr's guided.test.ts. Each row lists the confidence and
  // best confidence for letters A to J, then the expected key roles for
  // recoverKeys off and on.
  const nulls: [number | null, number | null] = [null, null]
  const rows: [string, [number | null, number | null][], string, string][] = [
    [
      'initial state',
      [nulls, nulls, nulls, nulls, nulls, nulls, nulls, nulls, nulls, nulls],
      '[A]BCDEF',
      '[A]BCDEF',
    ],
    [
      'new key has no confidence, all previous at target',
      [[1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], nulls, nulls, nulls, [1, 1]],
      'ABCDEF[G]J',
      'ABCDEF[G]J',
    ],
    [
      'new key has no confidence, all previous once at target',
      [[0.9, 1], [0.9, 1], [0.9, 1], [0.9, 1], [0.9, 1], [0.9, 1], nulls, nulls, nulls, [1, 1]],
      'ABCDEF[G]J',
      '[A]BCDEFJ',
    ],
    [
      'new key has low confidence, all previous at target',
      [[1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [0.5, 0.5], [0.5, 0.5], nulls, [1, 1]],
      'ABCDEF[G]J',
      'ABCDEF[G]J',
    ],
    [
      'new key has low confidence, all previous once at target',
      [[0.9, 1], [0.9, 1], [0.9, 1], [0.9, 1], [0.9, 1], [0.9, 1], [0.5, 0.5], [0.5, 0.5], nulls, [1, 1]],
      'ABCDEF[G]J',
      '[A]BCDEFJ',
    ],
    [
      'all keys unlocked, one below target',
      [[1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [0.9, 1]],
      'ABCDEFGHIJ',
      'ABCDEFGHI[J]',
    ],
    [
      'all keys unlocked and at target',
      [[1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1]],
      'ABCDEFGHIJ',
      'ABCDEFGHIJ',
    ],
  ]

  for (const [name, values, expectedOff, expectedOn] of rows) {
    for (const recoverKeys of [false, true]) {
      test(`${name} (${recoverKeys ? 'recover on' : 'recover off'})`, () => {
        const settings: KeybrSettings = makeSettings({ recoverKeys })
        const lesson = new GuidedLesson(settings, new FakePhoneticModel(), [])
        const stats = fakeKeyStatsMap(
          settings,
          LETTERS.map((letter, index) => [letter, values[index][0], values[index][1]]),
        )
        expect(printLessonKeys(lesson.update(stats))).toBe(
          recoverKeys ? expectedOn : expectedOff,
        )
      })
    }
  }

  test('alphabetSize forces the rest of the alphabet into the lesson', () => {
    for (const recoverKeys of [false, true]) {
      const settings = makeSettings({ recoverKeys, alphabetSize: 1 })
      const lesson = new GuidedLesson(settings, new FakePhoneticModel(), [])
      const stats = fakeKeyStatsMap(
        settings,
        LETTERS.map((letter) => [letter, null, null]),
      )
      expect(printLessonKeys(lesson.update(stats))).toBe('[A]BCDEF!G!H!I!J')
    }
  })
})

describe('guided lesson text (keybr GuidedLesson.generate)', () => {
  test('falls back to question marks when the model yields no words', () => {
    const model = new FakePhoneticModel([''])
    const lesson = new GuidedLesson(makeSettings(), model, [])
    const lessonKeys = lesson.update(makeKeyStatsMap(lesson.letters, []))
    expect(lesson.generate(lessonKeys, model.rng)).toBe('? '.repeat(99) + '?')
  })

  test('repeats words when the model only knows one', () => {
    const model = new FakePhoneticModel(['x'])
    const lesson = new GuidedLesson(makeSettings(), model, [])
    const lessonKeys = lesson.update(makeKeyStatsMap(lesson.letters, []))
    expect(lesson.generate(lessonKeys, model.rng)).toBe(Array(100).fill('x').join(' '))
  })

  test('generates text from pseudo words', () => {
    const model = new FakePhoneticModel(['uno', 'due', 'tre'])
    const lesson = new GuidedLesson(makeSettings({ naturalWords: false }), model, [])
    const lessonKeys = lesson.update(makeKeyStatsMap(lesson.letters, []))
    expect(lesson.generate(lessonKeys, model.rng)).toBe('uno due tre '.repeat(11) + 'uno')
  })

  test('generates text from natural words', () => {
    const model = new FakePhoneticModel(['uno', 'due', 'tre'])
    const wordList = [
      'abcaa', 'abcab', 'abcac', 'abcad', 'abcae', 'abcaf', 'abcag', 'abcah', 'abcai', 'abcaj',
      'abcba', 'abcbb', 'abcbc', 'abcbd', 'abcbe',
    ]
    const lesson = new GuidedLesson(makeSettings({ naturalWords: true }), model, wordList)
    const lessonKeys = lesson.update(makeKeyStatsMap(lesson.letters, []))
    expect(lesson.generate(lessonKeys, model.rng)).toBe(
      'abcaf abcbe abcaa abcaf abcbe abcaa abcaf abcbe abcaa abcaf abcbe abcaa ' +
        'abcaf abcbe abcaa abcaf abcbe abcaa abcaf abcbe',
    )
  })
})
