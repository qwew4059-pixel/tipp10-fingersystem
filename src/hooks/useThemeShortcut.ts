import { useEffect, useRef } from 'react'
import { nextThemeId, switchTheme } from '../themes'

/**
 * "T" flips through all themes, like the reference site. It stays quiet
 * while the trainer is running so a "t" is always typed as a "t", and while
 * the theme picker is open. Text fields never trigger the shortcut.
 */
export function useThemeShortcut(themeId: string, suspended: boolean): void {
  const themeIdRef = useRef(themeId)

  useEffect(() => {
    themeIdRef.current = themeId
  }, [themeId])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (suspended) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      if (event.key.toLowerCase() === 't') {
        event.preventDefault()
        switchTheme(nextThemeId(themeIdRef.current))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [suspended])
}
