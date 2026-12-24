import { memo, type RefObject } from 'react'
import {
  CODE_LANGUAGES,
  LESSON_MODE_LABELS,
  LESSON_MODE_PRESETS,
  LESSON_MODES,
  WORD_LIST_IDS,
  isCodeLanguage,
  isWordListId,
  type CustomTextAnalysis,
  type KeybrSettings,
  type LessonMode,
} from '../../lib/keybr'
import {
  CODE_LANGUAGE_LABELS,
  WORD_LIST_LABELS,
  getPracticeContentInfo,
} from '../../lib/practiceContent'
import { formatDurationLabel } from '../../lib/format'
import { CheckSetting } from './TrainerFields'
import { TrainerCustomPanel } from './TrainerCustomPanel'

function presetOptions(presets: readonly number[], value: number): number[] {
  return presets.includes(value) ? [...presets] : [...presets, value].sort((a, b) => a - b)
}

type TrainerModesProps = {
  settings: KeybrSettings
  activeMode: LessonMode
  contentLoading: boolean
  contentError: string | null
  customOpen: boolean
  customDraft: string
  customError: string | null
  customAnalysis: CustomTextAnalysis
  textareaRef: RefObject<HTMLTextAreaElement | null>
  onOpenCustom: () => void
  onSelectLessonMode: (mode: Exclude<LessonMode, 'custom'>) => void
  onChangeSettings: (patch: Partial<KeybrSettings>) => void
  onChangeCustomDraft: (value: string) => void
  onChangeCustomOption: (patch: Partial<KeybrSettings>) => void
  onStartCustom: () => void
  onReturnAdaptive: () => void
}

