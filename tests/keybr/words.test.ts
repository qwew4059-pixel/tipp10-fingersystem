import { describe, expect, test } from 'bun:test'
import {
  DE_ALPHABET,
  Dictionary,
  Filter,
  GuidedLesson,
  Histogram,
  LCG,
  Letter,
  MutableKeyStatsMap,
  Result,
  frequencyOrder,
  germanCodePoints,
  germanModel,
  makeKeyStatsMap,
  makeSettings,
  makeStats,
  type Step,
} from '../../src/lib/keybr'

const toLetters = (letters: string) =>
  [...letters].map((char) => new Letter(char.codePointAt(0)!, 1))

describe('filter (keybr Filter)', () => {
  const a = new Letter(0x0061, 0.1, 'A')
  const b = new Letter(0x0062, 0.2, 'B')

  test('validates arguments', () => {
    expect(() => new Filter([], null)).toThrow()
    expect(() => new Filter([a], b)).toThrow()
  })

  test('empty filter includes all characters', () => {
    expect(new Filter(null, null).includes(a.codePoint)).toBe(true)
    expect(new Filter(null, null).includes(b.codePoint)).toBe(true)
    expect(new Filter(null, a).includes(b.codePoint)).toBe(true)
  })

  test('non empty filter excludes extra characters', () => {
    expect(new Filter([a], null).includes(a.codePoint)).toBe(true)
    expect(new Filter([a], null).includes(b.codePoint)).toBe(false)
    expect(new Filter([a], a).includes(b.codePoint)).toBe(false)
  })
})

describe('dictionary (keybr Dictionary)', () => {
  test('empty dictionary', () => {
    const dict = new Dictionary([])
    expect([...dict]).toEqual([])
    expect(dict.find(new Filter())).toEqual([])
    expect(dict.find(new Filter(toLetters('abc'), null))).toEqual([])
  })

  test('finds words by allowed letters and focus letter', () => {
    const dict = new Dictionary(['abc', 'def', 'ghi'])
    const letters = toLetters('abcdefghi')
    expect(dict.find(new Filter())).toEqual(['abc', 'def', 'ghi'])
    expect(dict.find(new Filter(toLetters('xyz'), null))).toEqual([])
    expect(dict.find(new Filter(toLetters('abc'), null))).toEqual(['abc'])
    expect(dict.find(new Filter(toLetters('abcd'), null))).toEqual(['abc'])
    expect(dict.find(new Filter(letters, letters[0]))).toEqual(['abc'])
    expect(dict.find(new Filter(letters, letters[3]))).toEqual(['def'])
  })
})

describe('German phonetic model (keybr model-de.data)', () => {
  test('loads letters with normalized frequencies in frequency order', () => {
    const model = germanModel()
    const total = model.letters.reduce((sum, { f }) => sum + f, 0)
    expect(model.letters.length).toBe(DE_ALPHABET.length)
    expect(total).toBeCloseTo(1, 6)
    const ordered = frequencyOrder(model.letters)
    expect(ordered[0].label).toBe('E')
    expect(ordered.every(({ codePoint }) => DE_ALPHABET.includes(codePoint))).toBe(true)
    // German Eszett has the uppercase label keybr defines.
    expect(model.letters.find(({ codePoint }) => codePoint === 0x00df)?.label).toBe('ẞ')
  })

  test('generates words from the allowed letters and contains the focus letter', () => {
    const model = germanModel()
    const letters = ['e', 'n', 'i', 's', 'r', 'a'].map(
      (char) => model.letters.find((letter) => letter.label === char.toUpperCase())!,
    )
    const filter = new Filter(letters, letters[0])
    const rng = LCG(12345)
    for (let i = 0; i < 30; i++) {
      const word = model.nextWord(filter, rng)
      expect(word.length).toBeGreaterThanOrEqual(3)
      expect(word.length).toBeLessThanOrEqual(11)
      expect(word).toMatch(/^[enisra]+$/)
      expect(word).toContain('e')
    }
  })

  test('the German layout covers all model letters and punctuators', () => {
    const codePoints = germanCodePoints()
    for (const codePoint of DE_ALPHABET) {
      expect(codePoints.has(codePoint)).toBe(true)
    }
    expect(codePoints.has(0x0020)).toBe(true)
    expect(codePoints.has(0x002c)).toBe(true)
    expect(codePoints.has(0x0021)).toBe(true)
    expect(codePoints.weight(0x0061)).toBe(1) // a, home row
    expect(codePoints.weight(0x0065)).toBe(2) // e, top row
  })
})

