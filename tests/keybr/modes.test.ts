import { describe, expect, test } from 'bun:test'
import {
  CUSTOM_TEXT_EMPTY_ERROR,
  CUSTOM_TEXT_TOO_LONG_ERROR,
  CUSTOM_TEXT_UNUSABLE_ERROR,
  CustomTextLesson,
  DE_LANGUAGE,
  Feedback,
  GuidedLesson,
  LCG,
  NumbersLesson,
  Result,
  TextInput,
  analyzeCustomText,
  buildCustomWordList,
  durationCharacterTarget,
  expand,
  filterText,
  generateLessonText,
  makeKeyStatsMap,
  makeSettings,
  makeStats,
  type KeybrSettings,
} from '../../src/lib/keybr'
import {
  createProgress,
  parseProgress,
  prepareLesson,
  updateSettings,
} from '../../src/lib/keybrProgress'
import {
  ProgressImportError,
  parseImport,
  serializeProgressExport,
} from '../../src/lib/progressStore'

const cp = (char: string) => char.codePointAt(0)!

function codePointSet(text: string): Set<number> {
  return new Set(Array.from(text, cp))
}

function customKeys(lesson: CustomTextLesson) {
  return lesson.update(makeKeyStatsMap(lesson.letters, []))
}

function importError(raw: string): ProgressImportError {
  try {
    parseImport(raw)
  } catch (error) {
    expect(error).toBeInstanceOf(ProgressImportError)
    return error as ProgressImportError
  }
  throw new Error('Import unexpectedly succeeded')
}

describe('new settings and validation', () => {
  test('defaults and bounds cover the listed keybr options plus the new modes', () => {
    const defaults = makeSettings()
    expect(defaults).toMatchObject({
      targetSpeed: 175,
      alphabetSize: 0,
      naturalWords: true,
      keyboardOrder: false,
      capitals: 0,
      punctuators: 0,
      repeatWords: 1,
      length: 0,
      stopOnError: true,
      forgiveErrors: true,
      spaceSkipsWords: false,
      recoverKeys: false,
      numbersBenford: true,
      lessonMode: 'adaptive',
      durationSeconds: 30,
      wordCount: 25,
      characterCount: 100,
      customText: '',
      customLettersOnly: true,
      customLowercase: true,
      customRandomize: false,
    })

    const clamped = makeSettings({
      durationSeconds: 29.6,
      wordCount: 999,
      characterCount: 0,
      lessonMode: 'duration',
      customText: 'a'.repeat(12_000),
      customLowercase: false,
      customRandomize: true,
    })
    expect(clamped).toMatchObject({
      lessonMode: 'duration',
      durationSeconds: 30,
      wordCount: 200,
      characterCount: 20,
      customLowercase: false,
      customRandomize: true,
    })
    expect(clamped.customText).toHaveLength(10_000)
    expect(makeSettings({ durationSeconds: 1 }).durationSeconds).toBe(5)
    expect(makeSettings({ durationSeconds: 999 }).durationSeconds).toBe(300)
    expect(makeSettings({ wordCount: 0 }).wordCount).toBe(5)
    expect(makeSettings({ characterCount: 9999 }).characterCount).toBe(1000)
    expect(makeSettings({ characterCount: 100.5 }).characterCount).toBe(101)
    expect(
      makeSettings({
        durationSeconds: Number.NaN,
        wordCount: Number.NaN,
        characterCount: Number.NaN,
      }),
    ).toMatchObject({ durationSeconds: 30, wordCount: 25, characterCount: 100 })
    expect(
      makeSettings({
        lessonMode: 'erfunden' as never,
        customText: 42 as unknown as string,
      }),
    ).toMatchObject({ lessonMode: 'adaptive', customText: '' })
  })
})

