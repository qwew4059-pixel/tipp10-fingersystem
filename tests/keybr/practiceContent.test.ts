import { describe, expect, test } from 'bun:test'
import { CODE_SNIPPETS } from '../../src/content/codeSnippets'
import { WORD_LISTS } from '../../src/content/wordlists'
import {
  CODE_LANGUAGES,
  CodeLesson,
  LCG,
  Result,
  WORD_LIST_IDS,
  WordListLesson,
  generateLessonText,
  isCodeLanguage,
  isWordListId,
  makeKeyStatsMap,
  makeSettings,
  makeStats,
  type KeybrSettings,
} from '../../src/lib/keybr'
import {
  createProgress,
  makeLessonStats,
  prepareLesson,
  recordResult,
  updateSettings,
} from '../../src/lib/keybrProgress'
import {
  KEYBOARD_LAYOUT_IDS,
  altGrNeeded,
  fingerForChar,
  getKeyboardLayout,
  keyForChar,
  layoutCodePoints,
  shiftNeeded,
  type KeyboardLayoutId,
} from '../../src/lib/layouts'
import {
  getLoadedCodeSnippets,
  getLoadedWordList,
  getPracticeContentInfo,
  isPracticeContentLoaded,
  loadPracticeContent,
  registerCodeSnippets,
  registerWordLists,
} from '../../src/lib/practiceContent'
import {
  ProgressImportError,
  parseImport,
  parseProgress,
  serializeProgressExport,
} from '../../src/lib/progressStore'
import { computeLetterProgress, computeUnlockedLetters } from '../../src/lib/statistics'
import { modifierHint } from '../../src/components/trainer/trainerHelpers'

function lessonFor(content: (typeof WORD_LISTS)[number], overrides: Partial<KeybrSettings> = {}) {
  const settings = makeSettings({ lessonMode: 'wordlist', wordListId: content.id, ...overrides })
  return new WordListLesson(settings, content)
}

function codeLesson(
  language: (typeof CODE_LANGUAGES)[number],
  overrides: Partial<KeybrSettings> = {},
) {
  const snippets = CODE_SNIPPETS.filter((snippet) => snippet.language === language)
  const settings = makeSettings({ lessonMode: 'code', codeLanguage: language, ...overrides })
  return new CodeLesson(settings, snippets)
}

function typedResult(text: string): Result {
  const steps = Array.from(text).map((char, index) => ({
    timeStamp: 1_000 + index * 100,
    codePoint: char.codePointAt(0)!,
    timeToType: index === 0 ? 1_000 : 100,
    typo: false,
  }))
  return Result.fromStats(1_000 + text.length * 100, makeStats(steps))
}

function allTypeable(text: string, layoutId: KeyboardLayoutId): boolean {
  const layout = getKeyboardLayout(layoutId)
  return Array.from(text).every((char) => layout.codePoints.has(char.codePointAt(0)!))
}

describe('content drafts and licenses', () => {
  test('word lists and code snippets are own AGPL-3.0 content without books', () => {
    expect(WORD_LISTS.map((list) => list.id)).toEqual([...WORD_LIST_IDS])
    for (const list of WORD_LISTS) {
      expect(list.items.length).toBeGreaterThan(10)
      expect(new Set(list.items).size).toBe(list.items.length)
      expect(list.source).toContain('Eigene')
      expect(list.license).toContain('AGPL-3.0')
      expect(list.items.every((item) => item.trim().length > 0)).toBe(true)
    }
    expect(CODE_LANGUAGES).toEqual(['javascript', 'python', 'shell'])
    for (const language of CODE_LANGUAGES) {
      const snippets = CODE_SNIPPETS.filter((snippet) => snippet.language === language)
      expect(snippets).toHaveLength(4)
      for (const snippet of snippets) {
        expect(snippet.text.length).toBeGreaterThanOrEqual(30)
        expect(snippet.text.length).toBeLessThanOrEqual(120)
        expect(snippet.text.includes('\n')).toBe(false)
        expect(snippet.source).toContain('Selbst erstellt')
        expect(snippet.license).toContain('AGPL-3.0')
      }
    }
    expect(new Set(CODE_SNIPPETS.map((snippet) => snippet.id)).size).toBe(CODE_SNIPPETS.length)
    expect(new Set(CODE_SNIPPETS.map((snippet) => snippet.text)).size).toBe(CODE_SNIPPETS.length)
  })
})

