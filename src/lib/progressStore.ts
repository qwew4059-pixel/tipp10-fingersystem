import { isKeyboardLayoutId, parseKeyboardLayout } from './layouts'
import {
  CUSTOM_TEXT_MAX_LENGTH,
  DEFAULT_SETTINGS,
  Histogram,
  LESSON_MODES,
  Result,
  makeSettings,
  recoverResults,
  validateSample,
  type KeybrSettings,
  type LessonMode,
  type Sample,
} from './keybr'

/** Local storage key of the current learning profile. */
export const STORAGE_KEY = 'tipp10-keybr-v2'
/** Storage key of the earlier in-house engine; removed on load. */
export const LEGACY_STORAGE_KEY = 'tipp10-progress-v1'
export const PROGRESS_VERSION = 2
const EXPORT_FORMAT = 'tipp10-progress'

/** Keep the profile small; keybr's smoothing mostly cares about recent lessons. */
export const MAX_RESULTS = 500
/** Upper limit for an imported file; a normal profile is far smaller. */
export const MAX_IMPORT_BYTES = 5 * 1024 * 1024

/** Keybr measures speed in characters per minute, the UI shows words per minute. */
export const CPM_PER_WPM = 5

export function cpmToWpm(cpm: number): number {
  return cpm / CPM_PER_WPM
}

export function wpmToCpm(wpm: number): number {
  return wpm * CPM_PER_WPM
}

export type StoredResult = {
  timeStamp: number
  length: number
  time: number
  errors: number
  histogram: Sample[]
}

export type KeybrProgress = {
  version: 2
  results: StoredResult[]
  settings: KeybrSettings
  /** Finished lessons, including ones that were too short or too fast to count. */
  lessons: number
  /** Best tempo of a valid lesson in words per minute. */
  bestWpm: number
}

export type ProgressStorage = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

type ProgressExport = {
  format: typeof EXPORT_FORMAT
  version: number
  exportedAt: string
  results: StoredResult[]
  settings: KeybrSettings
  lessons: number
  bestWpm: number
}

export type ProgressImportMode = 'merge' | 'replace'

export class ProgressImportError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ProgressImportError'
  }
}

export function createProgress(overrides: Partial<KeybrSettings> = {}): KeybrProgress {
  return {
    version: 2,
    results: [],
    settings: makeSettings(overrides),
    lessons: 0,
    bestWpm: 0,
  }
}

