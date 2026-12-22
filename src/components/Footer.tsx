import type { RoutePath } from '../lib/router'
import { THEMES } from '../themes'
import { Button } from './Button'
import { PixelField } from './PixelField'
import { PixelWordmark } from './PixelWordmark'
import { ThemeNameList } from './ThemeNameList'

type Props = {
  currentTheme: string
  onSelectTheme: (id: string) => void
  onOpenPicker: () => void
  onStart: () => void
}

const SOURCE_URL = 'https://github.com/qwew4059-pixel/tipp10-fingersystem'

const COLUMNS: readonly {
  title: string
  links: readonly { label: string; href: `${RoutePath}${string}` | string; external?: boolean }[]
}[] = [
  {
    title: 'Lernen',
    links: [
      { label: 'Lernpfad', href: '/lernen' },
      { label: 'Live-Trainer', href: '/trainer' },
      { label: 'Statistik', href: '/statistik' },
      { label: 'Themes', href: '/themes' },
    ],
  },
  {
    title: 'Mehr',
    links: [
      { label: 'Das TIPP10-Prinzip', href: '/ueber' },
      { label: 'Wie der Algorithmus arbeitet', href: '/methode' },
      { label: 'Zahlen', href: '/zahlen' },
      { label: 'Prinzipien', href: '/prinzipien' },
      { label: 'Quellcode auf GitHub (AGPL-3.0)', href: SOURCE_URL, external: true },
    ],
  },
]

/** Footer with the same drifting pixel field as the hero, without the wordmark. */
export function Footer({ currentTheme, onSelectTheme, onOpenPicker, onStart }: Props) {
  return (
    <footer className="site-footer" id="footer">
      <PixelField variant="field" />
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand" data-quiet>
            <a href="/" className="footer-wordmark-link" aria-label="TIPP10 – zur Startseite">
              <PixelWordmark className="footer-wordmark" />
            </a>
            <p className="footer-tagline">
              <span>Zehn Finger. Ein System.</span>
              <span>Der adaptive Fingersystem-Trainer, der mit dir lernt.</span>
            </p>
            <ul className="footer-facts">
              <li>Läuft komplett in deinem Browser</li>
              <li>Kein Konto, keine Cloud, kein Tracking</li>
              <li>Dein Fortschritt bleibt auf diesem Gerät</li>
            </ul>
          </div>

          <div className="footer-cols">
            {COLUMNS.map((column) => (
              <nav className="footer-col" key={column.title} aria-label={column.title} data-quiet>
                <h2 className="footer-col-title">{column.title}</h2>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        className="footer-link"
                        href={link.href}
                        {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="footer-themes" data-quiet>
          <button type="button" className="footer-themes-title" onClick={onOpenPicker}>
            Themes <span aria-hidden="true">· {THEMES.length}</span>
          </button>
          <ThemeNameList
            ariaLabel="Theme wählen"
            listClassName="footer-theme-list"
            buttonClassName="footer-theme-button"
            activeButtonClassName="footer-theme-button--selected"
            currentTheme={currentTheme}
            onSelect={onSelectTheme}
          />
        </div>

        <div className="footer-bottom" data-quiet>
          <p>TIPP10 Fingersystem-Trainer · Erst richtig, dann schnell.</p>
          <p>Eigenständiges Lernprojekt, nicht mit der Tipp10-Software verbunden.</p>
        </div>

        <div className="footer-cta" data-quiet>
          <Button variant="primary" onClick={onStart}>
            Erste Lektion starten
          </Button>
        </div>
      </div>
    </footer>
  )
}
