import { memo, type ChangeEvent } from 'react'
import {
  DAILY_GOAL_MAX_MINUTES,
  LESSON_MODE_LABELS,
  makeSettings,
  type KeybrSettings,
  type SummaryStats,
} from '../../lib/keybr'
import type { LessonSummary } from '../../lib/keybrProgress'
import type { ProgressImportMode } from '../../lib/progressStore'
import { formatProbability, formatWholePercent, plural } from '../../lib/format'
import {
  KEYBOARD_LAYOUT_IDS,
  KEYBOARD_LAYOUT_LABELS,
  getKeyboardLayout,
  isKeyboardLayoutId,
  type KeyboardLayoutId,
} from '../../lib/layouts'
import { wpmToCpm } from '../../lib/progressStore'
import { Button } from '../Button'
import { TrainerData } from './TrainerData'
import { CheckSetting, RangeSetting } from './TrainerFields'
import { TrainerHistory } from './TrainerHistory'
import { TrainerSummary } from './TrainerSummary'
import type { DataMessage, ImportPreview } from './types'

const SETTING_TOGGLES = [
  {
    key: 'naturalWords',
    label: 'Natürliche Wörter bevorzugen',
    hint: 'Echte Wörter aus dem Wörterbuch statt Kunstwörter.',
  },
  {
    key: 'keyboardOrder',
    label: 'Buchstaben nach Tastaturreihe sortieren',
    hint: 'Grundreihe zuerst, dann Ober- und Unterreihe.',
  },
  {
    key: 'recoverKeys',
    label: 'Neue Taste erst, wenn alle alten das Zieltempo erreichen',
    hint: 'Strengeres Freischalten: Frühere Tasten müssen erst wieder sicher sein.',
  },
  {
    key: 'stopOnError',
    label: 'Cursor bei Fehler anhalten',
    hint: 'Aus: Falsche Zeichen werden gesammelt und mit Backspace gelöscht.',
  },
  {
    key: 'forgiveErrors',
    label: 'Einfache Fehler verzeihen',
    hint: 'Vertippte oder übersprungene Zeichen werden automatisch erkannt.',
  },
  {
    key: 'spaceSkipsWords',
    label: 'Leertaste überspringt den Rest des Wortes',
    hint: 'Leertaste springt mitten im Wort zum nächsten Wort.',
  },
  {
    key: 'numbersBenford',
    label: 'Zahlen nach Benford verteilen',
    hint: 'Im Zahlen-Modus folgt die erste Ziffer dem Benford-Gesetz.',
  },
] as const satisfies readonly { key: keyof KeybrSettings; label: string; hint: string }[]

type TrainerSettingsProps = {
  settings: KeybrSettings
  targetWpm: number
  includedCount: number
  lessonCount: number
  activeLayoutId: KeyboardLayoutId
  summary: SummaryStats
  history: LessonSummary[]
  importPreview: ImportPreview | null
  importMode: ProgressImportMode
  dataMessage: DataMessage | null
  onChangeSettings: (patch: Partial<KeybrSettings>) => void
  onExport: () => void
  onImportFile: (event: ChangeEvent<HTMLInputElement>) => void
  onConfirmImport: () => void
  onSelectImportMode: (mode: ProgressImportMode) => void
  onCancelImport: () => void
  onResetProgress: () => void
}

