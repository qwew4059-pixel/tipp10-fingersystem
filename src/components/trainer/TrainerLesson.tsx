import { memo, useMemo } from 'react'
import { Attr, type Char } from '../../lib/keybr'
import { formatClock } from '../../lib/format'
import type { KeyboardLayout } from '../../lib/layouts'
import type { TodayGoal } from '../../lib/statistics'
import { BoltIcon, ClockIcon, TargetIcon } from '../Icons'
import { TodayGoalCompact } from '../TodayGoal'
import { TypingKeyboard, formatKeyLabel } from '../TypingKeyboard'
import { TrainerResult } from './TrainerResult'
import type {
  FocusState,
  LessonOutcome,
  LiveStats,
  PressedKey,
} from './types'

type TrainerLessonProps = {
  sessionNumber: number
  chapter: { kicker: string; title: string }
  modeTitle: string | null
  metaFocus: FocusState
  today: TodayGoal
  live: LiveStats
  text: string
  pos: number
  inputChars: readonly Char[]
  typoPending: boolean
  outcome: LessonOutcome | null
  targetWpm: number
  expectedChar: string | null
  pressed: PressedKey
  activeLayout: KeyboardLayout
  contentLoading: boolean
}

const TypingText = memo(function TypingText({
  units,
  typoPending,
}: {
  units: readonly (readonly Char[])[]
  typoPending: boolean
}) {
  return units.map((unit, unitIndex) => (
    <span className="typing-unit" key={unitIndex}>
      {unit.map((char, charIndex) => {
        const ch = String.fromCodePoint(char.codePoint)
        const isSpace = char.codePoint === 0x20
        let state: 'todo' | 'current' | 'correct' | 'wrong' = 'todo'
        if (char.attrs === Attr.Hit) state = 'correct'
        else if (char.attrs === Attr.Miss || char.attrs === Attr.Garbage) state = 'wrong'
        else if (char.attrs === Attr.Cursor) state = typoPending ? 'wrong' : 'current'
        const title =
          char.attrs === Attr.Miss
            ? 'Mit einem Fehler getippt'
            : char.attrs === Attr.Garbage
              ? 'Falsches Zeichen – Backspace löscht es'
              : char.attrs === Attr.Cursor && typoPending
                ? `Gemeint ist „${isSpace ? 'Leertaste' : ch}“`
                : undefined
        return (
          <span
            key={unitIndex + '-' + charIndex}
            className={`ch ch--${state}${isSpace ? ' ch--space' : ''}`}
            title={title}
          >
            {ch}
          </span>
        )
      })}
    </span>
  ))
})

/** Lesson header, live stats, typing text, result slot and keyboard. */
export function TrainerLesson({
  sessionNumber,
  chapter,
  modeTitle,
  metaFocus,
  today,
  live,
  text,
  pos,
  inputChars,
  typoPending,
  outcome,
  targetWpm,
  expectedChar,
  pressed,
  activeLayout,
  contentLoading,
}: TrainerLessonProps) {
  const totalChars = Array.from(text).length
  const progressPercent = totalChars > 0 ? Math.min(100, (pos / totalChars) * 100) : 0

  const typingUnits = useMemo(() => {
    const units: Char[][] = []
    let current: Char[] = []
    for (const char of inputChars) {
      current.push(char)
      if (char.codePoint === 0x20) {
        units.push(current)
        current = []
      }
    }
    if (current.length > 0) units.push(current)
    return units
  }, [inputChars])

  return (
    <>
      <p className="trainer-device-note">
        Für den PC gedacht: Der Trainer braucht eine Tastatur und einen größeren Bildschirm.
      </p>
      <div className="trainer-top">
        <div className="trainer-path">
          <span className="trainer-dot" aria-hidden="true" />
          <span className="mono">tipp10</span>
          <span className="trainer-path-sep" aria-hidden="true">
            /
          </span>
          <span className="mono trainer-path-file">
            lektion-{String(sessionNumber).padStart(2, '0')}.txt
          </span>
        </div>
        <div className="trainer-meta">
          <span className="pill">{modeTitle ? 'Lektionsmodus' : chapter.kicker}</span>
          <span className="trainer-unit-title">
            {metaFocus ? `Fokus ${formatKeyLabel(metaFocus.char)}` : (modeTitle ?? chapter.title)}
          </span>
        </div>
      </div>

      <div className="trainer-progress" aria-hidden="true">
        <span style={{ width: `${progressPercent}%` }} />
      </div>

      <TodayGoalCompact today={today} />

      <div className="trainer-stats">
        <div className="trainer-stat">
          <BoltIcon size={16} />
          <span className="trainer-stat-value">{live.wpm}</span>
          <span className="trainer-stat-label">WPM Tempo</span>
        </div>
        <div className="trainer-stat">
          <TargetIcon size={16} />
          <span className="trainer-stat-value">{live.accuracy}%</span>
          <span className="trainer-stat-label">Genauigkeit</span>
        </div>
        <div className="trainer-stat">
          <ClockIcon size={16} />
          <span className="trainer-stat-value">{formatClock(live.elapsedMs)}</span>
          <span className="trainer-stat-label">Zeit</span>
        </div>
        <div className="trainer-stat">
          <span className="trainer-stat-icon-text" aria-hidden="true">
            !
          </span>
          <span className="trainer-stat-value">{live.errors}</span>
          <span className="trainer-stat-label">Fehler</span>
        </div>
      </div>

      <div className="trainer-body trainer-live">
        <div className="typing-area" role="group" aria-roledescription="Übungstext">
          {text === '' && contentLoading ? (
            <p className="typing-text typing-text--loading" role="status">
              Übungsinhalt wird geladen …
            </p>
          ) : (
            <p className="typing-text" lang={modeTitle === 'Code' ? 'en' : 'de'}>
              <TypingText units={typingUnits} typoPending={typoPending} />
            </p>
          )}
        </div>
        <div className="trainer-result-slot">
          {outcome && <TrainerResult outcome={outcome} targetWpm={targetWpm} />}
        </div>
      </div>

      <div className="trainer-keyboard">
        <TypingKeyboard expectedChar={expectedChar} pressed={pressed} layout={activeLayout} />
      </div>
    </>
  )
}
