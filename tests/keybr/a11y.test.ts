import { describe, expect, test } from 'bun:test'
import {
  admitAnnouncement,
  createAnnouncementLimiterState,
  formatLessonAnnouncement,
  formatMistakeAnnouncement,
  formatPauseAnnouncement,
  formatResultAnnouncement,
} from '../../src/lib/announcements'
import {
  PRACTICE_PAUSE_MINUTES,
  PRACTICE_PAUSE_THRESHOLD_MS,
  advancePracticePause,
  createPracticePauseState,
  isPracticePauseDue,
  resetPracticePause,
} from '../../src/lib/practicePause'

describe('screen-reader announcements', () => {
  test('lesson announcements cover new lessons, restarts and missing focus', () => {
    expect(formatLessonAnnouncement(3, 'H')).toBe('Neue Lektion 3 ist bereit. Fokus auf H.')
    expect(formatLessonAnnouncement(2, null)).toBe('Neue Lektion 2 ist bereit.')
    expect(formatLessonAnnouncement(2, 'E', true)).toBe('Lektion 2 neu gestartet. Fokus auf E.')
  })

  test('result announcement combines result, unlock and next lesson without duplicating it', () => {
    const text = formatResultAnnouncement({
      lesson: 3,
      accepted: true,
      wpm: 68,
      accuracy: 100,
      errors: 0,
      unlocked: ['H', 'I'],
      focusLabel: 'H',
      nextLesson: 4,
    })
    expect(text).toBe(
      'Lektion 3 geschafft: 68 WPM, 100 Prozent Genauigkeit, 0 Fehler. Neu freigeschaltet: H, I. Fokus auf H. Nächste Lektion 4 ist bereit.',
    )
    expect(
      formatResultAnnouncement({
        lesson: 2,
        accepted: false,
        wpm: 12,
        accuracy: 80,
        errors: 2,
        unlocked: [],
        focusLabel: 'Leertaste',
      }),
    ).toBe(
      'Lektion 2 beendet, nicht gewertet: 12 WPM, 80 Prozent Genauigkeit, 2 Fehler. Fokus auf Leertaste.',
    )
  })

  test('mistake announcements are explicit text, not only colour', () => {
    expect(formatMistakeAnnouncement({ kind: 'wrong', typed: 'x', expected: ' ' })).toBe(
      'Falsche Taste: Statt Leertaste kam x. Nochmal.',
    )
    expect(formatMistakeAnnouncement({ kind: 'garbage', count: 1 })).toBe(
      '1 falsches Zeichen. Backspace löscht es, dann nochmal.',
    )
    expect(formatMistakeAnnouncement({ kind: 'garbage', count: 2 })).toBe(
      '2 falsche Zeichen. Backspace löscht sie, dann nochmal.',
    )
    expect(formatMistakeAnnouncement({ kind: 'space-off' })).toBe(
      'Leertaste ist aus. Tippe den Rest des Wortes.',
    )
    expect(formatMistakeAnnouncement({ kind: 'space-start' })).toBe(
      'Erst einen Buchstaben tippen, dann überspringt die Leertaste den Rest.',
    )
  })

  test('pause announcement names the configured long-practice duration', () => {
    expect(formatPauseAnnouncement()).toContain(`seit ${PRACTICE_PAUSE_MINUTES} Minuten`)
  })

  test('limiter accepts the first message and normalises whitespace', () => {
    const decision = admitAnnouncement(
      createAnnouncementLimiterState(),
      '  Neue   Lektion 1 ',
      1_000,
    )
    expect(decision.accepted).toBe(true)
    expect(decision.text).toBe('Neue Lektion 1')
    expect(decision.state.recentAt).toEqual([1_000])
    expect(decision.state.lastText).toBe('Neue Lektion 1')
    expect(decision.state.lastAt).toBe(1_000)
  })

  test('limiter drops empty, duplicate, too-fast and over-budget messages', () => {
    const limits = { windowMs: 10_000, maxInWindow: 3, minGapMs: 400, dedupeMs: 2_000 }
    let state = createAnnouncementLimiterState()
    state = admitAnnouncement(state, 'eins', 0, limits).state

    expect(admitAnnouncement(state, '   ', 500, limits).accepted).toBe(false)
    expect(admitAnnouncement(state, 'zwei', 300, limits).accepted).toBe(false)

    const duplicate = admitAnnouncement(state, 'eins', 1_000, limits)
    expect(duplicate.accepted).toBe(false)
    expect(duplicate.state).toEqual(state)

    const second = admitAnnouncement(state, 'zwei', 500, limits)
    expect(second.accepted).toBe(true)
    state = second.state
    const third = admitAnnouncement(state, 'drei', 1_000, limits)
    expect(third.accepted).toBe(true)
    state = third.state

    const overBudget = admitAnnouncement(state, 'vier', 4_000, limits)
    expect(overBudget.accepted).toBe(false)
    expect(overBudget.state.recentAt).toEqual([0, 500, 1_000])

    const afterWindow = admitAnnouncement(state, 'vier', 11_000, limits)
    expect(afterWindow.accepted).toBe(true)
    expect(afterWindow.state.recentAt).toEqual([11_000])
  })

  test('limiter allows identical text again after the dedupe window', () => {
    const limits = { windowMs: 10_000, maxInWindow: 5, minGapMs: 400, dedupeMs: 2_000 }
    let state = admitAnnouncement(createAnnouncementLimiterState(), 'gleich', 0, limits).state
    expect(admitAnnouncement(state, 'gleich', 1_999, limits).accepted).toBe(false)
    const again = admitAnnouncement(state, 'gleich', 2_000, limits)
    expect(again.accepted).toBe(true)
    state = again.state
    expect(state.lastAt).toBe(2_000)
  })
})

