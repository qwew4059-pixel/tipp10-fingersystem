/** Pure accounting for the calm practice-pause hint after 30 active minutes. */

export const PRACTICE_PAUSE_MINUTES = 30
export const PRACTICE_PAUSE_THRESHOLD_MS = PRACTICE_PAUSE_MINUTES * 60_000
export const PRACTICE_PAUSE_TICK_MS = 15_000

export type PracticePauseState = {
  elapsedMs: number
  lastTickAt: number | null
}

/** Starts accounting; a hidden tab does not begin counting until it is visible. */
export function createPracticePauseState(now: number, visible: boolean): PracticePauseState {
  return { elapsedMs: 0, lastTickAt: visible ? now : null }
}

/**
 * Adds the time since the last tick only while the tab is visible. Hiding the
 * tab clears the tick mark, so a hidden pause never counts as practice time.
 */
export function advancePracticePause(
  state: PracticePauseState,
  now: number,
  visible: boolean,
): PracticePauseState {
  if (!visible) {
    if (state.lastTickAt === null) return state
    const delta = Math.max(0, now - state.lastTickAt)
    return { elapsedMs: state.elapsedMs + delta, lastTickAt: null }
  }
  if (state.lastTickAt === null) return { ...state, lastTickAt: now }
  const delta = Math.max(0, now - state.lastTickAt)
  return { elapsedMs: state.elapsedMs + delta, lastTickAt: now }
}

export function isPracticePauseDue(state: PracticePauseState): boolean {
  return state.elapsedMs >= PRACTICE_PAUSE_THRESHOLD_MS
}

/** Resets the accounting after the hint was dismissed or the trainer restarted. */
export function resetPracticePause(now: number, visible: boolean): PracticePauseState {
  return createPracticePauseState(now, visible)
}
