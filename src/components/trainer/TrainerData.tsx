import type { ChangeEvent } from 'react'
import type { ProgressImportMode } from '../../lib/progressStore'
import { Button } from '../Button'
import { CheckSetting } from './TrainerFields'
import type { DataMessage, ImportPreview } from './types'

type TrainerDataProps = {
  importPreview: ImportPreview | null
  importMode: ProgressImportMode
  dataMessage: DataMessage | null
  onExport: () => void
  onImportFile: (event: ChangeEvent<HTMLInputElement>) => void
  onConfirmImport: () => void
  onSelectImportMode: (mode: ProgressImportMode) => void
  onCancelImport: () => void
}

/** Local learning data: JSON export, file import and import confirmation. */
export function TrainerData({
  importPreview,
  importMode,
  dataMessage,
  onExport,
  onImportFile,
  onConfirmImport,
  onSelectImportMode,
  onCancelImport,
}: TrainerDataProps) {
  return (
    <section className="trainer-data" aria-label="Lerndaten sichern und wiederherstellen">
      <div className="trainer-data-head">
        <span className="trainer-data-title">Lerndaten</span>
        <span className="trainer-data-note">
          Fortschritt und Einstellungen als JSON-Datei exportieren oder aus einer Datei
          importieren.
        </span>
      </div>
      <div className="trainer-data-actions">
        <Button variant="ghost" size="sm" keepFocus onClick={onExport}>
          Lerndaten exportieren
        </Button>
        <label className="btn btn--ghost btn--sm trainer-data-file">
          Datei auswählen
          <input
            type="file"
            accept=".json,application/json"
            aria-label="Lerndatei auswählen"
            onChange={onImportFile}
          />
        </label>
      </div>
      {importPreview && (
        <div className="trainer-import-preview">
          <p className="trainer-import-summary">
            <strong>{importPreview.fileName}</strong> · {importPreview.progress.results.length}{' '}
            Ergebnisse · {importPreview.progress.lessons} Lektionen · Bestwert{' '}
            {importPreview.progress.bestWpm} WPM
          </p>
          <CheckSetting
            type="radio"
            name="trainer-import-mode"
            checked={importMode === 'merge'}
            onChange={() => onSelectImportMode('merge')}
          >
            Zusammenführen: neue Ergebnisse ergänzen, eigene Einstellungen behalten.
          </CheckSetting>
          <CheckSetting
            type="radio"
            name="trainer-import-mode"
            checked={importMode === 'replace'}
            onChange={() => onSelectImportMode('replace')}
          >
            Ersetzen: Fortschritt und Einstellungen durch die Datei überschreiben.
          </CheckSetting>
          <div className="trainer-data-actions">
            <Button variant="primary" size="sm" keepFocus onClick={onConfirmImport}>
              Import bestätigen
            </Button>
            <Button variant="ghost" size="sm" keepFocus onClick={onCancelImport}>
              Abbrechen
            </Button>
          </div>
        </div>
      )}
      {dataMessage && (
        <p
          className={`trainer-data-message trainer-data-message--${dataMessage.kind}`}
          role={dataMessage.kind === 'error' ? 'alert' : 'status'}
        >
          {dataMessage.text}
        </p>
      )}
    </section>
  )
}
