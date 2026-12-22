import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Feedback,
  Result,
  TimeToType,
  analyzeCustomText,
  generateLessonText,
  makeStats,
  type Char,
  type KeybrSettings,
  type KeyboardInputEvent,
  type LessonKeys,
  type LessonMode,
} from '../../lib/keybr'
import {
  CPM_PER_WPM,
  cpmToWpm,
  createProgress,
  prepareLesson,
  progressSummary,
  recentLessons,
  recordResult,
  updateSettings,
  type KeybrProgress,
} from '../../lib/keybrProgress'
import { getKeyboardLayout, keyForChar } from '../../lib/layouts'
import { START_EVENT } from '../../lib/events'
import {
  formatLessonAnnouncement,
  formatMistakeAnnouncement,
  formatPauseAnnouncement,
  formatResultAnnouncement,
} from '../../lib/announcements'
import { useLiveAnnouncer } from '../../hooks/useLiveAnnouncer'
import { usePracticePause } from '../../hooks/usePracticePause'
import { charAtCodePoint, lessonTransition, type LessonTransition } from '../../lib/trainerLogic'
import {
  isTouchedInput,
  makeFocus,
  makeTextInput,
  visibleGarbageCount,
} from './trainerHelpers'
import { useProgressTransfer } from './useProgressTransfer'
import type {
  FocusState,
  LessonOutcome,
  LiveStats,
  MistakeHint,
  PressedKey,
} from './types'

const EMPTY_LIVE: LiveStats = { wpm: 0, accuracy: 100, errors: 0, elapsedMs: 0 }

function labelForChar(char: string): string {
  return char === ' ' ? 'Leertaste' : char
}

function focusLabelFromKeys(keys: LessonKeys | null): string | null {
  if (!keys) return null
  const focus = keys.findFocusedKey()
  return focus ? labelForChar(String.fromCodePoint(focus.letter.codePoint)) : null
}

function focusCharLabel(focus: FocusState): string | null {
  return focus ? labelForChar(focus.char) : null
}

type UseKeybrSessionOptions = {
  progress: KeybrProgress
  onProgressChange: (next: KeybrProgress) => void
  onActiveChange: (active: boolean) => void
}

/**
 * State and actions of the continuous keybr trainer. The hook owns lesson
 * generation, typing input, timing, settings, modes and the profile
 * transitions; import/export lives in useProgressTransfer. Components only
 * render its values.
 */
