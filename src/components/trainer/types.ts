import type { LessonMode } from '../../lib/keybr'
import type { KeybrProgress } from '../../lib/keybrProgress'

export type LiveStats = {
  wpm: number
  accuracy: number
  errors: number
  elapsedMs: number
}

export type FocusState = { label: string; char: string } | null

export type MistakeHint =
  | { kind: 'wrong'; typed: string; expected: string }
  | { kind: 'garbage'; count: number }
  | { kind: 'space-off' }
  | { kind: 'space-start' }

export type LessonOutcome = {
  mode: LessonMode
  accepted: boolean
  chars: number
  score: number
  unlocked: string[]
  focus: { char: string; confidence: number | null } | null
  lesson: number
  wpm: number
  accuracy: number
  errors: number
  elapsedMs: number
}

export type ImportPreview = { fileName: string; progress: KeybrProgress }

export type DataMessage = { kind: 'error' | 'success'; text: string }

export type PressedKey = { id: string; wrong: boolean } | null
