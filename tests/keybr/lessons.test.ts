import { describe, expect, test } from 'bun:test'
import {
  DE_LANGUAGE,
  GuidedLesson,
  LCG,
  LessonKey,
  LessonKeys,
  Letter,
  Target,
  WORDS_DE,
  frequencyOrder,
  generateFragment,
  germanCodePoints,
  germanModel,
  makeKeyStatsMap,
  makeSettings,
  weightedFrequencyOrder,
  wordSequence,
} from '../../src/lib/keybr'
import { FakePhoneticModel, LETTERS, fakeKeyStatsMap, printLessonKeys } from './helpers'

describe('guided lesson rules (keybr GuidedLesson)', () => {
  test('alphabetSize grows the key set gradually (T14)', () => {
    for (const recoverKeys of [false, true]) {
      const settings = makeSettings({ recoverKeys, alphabetSize: 0.5 })
      const lesson = new GuidedLesson(settings, new FakePhoneticModel(), [])
      const stats = fakeKeyStatsMap(
        settings,
        LETTERS.map((letter) => [letter, null, null]),
      )
      expect(printLessonKeys(lesson.update(stats))).toBe('[A]BCDEF!G!H')
    }
  })

  test('focus follows confidence or best confidence depending on recoverKeys (T15)', () => {
    const values: [number | null, number | null][] = [
      [0.2, 1],
      [0.6, 0.6],
      [1, 1],
      [1, 1],
      [1, 1],
      [1, 1],
      [null, null],
      [null, null],
      [null, null],
      [null, null],
    ]
    for (const recoverKeys of [false, true]) {
      const settings = makeSettings({ recoverKeys })
      const lesson = new GuidedLesson(settings, new FakePhoneticModel(), [])
      const stats = fakeKeyStatsMap(
        settings,
        LETTERS.map((letter, index) => [letter, values[index][0], values[index][1]]),
      )
      expect(printLessonKeys(lesson.update(stats))).toBe(
        recoverKeys ? '[A]BCDEF' : 'A[B]CDEF',
      )
    }
  })

  test('keyboardOrder puts the home row first (T16)', () => {
    const lesson = new GuidedLesson(makeSettings({ keyboardOrder: true }), germanModel())
    const keys = lesson.update(makeKeyStatsMap(lesson.letters, []))
    const weighted = weightedFrequencyOrder(lesson.letters, ({ codePoint }) =>
      germanCodePoints().weight(codePoint),
    )
    const included = keys.findIncludedKeys()
    expect(included.map(({ letter }) => letter)).toEqual(weighted.slice(0, 6))
    expect(included.map(({ letter }) => letter.label)).toEqual(['L', 'H', 'A', 'S', 'G', 'F'])
    for (const { letter } of included) {
      expect(germanCodePoints().weight(letter.codePoint)).toBe(1)
    }
    expect(keys.findFocusedKey()?.letter).toBe(weighted[0])

    const plain = new GuidedLesson(makeSettings(), germanModel())
    const plainKeys = plain.update(makeKeyStatsMap(plain.letters, []))
    expect(plainKeys.findIncludedKeys().map(({ letter }) => letter)).toEqual(
      frequencyOrder(germanModel().letters).slice(0, 6),
    )
  })

  test('same LCG seed generates the same German lesson (T17)', () => {
    const lesson = new GuidedLesson(makeSettings(), germanModel())
    const keys = lesson.update(makeKeyStatsMap(lesson.letters, []))
    const text = lesson.generate(keys, LCG(7))
    expect(text).toBe(lesson.generate(keys, LCG(7)))
    expect(text).not.toBe(lesson.generate(keys, LCG(8)))
    expect(text.length).toBeGreaterThanOrEqual(100)
    expect(text.length).toBeLessThanOrEqual(210)
    expect(text).not.toMatch(/^\s|\s$|\s\s/)
    const allowed = new Set(
      keys.findIncludedKeys().map(({ letter }) => String.fromCodePoint(letter.codePoint)),
    )
    const focus = keys.findFocusedKey()!.letter.label.toLowerCase()
    for (const word of text.split(' ')) {
      expect(word.toLocaleLowerCase('de-DE')).toContain(focus)
      for (const char of word) {
        expect(allowed.has(char)).toBe(true)
      }
    }
  })

  test('fragment length and repeatWords work like keybr (T18)', () => {
    const length0 = makeSettings({ length: 0, repeatWords: 1 })
    const length1 = makeSettings({ length: 1, repeatWords: 1 })
    const repeat3 = makeSettings({ length: 0, repeatWords: 3 })
    const fragment = generateFragment(length0, () => 'abcd')
    expect(fragment).toBe(Array(25).fill('abcd').join(' '))
    expect(fragment.length).toBe(124)
    expect(generateFragment(length1, () => 'abcd').length).toBe(249)
    const repeated = generateFragment(repeat3, () => 'abcd')
    // Upstream returns as soon as the char count reaches 100, also inside a
    // repeat group: 25 words, 124 chars (checked against fragment.ts).
    expect(repeated.length).toBe(124)
    expect(repeated.split(' ')).toHaveLength(25)
    expect(repeated.split(' ').every((word) => word === 'abcd')).toBe(true)
    expect(generateFragment(length0, () => 'x')).toBe(Array(100).fill('x').join(' '))
  })

  test('capitals and punctuators at their extremes with German umlauts (T19)', () => {
    expect(DE_LANGUAGE.capitalCase('übung')).toBe('Übung')
    expect(DE_LANGUAGE.capitalCase('straße')).toBe('Straße')

    const capitals = new GuidedLesson(
      makeSettings({ capitals: 1, punctuators: 0 }),
      germanModel(),
    )
    const capitalKeys = capitals.update(makeKeyStatsMap(capitals.letters, []))
    const capitalText = capitals.generate(capitalKeys, LCG(99))
    expect(capitalText).not.toMatch(/[.,;:!?"'-]/)
    const focus = capitalKeys.findFocusedKey()!.letter.label.toLowerCase()
    for (const word of capitalText.split(' ')) {
      expect(/^\p{Lu}/u.test(word)).toBe(true)
      expect(word.toLocaleLowerCase('de-DE')).toContain(focus)
    }

    const punctuated = new GuidedLesson(
      makeSettings({ capitals: 0, punctuators: 1 }),
      germanModel(),
    )
    const punctuatorKeys = punctuated.update(makeKeyStatsMap(punctuated.letters, []))
    const punctuatorText = punctuated.generate(punctuatorKeys, LCG(99))
    const tokens = punctuatorText.split(' ').filter(Boolean)
    expect(tokens.length).toBeGreaterThan(0)
    for (const token of tokens) {
      expect(token).toMatch(/[.,;:!?"'-]/)
      expect(token.toLocaleLowerCase('de-DE')).toContain(focus)
      expect(token).not.toMatch(/^\p{Lu}/u)
    }
  })
})

describe('lesson word sequence and keys (keybr words/key)', () => {
  test('wordSequence walks the list and wraps around (T35)', () => {
    const cursor = { wordIndex: 0 }
    const nextWord = wordSequence(['eins', 'zwei', 'drei'], cursor)
    expect(nextWord()).toBe('eins')
    expect(nextWord()).toBe('zwei')
    expect(nextWord()).toBe('drei')
    expect(cursor.wordIndex).toBe(3)
    expect(nextWord()).toBe('eins')
    expect(cursor.wordIndex).toBe(1)
    expect(wordSequence([], { wordIndex: 0 })()).toBeNull()
  })

  test('LessonKeys focus, exclude and includeAll (T39)', () => {
    const letters = [
      new Letter(0x61, 0.1, 'A'),
      new Letter(0x62, 0.09, 'B'),
      new Letter(0x63, 0.08, 'C'),
    ]
    const settings = makeSettings()
    const target = new Target(settings)
    const keyStatsFor = (letter: Letter) => ({
      letter,
      samples: [],
      timeToType: null,
      bestTimeToType: null,
    })
    const keys = new LessonKeys(letters.map((letter) => LessonKey.from(keyStatsFor(letter), target)))
    keys.focus(letters[0])
    expect(keys.letters).toEqual(letters)
    expect(
      keys.findIncludedKeys().map((key) => [key.letter.label, key.isIncluded, key.isFocused, key.isForced]),
    ).toEqual([['A', true, true, false]])
    expect(
      keys.findExcludedKeys().map((key) => [key.letter.label, key.isIncluded, key.isFocused]),
    ).toEqual([
      ['B', false, false],
      ['C', false, false],
    ])
    expect(keys.findFocusedKey()?.letter).toBe(letters[0])
    const excluded = keys.findIncludedKeys()[0].asExcluded()
    expect(excluded).toMatchObject({ isIncluded: false, isFocused: false, isForced: false })

    const letterStats = new Map(
      letters.map((letter) => [letter, keyStatsFor(letter)]),
    )
    const stats = {
      letters,
      results: [],
      get: (letter: Letter) => letterStats.get(letter)!,
      [Symbol.iterator]: () => letterStats.values(),
    }
    const all = LessonKeys.includeAll(stats, new Target(settings))
    expect(all.findIncludedKeys()).toHaveLength(3)
    expect(all.findExcludedKeys()).toEqual([])
    expect(all.findFocusedKey()).toBeNull()
  })
})

describe('settings and German data (keybr settings/data)', () => {
  test('clamps values and keeps repeatWords unrounded (E7/T26)', () => {
    const clamped = makeSettings({
      targetSpeed: 74,
      capitals: -0.5,
      punctuators: 2,
      repeatWords: 2.6,
      length: -1,
      alphabetSize: 2,
    })
    expect(clamped).toMatchObject({
      targetSpeed: 75,
      capitals: 0,
      punctuators: 1,
      repeatWords: 2.6,
      length: 0,
      alphabetSize: 1,
    })
    expect(makeSettings({ targetSpeed: 751 }).targetSpeed).toBe(750)
    expect(makeSettings({ targetSpeed: Number.NaN }).targetSpeed).toBe(75)
    expect(makeSettings({ capitals: 1.5 }).capitals).toBe(1)
    expect(makeSettings({ capitals: Number.NaN }).capitals).toBe(0)
    expect(makeSettings({ repeatWords: 0 }).repeatWords).toBe(1)
    expect(makeSettings({ repeatWords: 11 }).repeatWords).toBe(10)
    expect(makeSettings({ repeatWords: 1.9 }).repeatWords).toBe(1.9)
    expect(makeSettings({ repeatWords: 2.4 }).repeatWords).toBe(2.4)
    expect(makeSettings({ length: 2 }).length).toBe(1)
    expect(makeSettings({ alphabetSize: -1 }).alphabetSize).toBe(0)
    expect(makeSettings({ stopOnError: 0 as unknown as boolean }).stopOnError).toBe(false)
  })

  test('exposes numbersBenford with default true (T37)', () => {
    expect(makeSettings().numbersBenford).toBe(true)
    expect(makeSettings({ numbersBenford: false }).numbersBenford).toBe(false)
  })

  test('German word list keeps umlauts and ß (T20)', () => {
    expect(WORDS_DE).toHaveLength(10_000)
    expect(WORDS_DE).toContain('Straße')
    expect(WORDS_DE).toContain('Übung')
    expect(WORDS_DE).not.toContain('straße')
    expect(WORDS_DE.filter((word) => /[äöüßÄÖÜ]/u.test(word)).length).toBeGreaterThan(1000)
  })
})