export function updateSettings(
  progress: KeybrProgress,
  overrides: Partial<KeybrSettings>,
): KeybrProgress {
  return { ...progress, settings: makeSettings({ ...progress.settings, ...overrides }) }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function finiteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function nonNegative(value: unknown, fallback = 0): number {
  const number = finiteNumber(value)
  return number != null && number >= 0 ? number : fallback
}

function nonNegativeInteger(value: unknown): number | null {
  const number = finiteNumber(value)
  return number != null && Number.isInteger(number) && number >= 0 ? number : null
}

function parseSample(value: unknown): Sample | null {
  if (!isRecord(value)) return null
  const codePoint = nonNegativeInteger(value.codePoint)
  const hitCount = nonNegativeInteger(value.hitCount)
  const missCount = nonNegativeInteger(value.missCount)
  const timeToType = finiteNumber(value.timeToType)
  if (
    codePoint == null ||
    hitCount == null ||
    missCount == null ||
    timeToType == null ||
    timeToType < 0
  ) {
    return null
  }
  const sample: Sample = { codePoint, hitCount, missCount, timeToType }
  return validateSample(sample) ? sample : null
}

/**
 * Parse a stored result into a Result. Structurally broken samples are
 * dropped; the result itself is validated (and repaired by recoverResults)
 * when the profile is built.
 */
function parseStoredResult(value: unknown): Result | null {
  if (!isRecord(value) || !Array.isArray(value.histogram)) return null
  const timeStamp = finiteNumber(value.timeStamp)
  if (timeStamp == null) return null
  const length = nonNegativeInteger(value.length)
  const time = finiteNumber(value.time)
  const errors = nonNegativeInteger(value.errors)
  if (length == null || time == null || time < 0 || errors == null) return null
  const histogram: Sample[] = []
  for (const entry of value.histogram) {
    const sample = parseSample(entry)
    if (sample != null) histogram.push(sample)
  }
  return new Result(timeStamp, length, time, errors, new Histogram(histogram))
}

function parseBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function parseLessonMode(value: unknown): LessonMode {
  return typeof value === 'string' && (LESSON_MODES as readonly string[]).includes(value)
    ? (value as LessonMode)
    : DEFAULT_SETTINGS.lessonMode
}

function parseSettings(value: unknown): KeybrSettings {
  if (!isRecord(value)) return makeSettings()
  return makeSettings({
    targetSpeed: nonNegative(value.targetSpeed, DEFAULT_SETTINGS.targetSpeed),
    dailyGoal: nonNegative(value.dailyGoal, DEFAULT_SETTINGS.dailyGoal),
    alphabetSize: nonNegative(value.alphabetSize, DEFAULT_SETTINGS.alphabetSize),
    recoverKeys: parseBoolean(value.recoverKeys, DEFAULT_SETTINGS.recoverKeys),
    naturalWords: parseBoolean(value.naturalWords, DEFAULT_SETTINGS.naturalWords),
    keyboardOrder: parseBoolean(value.keyboardOrder, DEFAULT_SETTINGS.keyboardOrder),
    capitals: nonNegative(value.capitals),
    punctuators: nonNegative(value.punctuators),
    repeatWords: nonNegative(value.repeatWords, DEFAULT_SETTINGS.repeatWords),
    length: nonNegative(value.length, DEFAULT_SETTINGS.length),
    keyboardLayout: parseKeyboardLayout(value.keyboardLayout),
    numbersBenford: parseBoolean(value.numbersBenford, DEFAULT_SETTINGS.numbersBenford),
    lessonMode: parseLessonMode(value.lessonMode),
    durationSeconds: nonNegative(value.durationSeconds, DEFAULT_SETTINGS.durationSeconds),
    wordCount: nonNegative(value.wordCount, DEFAULT_SETTINGS.wordCount),
    characterCount: nonNegative(value.characterCount, DEFAULT_SETTINGS.characterCount),
    customText:
      typeof value.customText === 'string'
        ? value.customText.slice(0, CUSTOM_TEXT_MAX_LENGTH)
        : DEFAULT_SETTINGS.customText,
    customLettersOnly: parseBoolean(value.customLettersOnly, DEFAULT_SETTINGS.customLettersOnly),
    customLowercase: parseBoolean(value.customLowercase, DEFAULT_SETTINGS.customLowercase),
    customRandomize: parseBoolean(value.customRandomize, DEFAULT_SETTINGS.customRandomize),
    stopOnError: parseBoolean(value.stopOnError, DEFAULT_SETTINGS.stopOnError),
    forgiveErrors: parseBoolean(value.forgiveErrors, DEFAULT_SETTINGS.forgiveErrors),
    spaceSkipsWords: parseBoolean(value.spaceSkipsWords, DEFAULT_SETTINGS.spaceSkipsWords),
  })
}

export function storedToResult(stored: StoredResult): Result {
  return new Result(
    stored.timeStamp,
    stored.length,
    stored.time,
    stored.errors,
    new Histogram(stored.histogram),
  )
}

export function resultToStored(result: Result): StoredResult {
  return {
    timeStamp: result.timeStamp,
    length: result.length,
    time: result.time,
    errors: result.errors,
    histogram: [...result.histogram].map((sample) => ({ ...sample })),
  }
}

function cloneStoredResult(stored: StoredResult): StoredResult {
  return {
    timeStamp: stored.timeStamp,
    length: stored.length,
    time: stored.time,
    errors: stored.errors,
    histogram: stored.histogram.map((sample) => ({ ...sample })),
  }
}

const PROFILE_FIELDS = ['results', 'settings', 'lessons', 'bestWpm'] as const

function hasProfileField(record: Record<string, unknown>): boolean {
  return PROFILE_FIELDS.some((key) => key in record)
}

/**
 * Migrates stored data to version 2. Version 2 and legacy data without a
 * version (or version 1) keep every recognizable field; missing or broken
 * fields fall back to defaults. Unknown future versions start fresh.
 */
function migrateProgress(value: unknown): KeybrProgress {
  if (!isRecord(value)) return createProgress()
  const version = value.version
  const legacy = version === 1 || version == null
  if (version !== PROGRESS_VERSION && !legacy) return createProgress()
  if (legacy && !hasProfileField(value)) return createProgress()

  const parsedResults: Result[] = []
  if (Array.isArray(value.results)) {
    for (const entry of value.results) {
      const result = parseStoredResult(entry)
      if (result != null) parsedResults.push(result)
    }
  }
  const results = recoverResults(parsedResults).map(resultToStored)
  return {
    version: 2,
    results: results.slice(-MAX_RESULTS),
    settings: parseSettings(value.settings),
    lessons: Math.round(nonNegative(value.lessons)),
    bestWpm: Math.round(nonNegative(value.bestWpm)),
  }
}

/**
 * Read a saved profile. Broken, foreign or future data falls back safely; old
 * versions and missing fields are migrated to version 2.
 */
export function parseProgress(raw: string | null): KeybrProgress {
  if (!raw) return createProgress()
  try {
    return migrateProgress(JSON.parse(raw) as unknown)
  } catch {
    return createProgress()
  }
}

function defaultStorage(): ProgressStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    // Accessing localStorage can throw (blocked storage / some private modes).
    return null
  }
}

