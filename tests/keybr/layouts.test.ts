import { describe, expect, test } from 'bun:test'
import {
  CHAPTERS,
  chapterStatus,
} from '../../src/lib/chapters'
import {
  CustomTextLesson,
  DE_ALPHABET,
  GuidedLesson,
  LCG,
  analyzeCustomText,
  buildCustomWordList,
  frequencyOrder,
  generateLessonText,
  germanCodePoints,
  germanModel,
  makeKeyStatsMap,
  makeSettings,
  type KeybrSettings,
} from '../../src/lib/keybr'
import {
  createProgress,
  parseProgress,
  prepareLesson,
  updateSettings,
} from '../../src/lib/keybrProgress'
import {
  DEFAULT_KEYBOARD_LAYOUT,
  FINGER_LABELS,
  FINGERS,
  KEYBOARD_LAYOUTS,
  KEYBOARD_LAYOUT_IDS,
  KEYBOARD_LAYOUT_LABELS,
  KEYBOARD_ROW_IDS,
  altGrNeeded,
  fingerForChar,
  getKeyboardLayout,
  isKeyboardLayoutId,
  keyForChar,
  layoutCodePoints,
  parseKeyboardLayout,
  shiftNeeded,
  type KeyboardLayoutId,
} from '../../src/lib/layouts'
import {
  ProgressImportError,
  parseImport,
  serializeProgressExport,
} from '../../src/lib/progressStore'

const cp = (char: string) => char.codePointAt(0)!

function importError(raw: string): ProgressImportError {
  try {
    parseImport(raw)
  } catch (error) {
    expect(error).toBeInstanceOf(ProgressImportError)
    return error as ProgressImportError
  }
  throw new Error('Import unexpectedly succeeded')
}

const EXPECTED_FINGERS: Readonly<Record<KeyboardLayoutId, Readonly<Record<string, number>>>> = {
  'de-qwertz': {
    q: 0,
    a: 0,
    y: 0,
    '<': 0,
    '^': 0,
    '°': 0,
    '1': 0,
    w: 1,
    s: 1,
    x: 1,
    '2': 1,
    e: 2,
    d: 2,
    c: 2,
    '3': 2,
    r: 3,
    t: 3,
    f: 3,
    g: 3,
    v: 3,
    b: 3,
    '4': 3,
    '5': 3,
    z: 4,
    u: 4,
    h: 4,
    j: 4,
    n: 4,
    m: 4,
    '6': 4,
    '7': 4,
    i: 5,
    k: 5,
    ',': 5,
    '8': 5,
    o: 6,
    l: 6,
    '.': 6,
    '9': 6,
    p: 7,
    ü: 7,
    ö: 7,
    ä: 7,
    ß: 7,
    '#': 7,
    '+': 7,
    '-': 7,
    '´': 7,
    0: 7,
    ' ': 8,
  },
  'us-qwerty': {
    '`': 0,
    q: 0,
    a: 0,
    z: 0,
    '1': 0,
    w: 1,
    s: 1,
    x: 1,
    '2': 1,
    e: 2,
    d: 2,
    c: 2,
    '3': 2,
    r: 3,
    t: 3,
    f: 3,
    g: 3,
    v: 3,
    b: 3,
    '4': 3,
    '5': 3,
    y: 4,
    u: 4,
    h: 4,
    j: 4,
    n: 4,
    m: 4,
    '6': 4,
    '7': 4,
    i: 5,
    k: 5,
    ',': 5,
    '8': 5,
    o: 6,
    l: 6,
    '.': 6,
    '9': 6,
    p: 7,
    '[': 7,
    ']': 7,
    '\\': 7,
    ';': 7,
    "'": 7,
    '/': 7,
    0: 7,
    '-': 7,
    '=': 7,
    ' ': 8,
  },
}

