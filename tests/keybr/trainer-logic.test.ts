import { describe, expect, test } from 'bun:test'
import { charAtCodePoint, isRepeatEvent, lessonTransition } from '../../src/lib/trainerLogic'

describe('trainer flow helpers', () => {
  test('ignores auto-repeat key events (E1)', () => {
    expect(isRepeatEvent({ repeat: true })).toBe(true)
    expect(isRepeatEvent({ repeat: false })).toBe(false)
  })

  test('finish keeps the result and counts, skip hides it and counts, restart hides it without counting (E8)', () => {
    expect(lessonTransition(3, 'finish')).toEqual({ sessionNumber: 4, clearOutcome: false })
    expect(lessonTransition(3, 'skip')).toEqual({ sessionNumber: 4, clearOutcome: true })
    expect(lessonTransition(3, 'restart')).toEqual({ sessionNumber: 3, clearOutcome: true })
    expect(lessonTransition(3, 'finish', true)).toEqual({ sessionNumber: 4, clearOutcome: false })
  })

  test('start on an untouched lesson keeps its number, a touched lesson counts, reset starts at 1', () => {
    expect(lessonTransition(1, 'start', false)).toEqual({ sessionNumber: 1, clearOutcome: true })
    expect(lessonTransition(1, 'start', true)).toEqual({ sessionNumber: 2, clearOutcome: true })
    expect(lessonTransition(4, 'reset')).toEqual({ sessionNumber: 1, clearOutcome: true })
  })

  test('reads characters by code point, not UTF-16 units (E10)', () => {
    const text = '🍬a'
    expect(text.length).toBe(3)
    expect(charAtCodePoint(text, 0)).toBe('🍬')
    expect(charAtCodePoint(text, 1)).toBe('a')
    expect(charAtCodePoint(text, 2)).toBeUndefined()
  })
})