describe('lazy practice content', () => {
  test('content is registered only when its lazy loader is requested', async () => {
    expect(isPracticeContentLoaded('wordlist', { wordListId: 'alltag-woerter' })).toBe(false)
    expect(isPracticeContentLoaded('code', { codeLanguage: 'javascript' })).toBe(false)
    expect(getPracticeContentInfo('wordlist', { wordListId: 'alltag-woerter' })).toBeNull()
    expect(getLoadedWordList('alltag-woerter')).toBeNull()
    expect(getLoadedCodeSnippets('javascript')).toBeNull()

    await loadPracticeContent('wordlist')
    expect(isPracticeContentLoaded('wordlist', { wordListId: 'alltag-woerter' })).toBe(true)
    expect(isPracticeContentLoaded('code', { codeLanguage: 'javascript' })).toBe(false)
    expect(getPracticeContentInfo('wordlist', { wordListId: 'alltag-woerter' })).toMatchObject({
      count: 317,
      unit: 'Wörter',
    })
    expect(getPracticeContentInfo('wordlist', { wordListId: 'satzzeichen-grossschreibung' })).toMatchObject({
      count: 30,
      unit: 'Sätze',
    })

    await loadPracticeContent('code')
    expect(isPracticeContentLoaded('code', { codeLanguage: 'python' })).toBe(true)
    expect(getPracticeContentInfo('code', { codeLanguage: 'javascript' })).toMatchObject({
      count: 4,
      unit: 'Snippets',
    })
  })
})

