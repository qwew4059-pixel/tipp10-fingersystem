/** Screen-reader announcements for trainer events, their text and rate limiting. */
import { PRACTICE_PAUSE_MINUTES } from './practicePause'

export type AnnouncementLimits = {
  /** Rolling window for the rate limit. */
  windowMs: number
  /** Maximum accepted announcements inside the rolling window. */
  maxInWindow: number
  /** Minimum distance between two accepted announcements. */
  minGapMs: number
  /** Identical messages are not repeated inside this window. */
  dedupeMs: number
}

export const ANNOUNCEMENT_LIMITS: AnnouncementLimits = {
  windowMs: 10_000,
  maxInWindow: 6,
  minGapMs: 400,
  dedupeMs: 3_000,
}

export type AnnouncementLimiterState = {
  recentAt: number[]
  lastText: string
  lastAt: number | null
}

export type AnnouncementDecision = {
  accepted: boolean
  state: AnnouncementLimiterState
  text: string
}

export function createAnnouncementLimiterState(): AnnouncementLimiterState {
  return { recentAt: [], lastText: '', lastAt: null }
}

function normalizeAnnouncement(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

/**
 * Decides whether a message may be announced. The limiter drops empty
 * messages, repeated identical text, messages inside the minimum gap and
 * messages above the rolling budget. Rejected messages keep the state intact
 * (apart from pruning old timestamps).
 */
export function admitAnnouncement(
  state: AnnouncementLimiterState,
  rawText: string,
  now: number,
  limits: AnnouncementLimits = ANNOUNCEMENT_LIMITS,
): AnnouncementDecision {
  const text = normalizeAnnouncement(rawText)
  const recentAt = state.recentAt.filter((at) => at <= now && now - at < limits.windowMs)
  const prunedState: AnnouncementLimiterState = { ...state, recentAt }
  if (text.length === 0) return { accepted: false, state: prunedState, text }

  const gap = state.lastAt == null ? Number.POSITIVE_INFINITY : now - state.lastAt
  if (state.lastAt != null && gap >= 0 && state.lastText === text && gap < limits.dedupeMs) {
    return { accepted: false, state: prunedState, text }
  }
  if (state.lastAt != null && gap >= 0 && gap < limits.minGapMs) {
    return { accepted: false, state: prunedState, text }
  }
  if (recentAt.length >= limits.maxInWindow) {
    return { accepted: false, state: prunedState, text }
  }

  return {
    accepted: true,
    text,
    state: {
      recentAt: [...recentAt, now],
      lastText: text,
      lastAt: now,
    },
  }
}

function keyLabel(key: string): string {
  return key === ' ' ? 'Leertaste' : key
}

export function formatLessonAnnouncement(
  lesson: number,
  focusLabel: string | null,
  restarted = false,
): string {
  const lead = restarted ? `Lektion ${lesson} neu gestartet.` : `Neue Lektion ${lesson} ist bereit.`
  return focusLabel ? `${lead} Fokus auf ${focusLabel}.` : lead
}

export type ResultAnnouncementInput = {
  lesson: number
  accepted: boolean
  wpm: number
  accuracy: number
  errors: number
  unlocked: readonly string[]
  focusLabel: string | null
  nextLesson?: number | null
}

export function formatResultAnnouncement(input: ResultAnnouncementInput): string {
  const lead = input.accepted
    ? `Lektion ${input.lesson} geschafft`
    : `Lektion ${input.lesson} beendet, nicht gewertet`
  const parts = [
    `${lead}: ${input.wpm} WPM, ${input.accuracy} Prozent Genauigkeit, ${input.errors} Fehler.`,
  ]
  if (input.unlocked.length > 0) parts.push(`Neu freigeschaltet: ${input.unlocked.join(', ')}.`)
  if (input.focusLabel) parts.push(`Fokus auf ${input.focusLabel}.`)
  if (input.nextLesson != null) parts.push(`Nächste Lektion ${input.nextLesson} ist bereit.`)
  return parts.join(' ')
}

export type AnnouncementMistake =
  | { kind: 'wrong'; typed: string; expected: string }
  | { kind: 'garbage'; count: number }
  | { kind: 'space-off' }
  | { kind: 'space-start' }

export function formatMistakeAnnouncement(mistake: AnnouncementMistake): string {
  switch (mistake.kind) {
    case 'wrong':
      return `Falsche Taste: Statt ${keyLabel(mistake.expected)} kam ${keyLabel(mistake.typed)}. Nochmal.`
    case 'garbage':
      return `${mistake.count === 1 ? '1 falsches Zeichen' : `${mistake.count} falsche Zeichen`}. Backspace löscht ${mistake.count === 1 ? 'es' : 'sie'}, dann nochmal.`
    case 'space-off':
      return 'Leertaste ist aus. Tippe den Rest des Wortes.'
    case 'space-start':
      return 'Erst einen Buchstaben tippen, dann überspringt die Leertaste den Rest.'
  }
}

export function formatPauseAnnouncement(): string {
  return `Du übst seit ${PRACTICE_PAUSE_MINUTES} Minuten. Gönn dir eine kurze Pause: Hände und Schultern lockern, Augen in die Ferne schauen.`
}
