import { useCallback, useEffect, useRef, useState } from 'react'
import {
  PRACTICE_PAUSE_TICK_MS,
  advancePracticePause,
  createPracticePauseState,
  isPracticePauseDue,
} from '../lib/practicePause'

type UsePracticePauseOptions = {
  onDue?: () => void
}

/**
 * Counts visible practice time while the trainer is mounted. After 30 active
 * minutes the non-blocking pause hint is shown once and announced. Leaves,
 * hidden tabs and dismissal restart the accounting via the pure helpers.
 */
export function usePracticePause({ onDue }: UsePracticePauseOptions = {}): {
  showPauseHint: boolean
  dismissPauseHint: () => void
} {
  const [showPauseHint, setShowPauseHint] = useState(false)
  const stateRef = useRef<ReturnType<typeof createPracticePauseState> | null>(null)
  if (stateRef.current === null) {
    stateRef.current = createPracticePauseState(Date.now(), document.visibilityState !== 'hidden')
  }
  const showRef = useRef(false)
  const onDueRef = useRef(onDue)
  onDueRef.current = onDue

  useEffect(() => {
    const tick = () => {
      const now = Date.now()
      const visible = document.visibilityState !== 'hidden'
      const state = stateRef.current
      if (!state) return
      stateRef.current = advancePracticePause(state, now, visible)
      if (!showRef.current && isPracticePauseDue(stateRef.current)) {
        showRef.current = true
        setShowPauseHint(true)
        onDueRef.current?.()
      }
    }
    const onVisibility = () => tick()
    const timer = window.setInterval(tick, PRACTICE_PAUSE_TICK_MS)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const dismissPauseHint = useCallback(() => {
    showRef.current = false
    setShowPauseHint(false)
    stateRef.current = createPracticePauseState(
      Date.now(),
      document.visibilityState !== 'hidden',
    )
  }, [])

  return { showPauseHint, dismissPauseHint }
}