describe('character coverage and key hints per layout', () => {
  test('every word-list character is typeable on both layouts and has a key finger', () => {
    for (const list of WORD_LISTS) {
      for (const layoutId of KEYBOARD_LAYOUT_IDS) {
        const lesson = lessonFor(list, { keyboardLayout: layoutId, length: 1 })
        expect(lesson.items.length).toBeGreaterThan(0)
        const texts = new Set<string>()
        for (let i = 0; i < 40; i++) texts.add(lesson.generate(lesson.update(makeKeyStatsMap(lesson.letters, []))))
        expect(texts.size).toBeGreaterThan(1)
        for (const text of texts) {
          expect(text.length).toBeGreaterThan(0)
          expect(allTypeable(text, layoutId)).toBe(true)
          for (const char of text) {
            expect(keyForChar(char, getKeyboardLayout(layoutId))).not.toBeNull()
            expect(fingerForChar(char, getKeyboardLayout(layoutId))).not.toBeNull()
          }
        }
        const itemsText = lesson.items.join(' ')
        expect(allTypeable(itemsText, layoutId)).toBe(true)
        if (layoutId === 'de-qwertz') {
          expect(lesson.items).toEqual(list.items)
        } else {
          expect(itemsText).not.toMatch(/[äöüÄÖÜß]/)
        }
      }
    }
  })

  test('US QWERTY replaces German umlauts and ß with typeable base letters', () => {
    const words = lessonFor(WORD_LISTS[0], { keyboardLayout: 'us-qwerty' })
    const sentences = lessonFor(WORD_LISTS[1], { keyboardLayout: 'us-qwerty' })
    expect(words.items).toContain('uber')
    expect(words.items).toContain('Strasse')
    expect(sentences.items.some((item) => item.includes('Apfel'))).toBe(true)
    expect(sentences.items.some((item) => item.includes('Fleiss'))).toBe(true)
    expect(sentences.items.some((item) => item.includes('Offne'))).toBe(true)
  })

  test('every code snippet is typeable on both layouts and keeps its exact text', () => {
    for (const language of CODE_LANGUAGES) {
      const snippets = CODE_SNIPPETS.filter((snippet) => snippet.language === language)
      for (const layoutId of KEYBOARD_LAYOUT_IDS) {
        const layout = getKeyboardLayout(layoutId)
        const lesson = codeLesson(language, { keyboardLayout: layoutId })
        expect(lesson.snippets).toHaveLength(snippets.length)
        for (let i = 0; i < snippets.length; i++) {
          const raw = snippets[i].text
          expect(allTypeable(raw, layoutId)).toBe(true)
          const text = lesson.generate()
          expect(text).toBe(raw)
          for (const char of text) {
            expect(keyForChar(char, layout)).not.toBeNull()
            expect(fingerForChar(char, layout)).not.toBeNull()
          }
        }
      }
    }
  })

  test('AltGr characters {}[]\\ show the AltGr modifier and the correct finger on DE', () => {
    const de = getKeyboardLayout('de-qwertz')
    const expected: Record<string, { keyId: string; finger: string }> = {
      '{': { keyId: 'de-num-7', finger: 'rechter Zeigefinger' },
      '[': { keyId: 'de-num-8', finger: 'rechter Mittelfinger' },
      ']': { keyId: 'de-num-9', finger: 'rechter Ringfinger' },
      '}': { keyId: 'de-num-10', finger: 'rechter kleiner Finger' },
      '\\': { keyId: 'de-num-11', finger: 'rechter kleiner Finger' },
    }
    for (const [char, info] of Object.entries(expected)) {
      const key = keyForChar(char, de)
      expect(key?.id).toBe(info.keyId)
      expect(fingerForChar(char, de)).toBe(info.finger)
      expect(altGrNeeded(char, de)).toBe(true)
      expect(shiftNeeded(char, de)).toBe(false)
      expect(modifierHint(false, true)).toBe('AltGr halten')
    }
    const pipe = keyForChar('|', de)
    expect(pipe?.id).toBe('de-bottom-0')
    expect(altGrNeeded('|', de)).toBe(true)
    expect(fingerForChar('|', de)).toBe('linker kleiner Finger')
  })

  test('US QWERTY uses Shift for {}| and direct keys for []\\ without AltGr', () => {
    const us = getKeyboardLayout('us-qwerty')
    for (const char of ['[', ']', '\\']) {
      expect(keyForChar(char, us)).not.toBeNull()
      expect(fingerForChar(char, us)).toBe('rechter kleiner Finger')
      expect(altGrNeeded(char, us)).toBe(false)
      expect(shiftNeeded(char, us)).toBe(false)
    }
    for (const char of ['{', '}', '|']) {
      expect(fingerForChar(char, us)).toBe('rechter kleiner Finger')
      expect(shiftNeeded(char, us)).toBe(true)
      expect(altGrNeeded(char, us)).toBe(false)
      expect(modifierHint(true, false)).toBe('Shift halten')
    }
    for (const char of ['{', '}', '|', '[', ']', '\\']) {
      expect(keyForChar(char, us)?.finger).toBe(7)
    }
    for (const layoutId of KEYBOARD_LAYOUT_IDS) {
      const layout = layoutCodePoints(layoutId)
      for (const char of '{}[]\\|') expect(layout.has(char.codePointAt(0)!)).toBe(true)
    }
  })
})