/** Lesson mode tabs, per-mode limits and the inline custom text panel. */
export const TrainerModes = memo(function TrainerModes({
  settings,
  activeMode,
  contentLoading,
  contentError,
  customOpen,
  customDraft,
  customError,
  customAnalysis,
  textareaRef,
  onOpenCustom,
  onSelectLessonMode,
  onChangeSettings,
  onChangeCustomDraft,
  onChangeCustomOption,
  onStartCustom,
  onReturnAdaptive,
}: TrainerModesProps) {
  const selectedMode: LessonMode =
    customOpen && settings.lessonMode !== 'custom' ? 'custom' : settings.lessonMode
  const showCustomPanel = settings.lessonMode === 'custom' || customOpen
  const contentMode =
    settings.lessonMode === 'wordlist' || settings.lessonMode === 'code'
      ? settings.lessonMode
      : null
  const contentInfo = contentMode ? getPracticeContentInfo(contentMode, settings) : null
  const contentNote =
    'Ergebnisse fließen in deine Buchstabenstatistik ein; der adaptive Fokus und das Freischalten pausieren in diesem Modus.'

  return (
    <section className="trainer-modes" aria-label="Lektionsmodus und eigener Text">
      <div className="trainer-modes-head">
        <span className="trainer-modes-title">Lektionsmodus</span>
        <div className="trainer-mode-tabs" role="group" aria-label="Lektionsmodus wählen">
          {LESSON_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              className={`trainer-mode-tab${selectedMode === mode ? ' trainer-mode-tab--active' : ''}`}
              aria-pressed={selectedMode === mode}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (mode === 'custom') {
                  onOpenCustom()
                } else {
                  onSelectLessonMode(mode)
                }
              }}
            >
              {LESSON_MODE_LABELS[mode]}
            </button>
          ))}
        </div>
      </div>

      {!customOpen && settings.lessonMode === 'duration' && (
        <div className="trainer-mode-options">
          <label className="trainer-mode-setting">
            <span>Dauer</span>
            <select
              value={settings.durationSeconds}
              aria-label="Lektionsdauer"
              onChange={(event) =>
                onChangeSettings({ durationSeconds: Number(event.target.value) })
              }
            >
              {presetOptions(LESSON_MODE_PRESETS.durationSeconds, settings.durationSeconds).map(
                (seconds) => (
                  <option key={seconds} value={seconds}>
                    {formatDurationLabel(seconds)}
                  </option>
                ),
              )}
            </select>
          </label>
          <span className="trainer-mode-note">Der Timer startet mit der ersten Taste.</span>
        </div>
      )}

      {!customOpen && settings.lessonMode === 'words' && (
        <div className="trainer-mode-options">
          <label className="trainer-mode-setting">
            <span>Wörter</span>
            <select
              value={settings.wordCount}
              aria-label="Wortanzahl"
              onChange={(event) => onChangeSettings({ wordCount: Number(event.target.value) })}
            >
              {presetOptions(LESSON_MODE_PRESETS.wordCount, settings.wordCount).map((count) => (
                <option key={count} value={count}>
                  {count} Wörter
                </option>
              ))}
            </select>
          </label>
          <span className="trainer-mode-note">Die Lektion endet nach der gewählten Wortzahl.</span>
        </div>
      )}

      {!customOpen && settings.lessonMode === 'characters' && (
        <div className="trainer-mode-options">
          <label className="trainer-mode-setting">
            <span>Zeichen</span>
            <select
              value={settings.characterCount}
              aria-label="Zeichenanzahl"
              onChange={(event) =>
                onChangeSettings({ characterCount: Number(event.target.value) })
              }
            >
              {presetOptions(
                LESSON_MODE_PRESETS.characterCount,
                settings.characterCount,
              ).map((count) => (
                <option key={count} value={count}>
                  {count} Zeichen
                </option>
              ))}
            </select>
          </label>
          <span className="trainer-mode-note">Die Lektion endet nach der gewählten Zeichenzahl.</span>
        </div>
      )}

      {!customOpen && settings.lessonMode === 'numbers' && (
        <div className="trainer-mode-options">
          <CheckSetting
            title="Erste Ziffer folgt dem Benford-Gesetz."
            checked={settings.numbersBenford}
            onChange={(checked) => onChangeSettings({ numbersBenford: checked })}
          >
            Benford-Verteilung
          </CheckSetting>
          <span className="trainer-mode-note">Zahlen mit 3 bis 6 Ziffern, keine doppelte Folgeziffer.</span>
        </div>
      )}

      {!customOpen && settings.lessonMode === 'wordlist' && (
        <div className="trainer-mode-options trainer-content-options">
          <label className="trainer-mode-setting">
            <span>Wortliste</span>
            <select
              value={settings.wordListId}
              aria-label="Wortliste"
              onChange={(event) => {
                const value = event.target.value
                if (isWordListId(value)) onChangeSettings({ wordListId: value })
              }}
            >
              {WORD_LIST_IDS.map((id) => (
                <option key={id} value={id}>
                  {WORD_LIST_LABELS[id]}
                </option>
              ))}
            </select>
          </label>
          {contentInfo && (
            <span className="trainer-content-meta" title={contentInfo.description}>
              {contentInfo.count} {contentInfo.unit} · eigene Inhalte · AGPL-3.0
            </span>
          )}
          <span className="trainer-mode-note trainer-content-note">{contentNote}</span>
        </div>
      )}

      {!customOpen && settings.lessonMode === 'code' && (
        <div className="trainer-mode-options trainer-content-options">
          <label className="trainer-mode-setting">
            <span>Sprache</span>
            <select
              value={settings.codeLanguage}
              aria-label="Codesprache"
              onChange={(event) => {
                const value = event.target.value
                if (isCodeLanguage(value)) onChangeSettings({ codeLanguage: value })
              }}
            >
              {CODE_LANGUAGES.map((language) => (
                <option key={language} value={language}>
                  {CODE_LANGUAGE_LABELS[language]}
                </option>
              ))}
            </select>
          </label>
          {contentInfo && (
            <span className="trainer-content-meta" title={contentInfo.description}>
              {contentInfo.count} {contentInfo.unit} · eigene Inhalte · AGPL-3.0
            </span>
          )}
          <span className="trainer-mode-note trainer-content-note">{contentNote}</span>
        </div>
      )}

      {contentMode != null && contentLoading && (
        <p className="trainer-mode-note trainer-content-status" role="status">
          Übungsinhalt wird geladen …
        </p>
      )}
      {contentError != null && (
        <p className="trainer-mode-note trainer-content-error" role="alert">
          {contentError}
        </p>
      )}

      {activeMode !== settings.lessonMode && (
        <p className="trainer-mode-hint" role="status">
          „{LESSON_MODE_LABELS[settings.lessonMode]}“ gilt ab der nächsten Lektion.
        </p>
      )}

      {showCustomPanel && (
        <TrainerCustomPanel
          settings={settings}
          customDraft={customDraft}
          customError={customError}
          customAnalysis={customAnalysis}
          textareaRef={textareaRef}
          onChangeDraft={onChangeCustomDraft}
          onChangeOption={onChangeCustomOption}
          onStart={onStartCustom}
          onReturnAdaptive={onReturnAdaptive}
        />
      )}
    </section>
  )
})
