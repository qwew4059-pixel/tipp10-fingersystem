import { describe, expect, test } from 'bun:test'
import { Histogram, Result, makeSettings } from '../../src/lib/keybr'
import {
  applyImport,
  createProgress,
  loadProgress,
  mergeProgress,
  parseImport,
  parseProgress,
  progressExportFilename,
  saveProgress,
  serializeProgressExport,
  updateSettings,
  ProgressImportError,
  LEGACY_STORAGE_KEY,
  MAX_RESULTS,
  STORAGE_KEY,
  type KeybrProgress,
  type ProgressStorage,
  type StoredResult,
} from '../../src/lib/progressStore'

const LETTERS = ['e', 'n', 't', 'i', 'r', 'l']

function makeStoredResult(timeStamp: number): StoredResult {
  const samples = LETTERS.map((char) => ({
    codePoint: char.codePointAt(0)!,
    hitCount: 20,
    missCount: 0,
    timeToType: 4000,
  }))
  const result = new Result(timeStamp, 120, 24_000, 0, new Histogram(samples))
  expect(result.validate()).toBe(true)
  return {
    timeStamp: result.timeStamp,
    length: result.length,
    time: result.time,
    errors: result.errors,
    histogram: [...result.histogram].map((sample) => ({ ...sample })),
  }
}

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map<string, string>(Object.entries(initial))
  return {
    data,
    getItem(key: string) {
      return data.get(key) ?? null
    },
    setItem(key: string, value: string) {
      data.set(key, value)
    },
    removeItem(key: string) {
      data.delete(key)
    },
  } satisfies ProgressStorage & { data: Map<string, string> }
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

const now = new Date('2026-12-21T12:34:56.789Z')

function profile(): KeybrProgress {
  return {
    version: 2,
    results: [makeStoredResult(1000), makeStoredResult(2000)],
    settings: makeSettings({
      targetSpeed: 250,
      alphabetSize: 0.5,
      capitals: 0.25,
      punctuators: 0.1,
      keyboardOrder: true,
      numbersBenford: false,
      stopOnError: false,
      spaceSkipsWords: true,
    }),
    lessons: 3,
    bestWpm: 64,
  }
}

describe('progressStore: export and import roundtrip', () => {
  test('export has version, timestamp, results, settings and counters', () => {
    const current = profile()
    const raw = serializeProgressExport(current, now)
    const parsed = JSON.parse(raw)
    expect(parsed.format).toBe('tipp10-progress')
    expect(parsed.version).toBe(2)
    expect(parsed.exportedAt).toBe('2026-12-21T12:34:56.789Z')
    expect(parsed.results).toEqual(current.results)
    expect(parsed.settings).toEqual(current.settings)
    expect(parsed.lessons).toBe(3)
    expect(parsed.bestWpm).toBe(64)
    expect(progressExportFilename(now)).toBe('tipp10-lernprofil-2026-12-21.json')
  })

  test('export -> parseImport -> applyImport(replace) restores the same profile', () => {
    const current = profile()
    const raw = serializeProgressExport(current, now)
    const imported = parseImport(raw)
    expect(imported).toEqual(current)
    expect(applyImport(createProgress(), imported, 'replace')).toEqual(current)
  })

  test('storage roundtrip returns the same profile', () => {
    const current = profile()
    const storage = memoryStorage()
    expect(saveProgress(current, storage)).toBe(true)
    expect(storage.data.has(STORAGE_KEY)).toBe(true)
    expect(loadProgress(storage)).toEqual(current)
  })
})