describe('German guided lesson end to end', () => {
  test('starts with six letters, stays within them and unlocks after a fast lesson', () => {
    const lesson = new GuidedLesson(makeSettings(), germanModel())
    const letters = lesson.letters
    expect(letters.length).toBe(DE_ALPHABET.length)

    const emptyStats = makeKeyStatsMap(letters, [])
    const firstKeys = lesson.update(emptyStats)
    const included = firstKeys.findIncludedKeys()
    expect(included.length).toBe(6)
    expect(included.every(({ isForced }) => !isForced)).toBe(true)
    const ordered = frequencyOrder(letters)
    const focused = firstKeys.findFocusedKey()!
    expect(focused.letter).toBe(ordered[0])
    expect(included.map(({ letter }) => letter)).toEqual(ordered.slice(0, 6))

    const text = lesson.generate(firstKeys, LCG(7))
    expect(text.length).toBeGreaterThanOrEqual(100)
    const allowed = new Set(included.map(({ letter }) => letter.label.toLowerCase()))
    for (const word of text.split(' ')) {
      for (const char of word) {
        expect(allowed.has(char)).toBe(true)
      }
      expect(word).toContain(focused.letter.label.toLowerCase())
    }

    // Type that lesson at the target speed: 175 CPM means ~343 ms per char.
    const now = 10_000
    const steps: Step[] = [{ timeStamp: 0, codePoint: 0x0020, timeToType: 0, typo: false }]
    let time = 0
    for (const char of text) {
      time += 180
      steps.push({ timeStamp: time, codePoint: char.codePointAt(0)!, timeToType: 180, typo: false })
    }
    const stats = makeStats(steps)
    const result = Result.fromStats(now, stats)
    expect(result.validate()).toBe(true)

    const keyMap = new MutableKeyStatsMap(letters)
    keyMap.append(result)
    const nextKeys = lesson.update(keyMap.copy())
    const nextIncluded = nextKeys.findIncludedKeys()
    expect(nextIncluded.length).toBe(7)
    const newcomer = nextIncluded[6]
    expect(newcomer.letter).toBe(ordered[6])
    expect(newcomer.isForced).toBe(false)
    expect(nextKeys.findFocusedKey()?.letter).toBe(ordered[6])
    for (const key of nextIncluded.slice(0, 6)) {
      expect(key.confidence).toBeGreaterThan(1)
    }
  })

  test('capitals and punctuators follow the probabilities', () => {
    const plain = new GuidedLesson(makeSettings(), germanModel())
    const keys = plain.update(makeKeyStatsMap(plain.letters, []))
    const plan = plain.generate(keys, LCG(99))
    expect(plan).toMatch(/^[a-zäöüß ]+$/)

    const mangled = new GuidedLesson(
      makeSettings({ capitals: 1, punctuators: 1 }),
      germanModel(),
    )
    const mangledKeys = mangled.update(makeKeyStatsMap(mangled.letters, []))
    const showcase = mangled.generate(mangledKeys, LCG(99))
    expect(showcase).toMatch(/[A-ZÄÖÜ]/)
    expect(showcase).toMatch(/[.,;:!?"'-]/)
  })

  test('keeps the focus letter in every word with capitals and punctuators', () => {
    const lesson = new GuidedLesson(
      makeSettings({ capitals: 0.25, punctuators: 0.25 }),
      germanModel(),
    )
    const keys = lesson.update(makeKeyStatsMap(lesson.letters, []))
    const focused = keys.findFocusedKey()!
    const focus = focused.letter.label.toLowerCase()
    let capitals = 0
    let punctuators = 0
    for (let seed = 1; seed <= 10; seed++) {
      const text = lesson.generate(keys, LCG(seed))
      for (const word of text.split(' ').filter(Boolean)) {
        const lower = word.toLocaleLowerCase('de-DE')
        expect(lower).toContain(focus)
        if (/\p{Lu}/u.test(word)) capitals += 1
        if (/[.,;:!?"'-]/.test(word)) punctuators += 1
      }
    }
    expect(capitals).toBeGreaterThan(0)
    expect(punctuators).toBeGreaterThan(0)
  })

  test('histogram of a real lesson is valid', () => {
    const histogram = Histogram.from([
      { timeStamp: 1, codePoint: 0x0065, timeToType: 200, typo: false },
      { timeStamp: 2, codePoint: 0x006e, timeToType: 250, typo: false },
      { timeStamp: 3, codePoint: 0x0069, timeToType: 300, typo: false },
    ])
    expect(histogram.validate()).toBe(true)
  })
})