describe('word-list and code lessons', () => {
  test('word lists produce ordered fragments of 100–200 characters with all letters active', () => {
    const wordsContent = WORD_LISTS[0]
    const lesson = lessonFor(wordsContent, { length: 0, repeatWords: 5 })
    const keys = lesson.update(makeKeyStatsMap(lesson.letters, []))
    expect(keys.findFocusedKey()).toBeNull()
    expect(keys.findIncludedKeys()).toHaveLength(lesson.letters.length)
    expect(keys.findExcludedKeys()).toHaveLength(0)
    const first = lesson.generate(keys, LCG(1))
    expect(first.length).toBeGreaterThanOrEqual(100)
    expect(first.length).toBeLessThanOrEqual(210)
    const words = first.split(' ')
    const items = new Set(lesson.items)
    expect(words.every((word) => items.has(word))).toBe(true)
    expect(words.slice(0, 3)).toEqual(lesson.items.slice(0, 3))
    expect(words[0]).toBe('der')
    const second = lesson.generate(keys, LCG(1))
    expect(second).not.toBe(first)
    expect(second).not.toContain('?')
  })

  test('the punctuation/capitalisation list keeps whole sentences and punctuation', () => {
    const sentencesContent = WORD_LISTS[1]
    const lesson = lessonFor(sentencesContent, { length: 0 })
    const keys = lesson.update(makeKeyStatsMap(lesson.letters, []))
    const text = lesson.generate(keys)
    expect(text.startsWith(sentencesContent.items[0])).toBe(true)
    expect(text).toContain(sentencesContent.items[1])
    expect(text).toMatch(/[A-ZÄÖÜ]/)
    expect(text).toMatch(/[,.?!:;]/)
    expect(allTypeable(text, 'de-qwertz')).toBe(true)
    const piece = text.split(' ')
    expect(piece.length).toBeGreaterThan(5)
    // Every generated character is covered by the lesson's filtered items.
    const allowed = new Set(Array.from(lesson.items.join(' ')))
    expect(Array.from(text).every((char) => allowed.has(char))).toBe(true)
  })

  test('code lessons return one snippet per lesson in sequence and cycle by language', () => {
    for (const language of CODE_LANGUAGES) {
      const snippets = CODE_SNIPPETS.filter((snippet) => snippet.language === language)
      const lesson = codeLesson(language)
      const keys = lesson.update(makeKeyStatsMap(lesson.letters, []))
      expect(keys.findFocusedKey()).toBeNull()
      expect(keys.findIncludedKeys()).toHaveLength(lesson.letters.length)
      expect(lesson.generate(keys)).toBe(snippets[0].text)
      expect(lesson.generate(keys)).toBe(snippets[1].text)
      expect(lesson.generate(keys)).toBe(snippets[2].text)
      expect(lesson.generate(keys)).toBe(snippets[3].text)
      expect(lesson.generate(keys)).toBe(snippets[0].text)
    }
  })

  test('prepareLesson and generateLessonText use the loaded content modes', () => {
    registerWordLists(WORD_LISTS)
    registerCodeSnippets(CODE_SNIPPETS)
    for (const mode of ['wordlist', 'code'] as const) {
      const settings = makeSettings(
        mode === 'wordlist'
          ? { lessonMode: 'wordlist', wordListId: 'satzzeichen-grossschreibung' }
          : { lessonMode: 'code', codeLanguage: 'python' },
      )
      const prepared = prepareLesson(createProgress(settings))
      expect(prepared.lesson).toBeInstanceOf(
        mode === 'wordlist' ? WordListLesson : CodeLesson,
      )
      const text = generateLessonText(prepared.lesson, prepared.lessonKeys, settings, LCG(5))
      expect(text.length).toBeGreaterThan(10)
      const expectedClass = mode === 'wordlist' ? WordListLesson : CodeLesson
      expect(prepared.lesson).toBeInstanceOf(expectedClass)
      if (mode === 'wordlist') {
        expect(text).toMatch(/[,.?!:;]/)
      } else {
        expect(CODE_SNIPPETS.filter((snippet) => snippet.language === 'python').map((s) => s.text)).toContain(text)
      }
    }
  })

  test('content modes work on US QWERTY with all characters typeable', () => {
    registerWordLists(WORD_LISTS)
    registerCodeSnippets(CODE_SNIPPETS)
    const wordlist = prepareLesson(
      createProgress(makeSettings({ lessonMode: 'wordlist', keyboardLayout: 'us-qwerty' })),
    )
    const text = generateLessonText(wordlist.lesson, wordlist.lessonKeys, makeSettings({ lessonMode: 'wordlist', keyboardLayout: 'us-qwerty' }), LCG(1))
    expect(allTypeable(text, 'us-qwerty')).toBe(true)
    expect(text).not.toMatch(/[äöüÄÖÜß]/)
    expect(wordlist.lesson.letters).toHaveLength(26)

    const code = prepareLesson(
      createProgress(makeSettings({ lessonMode: 'code', codeLanguage: 'shell', keyboardLayout: 'us-qwerty' })),
    )
    const snippet = generateLessonText(code.lesson, code.lessonKeys, makeSettings({ lessonMode: 'code', codeLanguage: 'shell', keyboardLayout: 'us-qwerty' }), LCG(1))
    expect(CODE_SNIPPETS.filter((s) => s.language === 'shell').map((s) => s.text)).toContain(snippet)
    expect(allTypeable(snippet, 'us-qwerty')).toBe(true)
  })
})