/**
 * Load the profile from local storage. Missing storage, blocked access,
 * broken JSON and migration problems all return a valid default profile.
 */
export function loadProgress(
  storage: ProgressStorage | null = defaultStorage(),
): KeybrProgress {
  if (storage == null) return createProgress()
  try {
    storage.removeItem(LEGACY_STORAGE_KEY)
  } catch {
    // Removing the old key is best effort only.
  }
  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch {
    return createProgress()
  }
  return parseProgress(raw)
}

/**
 * Save the profile to local storage. A full or blocked storage does not throw;
 * the trainer keeps working with the in-memory profile and returns false.
 */
export function saveProgress(
  progress: KeybrProgress,
  storage: ProgressStorage | null = defaultStorage(),
): boolean {
  if (storage == null) return false
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress))
    return true
  } catch {
    return false
  }
}

function validDate(now: Date): Date {
  return Number.isFinite(now.getTime()) ? now : new Date()
}

/** Build the portable JSON document: version, timestamp, results, settings, counters. */
function createProgressExport(
  progress: KeybrProgress,
  now: Date = new Date(),
): ProgressExport {
  return {
    format: EXPORT_FORMAT,
    version: PROGRESS_VERSION,
    exportedAt: validDate(now).toISOString(),
    results: progress.results.map(cloneStoredResult),
    settings: { ...progress.settings },
    lessons: progress.lessons,
    bestWpm: progress.bestWpm,
  }
}

export function serializeProgressExport(
  progress: KeybrProgress,
  now: Date = new Date(),
): string {
  return JSON.stringify(createProgressExport(progress, now), null, 2)
}

export function progressExportFilename(now: Date = new Date()): string {
  return `tipp10-lernprofil-${validDate(now).toISOString().slice(0, 10)}.json`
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

function validateImportSettings(value: Record<string, unknown>): void {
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

function importSample(value: unknown, resultIndex: number): Sample {
  if (!isRecord(value)) {
    throw new ProgressImportError(`Die Datei enthält ungültige Ergebnisdaten (Nr. ${resultIndex + 1}).`)
  }
  const codePoint = nonNegativeInteger(value.codePoint)
  const hitCount = nonNegativeInteger(value.hitCount)
  const missCount = nonNegativeInteger(value.missCount)
  const timeToType = finiteNumber(value.timeToType)
  if (
    codePoint == null ||
    hitCount == null ||
    missCount == null ||
    timeToType == null ||
    timeToType < 0 ||
    !validateSample({ codePoint, hitCount, missCount, timeToType })
  ) {
    throw new ProgressImportError(
      `Die Datei enthält ungültige Ergebnisdaten (Nr. ${resultIndex + 1}).`,
    )
  }
  return { codePoint, hitCount, missCount, timeToType }
}

function importResult(value: unknown, index: number): StoredResult {
  if (!isRecord(value) || !Array.isArray(value.histogram)) {
    throw new ProgressImportError(`Die Datei enthält ein ungültiges Ergebnis (Nr. ${index + 1}).`)
  }
  const timeStamp = finiteNumber(value.timeStamp)
  const length = nonNegativeInteger(value.length)
  const time = finiteNumber(value.time)
  const errors = nonNegativeInteger(value.errors)
  if (timeStamp == null || length == null || time == null || time < 0 || errors == null) {
    throw new ProgressImportError(`Die Datei enthält ein ungültiges Ergebnis (Nr. ${index + 1}).`)
  }
  const histogram = value.histogram.map((entry) => importSample(entry, index))
  const result = new Result(timeStamp, length, time, errors, new Histogram(histogram))
  if (!result.validate()) {
    throw new ProgressImportError(
      `Ergebnis ${index + 1} in der Datei ist unvollständig oder ungültig.`,
    )
  }
  return resultToStored(result)
}

function importCounter(value: unknown, label: string): number {
  const number = finiteNumber(value)
  if (number == null || number < 0) {
    throw new ProgressImportError(`Der Zähler „${label}“ in der Datei ist ungültig.`)
  }
  return Math.round(number)
}

function validateImportVersion(parsed: Record<string, unknown>, requireVersion: boolean): void {
  const version = parsed.version
  if (version == null && !requireVersion) return
  if (version === 1 || version === PROGRESS_VERSION) return
  if (typeof version === 'number' && Number.isInteger(version) && version > PROGRESS_VERSION) {
    throw new ProgressImportError(
      'Die Datei stammt aus einer neueren Version und kann nicht importiert werden.',
    )
  }
  throw new ProgressImportError('Die Datei enthält keine gültige Version.')
}

/**
 * Strictly validate an imported JSON file and migrate it to version 2.
 * Exports from this app and raw saved profiles (also older versions) work;
 * malformed files throw a ProgressImportError with a readable message.
 */
export function parseImport(raw: string): KeybrProgress {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw) as unknown
  } catch {
    throw new ProgressImportError('Die Datei enthält kein gültiges JSON.')
  }
  if (!isRecord(parsed)) {
    throw new ProgressImportError('Die Datei enthält kein TIPP10-Lernprofil.')
  }

  const hasFormat = 'format' in parsed
  const isExport = parsed.format === EXPORT_FORMAT
  if (hasFormat && !isExport) {
    throw new ProgressImportError('Die Datei ist kein TIPP10-Lernprofil.')
  }
  if (isExport) {
    if (
      typeof parsed.exportedAt !== 'string' ||
      !Number.isFinite(Date.parse(parsed.exportedAt))
    ) {
      throw new ProgressImportError('Die Datei hat keinen gültigen Zeitstempel.')
    }
  }
  validateImportVersion(parsed, isExport)
  if (!isExport) {
    if (!hasProfileField(parsed)) {
      throw new ProgressImportError('Die Datei enthält kein TIPP10-Lernprofil.')
    }
  } else if (
    !('results' in parsed) ||
    !('settings' in parsed) ||
    !('lessons' in parsed) ||
    !('bestWpm' in parsed)
  ) {
    throw new ProgressImportError('Die Datei ist unvollständig.')
  }

  let yieldedResults: unknown[] = []
  if ('results' in parsed) {
    if (!Array.isArray(parsed.results)) {
      throw new ProgressImportError('Die Ergebnisliste in der Datei ist ungültig.')
    }
    yieldedResults = parsed.results
  }

  let settings: KeybrSettings
  if ('settings' in parsed) {
    if (!isRecord(parsed.settings)) {
      throw new ProgressImportError('Die Einstellungen in der Datei sind ungültig.')
    }
    validateImportSettings(parsed.settings)
    settings = parseSettings(parsed.settings)
  } else {
    settings = makeSettings()
  }

  const lessons = 'lessons' in parsed ? importCounter(parsed.lessons, 'Lektionen') : 0
  const bestWpm = 'bestWpm' in parsed ? importCounter(parsed.bestWpm, 'Besttempo') : 0

  const results: StoredResult[] = []
  const seen = new Set<string>()
  yieldedResults.forEach((entry, index) => {
    const result = importResult(entry, index)
    const key = storedResultKey(result)
    if (!seen.has(key)) {
      seen.add(key)
      results.push(result)
    }
  })

  return {
    version: 2,
    results: results.slice(-MAX_RESULTS),
    settings,
    lessons,
    bestWpm,
  }
}

