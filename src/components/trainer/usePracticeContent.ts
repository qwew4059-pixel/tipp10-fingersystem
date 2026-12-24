import { useCallback, useEffect, useRef, useState } from 'react'
import { updateSettings, type KeybrProgress } from '../../lib/keybrProgress'
import {
  isContentMode,
  isPracticeContentLoaded,
  loadPracticeContent,
  type PracticeContentMode,
} from '../../lib/practiceContent'

const CONTENT_ERROR =
  'Der Übungsinhalt konnte nicht geladen werden. Der adaptive Modus bleibt aktiv.'

type UsePracticeContentOptions = {
  progressRef: { current: KeybrProgress }
  onProgressChange: (next: KeybrProgress) => void
  reloadLesson: (state: KeybrProgress) => void
  isTouched: () => boolean
  initialLoading: boolean
}

/**
 * Loads word-list/code content on demand (dynamic import). While loading,
 * the selected content mode is already saved; an untouched lesson reloads
 * as soon as the chunk is ready. A touched lesson keeps running and gets
 * the content on the next lesson. Load errors fall back to adaptive mode.
 */
export function usePracticeContent({
  progressRef,
  onProgressChange,
  reloadLesson,
  isTouched,
  initialLoading,
}: UsePracticeContentOptions) {
  const [contentLoading, setContentLoading] = useState(initialLoading)
  const [contentError, setContentError] = useState<string | null>(null)
  const requestRef = useRef(0)
  const mountedRef = useRef(true)
  const initialStartedRef = useRef(false)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      requestRef.current += 1
    }
  }, [])

  const fallbackToAdaptive = useCallback(() => {
    const current = progressRef.current
    if (!isContentMode(current.settings.lessonMode)) return
    const next = updateSettings(current, { lessonMode: 'adaptive' })
    progressRef.current = next
    onProgressChange(next)
    if (!isTouched()) reloadLesson(next)
  }, [isTouched, onProgressChange, progressRef, reloadLesson])

  const startLoad = useCallback(
    (mode: PracticeContentMode, afterLoad: () => void) => {
      const request = ++requestRef.current
      setContentLoading(true)
      setContentError(null)
      void loadPracticeContent(mode)
        .then(() => {
          if (!mountedRef.current || request !== requestRef.current) return
          setContentLoading(false)
          afterLoad()
        })
        .catch(() => {
          if (!mountedRef.current || request !== requestRef.current) return
          setContentLoading(false)
          setContentError(CONTENT_ERROR)
          fallbackToAdaptive()
        })
    },
    [fallbackToAdaptive, progressRef],
  )

  // A restored profile in a content mode starts without text until loaded.
  useEffect(() => {
    if (!initialLoading || initialStartedRef.current) return
    initialStartedRef.current = true
    const state = progressRef.current
    const mode = state.settings.lessonMode
    if (!isContentMode(mode)) {
      setContentLoading(false)
      return
    }
    startLoad(mode, () => {
      const now = progressRef.current
      if (now.settings.lessonMode === mode) reloadLesson(now)
    })
  }, [initialLoading, progressRef, reloadLesson, startLoad])

  const selectContentMode = useCallback(
    (mode: PracticeContentMode) => {
      setContentError(null)
      const current = progressRef.current
      const loaded = isPracticeContentLoaded(mode, current.settings)
      const next = updateSettings(current, { lessonMode: mode })
      progressRef.current = next
      onProgressChange(next)
      if (loaded) {
        requestRef.current += 1
        setContentLoading(false)
        if (!isTouched()) reloadLesson(next)
        return
      }
      startLoad(mode, () => {
        const now = progressRef.current
        if (now.settings.lessonMode === mode && !isTouched()) reloadLesson(now)
      })
    },
    [isTouched, onProgressChange, progressRef, reloadLesson, startLoad],
  )

  /** Reloads a newly imported profile that uses a content mode. */
  const reloadContentMode = useCallback(
    (mode: PracticeContentMode) => {
      startLoad(mode, () => {
        const now = progressRef.current
        if (now.settings.lessonMode === mode) reloadLesson(now)
      })
    },
    [progressRef, reloadLesson, startLoad],
  )

  const resetContentState = useCallback(() => {
    requestRef.current += 1
    setContentLoading(false)
    setContentError(null)
  }, [])

  return {
    contentLoading,
    contentError,
    selectContentMode,
    reloadContentMode,
    resetContentState,
  }
}
