import { describe, expect, test } from 'bun:test'
import {
  LCG,
  Letter,
  NumbersLesson,
  codePointOrder,
  germanModel,
  makeKeyStatsMap,
  makeSettings,
  type KeybrSettings,
} from '../../src/lib/keybr'

const BENFORD_ON = '487617 286 59728 489 4829 103825 356 5049 28027 6869 3985 1820'
const BENFORD_OFF = '787617 486 79728 789 6829 303825 656 7049 48027 8693 98532 820'

describe('letter tables (keybr Letter)', () => {
  test('digits carry the Benford frequencies', () => {
    expect(Letter.digits.map(({ codePoint }) => codePoint)).toEqual([
      0x30, 0x31, 0x32, 0x33, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39,
    ])
    expect(Letter.digits.map(({ f }) => f)).toEqual([
      0, 0.301, 0.176, 0.125, 0.097, 0.079, 0.067, 0.058, 0.051, 0.046,
    ])
  })

  test('specials and programming tables match upstream', () => {
    expect(Letter.specials).toHaveLength(24)
    expect(Letter.specials.every(({ f, codePoint }) => f === 1 && !'!"\',.:;?'.includes(String.fromCodePoint(codePoint)))).toBe(true)
    expect(Letter.programming).toHaveLength(32)
    expect(Letter.programming[0]).toMatchObject({ codePoint: 0x28, f: 2.5 })
    expect(Letter.programming.find(({ codePoint }) => codePoint === 0x7b)?.f).toBe(1.8)
    expect(Letter.programming.find(({ codePoint }) => codePoint === 0x60)?.f).toBe(0.1)
    expect(Letter.punctuators).toHaveLength(9)
    expect(codePointOrder(Letter.punctuators).map(({ codePoint }) => codePoint)).toEqual([
      0x21, 0x22, 0x27, 0x2c, 0x2d, 0x2e, 0x3a, 0x3b, 0x3f,
    ])
    expect(Letter.codePointOrder(Letter.digits)).toEqual([...Letter.digits])
  })
})

function setup(overrides: Partial<KeybrSettings> = {}) {
  const lesson = new NumbersLesson(makeSettings(overrides), germanModel())
  const lessonKeys = lesson.update(makeKeyStatsMap(lesson.letters, []))
  return { lesson, lessonKeys }
}

describe('numbers lesson (keybr NumbersLesson)', () => {
  test('activates all digits and generates the exact upstream text (T31)', () => {
    for (const numbersBenford of [true, false]) {
      const { lesson, lessonKeys } = setup({ numbersBenford })
      expect(lesson.letters).toBe(Letter.digits)
      const included = lessonKeys.findIncludedKeys()
      expect(included.map(({ letter }) => letter.label)).toEqual([
        '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
      ])
      expect(included.every(({ isIncluded, isFocused, isForced }) => isIncluded && !isFocused && !isForced)).toBe(true)
      expect(lessonKeys.findExcludedKeys()).toEqual([])
      expect(lessonKeys.findFocusedKey()).toBeNull()
      expect(lesson.generate(lessonKeys, LCG(123))).toBe(numbersBenford ? BENFORD_ON : BENFORD_OFF)
    }
  })

  test('keeps number invariants and Benford distribution (T32)', () => {
    for (const numbersBenford of [true, false]) {
      const { lesson, lessonKeys } = setup({ numbersBenford })
      let leadingOne = 0
      let leadingNine = 0
      let numbers = 0
      for (let seed = 1; seed <= 200; seed++) {
        const text = lesson.generate(lessonKeys, LCG(seed))
        const words = text.split(' ')
        let digits = 0
        for (const word of words) {
          expect(word).toMatch(/^[1-9][0-9]{2,5}$/)
          expect(word.length).toBeGreaterThanOrEqual(3)
          expect(word.length).toBeLessThanOrEqual(6)
          for (let i = 1; i < word.length; i++) {
            expect(word[i]).not.toBe(word[i - 1])
          }
          digits += word.length
          numbers += 1
          if (word[0] === '1') leadingOne += 1
          if (word[0] === '9') leadingNine += 1
        }
        expect(digits).toBeGreaterThanOrEqual(50)
        expect(text).not.toMatch(/^\s|\s$|\s\s/)
      }
      expect(leadingOne).toBeGreaterThanOrEqual(0)
      if (numbersBenford) {
        expect(leadingOne).toBeGreaterThan(leadingNine)
        expect(leadingOne / numbers).toBeGreaterThan(0.2)
      }
    }
  })

  test('uses the shared default RNG stream when no generator is passed', () => {
    const { lesson, lessonKeys } = setup()
    const text = lesson.generate(lessonKeys)
    expect(text).toMatch(/^[0-9]+ [0-9]+/)
    expect(text.replaceAll(' ', '').length).toBeGreaterThanOrEqual(50)
  })
})
