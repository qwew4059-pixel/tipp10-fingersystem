import { Attr, TextInput, type KeybrSettings, type LessonKeys } from '../../lib/keybr'
import type { FocusState } from './types'

export function makeTextInput(text: string, settings: KeybrSettings): TextInput {
  return new TextInput(text, {
    stopOnError: settings.stopOnError,
    forgiveErrors: settings.forgiveErrors,
    spaceSkipsWords: settings.spaceSkipsWords,
  })
}

export function makeFocus(lessonKeys: LessonKeys): FocusState {
  const focus = lessonKeys.findFocusedKey()
  return focus
    ? { label: focus.letter.label, char: String.fromCodePoint(focus.letter.codePoint) }
    : null
}

export function visibleGarbageCount(input: TextInput): number {
  let count = 0
  for (const char of input.chars) {
    if (char.attrs === Attr.Garbage) count += 1
  }
  return count
}

export function isTouchedInput(input: TextInput | null): boolean {
  if (!input) return false
  return (
    input.pos > 0 ||
    input.steps.length > 0 ||
    input.hasTypo ||
    input.chars.some((char) => char.attrs === Attr.Garbage)
  )
}

export function isTextEntryTarget(target: HTMLElement | null): boolean {
  if (!target) return false
  if (target.isContentEditable) return true
  if (target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return true
  if (target.tagName === 'INPUT') {
    const type = (target as HTMLInputElement).type
    return type !== 'range' && type !== 'checkbox' && type !== 'radio'
  }
  return false
}

export function modifierHint(shift: boolean, altGr: boolean): string {
  if (shift && altGr) return 'Shift + AltGr halten'
  if (altGr) return 'AltGr halten'
  return 'Shift halten'
}
