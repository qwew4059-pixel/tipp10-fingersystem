import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { analyzeCustomText, type KeybrSettings } from '../../lib/keybr'
import { updateSettings, type KeybrProgress } from '../../lib/keybrProgress'
import { formatLessonAnnouncement } from '../../lib/announcements'

type LoadLesson = (
  state: KeybrProgress,
  kind?: 'start' | null,
  touched?: boolean,
) => { lessonNumber: number; focusLabel: string | null }

type UseCustomModeOptions = {
  progressRef: { current: KeybrProgress }
  onProgressChange: (next: KeybrProgress) => void
  settings: KeybrSettings
  changeSettings: (patch: Partial<KeybrSettings>) => void
  loadLesson: LoadLesson
  announce: (message: string) => void
  isTouched: () => boolean
}

/** State and actions of the inline custom-text panel. */
export function useCustomMode({
  progressRef,
  onProgressChange,
  settings,
  changeSettings,
  loadLesson,
  announce,
  isTouched,
}: UseCustomModeOptions) {
  const [customOpen, setCustomOpen] = useState(false)
  const [customDraft, setCustomDraft] = useState(() => progressRef.current.settings.customText)
  const [customError, setCustomError] = useState<string | null>(null)
  const customInputRef = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    setCustomDraft(settings.customText)
  }, [settings.customText])

  const customAnalysis = useMemo(
    () => analyzeCustomText({ ...settings, customText: customDraft }),
    [settings, customDraft],
  )

  const closeCustomPanel = useCallback(() => {
    setCustomOpen(false)
    setCustomError(null)
  }, [])

  const openCustomPanel = useCallback(() => {
    setCustomOpen(true)
    setCustomError(null)
  }, [])

  const updateCustomDraft = useCallback((value: string) => {
    setCustomDraft(value)
    setCustomError(null)
  }, [])

  const changeCustomOption = useCallback(
    (patch: Partial<KeybrSettings>) => {
      setCustomError(null)
      changeSettings(patch)
    },
    [changeSettings],
  )

  const startCustomLesson = useCallback(() => {
    const settingsNow = progressRef.current.settings
    const analysis = analyzeCustomText({ ...settingsNow, customText: customDraft })
    if (analysis.error != null) {
      setCustomError(analysis.error)
      return
    }
    const next = updateSettings(progressRef.current, {
      customText: customDraft,
      lessonMode: 'custom',
    })
    progressRef.current = next
    onProgressChange(next)
    setCustomError(null)
    setCustomOpen(true)
    customInputRef.current?.blur()
    const info = loadLesson(next, 'start', isTouched())
    announce(formatLessonAnnouncement(info.lessonNumber, info.focusLabel))
  }, [announce, customDraft, isTouched, loadLesson, onProgressChange, progressRef])

  return {
    customOpen,
    customDraft,
    customError,
    customAnalysis,
    customInputRef,
    openCustomPanel,
    updateCustomDraft,
    changeCustomOption,
    startCustomLesson,
    closeCustomPanel,
  }
}