describe('layout model data', () => {
  test('offers German QWERTZ as default and US QWERTY as second layout', () => {
    expect(KEYBOARD_LAYOUT_IDS).toEqual(['de-qwertz', 'us-qwerty'])
    expect(DEFAULT_KEYBOARD_LAYOUT).toBe('de-qwertz')
    expect(Object.keys(KEYBOARD_LAYOUTS)).toEqual(['de-qwertz', 'us-qwerty'])
    expect(KEYBOARD_LAYOUT_LABELS).toEqual({
      'de-qwertz': 'Deutsch QWERTZ',
      'us-qwerty': 'US QWERTY',
    })
    expect(getKeyboardLayout().id).toBe('de-qwertz')
    expect(getKeyboardLayout('us-qwerty').label).toBe('US QWERTY')
    expect(isKeyboardLayoutId('de-qwertz')).toBe(true)
    expect(isKeyboardLayoutId('us-qwerty')).toBe(true)
    expect(isKeyboardLayoutId('fr-azerty')).toBe(false)
    expect(isKeyboardLayoutId(null)).toBe(false)
    expect(parseKeyboardLayout('us-qwerty')).toBe('us-qwerty')
    expect(parseKeyboardLayout('fr-azerty')).toBe('de-qwertz')
  })

  test('every layout defines chars without/with Shift, finger, hand and row per key', () => {
    expect(FINGERS.map((finger) => finger.label)).toEqual([...FINGER_LABELS])
    expect(FINGER_LABELS).toHaveLength(9)
    expect(FINGERS.map((finger) => finger.index)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
    expect(FINGERS[8]).toMatchObject({ hand: 'both', label: 'Daumen' })

    for (const id of KEYBOARD_LAYOUT_IDS) {
      const layout = getKeyboardLayout(id)
      expect(layout.id).toBe(id)
      expect(layout.label).toBe(KEYBOARD_LAYOUT_LABELS[id])
      expect(layout.rows.map((row) => row.id)).toEqual([...KEYBOARD_ROW_IDS])
      expect(layout.keys).toEqual(layout.rows.flatMap((row) => row.keys))
      const ids = layout.keys.map((key) => key.id)
      expect(new Set(ids).size).toBe(ids.length)

      for (const key of layout.keys) {
        expect(key.row).toBeTruthy()
        expect(KEYBOARD_ROW_IDS).toContain(key.row)
        expect(key.hand).toBe(FINGERS[key.finger].hand)
        expect(Number.isInteger(key.finger)).toBe(true)
        expect(key.unshifted.length).toBeGreaterThan(0)
        expect(Array.from(key.unshifted)).toHaveLength(1)
        if (key.row === 'space') {
          expect(key.id).toBe('space')
          expect(key.unshifted).toBe(' ')
          expect(key.shifted).toBeUndefined()
          expect(key.finger).toBe(8)
          expect(key.hand).toBe('both')
          expect(key.wide).toBe(true)
          expect(key.label).toBe('Leertaste')
        } else {
          expect(key.shifted).toBeDefined()
          expect(key.shifted!.length).toBeGreaterThan(0)
          expect(Array.from(key.shifted!)).toHaveLength(1)
          if (key.altGr != null) expect(Array.from(key.altGr)).toHaveLength(1)
          if (key.altGrShift != null) expect(Array.from(key.altGrShift)).toHaveLength(1)
        }
      }
    }
  })

  test('fingers of letters and punctuation follow the ten-finger zones in each layout', () => {
    for (const id of KEYBOARD_LAYOUT_IDS) {
      const layout = getKeyboardLayout(id)
      for (const [char, finger] of Object.entries(EXPECTED_FINGERS[id])) {
        const key = keyForChar(char, layout)
        expect(key).not.toBeNull()
        expect(key!.finger).toBe(finger as never)
        expect(fingerForChar(char, layout)).toBe(FINGER_LABELS[finger])
      }
    }
  })

  test('every key character maps back to its key in each layout', () => {
    for (const id of KEYBOARD_LAYOUT_IDS) {
      const layout = getKeyboardLayout(id)
      for (const key of layout.keys) {
        expect(keyForChar(key.unshifted, layout)?.id).toBe(key.id)
        if (key.shifted != null) expect(keyForChar(key.shifted, layout)?.id).toBe(key.id)
        if (key.altGr != null) expect(keyForChar(key.altGr, layout)?.id).toBe(key.id)
        if (key.altGrShift != null) expect(keyForChar(key.altGrShift, layout)?.id).toBe(key.id)
      }
    }
  })

  test('QWERTZ and QWERTY swap Y/Z, and US lacks German umlauts and ß', () => {
    const de = getKeyboardLayout('de-qwertz')
    const us = getKeyboardLayout('us-qwerty')

    expect(keyForChar('z', de)).toMatchObject({ id: 'de-top-5', finger: 4, row: 'top' })
    expect(keyForChar('y', de)).toMatchObject({ id: 'de-bottom-1', finger: 0, row: 'bottom' })
    expect(keyForChar('z', us)).toMatchObject({ id: 'us-bottom-0', finger: 0, row: 'bottom' })
    expect(keyForChar('y', us)).toMatchObject({ id: 'us-top-5', finger: 4, row: 'top' })

    expect(keyForChar('ü', de)).toMatchObject({ id: 'de-top-10', finger: 7, hand: 'right' })
    expect(keyForChar('ö', de)?.row).toBe('home')
    expect(keyForChar('ä', de)?.row).toBe('home')
    expect(keyForChar('ß', de)).toMatchObject({ id: 'de-num-11', finger: 7 })
    expect(keyForChar('ẞ', de)).toMatchObject({ id: 'de-num-11', altGrShift: 'ẞ' })

    for (const char of ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü', 'ẞ']) {
      expect(keyForChar(char, us)).toBeNull()
      expect(fingerForChar(char, us)).toBeNull()
      expect(shiftNeeded(char, us)).toBe(false)
      expect(altGrNeeded(char, us)).toBe(false)
    }
    expect(keyForChar('€', us)).toBeNull()
    expect(keyForChar('\\', us)).toMatchObject({ id: 'us-top-12', finger: 7 })
    expect(keyForChar('@', de)).toMatchObject({ id: 'de-top-0', finger: 0, altGr: '@' })
    expect(keyForChar('@', us)).toMatchObject({ id: 'us-num-2', finger: 1, shifted: '@' })
    expect(keyForChar('€', de)).toMatchObject({ id: 'de-top-2', finger: 2, altGr: '€' })
    expect(keyForChar(' ', de)?.id).toBe('space')
    expect(fingerForChar(' ')).toBe('Daumen')
  })

  test('shift detection covers shifted and Shift+AltGr characters in each layout', () => {
    const de = getKeyboardLayout('de-qwertz')
    const us = getKeyboardLayout('us-qwerty')

    expect(shiftNeeded('a', de)).toBe(false)
    expect(shiftNeeded('A', de)).toBe(true)
    expect(shiftNeeded('ü', de)).toBe(false)
    expect(shiftNeeded('Ü', de)).toBe(true)
    expect(shiftNeeded('1', de)).toBe(false)
    expect(shiftNeeded('!', de)).toBe(true)
    expect(shiftNeeded('ß', de)).toBe(false)
    expect(shiftNeeded('?', de)).toBe(true)
    expect(shiftNeeded('°', de)).toBe(true)
    expect(shiftNeeded('^', de)).toBe(false)
    expect(shiftNeeded('@', de)).toBe(false)
    expect(altGrNeeded('@', de)).toBe(true)
    expect(shiftNeeded('€', de)).toBe(false)
    expect(altGrNeeded('€', de)).toBe(true)
    expect(shiftNeeded('~', de)).toBe(false)
    expect(altGrNeeded('~', de)).toBe(true)
    expect(shiftNeeded('ẞ', de)).toBe(true)
    expect(altGrNeeded('ẞ', de)).toBe(true)

    expect(shiftNeeded('a', us)).toBe(false)
    expect(shiftNeeded('A', us)).toBe(true)
    expect(shiftNeeded('1', us)).toBe(false)
    expect(shiftNeeded('!', us)).toBe(true)
    expect(shiftNeeded('2', us)).toBe(false)
    expect(shiftNeeded('@', us)).toBe(true)
    expect(shiftNeeded('/', us)).toBe(false)
    expect(shiftNeeded('?', us)).toBe(true)
    expect(shiftNeeded('`', us)).toBe(false)
    expect(shiftNeeded('~', us)).toBe(true)
    expect(shiftNeeded(';', us)).toBe(false)
    expect(shiftNeeded(':', us)).toBe(true)
    expect(shiftNeeded('\\', us)).toBe(false)
    expect(shiftNeeded('|', us)).toBe(true)
    expect(altGrNeeded('@', us)).toBe(false)
    expect(altGrNeeded('€', us)).toBe(false)
    expect(shiftNeeded('x', us)).toBe(false)
    expect(shiftNeeded('!', us)).toBe(true)
  })

  test('layout code points keep German weights and restrict US to its characters', () => {
    const de = layoutCodePoints('de-qwertz')
    const us = layoutCodePoints('us-qwerty')
    expect(germanCodePoints()).toBe(de)
    expect(layoutCodePoints()).toBe(de)
    expect(de.size).toBeGreaterThan(us.size)

    for (const codePoint of DE_ALPHABET) {
      expect(de.has(codePoint)).toBe(true)
    }
    for (const char of 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      expect(us.has(cp(char))).toBe(true)
      expect(de.has(cp(char))).toBe(true)
    }
    for (const char of 'äöüßÄÖÜẞ') {
      expect(us.has(cp(char))).toBe(false)
    }
    for (const char of [' ', ',', '.', '!', '?', ';', ':', "'", '"', '-', '@', '[', ']', '\\', '|']) {
      expect(us.has(cp(char))).toBe(true)
    }
    expect(de.has(cp('°'))).toBe(true)
    expect(de.has(cp('^'))).toBe(false)
    expect(de.has(cp('´'))).toBe(false)
    expect(de.has(cp('`'))).toBe(true)
    expect(us.has(cp('€'))).toBe(false)
    expect(us.has(cp('°'))).toBe(false)

    expect(de.weight(cp('a'))).toBe(1)
    expect(de.weight(cp('ö'))).toBe(1)
    expect(de.weight(cp('e'))).toBe(2)
    expect(de.weight(cp('z'))).toBe(2)
    expect(de.weight(cp('ß'))).toBe(2)
    expect(de.weight(cp('y'))).toBe(1000)
    expect(de.weight(cp(' '))).toBe(1000)
    expect(us.weight(cp('a'))).toBe(1)
    expect(us.weight(cp('e'))).toBe(2)
    expect(us.weight(cp('y'))).toBe(2)
    expect(us.weight(cp('z'))).toBe(1000)
    expect(us.weight(cp(' '))).toBe(1000)
  })
})

describe('settings and persistence for keyboardLayout', () => {
  test('German QWERTZ is the default and a US layout is kept in settings', () => {
    expect(makeSettings().keyboardLayout).toBe('de-qwertz')
    expect(makeSettings({ keyboardLayout: 'us-qwerty' }).keyboardLayout).toBe('us-qwerty')
    expect(makeSettings({ keyboardLayout: 'fr-azerty' as never }).keyboardLayout).toBe(
      'de-qwertz',
    )
    expect(createProgress().settings.keyboardLayout).toBe('de-qwertz')
  })

  test('stored, exported and imported profiles keep a US layout; old data uses German', () => {
    const current = createProgress({ keyboardLayout: 'us-qwerty', targetSpeed: 250 })
    expect(parseProgress(JSON.stringify(current))).toEqual(current)
    const exported = JSON.parse(serializeProgressExport(current, new Date('2026-12-21T12:00:00Z')))
    expect(exported.settings.keyboardLayout).toBe('us-qwerty')
    expect(parseImport(JSON.stringify(exported)).settings).toEqual(current.settings)

    expect(
      parseProgress(JSON.stringify({ version: 2, settings: { targetSpeed: 250 } })).settings,
    ).toEqual(makeSettings({ targetSpeed: 250 }))
    expect(
      parseProgress(JSON.stringify({ version: 2, settings: { keyboardLayout: 'unbekannt' } }))
        .settings.keyboardLayout,
    ).toBe('de-qwertz')
  })

  test('import rejects unknown keyboard layouts with a readable message', () => {
    const error = importError(
      JSON.stringify({ version: 2, settings: { keyboardLayout: 'fr-azerty' } }),
    )
    expect(error.message).toContain('keyboardLayout')
    expect(importError(JSON.stringify({ version: 2, settings: { keyboardLayout: 42 } })).message).toContain(
      'keyboardLayout',
    )
  })
})

describe('engine uses the selected layout while language and word list stay German', () => {
  test('guided lessons on US use 26 letters without umlauts and only US characters', () => {
    const defaultLesson = prepareLesson(createProgress())
    expect(defaultLesson.lesson).toBeInstanceOf(GuidedLesson)
    expect(defaultLesson.lesson.letters).toHaveLength(DE_ALPHABET.length)

    const settings = makeSettings({
      keyboardLayout: 'us-qwerty',
      alphabetSize: 1,
      capitals: 1,
      punctuators: 1,
    })
    const prepared = prepareLesson(createProgress(settings))
    expect(prepared.lesson).toBeInstanceOf(GuidedLesson)
    expect(prepared.lesson).not.toBe(defaultLesson.lesson)
    expect(prepared.lesson.letters).toHaveLength(26)
    const letters = prepared.lesson.letters.map(({ codePoint }) => String.fromCodePoint(codePoint))
    expect(letters.join('')).not.toMatch(/[äöüßÄÖÜẞ]/)
    expect(letters.every((char) => layoutCodePoints('us-qwerty').has(cp(char)))).toBe(true)

    const usCodePoints = layoutCodePoints('us-qwerty')
    for (const seed of [1, 7, 42]) {
      const text = generateLessonText(prepared.lesson, prepared.lessonKeys, settings, LCG(seed))
      expect(text).not.toMatch(/[äöüßÄÖÜẞ]/)
      for (const char of text) {
        expect(usCodePoints.has(char.codePointAt(0)!)).toBe(true)
      }
    }
  })

  test('a lesson constructed directly picks up settings.keyboardLayout', () => {
    const lesson = new GuidedLesson(makeSettings({ keyboardLayout: 'us-qwerty', alphabetSize: 1 }))
    expect(lesson.letters).toHaveLength(26)
    const keys = lesson.update(makeKeyStatsMap(lesson.letters, []))
    const text = lesson.generate(keys, LCG(7))
    expect(text).not.toMatch(/[äöüßÄÖÜẞ]/)
    expect(text.length).toBeGreaterThanOrEqual(100)

    const german = new GuidedLesson(makeSettings())
    const germanKeys = german.update(makeKeyStatsMap(german.letters, []))
    expect(germanKeys.findIncludedKeys().map(({ letter }) => letter.label)).toEqual(
      frequencyOrder(germanModel().letters)
        .slice(0, 6)
        .map(({ label }) => label),
    )
    expect(germanModel().letters).toHaveLength(DE_ALPHABET.length)
  })

  test('custom text on US expands umlauts and ß and filters punctuation like the layout', () => {
    const usSettings = makeSettings({
      keyboardLayout: 'us-qwerty',
      customText: 'Übung Straße, süß! äöüß',
      customLowercase: true,
      customLettersOnly: true,
    })
    expect(buildCustomWordList(usSettings)).toEqual(['ubung', 'strasse', 'suss', 'aouss'])
    expect(analyzeCustomText(usSettings)).toMatchObject({
      error: null,
      wordCount: 4,
      text: 'ubung strasse suss aouss',
    })
    expect(analyzeCustomText({ ...usSettings, customLettersOnly: false }).text).toBe(
      'ubung strasse, suss! aouss',
    )

    const lesson = new CustomTextLesson(usSettings)
    expect(lesson.letters).toHaveLength(26)
    const keys = lesson.update(makeKeyStatsMap(lesson.letters, []))
    const text = lesson.generate(keys, LCG(5))
    expect(text).not.toMatch(/[äöüßÄÖÜẞ,]/)
    expect(text.split(' ').every((word) => ['ubung', 'strasse', 'suss', 'aouss'].includes(word))).toBe(
      true,
    )

    const deSettings = makeSettings({
      keyboardLayout: 'de-qwertz',
      customText: 'Übung Straße!',
      customLowercase: true,
      customLettersOnly: false,
    })
    expect(analyzeCustomText(deSettings).text).toBe('übung straße!')
    const prepared = prepareLesson(createProgress({ ...usSettings, lessonMode: 'custom' }))
    expect(prepared.lesson).toBeInstanceOf(CustomTextLesson)
    expect(prepared.lessonKeys.findIncludedKeys()).toHaveLength(26)
  })

  test('switching the layout setting creates a new lesson; default stays German', () => {
    const base = createProgress(makeSettings({ alphabetSize: 1 }))
    const us = updateSettings(base, { keyboardLayout: 'us-qwerty' })
    const dePrepared = prepareLesson(base)
    const usPrepared = prepareLesson(us)
    expect(dePrepared.lesson.letters).toHaveLength(30)
    expect(usPrepared.lesson.letters).toHaveLength(26)
    expect(usPrepared.lesson).not.toBe(dePrepared.lesson)
    expect(usPrepared.lessonKeys.findIncludedKeys()).toHaveLength(26)
    expect(makeSettings({ keyboardLayout: 'us-qwerty' }).keyboardLayout).toBe('us-qwerty')
  })

  test('learning chapter totals follow the letters available in the layout', () => {
    const deSettings: KeybrSettings = makeSettings({ alphabetSize: 1 })
    const usSettings: KeybrSettings = makeSettings({ alphabetSize: 1, keyboardLayout: 'us-qwerty' })
    const deKeys = prepareLesson(createProgress(deSettings)).lessonKeys
    const usKeys = prepareLesson(createProgress(usSettings)).lessonKeys
    const words = CHAPTERS.find((chapter) => chapter.id === 'words')!
    const home = CHAPTERS.find((chapter) => chapter.id === 'home')!
    expect(chapterStatus(words, { lessonKeys: deKeys, settings: deSettings }).total).toBe(30)
    expect(chapterStatus(words, { lessonKeys: usKeys, settings: usSettings }).total).toBe(26)
    expect(chapterStatus(home, { lessonKeys: deKeys, settings: deSettings }).total).toBe(8)
    expect(chapterStatus(home, { lessonKeys: usKeys, settings: usSettings }).total).toBe(7)
  })
})