describe('statistics and unlocking behaviour of content modes', () => {
  test('content lessons are include-all lessons: no focus and no partial unlocking', () => {
    registerWordLists(WORD_LISTS)
    registerCodeSnippets(CODE_SNIPPETS)
    for (const settings of [
      makeSettings({ lessonMode: 'wordlist', wordListId: 'satzzeichen-grossschreibung' }),
      makeSettings({ lessonMode: 'code', codeLanguage: 'javascript' }),
    ]) {
      const progress = createProgress(settings)
      const prepared = prepareLesson(progress)
      const keys = prepared.lessonKeys
      expect(keys.findFocusedKey()).toBeNull()
      expect(keys.findIncludedKeys()).toHaveLength(prepared.lesson.letters.length)
      expect(keys.findExcludedKeys()).toHaveLength(0)
      // The adaptive plan is untouched: only its usual six starting letters are active.
      expect(computeUnlockedLetters(progress).included).toHaveLength(6)
    }
  })

  test('results from word-list and code lessons feed letter statistics', () => {
    registerWordLists(WORD_LISTS)
    registerCodeSnippets(CODE_SNIPPETS)
    const codeSettings = makeSettings({ lessonMode: 'code', codeLanguage: 'javascript' })
    const codeProgress = createProgress(codeSettings)
    const code = prepareLesson(codeProgress)
    const codeText = generateLessonText(code.lesson, code.lessonKeys, codeSettings, LCG(1))
    const codeResult = typedResult(codeText)
    expect(codeResult.validate()).toBe(true)
    const recordedCode = recordResult(codeProgress, codeResult)
    expect(recordedCode.results).toHaveLength(1)
    expect(recordedCode.results[0].histogram.some((sample) => sample.codePoint === '{'.codePointAt(0)!)).toBe(true)
    const codeLetters = computeLetterProgress(recordedCode)
    expect(codeLetters.find((letter) => letter.char === 'c')?.hits).toBeGreaterThan(0)
    expect(codeLetters.find((letter) => letter.char === 'c')?.strength).not.toBeNull()

    const wordSettings = makeSettings({
      lessonMode: 'wordlist',
      wordListId: 'satzzeichen-grossschreibung',
    })
    const wordProgress = createProgress(wordSettings)
    const word = prepareLesson(wordProgress)
    const wordText = generateLessonText(word.lesson, word.lessonKeys, wordSettings, LCG(1))
    const wordResult = typedResult(wordText)
    expect(wordResult.validate()).toBe(true)
    const recordedWord = recordResult(wordProgress, wordResult)
    expect(recordedWord.lessons).toBe(1)
    expect(recordedWord.results).toHaveLength(1)
    const wordLetters = computeLetterProgress(recordedWord)
    expect(wordLetters.find((letter) => letter.char === 'e')?.hits).toBeGreaterThan(0)
    const stats = makeLessonStats(recordedWord, word.lesson.letters)
    expect([...stats].some((entry) => entry.samples.length > 0)).toBe(true)
  })
})