describe('practice pause accounting', () => {
  test('reaches the 30-minute threshold exactly and not before', () => {
    const start = createPracticePauseState(1_000, true)
    const almost = advancePracticePause(start, 1_000 + PRACTICE_PAUSE_THRESHOLD_MS - 1, true)
    expect(isPracticePauseDue(almost)).toBe(false)
    const due = advancePracticePause(almost, 1_000 + PRACTICE_PAUSE_THRESHOLD_MS, true)
    expect(due.elapsedMs).toBe(PRACTICE_PAUSE_THRESHOLD_MS)
    expect(isPracticePauseDue(due)).toBe(true)
  })

  test('accumulates only visible time and ignores hidden gaps', () => {
    let state = createPracticePauseState(0, true)
    state = advancePracticePause(state, 60_000, false)
    expect(state).toEqual({ elapsedMs: 60_000, lastTickAt: null })
    state = advancePracticePause(state, 600_000, false)
    expect(state.elapsedMs).toBe(60_000)
    state = advancePracticePause(state, 1_200_000, true)
    expect(state.elapsedMs).toBe(60_000)
    expect(state.lastTickAt).toBe(1_200_000)
    state = advancePracticePause(state, 1_230_000, true)
    expect(state.elapsedMs).toBe(90_000)
  })

  test('a hidden start does not count until the tab is visible', () => {
    let state = createPracticePauseState(0, false)
    state = advancePracticePause(state, 50_000, false)
    expect(state.elapsedMs).toBe(0)
    state = advancePracticePause(state, 100_000, true)
    expect(state).toEqual({ elapsedMs: 0, lastTickAt: 100_000 })
  })

  test('ignores backward clock jumps and resets after dismissal', () => {
    let state = createPracticePauseState(10_000, true)
    state = advancePracticePause(state, 5_000, true)
    expect(state.elapsedMs).toBe(0)
    const reset = resetPracticePause(5_000, true)
    expect(reset).toEqual({ elapsedMs: 0, lastTickAt: 5_000 })
    expect(resetPracticePause(5_000, false)).toEqual({ elapsedMs: 0, lastTickAt: null })
  })
})