/** Content identity of a result; histogram order does not matter. */
function storedResultKey(stored: StoredResult): string {
  const samples = stored.histogram
    .map(({ codePoint, hitCount, missCount, timeToType }) => [
      codePoint,
      hitCount,
      missCount,
      timeToType,
    ])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3])
  return JSON.stringify([stored.timeStamp, stored.length, stored.time, stored.errors, samples])
}

/**
 * Merge imported results into the current profile:
 * - results are united, exact duplicates are skipped, order is by timeStamp,
 *   and the list is capped at MAX_RESULTS;
 * - settings stay from the current profile;
 * - lessons counts new unique results on top of current and never drops
 *   below the imported counter;
 * - bestWpm is the best value of both profiles and the merged results.
 */
export function mergeProgress(current: KeybrProgress, imported: KeybrProgress): KeybrProgress {
  const seen = new Set(current.results.map(storedResultKey))
  const added: StoredResult[] = []
  for (const result of imported.results) {
    const key = storedResultKey(result)
    if (!seen.has(key)) {
      seen.add(key)
      added.push(result)
    }
  }
  const combined = [...current.results, ...added].sort((a, b) => a.timeStamp - b.timeStamp)
  const results = combined.slice(-MAX_RESULTS).map(cloneStoredResult)
  const lessons = Math.max(imported.lessons, current.lessons + added.length)
  const bestFromResults = combined.reduce((best, stored) => {
    const result = storedToResult(stored)
    return Math.max(best, Math.round(cpmToWpm(result.speed)))
  }, 0)
  return {
    version: 2,
    results,
    settings: { ...current.settings },
    lessons,
    bestWpm: Math.max(current.bestWpm, imported.bestWpm, bestFromResults),
  }
}

export function applyImport(
  current: KeybrProgress,
  imported: KeybrProgress,
  mode: ProgressImportMode,
): KeybrProgress {
  if (mode === 'merge') return mergeProgress(current, imported)
  return {
    version: 2,
    results: imported.results.map(cloneStoredResult),
    settings: { ...imported.settings },
    lessons: imported.lessons,
    bestWpm: imported.bestWpm,
  }
}