describe('progressStore: old versions and missing fields', () => {
  test('migrates a version 1 profile from storage and from an import', () => {
    const stored = makeStoredResult(1000)
    const legacy = {
      version: 1,
      results: [stored],
      settings: { targetSpeed: 250, keyboardOrder: true, oldField: 'entfällt' },
      lessons: 4,
      bestWpm: 60,
    }
    const expected: KeybrProgress = {
      version: 2,
      results: [stored],
      settings: makeSettings({ targetSpeed: 250, keyboardOrder: true }),
      lessons: 4,
      bestWpm: 60,
    }
    expect(parseProgress(JSON.stringify(legacy))).toEqual(expected)
    expect(parseImport(JSON.stringify(legacy))).toEqual(expected)
  })

  test('migrates a version 1 export wrapper', () => {
    const stored = makeStoredResult(1000)
    const legacy = {
      format: 'tipp10-progress',
      version: 1,
      exportedAt: now.toISOString(),
      results: [stored],
      settings: { targetSpeed: 300 },
      lessons: 2,
      bestWpm: 60,
    }
    expect(parseImport(JSON.stringify(legacy))).toEqual({
      version: 2,
      results: [stored],
      settings: makeSettings({ targetSpeed: 300 }),
      lessons: 2,
      bestWpm: 60,
    })
  })

  test('fills missing fields with defaults', () => {
    const stored = makeStoredResult(1000)
    expect(parseProgress(JSON.stringify({ version: 1, settings: { targetSpeed: 250 } }))).toEqual({
      ...createProgress(),
      settings: makeSettings({ targetSpeed: 250 }),
    })
    expect(parseProgress(JSON.stringify({ results: [stored], lessons: 2 }))).toEqual({
      ...createProgress(),
      results: [stored],
      lessons: 2,
    })
    expect(parseProgress(JSON.stringify({ version: 2, lessons: 'kaputt' }))).toEqual(createProgress())
    expect(parseImport(JSON.stringify({ version: 1, results: [stored], lessons: 2 }))).toEqual({
      ...createProgress(),
      results: [stored],
      lessons: 2,
    })
  })

  test('starts fresh on an unknown future version', () => {
    const future = { version: 3, results: [makeStoredResult(1000)], lessons: 9, bestWpm: 90 }
    expect(parseProgress(JSON.stringify(future))).toEqual(createProgress())
    expect(importError(JSON.stringify(future)).message).toContain('neueren Version')
  })
})

describe('progressStore: invalid import files', () => {
  test('rejects broken JSON and foreign structures with readable messages', () => {
    expect(importError('kein json').message).toContain('gültiges JSON')
    expect(importError('[]').message).toContain('kein TIPP10-Lernprofil')
    expect(importError('{"version":2}').message).toContain('kein TIPP10-Lernprofil')
    expect(
      importError('{"format":"anderes-programm","version":2}').message,
    ).toContain('kein TIPP10-Lernprofil')
  })

  test('rejects an export wrapper without timestamp or with missing parts', () => {
    const exported = JSON.parse(serializeProgressExport(profile(), now))
    const noTimestamp = { ...exported }
    delete noTimestamp.exportedAt
    expect(importError(JSON.stringify(noTimestamp)).message).toContain('Zeitstempel')

    const incomplete = { ...exported }
    delete incomplete.bestWpm
    expect(importError(JSON.stringify(incomplete)).message).toContain('unvollständig')
  })

  test('rejects invalid settings, result lists, results and counters', () => {
    expect(
      importError('{"version":2,"results":{}}').message,
    ).toContain('Ergebnisliste')
    expect(
      importError('{"version":2,"settings":[]}').message,
    ).toContain('Einstellungen')
    expect(
      importError('{"version":2,"settings":{"targetSpeed":"schnell"}}').message,
    ).toContain('targetSpeed')
    expect(
      importError('{"version":2,"settings":{"stopOnError":"ja"}}').message,
    ).toContain('stopOnError')
    expect(
      importError('{"version":2,"results":[{"bad":true}]}').message,
    ).toContain('ungültiges Ergebnis')
    expect(
      importError('{"version":2,"lessons":-1}').message,
    ).toContain('Lektionen')

    const tooFast = {
      version: 2,
      results: [
        {
          timeStamp: 1,
          length: 120,
          time: 500,
          errors: 0,
          histogram: LETTERS.map((char) => ({
            codePoint: char.codePointAt(0)!,
            hitCount: 20,
            missCount: 0,
            timeToType: 80,
          })),
        },
      ],
    }
    expect(importError(JSON.stringify(tooFast)).message).toContain('ungültig')
  })
})

