import type { RefObject } from 'react'
import type { CustomTextAnalysis, KeybrSettings } from '../../lib/keybr'
import { Button } from '../Button'
import { CheckSetting } from './TrainerFields'

type TrainerCustomPanelProps = {
  settings: KeybrSettings
  customDraft: string
  customError: string | null
  customAnalysis: CustomTextAnalysis
  textareaRef: RefObject<HTMLTextAreaElement | null>
  onChangeDraft: (value: string) => void
  onChangeOption: (patch: Partial<KeybrSettings>) => void
  onStart: () => void
  onReturnAdaptive: () => void
}

/** Inline custom-text editor below the mode tabs. */
export function TrainerCustomPanel({
  settings,
  customDraft,
  customError,
  customAnalysis,
  textareaRef,
  onChangeDraft,
  onChangeOption,
  onStart,
  onReturnAdaptive,
}: TrainerCustomPanelProps) {
  const validationError = customError ?? (customDraft.length > 0 ? customAnalysis.error : null)

  return (
    <div className="trainer-custom">
      <label className="trainer-custom-label" htmlFor="trainer-custom-text">
        Eigener Übungstext
      </label>
      <textarea
        ref={textareaRef}
        id="trainer-custom-text"
        className="trainer-custom-input"
        value={customDraft}
        rows={4}
        maxLength={10_000}
        spellCheck={false}
        aria-invalid={validationError ? true : undefined}
        aria-describedby="trainer-custom-message"
        placeholder="Text einfügen oder tippen …"
        onChange={(event) => onChangeDraft(event.target.value)}
        onKeyDown={(event) => {
          if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            event.preventDefault()
            onStart()
          }
        }}
      />
      <div className="trainer-custom-options">
        <CheckSetting
          title="Ziffern und Satzzeichen entfernen; nur Buchstaben behalten."
          checked={settings.customLettersOnly}
          onChange={(checked) => onChangeOption({ customLettersOnly: checked })}
        >
          Nur Buchstaben
        </CheckSetting>
        <CheckSetting
          title="Den gesamten Übungstext in Kleinbuchstaben umwandeln."
          checked={settings.customLowercase}
          onChange={(checked) => onChangeOption({ customLowercase: checked })}
        >
          Kleinbuchstaben
        </CheckSetting>
        <CheckSetting
          title="Wörter zufällig mischen statt der Reihe nach wiederholen."
          checked={settings.customRandomize}
          onChange={(checked) => onChangeOption({ customRandomize: checked })}
        >
          Wörter mischen
        </CheckSetting>
      </div>
      {validationError ? (
        <p
          id="trainer-custom-message"
          className="trainer-custom-message trainer-custom-message--error"
          role="alert"
        >
          {validationError}
        </p>
      ) : customDraft.trim() === '' ? (
        <p id="trainer-custom-message" className="trainer-custom-message">
          Text einfügen oder tippen. „Nur Buchstaben“ entfernt Ziffern und Satzzeichen.
        </p>
      ) : (
        <p id="trainer-custom-message" className="trainer-custom-message">
          {customAnalysis.wordCount} Wörter · {customAnalysis.charCount} Zeichen
        </p>
      )}
      <div className="trainer-data-actions">
        <Button variant="primary" size="sm" keepFocus onClick={onStart}>
          Eigene Lektion starten
        </Button>
        <Button variant="ghost" size="sm" keepFocus onClick={onReturnAdaptive}>
          Zurück zum adaptiven Modus
        </Button>
      </div>
      <p className="trainer-custom-hint">
        Esc, Ctrl+←, Ctrl+→, Backspace und Fehlerkorrektur funktionieren wie im adaptiven
        Modus. Jede beendete Lektion wird im Ergebnis und Verlauf gespeichert; danach folgt
        sofort der nächste eigene Text.
      </p>
    </div>
  )
}
