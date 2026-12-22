import { useCallback, useEffect, useRef, useState } from 'react'
import { admitAnnouncement, createAnnouncementLimiterState } from '../lib/announcements'

/**
 * One persistent polite live region for the trainer. Events pass through the
 * shared limiter so rapid lesson skips or repeated mistakes cannot flood a
 * screen reader. Identical consecutive text clears the region briefly so the
 * same message is announced again after the dedupe window.
 */
export function useLiveAnnouncer(): { message: string; announce: (text: string) => void } {
  const [message, setMessage] = useState('')
  const stateRef = useRef(createAnnouncementLimiterState())
  const currentRef = useRef('')
  const timersRef = useRef<number[]>([])

  const announce = useCallback((text: string) => {
    const decision = admitAnnouncement(stateRef.current, text, performance.now())
    if (!decision.accepted) return
    stateRef.current = decision.state

    if (currentRef.current === decision.text) {
      currentRef.current = ''
      setMessage('')
      const timer = window.setTimeout(() => {
        timersRef.current = timersRef.current.filter((entry) => entry !== timer)
        currentRef.current = decision.text
        setMessage(decision.text)
      }, 60)
      timersRef.current.push(timer)
      return
    }

    currentRef.current = decision.text
    setMessage(decision.text)
  }, [])

  useEffect(
    () => () => {
      for (const timer of timersRef.current) window.clearTimeout(timer)
      timersRef.current = []
    },
    [],
  )

  return { message, announce }
}