describe('custom text filtering (filterText and CustomTextLesson)', () => {
  const ALLOWED = codePointSet(
    "abcdefghijklmnopqrstuvwxyzäöüß .,!?\"'()-:;0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  )

  test('filters whitespace, expands accents/ligatures, replaces typography and drops emoji', () => {
    expect(filterText('  Hallo,\nWelt!  ', ALLOWED)).toBe('Hallo, Welt!')
    expect(filterText('Café déjà-vu', ALLOWED)).toBe('Cafe deja-vu')
    expect(filterText('Straße æther', ALLOWED)).toBe('Straße aether')
    expect(filterText('a\u0301b', ALLOWED)).toBe('ab')
    expect(filterText('a😀b', ALLOWED)).toBe('a b')
    expect(filterText('„Zitat“ – Test…', ALLOWED)).toBe('"Zitat" - Test')
    expect(filterText('---', codePointSet('abc'))).toBe('')
    expect(expand(cp('é'))).toEqual([cp('e')])
    expect(expand(cp('æ'))).toEqual([cp('a'), cp('e')])
    expect(expand(cp('a'))).toBeNull()
  })

  test('buildCustomWordList respects lettersOnly, lowercase and German language methods', () => {
    expect(DE_LANGUAGE.lowerCase('ÜBUNG Straße')).toBe('übung straße')
    expect(DE_LANGUAGE.includes(cp('é'))).toBe(true)
    expect(DE_LANGUAGE.includes(cp('1'))).toBe(false)
    expect(DE_LANGUAGE.test('straße')).toBe(true)
    expect(DE_LANGUAGE.test('straße!')).toBe(false)

    expect(
      buildCustomWordList(
        makeSettings({
          customText: 'Hallo, Welt! 123\nCafé',
          customLettersOnly: true,
          customLowercase: true,
        }),
      ),
    ).toEqual(['hallo', 'welt', 'cafe'])

    expect(
      buildCustomWordList(
        makeSettings({
          customText: 'Hallo, Welt. 123',
          customLettersOnly: false,
          customLowercase: false,
        }),
      ),
    ).toEqual(['Hallo,', 'Welt.', '123'])
  })

  test('analyzeCustomText validates empty, too long and unusable drafts and counts words', () => {
    expect(analyzeCustomText(makeSettings({ customText: '' })).error).toBe(
      CUSTOM_TEXT_EMPTY_ERROR,
    )
    expect(analyzeCustomText(makeSettings({ customText: '  \n  ' })).error).toBe(
      CUSTOM_TEXT_EMPTY_ERROR,
    )
    expect(analyzeCustomText(makeSettings({ customText: '!!! ???' })).error).toBe(
      CUSTOM_TEXT_UNUSABLE_ERROR,
    )
    const tooLong: KeybrSettings = {
      ...makeSettings(),
      customText: 'a'.repeat(10_001),
    }
    expect(analyzeCustomText(tooLong).error).toBe(CUSTOM_TEXT_TOO_LONG_ERROR)

    const ok = analyzeCustomText(
      makeSettings({
        customText: 'Hallo Welt, wie geht es?',
        customLettersOnly: false,
        customLowercase: true,
      }),
    )
    expect(ok.error).toBeNull()
    expect(ok.wordCount).toBe(5)
    expect(ok.text).toBe('hallo welt, wie geht es?')
    expect(ok.charCount).toBe(ok.text.length)
  })

  test('CustomTextLesson includes all letters, preserves sequence and limits repeats to 1', () => {
    const settings = makeSettings({
      customText: 'Abc def ghi',
      customLettersOnly: true,
      customLowercase: false,
      repeatWords: 5,
    })
    const lesson = new CustomTextLesson(settings)
    expect(lesson.wordList).toEqual(['Abc', 'def', 'ghi'])
    const keys = customKeys(lesson)
    expect(keys.findFocusedKey()).toBeNull()
    expect(keys.findIncludedKeys()).toHaveLength(30)
    const text = lesson.generate(keys, LCG(1))
    expect(text.length).toBeGreaterThanOrEqual(100)
    expect(text.length).toBeLessThanOrEqual(210)
    const words = text.split(' ')
    expect(words.slice(0, 4)).toEqual(['Abc', 'def', 'ghi', 'Abc'])
    expect(words.every((word) => ['Abc', 'def', 'ghi'].includes(word))).toBe(true)
  })

  test('custom text lowercase and randomize with a deterministic seed avoids repeats', () => {
    const lowercaseLesson = new CustomTextLesson(
      makeSettings({
        customText: 'Übung Straße',
        customLowercase: true,
        customLettersOnly: false,
      }),
    )
    expect(lowercaseLesson.wordList).toEqual(['übung', 'straße'])

    const randomSettings = makeSettings({
      customText: 'alpha beta gamma delta',
      customLowercase: true,
      customRandomize: true,
    })
    const first = new CustomTextLesson(randomSettings)
    const second = new CustomTextLesson(randomSettings)
    const textA = first.generate(customKeys(first), LCG(7))
    const textB = second.generate(customKeys(second), LCG(7))
    expect(textA).toBe(textB)
    expect(textA.length).toBeGreaterThanOrEqual(100)
    const words = textA.split(' ')
    expect(words.every((word) => ['alpha', 'beta', 'gamma', 'delta'].includes(word))).toBe(true)
    for (let i = 1; i < words.length; i++) {
      expect(words[i]).not.toBe(words[i - 1])
    }
  })

  test('empty custom text still generates a safe placeholder fragment', () => {
    const lesson = new CustomTextLesson(makeSettings({ customText: '' }))
    const text = lesson.generate(customKeys(lesson), LCG(1))
    expect(text.length).toBeGreaterThanOrEqual(100)
    expect(/^\?+$/.test(text.replaceAll(' ', ''))).toBe(true)
  })
})

describe('lesson modes on the keybr engine', () => {
  test('prepareLesson chooses the engine by mode and caches per settings', () => {
    const adaptive = prepareLesson(createProgress())
    expect(adaptive.lesson).toBeInstanceOf(GuidedLesson)
    expect(adaptive.lessonKeys.findFocusedKey()).not.toBeNull()

    const numbersSettings = makeSettings({ lessonMode: 'numbers' })
    const numbers = prepareLesson(createProgress(numbersSettings))
    expect(numbers.lesson).toBeInstanceOf(NumbersLesson)
    expect(prepareLesson(createProgress(numbersSettings)).lesson).toBe(numbers.lesson)
    expect(
      numbers.lessonKeys
        .findIncludedKeys()
        .map(({ letter }) => String.fromCodePoint(letter.codePoint))
        .join(''),
    ).toBe('0123456789')
    expect(numbers.lessonKeys.findFocusedKey()).toBeNull()

    const customSettings = makeSettings({
      lessonMode: 'custom',
      customText: 'Hallo Welt',
      customLowercase: true,
    })
    const custom = prepareLesson(createProgress(customSettings))
    expect(custom.lesson).toBeInstanceOf(CustomTextLesson)
    expect(prepareLesson(createProgress(customSettings)).lesson).toBe(custom.lesson)
    expect(custom.lessonKeys.findFocusedKey()).toBeNull()
    expect(custom.lessonKeys.findIncludedKeys()).toHaveLength(30)
    expect(
      prepareLesson(
        updateSettings(createProgress(customSettings), { customText: 'Anderer Text' }),
      ).lesson,
    ).not.toBe(custom.lesson)
  })

  test('adaptive mode uses the guided generator unchanged', () => {
    const settings = makeSettings()
    const prepared = prepareLesson(createProgress(settings))
    const expected = prepared.lesson.generate(prepared.lessonKeys, LCG(321))
    const actual = generateLessonText(prepared.lesson, prepared.lessonKeys, settings, LCG(321))
    expect(actual).toBe(expected)
  })

  test('word-count mode generates exactly the selected number of guided words', () => {
    const settings = makeSettings({ lessonMode: 'words', wordCount: 12 })
    const prepared = prepareLesson(createProgress(settings))
    expect(prepared.lesson).toBeInstanceOf(GuidedLesson)
    const text = generateLessonText(prepared.lesson, prepared.lessonKeys, settings, LCG(3))
    const words = text.split(' ')
    expect(words).toHaveLength(12)
    const focus = prepared.lessonKeys.findFocusedKey()
    expect(focus).not.toBeNull()
    const focusChar = String.fromCodePoint(focus!.letter.codePoint).toLowerCase()
    expect(words.every((word) => word.toLowerCase().includes(focusChar))).toBe(true)
  })

  test('character-count mode cuts the guided text to the selected length', () => {
    const settings = makeSettings({ lessonMode: 'characters', characterCount: 47 })
    const prepared = prepareLesson(createProgress(settings))
    const text = generateLessonText(prepared.lesson, prepared.lessonKeys, settings, LCG(5))
    const length = Array.from(text).length
    expect(length).toBeLessThanOrEqual(47)
    expect(length).toBeGreaterThanOrEqual(40)
    expect(text.startsWith(' ')).toBe(false)
    expect(text.endsWith(' ')).toBe(false)
  })

  test('duration mode generates a buffer for 150 WPM and grows with the duration', () => {
    const settings15 = makeSettings({ lessonMode: 'duration', durationSeconds: 15 })
    const prepared15 = prepareLesson(createProgress(settings15))
    const text15 = generateLessonText(
      prepared15.lesson,
      prepared15.lessonKeys,
      settings15,
      LCG(9),
    )
    expect(Array.from(text15).length).toBeGreaterThanOrEqual(durationCharacterTarget(15))
    expect(durationCharacterTarget(15)).toBeGreaterThan(250)

    const settings60 = makeSettings({ lessonMode: 'duration', durationSeconds: 60 })
    const prepared60 = prepareLesson(createProgress(settings60))
    const text60 = generateLessonText(
      prepared60.lesson,
      prepared60.lessonKeys,
      settings60,
      LCG(9),
    )
    expect(Array.from(text60).length).toBeGreaterThan(Array.from(text15).length)
  })

  test('numbers mode generates digits through NumbersLesson', () => {
    const settings = makeSettings({ lessonMode: 'numbers' })
    const prepared = prepareLesson(createProgress(settings))
    expect(prepared.lesson).toBeInstanceOf(NumbersLesson)
    const text = generateLessonText(prepared.lesson, prepared.lessonKeys, settings, LCG(123))
    expect(text).toMatch(/^[0-9]+(?: [0-9]+)*$/)
    expect(text.split(' ').length).toBeGreaterThanOrEqual(10)
  })

  test('custom mode uses the custom lesson and can return to adaptive', () => {
    const settings = makeSettings({
      lessonMode: 'custom',
      customText: 'Hallo Welt',
      customLowercase: true,
      customLettersOnly: true,
    })
    const prepared = prepareLesson(createProgress(settings))
    expect(prepared.lesson).toBeInstanceOf(CustomTextLesson)
    const text = generateLessonText(prepared.lesson, prepared.lessonKeys, settings, LCG(11))
    expect(text.length).toBeGreaterThanOrEqual(100)
    const words = text.split(' ')
    expect(words.every((word) => word === 'hallo' || word === 'welt')).toBe(true)
    expect(new Set(words)).toEqual(new Set(['hallo', 'welt']))

    const adaptive = updateSettings(createProgress(settings), { lessonMode: 'adaptive' })
    const returned = prepareLesson(adaptive)
    expect(returned.lesson).toBeInstanceOf(GuidedLesson)
    expect(returned.lessonKeys.findFocusedKey()).not.toBeNull()
  })
})

describe('persistence and import validation for the new settings', () => {
  test('new settings survive storage, export and import; old data gets defaults', () => {
    const current = createProgress({
      lessonMode: 'custom',
      durationSeconds: 45,
      wordCount: 50,
      characterCount: 250,
      customText: 'Hallo Welt',
      customLettersOnly: false,
      customLowercase: false,
      customRandomize: true,
      numbersBenford: false,
    })
    expect(parseProgress(JSON.stringify(current))).toEqual(current)
    const exported = JSON.parse(serializeProgressExport(current, new Date('2026-12-21T12:00:00Z')))
    expect(exported.settings).toEqual(current.settings)
    expect(parseImport(JSON.stringify(exported)).settings).toEqual(current.settings)

    expect(parseProgress(JSON.stringify({ version: 2, settings: { targetSpeed: 250 } })).settings).toEqual(
      makeSettings({ targetSpeed: 250 }),
    )
    expect(
      parseImport(JSON.stringify({ version: 1, settings: { durationSeconds: 60 } })).settings,
    ).toEqual(makeSettings({ durationSeconds: 60 }))

    const repaired = parseProgress(
      JSON.stringify({
        version: 2,
        settings: {
          lessonMode: 'unbekannt',
          durationSeconds: -5,
          wordCount: 'viele',
          characterCount: null,
          customText: 42,
          customLowercase: 'nein',
          customRandomize: 1,
        },
      }),
    )
    expect(repaired.settings).toEqual(makeSettings())
  })

  test('invalid new settings are rejected on import with readable messages', () => {
    expect(
      importError(JSON.stringify({ version: 2, settings: { lessonMode: 'erfunden' } })).message,
    ).toContain('lessonMode')
    expect(
      importError(JSON.stringify({ version: 2, settings: { durationSeconds: 30.5 } })).message,
    ).toContain('durationSeconds')
    expect(
      importError(JSON.stringify({ version: 2, settings: { wordCount: 'viele' } })).message,
    ).toContain('wordCount')
    expect(
      importError(JSON.stringify({ version: 2, settings: { characterCount: 50.5 } })).message,
    ).toContain('characterCount')
    expect(
      importError(JSON.stringify({ version: 2, settings: { customText: 42 } })).message,
    ).toContain('customText')
    expect(
      importError(
        JSON.stringify({ version: 2, settings: { customText: 'a'.repeat(10_001) } }),
      ).message,
    ).toContain('customText')
    expect(
      importError(JSON.stringify({ version: 2, settings: { customLettersOnly: 'ja' } })).message,
    ).toContain('customLettersOnly')
  })
})

describe('custom text with TextInput and lesson results', () => {
  test('uppercase, punctuation and error correction work and produce a valid result', () => {
    const input = new TextInput('Hallo, Welt!', {
      stopOnError: true,
      forgiveErrors: true,
      spaceSkipsWords: false,
    })
    expect(input.onInput(100, 'appendChar', cp('H'), 100)).toBe(Feedback.Succeeded)
    expect(input.onInput(250, 'appendChar', cp('x'), 100)).toBe(Feedback.Failed)
    expect(input.pos).toBe(1)
    expect(input.onInput(400, 'appendChar', cp('a'), 200)).toBe(Feedback.Recovered)
    expect(input.pos).toBe(2)
    const remaining = 'llo, Welt!'
    for (let i = 0; i < remaining.length; i++) {
      const timeStamp = 650 + i * 250
      expect(input.onInput(timeStamp, 'appendChar', cp(remaining[i]), 250)).not.toBe(
        Feedback.Failed,
      )
    }
    expect(input.completed).toBe(true)
    expect(input.pos).toBe(12)
    const stats = makeStats(input.steps)
    expect(stats.length).toBe(12)
    const result = Result.fromStats(1000, stats)
    expect(result.validate()).toBe(true)
  })
})
