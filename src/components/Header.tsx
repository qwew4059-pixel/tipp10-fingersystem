import { useEffect, useRef, useState } from 'react'
import type { RoutePath } from '../lib/router'
import { Button } from './Button'
import { MenuIcon, PaletteIcon, XIcon } from './Icons'
import { PixelWordmark } from './PixelWordmark'

const NAV_LINKS: readonly { href: RoutePath; label: string }[] = [
  { href: '/lernen', label: 'Lernen' },
  { href: '/trainer', label: 'Trainer' },
  { href: '/methode', label: 'Methode' },
  { href: '/themes', label: 'Themes' },
  { href: '/statistik', label: 'Statistik' },
]

type Props = {
  path: RoutePath
  onOpenPicker: () => void
  onStart: () => void
  themeShortcut?: boolean
}

export function Header({ path, onOpenPicker, onStart, themeShortcut = true }: Props) {
  const [scrolled, setScrolled] = useState(path !== '/')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setMenuOpen(false)
    if (path !== '/') {
      setScrolled(true)
      return
    }
    const hero = document.getElementById('home')
    const update = () => {
      const threshold = Math.max(0, (hero?.offsetHeight ?? 600) - 64)
      setScrolled(window.scrollY > threshold)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [path])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  const isActive = (href: RoutePath) => path === href

  return (
    <header
      className={`site-header${scrolled ? ' site-header--solid' : ''}${menuOpen ? ' site-header--menu' : ''}`}
    >
      <div className="header-inner">
        <a className="logo-link" href="/" aria-label="TIPP10 – zur Startseite" onClick={closeMenu}>
          <PixelWordmark mark className="logo-mark" />
        </a>

        <nav className="header-nav" aria-label="Hauptnavigation">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href)
            return (
              <a
                key={link.href}
                className={`header-nav-link${active ? ' header-nav-link--active' : ''}`}
                href={link.href}
                aria-current={active ? 'page' : undefined}
              >
                {link.label}
              </a>
            )
          })}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            aria-label="Theme wechseln"
            title={themeShortcut ? 'Theme wechseln (T)' : 'Theme wechseln'}
            onClick={onOpenPicker}
          >
            <PaletteIcon size={19} />
          </button>
          <Button variant="primary" size="sm" className="header-cta" onClick={onStart}>
            Loslegen
          </Button>
          <button
            ref={menuButtonRef}
            type="button"
            className="icon-btn header-menu-btn"
            aria-label={menuOpen ? 'Menü schließen' : 'Menü öffnen'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((value) => !value)}
          >
            {menuOpen ? <XIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-menu" id="mobile-menu">
          <nav className="mobile-menu-nav" aria-label="Mobile Navigation">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href)
              return (
                <a
                  key={link.href}
                  className={`mobile-menu-link${active ? ' mobile-menu-link--active' : ''}`}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={closeMenu}
                >
                  {link.label}
                </a>
              )
            })}
          </nav>
          <div className="mobile-menu-actions">
            <Button
              variant="outline"
              onClick={() => {
                menuButtonRef.current?.focus()
                closeMenu()
                onOpenPicker()
              }}
            >
              <PaletteIcon size={16} />
              Theme wechseln
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                closeMenu()
                onStart()
              }}
            >
              Jetzt tippen lernen
            </Button>
          </div>
        </div>
      )}
    </header>
  )
}