export function useKeybrSession({
  progress,
  onProgressChange,
  onActiveChange,
}: UseKeybrSessionOptions) {
  const progressRef = useRef(progress)
  const { message: announcement, announce } = useLiveAnnouncer()
  const { showPauseHint, dismissPauseHint } = usePracticePause({
    onDue: () => announce(formatPauseAnnouncement()),
  })

  // The first lesson is generated during the first render, so the very first
  // keystroke goes into a ready text input. No start button, no dead click.
  const [initial] = useState(() => {
    const state = progressRef.current
    const { lesson, lessonKeys } = prepareLesson(state)
    const initialText = generateLessonText(lesson, lessonKeys, state.settings)
    return {
      text: initialText,
      lessonKeys,
      focus: makeFocus(lessonKeys),
      sessionNumber: state.lessons + 1,
      mode: state.settings.lessonMode,
    }
  })
  const [text, setText] = useState(initial.text)
  const [inputChars, setInputChars] = useState<readonly Char[]>(() =>
    makeTextInput(initial.text, progressRef.current.settings).chars,
  )
  const [pos, setPos] = useState(0)
  const [typoPending, setTypoPending] = useState(false)
  const [live, setLive] = useState<LiveStats>(EMPTY_LIVE)
  const [outcome, setOutcome] = useState<LessonOutcome | null>(null)
  const [lastMistake, setLastMistake] = useState<MistakeHint | null>(null)
  const [pressed, setPressed] = useState<PressedKey>(null)
  const [focusState, setFocusState] = useState<FocusState>(initial.focus)
  const [sessionNumber, setSessionNumber] = useState(initial.sessionNumber)
  const [currentKeys, setCurrentKeys] = useState<LessonKeys>(initial.lessonKeys)
  const [activeMode, setActiveMode] = useState<LessonMode>(initial.mode)
  const [activeLayoutId, setActiveLayoutId] = useState(progressRef.current.settings.keyboardLayout)
  const [customOpen, setCustomOpen] = useState(false)
  const [customDraft, setCustomDraft] = useState(() => progressRef.current.settings.customText)
  const [customError, setCustomError] = useState<string | null>(null)

  const textRef = useRef(initial.text)
  const activeModeRef = useRef<LessonMode>(initial.mode)
  const customInputRef = useRef<HTMLTextAreaElement | null>(null)
  const durationStartedAtRef = useRef<number | null>(null)
  const durationTimerRef = useRef<number | null>(null)
  const finishRef = useRef<() => void>(() => {})
  const inputRef = useRef<ReturnType<typeof makeTextInput> | null>(null)
  if (inputRef.current === null) {
    inputRef.current = makeTextInput(initial.text, progressRef.current.settings)
  }
  const timeToTypeRef = useRef(new TimeToType())
  const startedAtRef = useRef(performance.now())
  const lessonKeysRef = useRef<LessonKeys | null>(initial.lessonKeys)
  const sessionNumberRef = useRef(initial.sessionNumber)
  const processRef = useRef<(ch: string) => void>(() => {})
  const pressedTimer = useRef<number | null>(null)
  const mistakeTimer = useRef<number | null>(null)

  const settings = progress.settings
  const activeLayout = getKeyboardLayout(activeLayoutId)
  const targetWpm = Math.round(cpmToWpm(settings.targetSpeed))

  // Lesson keys of the text that is actually on screen. They change only
  // when a lesson is loaded, so a settings change mid-lesson cannot make the
  // overview claim a focus that the running text does not contain.
  const history = useMemo(() => recentLessons(progress), [progress])
  const summary = useMemo(() => progressSummary(progress), [progress])
  const customAnalysis = useMemo(
    () => analyzeCustomText({ ...settings, customText: customDraft }),
    [settings, customDraft],
  )

  useEffect(() => {
    progressRef.current = progress
  }, [progress])

  useEffect(() => {
    setCustomDraft(progress.settings.customText)
  }, [progress.settings.customText])

  useEffect(() => {
    announce(
      formatLessonAnnouncement(initial.sessionNumber, focusLabelFromKeys(initial.lessonKeys)),
    )
  }, [announce, initial])

  const clearTimers = useCallback(() => {
    if (pressedTimer.current) {
      window.clearTimeout(pressedTimer.current)
      pressedTimer.current = null
    }
    if (mistakeTimer.current) {
      window.clearTimeout(mistakeTimer.current)
      mistakeTimer.current = null
    }
    if (durationTimerRef.current != null) {
      window.clearTimeout(durationTimerRef.current)
      durationTimerRef.current = null
    }
  }, [])

  // While the trainer is on screen, keys belong to the lesson. This keeps the
  // global "T" theme shortcut quiet, so "t" is always typed as "t".
  useEffect(() => {
    onActiveChange(true)
    return () => {
      onActiveChange(false)
      clearTimers()
    }
  }, [onActiveChange, clearTimers])

  const syncInput = useCallback((input: ReturnType<typeof makeTextInput>) => {
    setInputChars(input.chars)
    setPos(input.pos)
  }, [])

  const applyLessonTransition = useCallback((kind: LessonTransition, touched = false) => {
    const next = lessonTransition(sessionNumberRef.current, kind, touched)
    sessionNumberRef.current = next.sessionNumber
    setSessionNumber(next.sessionNumber)
    if (next.clearOutcome) setOutcome(null)
    return next
  }, [])

  const startSession = useCallback(
    (nextText: string, input: ReturnType<typeof makeTextInput>) => {
      clearTimers()
      durationStartedAtRef.current = null
      inputRef.current = input
      textRef.current = nextText
      timeToTypeRef.current = new TimeToType()
      startedAtRef.current = performance.now()
      setText(nextText)
      syncInput(input)
      setTypoPending(false)
      setLastMistake(null)
      setPressed(null)
      setLive(EMPTY_LIVE)
    },
    [clearTimers, syncInput],
  )

  // Loads a lesson. A null transition regenerates the running lesson in place
  // (untouched lesson + settings change); otherwise the session counter and
  // the inline result follow the kind of change.
  const loadLesson = useCallback(
    (
      state: KeybrProgress,
      kind: LessonTransition | null = null,
      touched = false,
      prepared?: ReturnType<typeof prepareLesson>,
    ) => {
      const { lesson, lessonKeys } = prepared ?? prepareLesson(state)
      const nextText = generateLessonText(lesson, lessonKeys, state.settings)
      activeModeRef.current = state.settings.lessonMode
      setActiveMode(state.settings.lessonMode)
      setActiveLayoutId(state.settings.keyboardLayout)
      lessonKeysRef.current = lessonKeys
      setCurrentKeys(lessonKeys)
      const focus = makeFocus(lessonKeys)
      setFocusState(focus)
      if (kind != null) applyLessonTransition(kind, touched)
      startSession(nextText, makeTextInput(nextText, state.settings))
      return { lessonNumber: sessionNumberRef.current, focusLabel: focusCharLabel(focus) }
    },
    [applyLessonTransition, startSession],
  )

  // Skip (Ctrl+→): next lesson, next session number, old result hidden.
  const beginLesson = useCallback(
    (state?: KeybrProgress) => {
      const info = loadLesson(state ?? progressRef.current, 'skip')
      announce(formatLessonAnnouncement(info.lessonNumber, info.focusLabel))
    },
    [announce, loadLesson],
  )

  // keybr "reset lesson": start the same text from the beginning.
  const restartLesson = useCallback(() => {
    const currentText = textRef.current
    applyLessonTransition('restart')
    startSession(currentText, makeTextInput(currentText, progressRef.current.settings))
    announce(
      formatLessonAnnouncement(
        sessionNumberRef.current,
        focusLabelFromKeys(lessonKeysRef.current),
        true,
      ),
    )
  }, [announce, applyLessonTransition, startSession])

  const finishLesson = useCallback(() => {
    const steps = inputRef.current?.steps ?? []
    const stats = makeStats(steps)
    const result = Result.fromStats(Date.now(), stats)
    const accepted = result.validate()
    const prevKeys = lessonKeysRef.current
    const prevIncluded = new Set(
      prevKeys ? prevKeys.findIncludedKeys().map(({ letter }) => letter.codePoint) : [],
    )
    const prevProgress = progressRef.current
    const lessonNumber = prevProgress.lessons + 1
    const nextProgress = recordResult(prevProgress, result)

    // What the keybr engine decides for the next lesson; the same prepared
    // lesson seeds the new text below (no second prepareLesson call).
    const prepared = prepareLesson(nextProgress)
    const { lessonKeys: nextKeys } = prepared
    const unlocked = nextKeys
      .findIncludedKeys()
      .filter(({ letter, isForced }) => !prevIncluded.has(letter.codePoint) && !isForced)
      .map(({ letter }) => letter.label)
    const focus = nextKeys.findFocusedKey()

    progressRef.current = nextProgress
    onProgressChange(nextProgress)
    const nextOutcome: LessonOutcome = {
      mode: activeModeRef.current,
      accepted,
      chars: stats.length,
      score: accepted ? Math.round(result.score) : 0,
      unlocked,
      focus: focus
        ? { char: String.fromCodePoint(focus.letter.codePoint), confidence: focus.confidence }
        : null,
      lesson: lessonNumber,
      wpm: Math.round(cpmToWpm(stats.speed)),
      accuracy: Math.round(stats.accuracy * 100),
      errors: stats.errors,
      elapsedMs: stats.time,
    }
    setOutcome(nextOutcome)

    // Continuous lesson: the next text is ready in the same keystroke, and
    // the result stays visible above the keyboard.
    const nextLesson = loadLesson(nextProgress, 'finish', true, prepared)
    announce(
      formatResultAnnouncement({
        lesson: nextOutcome.lesson,
        accepted: nextOutcome.accepted,
        wpm: nextOutcome.wpm,
        accuracy: nextOutcome.accuracy,
        errors: nextOutcome.errors,
        unlocked: nextOutcome.unlocked,
        focusLabel: nextOutcome.focus ? labelForChar(nextOutcome.focus.char) : null,
        nextLesson: nextLesson.lessonNumber,
      }),
    )
  }, [announce, loadLesson, onProgressChange])

  finishRef.current = finishLesson

  // The latest keystroke handler, read by one stable window listener.
  processRef.current = (typed: string) => {
    const input = inputRef.current
    if (!input || input.completed) return
    const currentText = textRef.current
    const i = input.pos
    const expected = charAtCodePoint(currentText, i)
    if (expected == null) return
    const now = performance.now()
    if (activeModeRef.current === 'duration' && durationStartedAtRef.current == null) {
      durationStartedAtRef.current = now
      const limitMs = Math.max(1, progressRef.current.settings.durationSeconds) * 1000
      durationTimerRef.current = window.setTimeout(() => {
        durationTimerRef.current = null
        finishRef.current()
      }, limitMs)
    }
    // keybr's TimeToType: time since the last input event, divided by held
    // modifier keys plus one. The very first value is large and gets filtered
    // out later by the histogram.
    const timeToType = timeToTypeRef.current.measure({ timeStamp: now })

    const cap = keyForChar(typed, activeLayout)
    if (cap) {
      setPressed({ id: cap.id, wrong: typed !== expected })
      if (pressedTimer.current) window.clearTimeout(pressedTimer.current)
      pressedTimer.current = window.setTimeout(() => setPressed(null), 160)
    }

    const feedback = input.onInput(now, 'appendChar', typed.codePointAt(0)!, timeToType)
    syncInput(input)
    if (input.completed) {
      finishLesson()
      return
    }
    const advanced = input.pos > i
    const garbageCount = visibleGarbageCount(input)
    // With stopOnError off and forgiveErrors off, visible garbage blocks the
    // cursor until Backspace removes it. Typing the expected key again would
    // only add more garbage, so the hint must ask for Backspace instead of
    // saying "Statt e kam e".
    const needsBackspace = garbageCount > 0 && !input.forgiveErrors
    if (feedback === Feedback.Failed || (typed !== expected && !advanced && input.hasTypo)) {
      setTypoPending(true)
      if (needsBackspace) {
        const mistake = { kind: 'garbage', count: garbageCount } as const
        setLastMistake(mistake)
        announce(formatMistakeAnnouncement(mistake))
      } else if (typed !== expected) {
        const mistake = { kind: 'wrong', typed, expected } as const
        setLastMistake(mistake)
        announce(formatMistakeAnnouncement(mistake))
      } else {
        setLastMistake(null)
      }
      if (mistakeTimer.current) window.clearTimeout(mistakeTimer.current)
      mistakeTimer.current = window.setTimeout(() => setLastMistake(null), 2000)
    } else if (!advanced && feedback === Feedback.Succeeded && typed === ' ' && expected !== ' ') {
      // Space is ignored at the start of a word (or everywhere when word
      // skipping is off). Explain why nothing happened.
      const mistake = input.spaceSkipsWords
        ? ({ kind: 'space-start' } as const)
        : ({ kind: 'space-off' } as const)
      setLastMistake(mistake)
      announce(formatMistakeAnnouncement(mistake))
      if (mistakeTimer.current) window.clearTimeout(mistakeTimer.current)
      mistakeTimer.current = window.setTimeout(() => setLastMistake(null), 2000)
    } else if (advanced || feedback === Feedback.Recovered) {
      setTypoPending(false)
      setLastMistake(null)
      if (mistakeTimer.current) {
        window.clearTimeout(mistakeTimer.current)
        mistakeTimer.current = null
      }
    }
  }

  const typeChar = useCallback((char: string) => {
    processRef.current(char)
  }, [])

  const recordKey = useCallback((event: KeyboardInputEvent) => {
    timeToTypeRef.current.add(event)
  }, [])

  const backspace = useCallback(
    (clearWord: boolean) => {
      const input = inputRef.current
      if (!input) return
      const now = performance.now()
      // Backspace is an input event too: measuring resets the start time,
      // so the wait before Backspace is not billed to the next character.
      const timeToType = timeToTypeRef.current.measure({ timeStamp: now })
      input.onInput(now, clearWord ? 'clearWord' : 'clearChar', 0, timeToType)
      syncInput(input)
      const garbageCount = visibleGarbageCount(input)
      if (garbageCount > 0 && !input.forgiveErrors) {
        const mistake = { kind: 'garbage', count: garbageCount } as const
        setLastMistake(mistake)
        announce(formatMistakeAnnouncement(mistake))
      } else {
        setLastMistake(null)
      }
      if (mistakeTimer.current) {
        window.clearTimeout(mistakeTimer.current)
        mistakeTimer.current = null
      }
      setTypoPending(input.hasTypo)
    },
    [announce, syncInput],
  )

  // Live tempo, accuracy and timer for the current lesson.
  useEffect(() => {
    const timer = window.setInterval(() => {
      const elapsed = Math.max(1, performance.now() - startedAtRef.current)
      const steps = inputRef.current?.steps ?? []
      const correct = steps.length
      const errors = steps.filter((step) => step.typo).length
      const wpm =
        correct > 0 ? Math.round(correct / CPM_PER_WPM / Math.max(elapsed / 60000, 1 / 60000)) : 0
      const accuracy = correct > 0 ? Math.round(((correct - errors) / correct) * 100) : 100
      setLive({ wpm, accuracy, errors, elapsedMs: elapsed })
    }, 200)
    return () => window.clearInterval(timer)
  }, [])

  // "Lektion starten" buttons on other pages bring a fresh lesson. If the
  // current lesson was not touched yet, keep its session number.
  useEffect(() => {
    const onStart = () =>
      loadLesson(progressRef.current, 'start', isTouchedInput(inputRef.current))
    window.addEventListener(START_EVENT, onStart)
    return () => window.removeEventListener(START_EVENT, onStart)
  }, [loadLesson])

  const changeSettings = useCallback(
    (patch: Partial<KeybrSettings>) => {
      const next = updateSettings(progressRef.current, patch)
      progressRef.current = next
      onProgressChange(next)
      const input = inputRef.current
      if (!input || !isTouchedInput(input)) {
        // Untouched lessons regenerate at once, so the effect of a setting is
        // visible immediately. The session number and an inline result of the
        // previous lesson stay as they are.
        loadLesson(next)
      } else {
        // Lesson in progress: input flags apply to the running TextInput at
        // once; the text and the lesson keys stay frozen until next lesson.
        input.applySettings({
          stopOnError: next.settings.stopOnError,
          forgiveErrors: next.settings.forgiveErrors,
          spaceSkipsWords: next.settings.spaceSkipsWords,
        })
        syncInput(input)
        setTypoPending(input.hasTypo)
      }
    },
    [loadLesson, onProgressChange, syncInput],
  )

  const selectLessonMode = useCallback(
    (mode: Exclude<LessonMode, 'custom'>) => {
      setCustomOpen(false)
      setCustomError(null)
      changeSettings({ lessonMode: mode })
    },
    [changeSettings],
  )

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
    const info = loadLesson(next, 'start', isTouchedInput(inputRef.current))
    announce(formatLessonAnnouncement(info.lessonNumber, info.focusLabel))
  }, [announce, customDraft, loadLesson, onProgressChange])

  const returnToAdaptive = useCallback(() => {
    setCustomOpen(false)
    setCustomError(null)
    const current = progressRef.current
    if (current.settings.lessonMode === 'adaptive' && activeModeRef.current === 'adaptive') {
      return
    }
    const next = updateSettings(current, { lessonMode: 'adaptive' })
    progressRef.current = next
    onProgressChange(next)
    customInputRef.current?.blur()
    const info = loadLesson(next, 'start', isTouchedInput(inputRef.current))
    announce(formatLessonAnnouncement(info.lessonNumber, info.focusLabel))
  }, [announce, loadLesson, onProgressChange])

  const resetProgress = useCallback(() => {
    if (!window.confirm('Wirklich den gesamten Lernfortschritt auf diesem Gerät zurücksetzen?')) {
      return
    }
    const next = createProgress(progressRef.current.settings)
    progressRef.current = next
    onProgressChange(next)
    const info = loadLesson(next, 'reset')
    announce(`Fortschritt zurückgesetzt. ${formatLessonAnnouncement(info.lessonNumber, info.focusLabel)}`)
  }, [announce, loadLesson, onProgressChange])

  const handleImportApplied = useCallback(
    (next: KeybrProgress) => {
      progressRef.current = next
      onProgressChange(next)

      // Reload the trainer from the imported profile: new settings take effect
      // and a fresh lesson starts with the session number after the import.
      const nextSession = next.lessons + 1
      sessionNumberRef.current = nextSession
      setSessionNumber(nextSession)
      setOutcome(null)
      loadLesson(next)
    },
    [loadLesson, onProgressChange],
  )

  const data = useProgressTransfer({ progressRef, onImport: handleImportApplied })

  return {
    text,
    inputChars,
    pos,
    typoPending,
    live,
    announcement,
    showPauseHint,
    dismissPauseHint,
    outcome,
    lastMistake,
    pressed,
    focusState,
    sessionNumber,
    currentKeys,
    ...data,
    activeMode,
    activeLayoutId,
    customOpen,
    customDraft,
    customError,
    settings,
    activeLayout,
    targetWpm,
    history,
    summary,
    customAnalysis,
    customInputRef,
    beginLesson,
    restartLesson,
    changeSettings,
    selectLessonMode,
    openCustomPanel,
    startCustomLesson,
    returnToAdaptive,
    updateCustomDraft,
    changeCustomOption,
    resetProgress,
    backspace,
    typeChar,
    recordKey,
  }
}
