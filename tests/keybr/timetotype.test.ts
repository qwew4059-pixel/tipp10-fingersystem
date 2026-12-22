import { describe, expect, test } from 'bun:test'
import { TimeToType } from '../../src/lib/keybr'

describe('time to type (keybr TimeToType)', () => {
  test('dead key timestamp and held modifiers (T38)', () => {
    const timeToType = new TimeToType()
    timeToType.add({ type: 'keydown', code: 'AltRight', key: 'AltGraph', timeStamp: 100 })
    timeToType.add({ type: 'keydown', code: 'Semicolon', key: 'Dead', timeStamp: 200 })
    timeToType.add({ type: 'keyup', code: 'Semicolon', key: 'Dead', timeStamp: 300 })
    timeToType.add({ type: 'keyup', code: 'AltRight', key: 'AltGraph', timeStamp: 400 })
    timeToType.add({ type: 'keydown', code: 'KeyA', key: 'a', timeStamp: 500 })
    expect(timeToType.measure({ timeStamp: 500 })).toBe(300)
  })

  test('shift halves the interval once and measure clears held modifiers', () => {
    const timeToType = new TimeToType()
    timeToType.add({ type: 'keydown', code: 'ShiftLeft', key: 'Shift', timeStamp: 100 })
    expect(timeToType.measure({ timeStamp: 400 })).toBe(200)
    expect(timeToType.measure({ timeStamp: 500 })).toBe(100)
    timeToType.add({ type: 'keyup', code: 'ShiftLeft', key: 'Shift', timeStamp: 600 })
    expect(timeToType.measure({ timeStamp: 700 })).toBe(200)
  })

  test('measures intervals between input events and resets on every measure', () => {
    const timeToType = new TimeToType()
    timeToType.add({ type: 'keydown', code: 'KeyA', key: 'a', timeStamp: 100 })
    expect(timeToType.measure({ timeStamp: 250 })).toBe(250)
    // Backspace or any other input calls measure too, so the next character
    // only counts the time since Backspace.
    timeToType.add({ type: 'keydown', code: 'Backspace', key: 'Backspace', timeStamp: 300 })
    expect(timeToType.measure({ timeStamp: 400 })).toBe(150)
    expect(timeToType.measure({ timeStamp: 500 })).toBe(100)
  })

  test('ignores incomplete events and non-modifier keydowns', () => {
    const timeToType = new TimeToType()
    timeToType.add({ type: 'keydown', code: '', key: 'Shift', timeStamp: 100 })
    timeToType.add({ type: 'keydown', code: 'ShiftLeft', key: '', timeStamp: 100 })
    timeToType.add({ type: 'keydown', code: 'KeyA', key: 'a', timeStamp: 100 })
    expect(timeToType.measure({ timeStamp: 300 })).toBe(300)
  })
})
