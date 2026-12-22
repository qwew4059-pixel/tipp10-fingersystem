import { describe, expect, test } from 'bun:test'
import { Attr, Feedback, TextInput, makeStats, replace, type InputSettings, type Step } from '../../src/lib/keybr'

const DEFAULTS: InputSettings = { stopOnError: true, forgiveErrors: true, spaceSkipsWords: false }
const cp = (char: string) => char.codePointAt(0)!

function type(input: TextInput, text: string, start = 0) {
  const feedbacks: Feedback[] = []
  for (let i = 0; i < text.length; i++) {
    feedbacks.push(input.onInput(start + i * 100, 'appendChar', cp(text[i]), 100))
  }
  return feedbacks
}

describe('text input (keybr-textinput)', () => {
  test('types text, marks typos and completes', () => {
    const input = new TextInput('ab c', DEFAULTS)
    expect(input.onInput(100, 'appendChar', cp('a'), 100)).toBe(Feedback.Succeeded)
    expect(input.onInput(200, 'appendChar', cp('x'), 100)).toBe(Feedback.Failed)
    expect(input.hasTypo).toBe(true)
    expect(input.onInput(300, 'appendChar', cp('b'), 100)).toBe(Feedback.Recovered)
    expect(input.pos).toBe(2)
    expect(input.steps.map((s) => s.typo)).toEqual([false, true])
    type(input, ' c', 400)
    expect(input.completed).toBe(true)
    expect(input.chars.filter((c) => c.attrs === Attr.Miss).length).toBe(1)
  })

  test('space does not skip a word unless enabled', () => {
    const input = new TextInput('ab cd', DEFAULTS)
    expect(input.onInput(100, 'appendChar', cp('a'), 100)).toBe(Feedback.Succeeded)
    expect(input.onInput(200, 'appendChar', cp(' '), 100)).toBe(Feedback.Succeeded)
    expect(input.pos).toBe(1)
    expect(input.hasTypo).toBe(false)
  })

  test('space skips the rest of the word when enabled', () => {
    const input = new TextInput('ab cd', { ...DEFAULTS, spaceSkipsWords: true })
    input.onInput(100, 'appendChar', cp('a'), 100)
    expect(input.onInput(200, 'appendChar', cp(' '), 100)).toBe(Feedback.Recovered)
    expect(input.pos).toBe(3)
    expect(input.steps.map((s) => s.typo)).toEqual([false, true, false])
  })

  test('keeps garbage and clears it with backspace when stopOnError is off', () => {
    const input = new TextInput('abc', { ...DEFAULTS, stopOnError: false })
    input.onInput(100, 'appendChar', cp('a'), 100)
    expect(input.onInput(200, 'appendChar', cp('x'), 100)).toBe(Feedback.Failed)
    expect(input.chars.some((c) => c.attrs === Attr.Garbage && c.codePoint === cp('x'))).toBe(true)
    expect(input.onInput(300, 'clearChar', 0, 100)).toBe(Feedback.Succeeded)
    expect(input.chars.some((c) => c.attrs === Attr.Garbage)).toBe(false)
    expect(input.onInput(400, 'appendChar', cp('b'), 100)).toBe(Feedback.Recovered)
    expect(input.pos).toBe(2)
  })

  test('forgives a skipped character after three garbage characters', () => {
    const input = new TextInput('abcdef', { ...DEFAULTS, spaceSkipsWords: false })
    expect(input.onInput(100, 'appendChar', cp('a'), 100)).toBe(Feedback.Succeeded)
    input.onInput(200, 'appendChar', cp('c'), 100)
    input.onInput(300, 'appendChar', cp('d'), 100)
    expect(input.onInput(400, 'appendChar', cp('e'), 100)).toBe(Feedback.Recovered)
    expect(input.pos).toBe(5)
    expect(input.steps.map((s) => s.typo)).toEqual([false, true, false, false, false])
  })

  test('forgives a replaced character after four garbage characters', () => {
    const input = new TextInput('abcdef', DEFAULTS)
    input.onInput(100, 'appendChar', cp('x'), 100)
    input.onInput(200, 'appendChar', cp('b'), 100)
    input.onInput(300, 'appendChar', cp('c'), 100)
    expect(input.onInput(400, 'appendChar', cp('d'), 100)).toBe(Feedback.Recovered)
    expect(input.pos).toBe(4)
    expect(input.steps.map((s) => s.typo)).toEqual([true, false, false, false])
  })

  test('allows empty text and rejects appending (T1)', () => {
    const input = new TextInput('', DEFAULTS)
    expect(input.length).toBe(0)
    expect(input.pos).toBe(0)
    expect(input.completed).toBe(true)
    expect(() => input.onInput(100, 'appendChar', cp('a'), 100)).toThrow()
    const stats = makeStats(input.steps)
    expect(stats).toMatchObject({ time: 0, speed: 0, length: 0, errors: 0, accuracy: 0 })
    expect(stats.histogram.complexity).toBe(0)
  })

  test('advances to completion with exact steps, chars and stats (T2)', () => {
    const input = new TextInput('abcd', DEFAULTS)
    const expected = ['a', 'b', 'c', 'd']
    const feedbacks = expected.map((char, index) =>
      input.onInput(100 + index * 100, 'appendChar', cp(char), 101 + index),
    )
    expect(feedbacks).toEqual([
      Feedback.Succeeded,
      Feedback.Succeeded,
      Feedback.Succeeded,
      Feedback.Succeeded,
    ])
    expect(input.steps).toEqual([
      { timeStamp: 100, codePoint: cp('a'), timeToType: 101, typo: false },
      { timeStamp: 200, codePoint: cp('b'), timeToType: 102, typo: false },
      { timeStamp: 300, codePoint: cp('c'), timeToType: 103, typo: false },
      { timeStamp: 400, codePoint: cp('d'), timeToType: 104, typo: false },
    ])
    expect(input.chars.map((char) => char.codePoint)).toEqual(expected.map(cp))
    expect(input.chars.every((char) => char.attrs === Attr.Hit)).toBe(true)
    expect(input.pos).toBe(4)
    expect(input.completed).toBe(true)
    const stats = makeStats(input.steps)
    expect(stats).toMatchObject({ time: 300, speed: 800, length: 4, errors: 0, accuracy: 1 })
    expect([...stats.histogram]).toEqual([
      { codePoint: cp('b'), hitCount: 1, missCount: 0, timeToType: 102 },
      { codePoint: cp('c'), hitCount: 1, missCount: 0, timeToType: 103 },
      { codePoint: cp('d'), hitCount: 1, missCount: 0, timeToType: 104 },
    ])
  })

  test('limits garbage to ten characters (T3)', () => {
    const input = new TextInput('abc', {
      stopOnError: false,
      forgiveErrors: false,
      spaceSkipsWords: true,
    })
    for (let i = 0; i < 100; i++) {
      expect(input.onInput(i * 100, 'appendChar', cp('x'), 100)).toBe(Feedback.Failed)
    }
    expect(input.pos).toBe(0)
    expect(input.steps).toEqual([])
    expect(input.chars.map((char) => char.codePoint)).toEqual([
      ...Array(10).fill(cp('x')),
      cp('a'),
      cp('b'),
      cp('c'),
    ])
    expect(input.chars.map((char) => char.attrs)).toEqual([
      ...Array(10).fill(Attr.Garbage),
      Attr.Cursor,
      Attr.Normal,
      Attr.Normal,
    ])
  })

  test('backspace sets a typo even without garbage (T4)', () => {
    const input = new TextInput('abc', {
      stopOnError: false,
      forgiveErrors: false,
      spaceSkipsWords: false,
    })
    expect(input.onInput(100, 'appendChar', cp('x'), 100)).toBe(Feedback.Failed)
    expect(input.onInput(200, 'clearChar', 0, 100)).toBe(Feedback.Succeeded)
    expect(input.hasTypo).toBe(true)
    expect(input.onInput(300, 'clearChar', 0, 100)).toBe(Feedback.Succeeded)
    expect(input.steps).toEqual([])
    expect(input.onInput(400, 'appendChar', cp('a'), 101)).toBe(Feedback.Recovered)
    expect(input.steps).toEqual([
      { timeStamp: 400, codePoint: cp('a'), timeToType: 101, typo: true },
    ])
    expect(input.chars.map((char) => [char.attrs, char.codePoint])).toEqual([
      [Attr.Miss, cp('a')],
      [Attr.Cursor, cp('b')],
      [Attr.Normal, cp('c')],
    ])

    const middle = new TextInput('abc', {
      stopOnError: false,
      forgiveErrors: false,
      spaceSkipsWords: false,
    })
    expect(middle.onInput(100, 'appendChar', cp('a'), 101)).toBe(Feedback.Succeeded)
    expect(middle.onInput(200, 'appendChar', cp('x'), 100)).toBe(Feedback.Failed)
    expect(middle.onInput(300, 'clearChar', 0, 100)).toBe(Feedback.Succeeded)
    expect(middle.onInput(500, 'appendChar', cp('b'), 102)).toBe(Feedback.Recovered)
    expect(middle.steps).toEqual([
      { timeStamp: 100, codePoint: cp('a'), timeToType: 101, typo: false },
      { timeStamp: 500, codePoint: cp('b'), timeToType: 102, typo: true },
    ])
  })

  test('clearWord removes garbage and the current word (T5)', () => {
    const input = new TextInput('ab cd', {
      stopOnError: false,
      forgiveErrors: false,
      spaceSkipsWords: false,
    })
    expect(input.onInput(100, 'appendChar', cp('a'), 100)).toBe(Feedback.Succeeded)
    expect(input.onInput(200, 'appendChar', cp('b'), 100)).toBe(Feedback.Succeeded)
    expect(input.onInput(300, 'appendChar', cp(' '), 100)).toBe(Feedback.Succeeded)
    expect(input.onInput(400, 'appendChar', cp('c'), 100)).toBe(Feedback.Succeeded)
    expect(input.onInput(500, 'appendChar', cp('x'), 100)).toBe(Feedback.Failed)
    expect(input.onInput(600, 'clearWord', 0, 100)).toBe(Feedback.Succeeded)
    expect(input.steps.map((step) => step.codePoint)).toEqual([cp('a'), cp('b'), cp(' ')])
    expect(input.pos).toBe(3)
    expect(input.chars.some((char) => char.attrs === Attr.Garbage)).toBe(false)
    expect(input.onInput(700, 'appendChar', cp('c'), 101)).toBe(Feedback.Recovered)
    expect(input.steps.map((step) => [step.codePoint, step.typo])).toEqual([
      [cp('a'), false],
      [cp('b'), false],
      [cp(' '), false],
      [cp('c'), true],
    ])

    const start = new TextInput('abc', {
      stopOnError: false,
      forgiveErrors: false,
      spaceSkipsWords: false,
    })
    expect(start.onInput(100, 'clearWord', 0, 100)).toBe(Feedback.Succeeded)
    expect(start.steps).toEqual([])
    expect(start.hasTypo).toBe(true)
    expect(start.onInput(200, 'appendChar', cp('a'), 101)).toBe(Feedback.Recovered)
    expect(start.steps.map((step) => step.typo)).toEqual([true])
  })

  test('normalizes typographic characters like keybr replaceMap (T6)', () => {
    const strict: InputSettings = {
      stopOnError: true,
      forgiveErrors: false,
      spaceSkipsWords: false,
    }
    const pairs: [string, string][] = [
      ['‘’', "''"],
      ['‘’', '‘’'],
      ['“”', '""'],
      ['“”', '“”'],
      ['«»', '""'],
      ['«»', '«»'],
      ['¿?¡!', '??!!'],
      ['¿?¡!', '¿?¡!'],
    ]
    for (const [text, typed] of pairs) {
      const input = new TextInput(text, strict)
      expect(type(input, typed)).toEqual(
        Array.from({ length: text.length }, () => Feedback.Succeeded),
      )
      expect(input.completed).toBe(true)
    }
    expect(replace(0x00a1)).toBe(0x0021)
    expect(replace(0x00bf)).toBe(0x003f)
    for (const quote of [0x00ab, 0x00bb, 0x201c, 0x201d, 0x201e, 0x201f, 0x2039, 0x203a]) {
      expect(replace(quote)).toBe(0x0022)
    }
    for (const quote of [0x2018, 0x2019]) {
      expect(replace(quote)).toBe(0x0027)
    }
    for (const dash of [0x2010, 0x2011, 0x2012, 0x2013, 0x2014]) {
      expect(replace(dash)).toBe(0x002d)
    }
    expect(replace(0x0041)).toBeNull()
  })

  test('handles whitespace and emoji by code points (T7)', () => {
    const spaces = new TextInput('a  ', DEFAULTS)
    expect(spaces.onInput(100, 'appendChar', cp('a'), 100)).toBe(Feedback.Succeeded)
    expect(spaces.onInput(200, 'appendChar', 0x20, 100)).toBe(Feedback.Succeeded)
    expect(spaces.onInput(300, 'appendChar', 0x20, 100)).toBe(Feedback.Succeeded)
    expect(spaces.pos).toBe(3)
    expect(spaces.completed).toBe(true)
    expect(spaces.steps).toHaveLength(3)

    const emoji = new TextInput('🍬🍭', DEFAULTS)
    expect(emoji.length).toBe(2)
    expect(emoji.onInput(100, 'appendChar', 0x1f36c, 100)).toBe(Feedback.Succeeded)
    expect(emoji.onInput(200, 'appendChar', 0x1f36d, 100)).toBe(Feedback.Succeeded)
    expect(emoji.pos).toBe(2)
    expect(emoji.completed).toBe(true)
    expect(emoji.chars.map((char) => char.codePoint)).toEqual([0x1f36c, 0x1f36d])
    expect(emoji.chars.every((char) => char.attrs === Attr.Hit)).toBe(true)
  })

  test('covers space edge cases (T8)', () => {
    const skip: InputSettings = {
      stopOnError: true,
      forgiveErrors: true,
      spaceSkipsWords: true,
    }
    const atStart = new TextInput('abc', skip)
    expect(atStart.onInput(100, 'appendChar', 0x20, 100)).toBe(Feedback.Succeeded)
    expect(atStart.pos).toBe(0)
    expect(atStart.steps).toEqual([])

    const wordStart = new TextInput('x abc', skip)
    expect(wordStart.onInput(100, 'appendChar', cp('x'), 100)).toBe(Feedback.Succeeded)
    expect(wordStart.onInput(200, 'appendChar', 0x20, 100)).toBe(Feedback.Succeeded)
    expect(wordStart.onInput(300, 'appendChar', 0x20, 100)).toBe(Feedback.Succeeded)
    expect(wordStart.pos).toBe(2)
    expect(wordStart.steps.map((step) => step.codePoint)).toEqual([cp('x'), 0x20])

    const afterTypo = new TextInput('abc', skip)
    expect(afterTypo.onInput(100, 'appendChar', cp('x'), 100)).toBe(Feedback.Failed)
    expect(afterTypo.onInput(200, 'appendChar', 0x20, 100)).toBe(Feedback.Recovered)
    expect(afterTypo.steps).toEqual([
      { timeStamp: 200, codePoint: cp('a'), timeToType: 0, typo: true },
      { timeStamp: 200, codePoint: cp('b'), timeToType: 0, typo: true },
      { timeStamp: 200, codePoint: cp('c'), timeToType: 0, typo: true },
    ])
    expect(afterTypo.completed).toBe(true)

    const middle = new TextInput('x abc', skip)
    expect(middle.onInput(100, 'appendChar', cp('x'), 100)).toBe(Feedback.Succeeded)
    expect(middle.onInput(200, 'appendChar', 0x20, 100)).toBe(Feedback.Succeeded)
    expect(middle.onInput(300, 'appendChar', cp('a'), 100)).toBe(Feedback.Succeeded)
    expect(middle.onInput(400, 'appendChar', 0x20, 100)).toBe(Feedback.Recovered)
    expect(middle.steps.map((step) => [step.codePoint, step.timeStamp, step.timeToType, step.typo])).toEqual([
      [cp('x'), 100, 100, false],
      [0x20, 200, 100, false],
      [cp('a'), 300, 100, false],
      [cp('b'), 400, 0, true],
      [cp('c'), 400, 0, true],
    ])
    expect(middle.completed).toBe(true)

    const garbage = new TextInput('abc', {
      stopOnError: false,
      forgiveErrors: false,
      spaceSkipsWords: false,
    })
    expect(garbage.onInput(100, 'appendChar', cp('x'), 100)).toBe(Feedback.Failed)
    expect(garbage.onInput(200, 'appendChar', 0x20, 100)).toBe(Feedback.Failed)
    expect(
      garbage.chars
        .filter((char) => char.attrs === Attr.Garbage)
        .map((char) => char.codePoint),
    ).toEqual([cp('x'), 0x20])
    expect(garbage.onInput(300, 'clearChar', 0, 100)).toBe(Feedback.Succeeded)
    expect(garbage.onInput(400, 'clearChar', 0, 100)).toBe(Feedback.Succeeded)
    expect(garbage.chars.some((char) => char.attrs === Attr.Garbage)).toBe(false)
    expect(garbage.onInput(500, 'appendChar', cp('a'), 101)).toBe(Feedback.Recovered)
    expect(garbage.steps).toEqual([
      { timeStamp: 500, codePoint: cp('a'), timeToType: 101, typo: true },
    ])
  })

  test('supports reset, onStep and remaining (T9)', () => {
    const seen: Step[] = []
    const input = new TextInput('ab c', DEFAULTS, (step) => seen.push(step))
    expect(input.remaining.map((char) => char.codePoint)).toEqual(['a', 'b', ' ', 'c'].map(cp))
    expect(input.onInput(100, 'appendChar', cp('a'), 101)).toBe(Feedback.Succeeded)
    expect(seen).toHaveLength(1)
    expect(input.remaining.map((char) => char.codePoint)).toEqual(['b', ' ', 'c'].map(cp))
    expect(input.onInput(200, 'appendChar', cp('x'), 100)).toBe(Feedback.Failed)
    expect(seen).toHaveLength(1)
    expect(input.onInput(300, 'appendChar', cp('b'), 102)).toBe(Feedback.Recovered)
    expect(seen).toEqual([
      { timeStamp: 100, codePoint: cp('a'), timeToType: 101, typo: false },
      { timeStamp: 300, codePoint: cp('b'), timeToType: 102, typo: true },
    ])
    expect(input.remaining.map((char) => char.codePoint)).toEqual([' ', 'c'].map(cp))
    input.reset()
    expect(input.pos).toBe(0)
    expect(input.steps).toEqual([])
    expect(input.hasTypo).toBe(false)
    expect(input.chars[0]).toEqual({ codePoint: cp('a'), attrs: Attr.Cursor })
    expect(input.remaining.map((char) => char.codePoint)).toEqual(['a', 'b', ' ', 'c'].map(cp))
    expect(input.remaining.every((char) => char.attrs === Attr.Normal)).toBe(true)
    expect(seen).toHaveLength(2)
  })

  test('applies input settings to a running lesson (E9)', () => {
    const input = new TextInput('abc', {
      stopOnError: false,
      forgiveErrors: false,
      spaceSkipsWords: false,
    })
    expect(input.onInput(100, 'appendChar', cp('a'), 100)).toBe(Feedback.Succeeded)
    expect(input.onInput(200, 'appendChar', cp('x'), 100)).toBe(Feedback.Failed)
    expect(input.chars.some((char) => char.attrs === Attr.Garbage)).toBe(true)
    input.applySettings({ stopOnError: true, forgiveErrors: false, spaceSkipsWords: false })
    expect(input.stopOnError).toBe(true)
    expect(input.chars.some((char) => char.attrs === Attr.Garbage)).toBe(false)
    input.applySettings({ stopOnError: true, forgiveErrors: false, spaceSkipsWords: true })
    expect(input.spaceSkipsWords).toBe(true)
    expect(input.onInput(300, 'appendChar', 0x20, 0)).toBe(Feedback.Recovered)
    expect(input.pos).toBe(3)
    expect(input.completed).toBe(true)
  })
})
