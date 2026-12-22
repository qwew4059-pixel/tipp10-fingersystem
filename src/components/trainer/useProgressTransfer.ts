import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react'
import type { KeybrProgress } from '../../lib/keybrProgress'
import {
  MAX_IMPORT_BYTES,
  ProgressImportError,
  applyImport,
  parseImport,
  progressExportFilename,
  serializeProgressExport,
  type ProgressImportMode,
} from '../../lib/progressStore'
import type { DataMessage, ImportPreview } from './types'

type UseProgressTransferOptions = {
  progressRef: { current: KeybrProgress }
  onImport: (next: KeybrProgress) => void
}

/**
 * JSON export, file import, preview and merge/replace confirmation for the
 * local learning profile. The session hook reloads the trainer in onImport.
 */
export function useProgressTransfer({ progressRef, onImport }: UseProgressTransferOptions) {
  const [importPreview, setImportPreview] = useState<ImportPreview | null>(null)
  const [importMode, setImportMode] = useState<ProgressImportMode>('merge')
  const [dataMessage, setDataMessage] = useState<DataMessage | null>(null)
  const pendingUrls = useRef<{ url: string; timer: number }[]>([])

  useEffect(
    () => () => {
      for (const pending of pendingUrls.current) {
        window.clearTimeout(pending.timer)
        URL.revokeObjectURL(pending.url)
      }
      pendingUrls.current = []
    },
    [],
  )

  const exportData = useCallback(() => {
    const now = new Date()
    try {
      const json = serializeProgressExport(progressRef.current, now)
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = progressExportFilename(now)
      document.body.appendChild(link)
      link.click()
      link.remove()
      const timer = window.setTimeout(() => {
        pendingUrls.current = pendingUrls.current.filter((entry) => entry.timer !== timer)
        URL.revokeObjectURL(url)
      }, 0)
      pendingUrls.current.push({ url, timer })
      setDataMessage({ kind: 'success', text: 'Lerndaten als JSON-Datei exportiert.' })
    } catch {
      setDataMessage({
        kind: 'error',
        text: 'Der Export ist fehlgeschlagen. Bitte erneut versuchen.',
      })
    }
  }, [progressRef])

  const handleImportFile = useCallback(async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    // Clear the value so picking the same file again still fires onChange.
    input.value = ''
    setImportPreview(null)
    if (!file) return
    if (file.size > MAX_IMPORT_BYTES) {
      setDataMessage({
        kind: 'error',
        text: 'Die Datei ist zu groß für einen Import (höchstens 5 MB).',
      })
      return
    }
    try {
      const raw = await file.text()
      const imported = parseImport(raw)
      setImportPreview({ fileName: file.name || 'Lerndatei', progress: imported })
      setImportMode('merge')
      setDataMessage(null)
    } catch (error) {
      setDataMessage({
        kind: 'error',
        text:
          error instanceof ProgressImportError
            ? error.message
            : 'Die Datei konnte nicht gelesen werden.',
      })
    }
  }, [])

  const confirmImport = useCallback(() => {
    if (!importPreview) return
    const next = applyImport(progressRef.current, importPreview.progress, importMode)
    onImport(next)
    setImportPreview(null)
    setDataMessage({
      kind: 'success',
      text: `Lerndaten importiert (${importMode === 'replace' ? 'ersetzt' : 'zusammengeführt'}): ${next.lessons} Lektionen, ${next.results.length} Ergebnisse, Bestwert ${next.bestWpm} WPM.`,
    })
  }, [importMode, importPreview, onImport, progressRef])

  const cancelImport = useCallback(() => {
    setImportPreview(null)
    setDataMessage(null)
  }, [])

  const selectImportMode = useCallback((mode: ProgressImportMode) => {
    setImportMode(mode)
  }, [])

  return {
    importPreview,
    importMode,
    dataMessage,
    exportData,
    handleImportFile,
    confirmImport,
    cancelImport,
    selectImportMode,
  }
}