describe('progressStore: merge and replace', () => {
  test('merges new results without duplicates and keeps current settings', () => {
    const a = makeStoredResult(1000)
    const b = makeStoredResult(2000)
    const c = makeStoredResult(3000)
    const current: KeybrProgress = {
      ...updateSettings(createProgress(), { targetSpeed: 300, capitals: 0.25 }),
      results: [a, b],
      lessons: 5,
      bestWpm: 62,
    }
    const imported: KeybrProgress = {
      version: 2,
      results: [{ ...b, histogram: [...b.histogram].reverse() }, c],
      settings: makeSettings({ targetSpeed: 500, stopOnError: false }),
      lessons: 4,
      bestWpm: 80,
    }
    const merged = mergeProgress(current, imported)
    expect(merged.results.map(({ timeStamp }) => timeStamp)).toEqual([1000, 2000, 3000])
    expect(merged.results[1]).toEqual(b)
    expect(merged.settings).toEqual(current.settings)
    // 5 existing lessons + 1 new unique result; import counter (4) is lower.
    expect(merged.lessons).toBe(6)
    expect(merged.bestWpm).toBe(80)
  })

  test('re-importing the same file adds nothing', () => {
    const current: KeybrProgress = {
      ...updateSettings(createProgress(), { targetSpeed: 300 }),
      results: [makeStoredResult(1000)],
      lessons: 5,
      bestWpm: 62,
    }
    const imported: KeybrProgress = {
      version: 2,
      results: [makeStoredResult(1000), makeStoredResult(2000)],
      settings: makeSettings({ targetSpeed: 500 }),
      lessons: 4,
      bestWpm: 80,
    }
    const merged = mergeProgress(current, imported)
    expect(merged.results).toHaveLength(2)
    expect(merged.lessons).toBe(6)
    const again = mergeProgress(merged, imported)
    expect(again.results).toEqual(merged.results)
    expect(again.lessons).toBe(6)
    expect(again.bestWpm).toBe(80)
  })

  test('derives bestWpm from merged results when an old import has no counter', () => {
    const stored = makeStoredResult(1000)
    const current = createProgress()
    const imported = parseImport(JSON.stringify({ version: 1, results: [stored], lessons: 1 }))
    const merged = mergeProgress(current, imported)
    expect(merged.bestWpm).toBe(60)
    expect(merged.lessons).toBe(1)
  })

  test('replace takes imported settings, results and counters', () => {
    const current: KeybrProgress = {
      ...updateSettings(createProgress(), { targetSpeed: 300 }),
      results: [makeStoredResult(1000)],
      lessons: 5,
      bestWpm: 62,
    }
    const imported: KeybrProgress = {
      version: 2,
      results: [makeStoredResult(2000)],
      settings: makeSettings({ targetSpeed: 500, stopOnError: false }),
      lessons: 2,
      bestWpm: 80,
    }
    expect(applyImport(current, imported, 'replace')).toEqual(imported)
  })

  test('merge keeps the newest 500 results and counts only added unique results', () => {
    const current: KeybrProgress = {
      ...createProgress(),
      results: Array.from({ length: MAX_RESULTS }, (_, index) => makeStoredResult(index + 1)),
      lessons: MAX_RESULTS,
      bestWpm: 60,
    }
    const imported: KeybrProgress = {
      ...createProgress(),
      results: [makeStoredResult(MAX_RESULTS), makeStoredResult(MAX_RESULTS + 1), makeStoredResult(MAX_RESULTS + 2)],
      lessons: 1,
      bestWpm: 60,
    }
    const merged = mergeProgress(current, imported)
    expect(merged.results).toHaveLength(MAX_RESULTS)
    expect(merged.results[0].timeStamp).toBe(3)
    expect(merged.results[MAX_RESULTS - 1].timeStamp).toBe(MAX_RESULTS + 2)
    expect(merged.lessons).toBe(MAX_RESULTS + 2)
  })
})

