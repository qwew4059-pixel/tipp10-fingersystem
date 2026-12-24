import { useCallback, useMemo } from 'react'
import { CHAPTERS, chapterForLetter } from '../lib/chapters'
import {
  altGrNeeded,
  fingerForChar,
  keyForChar,
  shiftNeeded,
} from '../lib/layouts'
import { computeToday } from '../lib/statistics'
import { charAtCodePoint } from '../lib/trainerLogic'
import type { KeybrProgress } from '../lib/keybrProgress'
import { TrainerFooter } from './trainer/TrainerFooter'
import { TrainerLesson } from './trainer/TrainerLesson'
import { TrainerPauseHint } from './trainer/TrainerPauseHint'
import { TrainerModes } from './trainer/TrainerModes'
import { TrainerOverview } from './trainer/TrainerOverview'
import { TrainerSettings } from './trainer/TrainerSettings'
import type { FocusState } from './trainer/types'
import { useKeybrSession } from './trainer/useKeybrSession'
import { useTrainerShortcuts } from './trainer/useTrainerShortcuts'

type TrainerProps = {
  progress: KeybrProgress
  onProgressChange: (next: KeybrProgress) => void
  onActiveChange: (active: boolean) => void
  className?: string
}

/**
 * The keybr practice trainer in the TIPP10 shell: a lesson is ready to type
 * the moment the trainer appears. Finishing a lesson records the result and
 * immediately starts the next text; the result stays inline above the
 * keyboard. Esc / Ctrl+← restart, Ctrl+→ skips. Settings, key confidence,
 * summary gauges and history live in the panel below the keyboard.
 */
export function Trainer({ progress, onProgressChange, onActiveChange, className }: TrainerProps) {
  const session = useKeybrSession({ progress, onProgressChange, onActiveChange })
  const today = useMemo(() => computeToday(progress), [progress])

  useTrainerShortcuts({
    beginLesson: session.beginLesson,
    restartLesson: session.restartLesson,
    typeChar: session.typeChar,
    backspace: session.backspace,
    recordKey: session.recordKey,
  })

  const previewFocus = session.currentKeys.findFocusedKey()
  const metaFocus: FocusState =
    session.focusState ??
    (previewFocus
      ? {
          label: previewFocus.letter.label,
          char: String.fromCodePoint(previewFocus.letter.codePoint),
        }
      : null)
  const chapter = metaFocus ? chapterForLetter(metaFocus.char) : CHAPTERS[CHAPTERS.length - 1]
  const includedCount = session.currentKeys.findIncludedKeys().length
  const modeTitle =
    session.activeMode === 'custom'
      ? 'Eigener Text'
      : session.activeMode === 'numbers'
        ? 'Zahlen'
        : session.activeMode === 'wordlist'
          ? 'Wortliste'
          : session.activeMode === 'code'
            ? 'Code'
            : null

  const expectedChar = charAtCodePoint(session.text, session.pos) ?? null
  const expectedCap = expectedChar ? keyForChar(expectedChar, session.activeLayout) : null
  const nextFinger = expectedChar ? fingerForChar(expectedChar, session.activeLayout) : null
  const needsShift = expectedChar ? shiftNeeded(expectedChar, session.activeLayout) : false
  const needsAltGr = expectedChar ? altGrNeeded(expectedChar, session.activeLayout) : false
  const handleSkip = useCallback(() => session.beginLesson(), [session.beginLesson])

  return (
    <div className={`trainer-shell ${className ?? ''}`} data-status="running" data-no-stamp>
      <p
        className="sr-only"
        aria-live="polite"
        aria-atomic="true"
        data-trainer-announcer=""
      >
        {session.announcement}
      </p>
      <TrainerLesson
        sessionNumber={session.sessionNumber}
        chapter={chapter}
        modeTitle={modeTitle}
        metaFocus={metaFocus}
        today={today}
        live={session.live}
        text={session.text}
        pos={session.pos}
        inputChars={session.inputChars}
        typoPending={session.typoPending}
        outcome={session.outcome}
        targetWpm={session.targetWpm}
        expectedChar={expectedChar}
        pressed={session.pressed}
        activeLayout={session.activeLayout}
        contentLoading={session.contentLoading}
      />

      {session.showPauseHint && <TrainerPauseHint onDismiss={session.dismissPauseHint} />}

      <TrainerModes
        settings={session.settings}
        activeMode={session.activeMode}
        contentLoading={session.contentLoading}
        contentError={session.contentError}
        customOpen={session.customOpen}
        customDraft={session.customDraft}
        customError={session.customError}
        customAnalysis={session.customAnalysis}
        textareaRef={session.customInputRef}
        onOpenCustom={session.openCustomPanel}
        onSelectLessonMode={session.selectLessonMode}
        onChangeSettings={session.changeSettings}
        onChangeCustomDraft={session.updateCustomDraft}
        onChangeCustomOption={session.changeCustomOption}
        onStartCustom={session.startCustomLesson}
        onReturnAdaptive={session.returnToAdaptive}
      />

      <TrainerOverview
        currentKeys={session.currentKeys}
        activeMode={session.activeMode}
        recoverKeys={session.settings.recoverKeys}
        targetWpm={session.targetWpm}
        targetSpeed={session.settings.targetSpeed}
      />

      <TrainerSettings
        settings={session.settings}
        targetWpm={session.targetWpm}
        includedCount={includedCount}
        lessonCount={progress.lessons}
        activeLayoutId={session.activeLayoutId}
        summary={session.summary}
        history={session.history}
        importPreview={session.importPreview}
        importMode={session.importMode}
        dataMessage={session.dataMessage}
        onChangeSettings={session.changeSettings}
        onExport={session.exportData}
        onImportFile={session.handleImportFile}
        onConfirmImport={session.confirmImport}
        onSelectImportMode={session.selectImportMode}
        onCancelImport={session.cancelImport}
        onResetProgress={session.resetProgress}
      />

      <TrainerFooter
        lastMistake={session.lastMistake}
        expectedChar={expectedChar}
        expectedCap={expectedCap}
        nextFinger={nextFinger}
        needsShift={needsShift}
        needsAltGr={needsAltGr}
        onRestart={session.restartLesson}
        onSkip={handleSkip}
      />
    </div>
  )
}