/** Collapsible settings, profile data and lesson history panel. */
export const TrainerSettings = memo(function TrainerSettings({
  settings,
  targetWpm,
  includedCount,
  lessonCount,
  activeLayoutId,
  summary,
  history,
  importPreview,
  importMode,
  dataMessage,
  onChangeSettings,
  onExport,
  onImportFile,
  onConfirmImport,
  onSelectImportMode,
  onCancelImport,
  onResetProgress,
}: TrainerSettingsProps) {
  return (
    <details className="trainer-panel">
      <summary className="trainer-panel-summary">
        <span className="trainer-panel-title">Einstellungen &amp; Lernprofil</span>
        <span className="trainer-panel-meta">
          {settings.lessonMode !== 'adaptive' && `${LESSON_MODE_LABELS[settings.lessonMode]} · `}
          Ziel {targetWpm} WPM · {includedCount} Tasten aktiv · {lessonCount}{' '}
          {plural(lessonCount, 'Lektion', 'Lektionen')}
        </span>
      </summary>
      <div className="trainer-panel-body">
        <TrainerSummary summary={summary} />

        <div className="trainer-settings" role="group" aria-label="Trainer-Einstellungen">
          <label className="trainer-setting trainer-setting--select">
            <span>Tastaturlayout</span>
            <select
              value={settings.keyboardLayout}
              aria-label="Tastaturlayout"
              onChange={(event) => {
                const value = event.target.value
                if (isKeyboardLayoutId(value)) onChangeSettings({ keyboardLayout: value })
              }}
            >
              {KEYBOARD_LAYOUT_IDS.map((id) => (
                <option key={id} value={id}>
                  {KEYBOARD_LAYOUT_LABELS[id]}
                </option>
              ))}
            </select>
          </label>
          <RangeSetting
            label="Zieltempo"
            min={15}
            max={150}
            step={1}
            value={targetWpm}
            output={`${targetWpm} WPM`}
            onChange={(value) => onChangeSettings({ targetSpeed: wpmToCpm(value) })}
          />
          <RangeSetting
            label="Tagesziel"
            min={0}
            max={DAILY_GOAL_MAX_MINUTES}
            step={1}
            value={settings.dailyGoal}
            output={settings.dailyGoal > 0 ? `${settings.dailyGoal} Min.` : 'Aus'}
            onChange={(value) => onChangeSettings({ dailyGoal: value })}
          />
          <RangeSetting
            label="Großschreibung"
            min={0}
            max={100}
            step={1}
            value={Math.round(settings.capitals * 100)}
            output={formatProbability(settings.capitals)}
            onChange={(value) => onChangeSettings({ capitals: value / 100 })}
          />
          <RangeSetting
            label="Satzzeichen"
            min={0}
            max={100}
            step={1}
            value={Math.round(settings.punctuators * 100)}
            output={formatProbability(settings.punctuators)}
            onChange={(value) => onChangeSettings({ punctuators: value / 100 })}
          />
        </div>
        {activeLayoutId !== settings.keyboardLayout && (
          <p className="trainer-layout-hint" role="status">
            {getKeyboardLayout(settings.keyboardLayout).label} gilt ab der nächsten Lektion.
            Aktuell: {getKeyboardLayout(activeLayoutId).label}.
          </p>
        )}

        <details className="trainer-advanced">
          <summary>Weitere keybr-Einstellungen</summary>
          <div className="trainer-advanced-grid">
            <RangeSetting
              label="Mehr Buchstaben freischalten"
              min={0}
              max={100}
              step={1}
              value={Math.round(settings.alphabetSize * 100)}
              output={formatWholePercent(settings.alphabetSize)}
              onChange={(value) => onChangeSettings({ alphabetSize: value / 100 })}
            />
            <RangeSetting
              label="Wörter wiederholen"
              min={1}
              max={10}
              step={1}
              value={settings.repeatWords}
              output={`× ${settings.repeatWords}`}
              onChange={(value) => onChangeSettings({ repeatWords: value })}
            />
            <RangeSetting
              label="Lektionslänge"
              min={0}
              max={100}
              step={1}
              value={Math.round(settings.length * 100)}
              output={`${100 + Math.round(settings.length * 100)} Zeichen`}
              onChange={(value) => onChangeSettings({ length: value / 100 })}
            />
            {SETTING_TOGGLES.map(({ key, label, hint }) => (
              <CheckSetting
                key={key}
                title={hint}
                checked={Boolean(settings[key])}
                onChange={(checked) =>
                  onChangeSettings({ [key]: checked } as Partial<KeybrSettings>)
                }
              >
                {label}
              </CheckSetting>
            ))}
          </div>
          <div className="trainer-advanced-actions">
            <Button
              variant="ghost"
              size="sm"
              keepFocus
              onClick={() => onChangeSettings(makeSettings())}
            >
              Einstellungen zurücksetzen
            </Button>
          </div>
        </details>

        <TrainerData
          importPreview={importPreview}
          importMode={importMode}
          dataMessage={dataMessage}
          onExport={onExport}
          onImportFile={onImportFile}
          onConfirmImport={onConfirmImport}
          onSelectImportMode={onSelectImportMode}
          onCancelImport={onCancelImport}
        />

        <TrainerHistory history={history} targetWpm={targetWpm} />

        {lessonCount > 0 && (
          <div className="trainer-panel-actions">
            <Button variant="ghost" size="sm" keepFocus onClick={onResetProgress}>
              Fortschritt zurücksetzen
            </Button>
          </div>
        )}
      </div>
    </details>
  )
})