describe('progressStore: dailyGoal compatibility', () => {
  test('defaults to 10 minutes, clamps values and preserves 0 (off)', () => {
    expect(makeSettings().dailyGoal).toBe(10)
    expect(createProgress().settings.dailyGoal).toBe(10)
    expect(makeSettings({ dailyGoal: 25 }).dailyGoal).toBe(25)
    expect(makeSettings({ dailyGoal: 0 }).dailyGoal).toBe(0)
    expect(makeSettings({ dailyGoal: 999 }).dailyGoal).toBe(120)
    expect(makeSettings({ dailyGoal: -10 }).dailyGoal).toBe(0)
    expect(makeSettings({ dailyGoal: 12.6 }).dailyGoal).toBe(13)
    expect(makeSettings({ dailyGoal: Number.NaN }).dailyGoal).toBe(10)
    expect(
      parseProgress(JSON.stringify({ version: 2, settings: { dailyGoal: 30 } })).settings.dailyGoal,
    ).toBe(30)
    expect(
      parseProgress(JSON.stringify({ version: 2, settings: { dailyGoal: 0 } })).settings.dailyGoal,
    ).toBe(0)
    expect(
      parseProgress(JSON.stringify({ version: 2, settings: { dailyGoal: 'viel' } })).settings
        .dailyGoal,
    ).toBe(10)
  })

  test('old profiles and old version 2 export files without dailyGoal load the default', () => {
    const current = updateSettings(profile(), { dailyGoal: 25 })
    const exported = JSON.parse(serializeProgressExport(current, now)) as {
      settings: Record<string, unknown>
      [key: string]: unknown
    }
    delete exported.settings.dailyGoal
    expect(exported.version).toBe(2)
    expect(parseImport(JSON.stringify(exported)).settings.dailyGoal).toBe(10)

    const rawProfile = JSON.parse(JSON.stringify(current)) as {
      settings: Record<string, unknown>
      [key: string]: unknown
    }
    delete rawProfile.settings.dailyGoal
    expect(parseProgress(JSON.stringify(rawProfile)).settings.dailyGoal).toBe(10)

    expect(
      parseImport(JSON.stringify({ version: 1, settings: { targetSpeed: 200 } })).settings.dailyGoal,
    ).toBe(10)
  })

  test('new exports include dailyGoal; import, merge and replace handle it', () => {
    const current = updateSettings(profile(), { dailyGoal: 25 })
    const exported = JSON.parse(serializeProgressExport(current, now)) as {
      settings: Record<string, unknown>
    }
    expect(exported.settings.dailyGoal).toBe(25)

    const imported = parseImport(JSON.stringify(exported))
    expect(imported.settings.dailyGoal).toBe(25)
    expect(applyImport(createProgress(), imported, 'replace').settings.dailyGoal).toBe(25)

    const mergeBase = updateSettings(createProgress(), { dailyGoal: 5 })
    expect(mergeProgress(mergeBase, imported).settings.dailyGoal).toBe(5)
    expect(applyImport(mergeBase, imported, 'replace').settings.dailyGoal).toBe(25)
  })

  test('import rejects invalid dailyGoal values with a readable message', () => {
    expect(
      importError(JSON.stringify({ version: 2, settings: { dailyGoal: 'zehn' } })).message,
    ).toContain('dailyGoal')
    expect(
      importError(JSON.stringify({ version: 2, settings: { dailyGoal: 10.5 } })).message,
    ).toContain('dailyGoal')
    expect(
      importError(JSON.stringify({ version: 2, settings: { dailyGoal: null } })).message,
    ).toContain('dailyGoal')
  })
})

describe('progressStore: broken storage and quota errors', () => {
  test('starts with a valid default profile without localStorage', () => {
    expect(loadProgress(null)).toEqual(createProgress())
    expect(saveProgress(createProgress(), null)).toBe(false)
  })

  test('starts with defaults when storage access throws (blocked/private mode)', () => {
    const blocked: ProgressStorage = {
      getItem() {
        throw new Error('SecurityError')
      },
      setItem() {
        throw new Error('SecurityError')
      },
      removeItem() {
        throw new Error('SecurityError')
      },
    }
    expect(loadProgress(blocked)).toEqual(createProgress())
    expect(saveProgress(profile(), blocked)).toBe(false)
  })

  test('recovers from broken JSON and removes the old storage key', () => {
    expect(loadProgress(memoryStorage({ [STORAGE_KEY]: '{kaputt' }))).toEqual(createProgress())
    expect(loadProgress(memoryStorage({ [STORAGE_KEY]: 'null' }))).toEqual(createProgress())
    const storage = memoryStorage({
      [STORAGE_KEY]: JSON.stringify(profile()),
      [LEGACY_STORAGE_KEY]: '{"version":1}',
    })
    expect(loadProgress(storage)).toEqual(profile())
    expect(storage.data.has(LEGACY_STORAGE_KEY)).toBe(false)
  })

  test('a quota error on save does not throw and keeps the previous saved profile', () => {
    const saved = profile()
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify(saved) })
    const quotaStorage: ProgressStorage = {
      getItem: (key) => storage.getItem(key),
      setItem: () => {
        const error = new Error('QuotaExceededError')
        error.name = 'QuotaExceededError'
        throw error
      },
      removeItem: (key) => storage.removeItem(key),
    }
    const changed = updateSettings(saved, { targetSpeed: 500 })
    expect(saveProgress(changed, quotaStorage)).toBe(false)
    expect(loadProgress(quotaStorage)).toEqual(saved)
  })
})
