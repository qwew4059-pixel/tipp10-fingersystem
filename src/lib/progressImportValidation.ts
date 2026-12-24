import { isKeyboardLayoutId } from './layouts'
import { CUSTOM_TEXT_MAX_LENGTH, LESSON_MODES, isCodeLanguage, isWordListId } from './keybr'

/** Error thrown for invalid imported profiles with a readable message. */
export class ProgressImportError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ProgressImportError'
  }
}

const NUMERIC_SETTING_KEYS = [
  'targetSpeed',
  'alphabetSize',
  'capitals',
  'punctuators',
  'repeatWords',
  'length',
] as const

const BOOLEAN_SETTING_KEYS = [
  'recoverKeys',
  'naturalWords',
  'keyboardOrder',
  'numbersBenford',
  'customLettersOnly',
  'customLowercase',
  'customRandomize',
  'stopOnError',
  'forgiveErrors',
  'spaceSkipsWords',
] as const

const INTEGER_SETTING_KEYS = [
  'dailyGoal',
  'durationSeconds',
  'wordCount',
  'characterCount',
] as const

function finiteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/** Strict type checks for imported settings; unknown keys stay ignored. */
export function validateImportSettings(value: Record<string, unknown>): void {
  for (const key of NUMERIC_SETTING_KEYS) {
    if (key in value && finiteNumber(value[key]) == null) {
      throw new ProgressImportError(
        `Die Einstellung „${key}“ in der Datei ist keine gültige Zahl.`,
      )
    }
  }
  for (const key of INTEGER_SETTING_KEYS) {
    if (key in value) {
      const number = finiteNumber(value[key])
      if (number == null || !Number.isInteger(number)) {
        throw new ProgressImportError(
          `Die Einstellung „${key}“ in der Datei ist keine gültige ganze Zahl.`,
        )
      }
    }
  }
  if (
    'lessonMode' in value &&
    !(
      typeof value.lessonMode === 'string' &&
      (LESSON_MODES as readonly string[]).includes(value.lessonMode)
    )
  ) {
    throw new ProgressImportError('Die Einstellung „lessonMode“ in der Datei ist ungültig.')
  }
  if ('keyboardLayout' in value && !isKeyboardLayoutId(value.keyboardLayout)) {
    throw new ProgressImportError(
      'Die Einstellung „keyboardLayout“ in der Datei ist ungültig.',
    )
  }
  if ('wordListId' in value && !isWordListId(value.wordListId)) {
    throw new ProgressImportError('Die Einstellung „wordListId“ in der Datei ist ungültig.')
  }
  if ('codeLanguage' in value && !isCodeLanguage(value.codeLanguage)) {
    throw new ProgressImportError('Die Einstellung „codeLanguage“ in der Datei ist ungültig.')
  }
  if ('customText' in value) {
    if (typeof value.customText !== 'string') {
      throw new ProgressImportError('Die Einstellung „customText“ in der Datei ist ungültig.')
    }
    if (value.customText.length > CUSTOM_TEXT_MAX_LENGTH) {
      throw new ProgressImportError(
        'Die Einstellung „customText“ in der Datei ist zu lang (höchstens 10.000 Zeichen).',
      )
    }
  }
  for (const key of BOOLEAN_SETTING_KEYS) {
    if (key in value && typeof value[key] !== 'boolean') {
      throw new ProgressImportError(`Die Einstellung „${key}“ in der Datei ist ungültig.`)
    }
  }
}
