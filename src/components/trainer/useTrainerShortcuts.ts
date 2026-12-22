import { useEffect } from 'react'
import type { KeyboardInputEvent } from '../../lib/keybr'
import { isRepeatEvent } from '../../lib/trainerLogic'
import { isTextEntryTarget } from './trainerHelpers'

type UseTrainerShortcutsOptions = {
  beginLesson: () => void
  restartLesson: () => void
  typeChar: (char: string) => void
  backspace: (clearWord: boolean) => void
  recordKey: (event: KeyboardInputEvent) => void
}

/**
 * Global key handling of the trainer: repeat guard, picker/text-entry guard,
 * Escape / Ctrl+← restart, Ctrl+→ skip, Backspace/Ctrl+Backspace and printable
 * characters. AltGr (Ctrl+Alt) characters such as @ or € stay typable; pure
 * Ctrl, Meta and Alt shortcuts remain outside the lesson.
 */
export function useTrainerShortcuts({
  beginLesson,
  restartLesson,
  typeChar,
  backspace,
  recordKey,
}: UseTrainerShortcutsOptions): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // Held keys must not type again (keybr InputHandler checks event.repeat).
      if (isRepeatEvent(event)) {
        event.preventDefault()
        return
      }
      if (document.querySelector('.picker-overlay')) return
      const target = event.target as HTMLElement | null
      if (isTextEntryTarget(target)) return

      recordKey({
        type: 'keydown',
        code: event.code,
        key: event.key,
        timeStamp: event.timeStamp,
      })

      if (event.key === 'Escape') {
        event.preventDefault()
        restartLesson()
        return
      }
      if ((event.ctrlKey || event.metaKey) && event.key === 'ArrowLeft') {
        event.preventDefault()
        restartLesson()
        return
      }
      if ((event.ctrlKey || event.metaKey) && event.key === 'ArrowRight') {
        event.preventDefault()
        beginLesson()
        return
      }
      if (event.key === 'Backspace') {
        event.preventDefault()
        backspace(event.ctrlKey || event.metaKey || event.altKey)
        return
      }
      if (event.metaKey) return
      if (event.ctrlKey && !event.altKey) return
      if (event.altKey && !event.ctrlKey) return
      if (event.key.length === 1) {
        event.preventDefault()
        typeChar(event.key)
      }
    }
    const onKeyUp = (event: KeyboardEvent) => {
      recordKey({
        type: 'keyup',
        code: event.code,
        key: event.key,
        timeStamp: event.timeStamp,
      })
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [beginLesson, restartLesson, typeChar, backspace, recordKey])
}