describe('settings, persistence and import for content modes', () => {
  test('defaults, validation and fallbacks for wordListId and codeLanguage', () => {
    expect(makeSettings()).toMatchObject({
      lessonMode: 'adaptive',
      wordListId: 'alltag-woerter',
      codeLanguage: 'javascript',
    })
    expect(
      makeSettings({
        lessonMode: 'wordlist',
        wordListId: 'erfunden' as never,
        codeLanguage: 'ruby' as never,
      }),
    ).toMatchObject({
      lessonMode: 'wordlist',
      wordListId: 'alltag-woerter',
      codeLanguage: 'javascript',
    })
    expect(isWordListId('satzzeichen-grossschreibung')).toBe(true)
    expect(isWordListId('foo')).toBe(false)
    expect(isCodeLanguage('shell')).toBe(true)
    expect(isCodeLanguage('rust')).toBe(false)
  })

  test('old profiles/exports get defaults and new settings survive roundtrip', () => {
    const old = parseProgress(
      JSON.stringify({ version: 2, results: [], lessons: 0, bestWpm: 0, settings: { targetSpeed: 200 } }),
    )
    expect(old.settings.wordListId).toBe('alltag-woerter')
    expect(old.settings.codeLanguage).toBe('javascript')

    const current = createProgress({
      lessonMode: 'wordlist',
      wordListId: 'satzzeichen-grossschreibung',
      codeLanguage: 'shell',
    })
    expect(parseProgress(JSON.stringify(current))).toEqual(current)
    const exported = serializeProgressExport(current, new Date('2026-12-24T12:00:00Z'))
    expect(exported).toContain('"wordListId": "satzzeichen-grossschreibung"')
    expect(exported).toContain('"codeLanguage": "shell"')
    expect(parseImport(exported)).toEqual(current)

    const code = updateSettings(current, { lessonMode: 'code', codeLanguage: 'python' })
    expect(parseImport(serializeProgressExport(code))).toEqual(code)
    const oldExport = serializeProgressExport(createProgress({ lessonMode: 'code' }))
      .replace(/\s*"wordListId": "[^"]*",/, '')
      .replace(/\s*"codeLanguage": "[^"]*",/, '')
    expect(parseImport(oldExport).settings).toMatchObject({
      lessonMode: 'code',
      wordListId: 'alltag-woerter',
      codeLanguage: 'javascript',
    })
  })

  test('invalid imported content settings are rejected with field names', () => {
    const parseInvalid = (settings: Record<string, unknown>): ProgressImportError => {
      try {
        parseImport(JSON.stringify({ version: 2, settings }))
      } catch (error) {
        expect(error).toBeInstanceOf(ProgressImportError)
        return error as ProgressImportError
      }
      throw new Error('Import unexpectedly succeeded')
    }
    expect(parseInvalid({ wordListId: 'foo' }).message).toContain('wordListId')
    expect(parseInvalid({ wordListId: 42 }).message).toContain('wordListId')
    expect(parseInvalid({ codeLanguage: 'ruby' }).message).toContain('codeLanguage')
    expect(parseInvalid({ codeLanguage: 42 }).message).toContain('codeLanguage')
    expect(
      parseImport(JSON.stringify({ version: 2, settings: { lessonMode: 'wordlist' } })).settings,
    ).toMatchObject({ lessonMode: 'wordlist', wordListId: 'alltag-woerter' })
    expect(
      parseImport(
        JSON.stringify({ version: 2, settings: { lessonMode: 'code', codeLanguage: 'python' } }),
      ).settings,
    ).toMatchObject({ lessonMode: 'code', codeLanguage: 'python' })
  })
})
