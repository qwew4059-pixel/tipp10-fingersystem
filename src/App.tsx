import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { ThemePicker } from './components/ThemePicker'
import { useThemeShortcut } from './hooks/useThemeShortcut'
import { requestStart } from './lib/events'
import type { KeybrProgress } from './lib/keybrProgress'
import { loadProgress, saveProgress } from './lib/progressStore'
import { ROUTES, navigate, useRoute, type RoutePath } from './lib/router'
import { THEME_EVENT, readTheme, switchTheme } from './themes'

const PAGE_TITLES: Record<RoutePath, string> = {
  '/': 'TIPP10 – Zehn Finger. Ein System. Dein Tempo.',
  '/lernen': 'Lernpfad – TIPP10',
  '/trainer': 'Trainer – TIPP10',
  '/methode': 'Methode – TIPP10',
  '/themes': 'Themes – TIPP10',
  '/statistik': 'Statistik – TIPP10',
  '/ueber': 'Das TIPP10-Prinzip – TIPP10',
  '/zahlen': 'Zahlen – TIPP10',
  '/prinzipien': 'Prinzipien – TIPP10',
}

const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })))
const LearnPage = lazy(() =>
  import('./pages/LearnPage').then((module) => ({ default: module.LearnPage })),
)
const MethodPage = lazy(() =>
  import('./pages/MethodPage').then((module) => ({ default: module.MethodPage })),
)
const ThemesPage = lazy(() =>
  import('./pages/ThemesPage').then((module) => ({ default: module.ThemesPage })),
)
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((module) => ({ default: module.AboutPage })),
)
const NumbersPage = lazy(() =>
  import('./pages/NumbersPage').then((module) => ({ default: module.NumbersPage })),
)
const PrinciplesPage = lazy(() =>
  import('./pages/PrinciplesPage').then((module) => ({ default: module.PrinciplesPage })),
)
const TrainerPage = lazy(() =>
  import('./pages/TrainerPage').then((module) => ({ default: module.TrainerPage })),
)
const StatisticsPage = lazy(() =>
  import('./components/StatisticsPage').then((module) => ({ default: module.StatisticsPage })),
)

function RouteFallback() {
  return (
    <div className="route-loading" role="status">
      <div className="container">Seite wird geladen …</div>
    </div>
  )
}

export default function App() {
  const location = useRoute()
  const [progress, setProgress] = useState<KeybrProgress>(() => loadProgress())
  const [themeId, setThemeId] = useState<string>(() => readTheme())
  const [pickerOpen, setPickerOpen] = useState(false)
  const [typingActive, setTypingActive] = useState(false)
  const themeIdRef = useRef(themeId)
  const pendingStart = useRef(false)
  const themeTimerRef = useRef<number | null>(null)

  const updateProgress = useCallback((next: KeybrProgress) => {
    setProgress(next)
    saveProgress(next)
  }, [])

  useEffect(() => {
    themeIdRef.current = themeId
  }, [themeId])

  useEffect(() => {
    const onTheme = (event: Event) => {
      const id = (event as CustomEvent<string>).detail
      if (typeof id === 'string') setThemeId(id)
    }
    window.addEventListener(THEME_EVENT, onTheme)
    return () => window.removeEventListener(THEME_EVENT, onTheme)
  }, [])

  useThemeShortcut(themeId, typingActive || pickerOpen)

  // Route internal links on the client, including hash targets on other pages.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }
      const target = event.target as Element | null
      const anchor = target?.closest?.('a')
      if (!anchor || (anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download')) {
        return
      }
      const href = anchor.getAttribute('href')
      if (!href || !href.startsWith('/') || href.startsWith('//')) return
      const url = new URL(href, window.location.origin)
      const normalized = url.pathname.replace(/\/+$/, '') || '/'
      if (!(ROUTES as readonly string[]).includes(normalized)) return
      event.preventDefault()
      navigate(href)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  // Page title and scroll position follow the route.
  useEffect(() => {
    document.title = PAGE_TITLES[location.path]
    let frame = 0
    if (location.hash) {
      frame = requestAnimationFrame(() => {
        const element = document.getElementById(location.hash)
        if (element) element.scrollIntoView({ block: 'start', behavior: 'auto' })
        else window.scrollTo(0, 0)
      })
    } else {
      window.scrollTo(0, 0)
    }
    return () => {
      if (frame) cancelAnimationFrame(frame)
    }
  }, [location])

  // Start a lesson from anywhere: go to the trainer first, then fire the start event.
  const startTraining = useCallback(() => {
    if (location.path !== '/trainer') {
      pendingStart.current = true
      navigate('/trainer')
      return
    }
    requestStart()
  }, [location.path])

  useEffect(() => {
    if (location.path !== '/trainer' || !pendingStart.current) return
    pendingStart.current = false
    const timer = window.setTimeout(() => requestStart(), 80)
    return () => window.clearTimeout(timer)
  }, [location.path])

  useEffect(
    () => () => {
      if (themeTimerRef.current != null) window.clearTimeout(themeTimerRef.current)
    },
    [],
  )

  const openPicker = useCallback(() => setPickerOpen(true), [])
  const closePicker = useCallback(() => setPickerOpen(false), [])

  const selectTheme = useCallback((id: string) => {
    if (id === themeIdRef.current) return
    switchTheme(id)
  }, [])

  const selectThemeFromPicker = useCallback((id: string) => {
    setPickerOpen(false)
    if (id === themeIdRef.current) return
    if (themeTimerRef.current != null) window.clearTimeout(themeTimerRef.current)
    themeTimerRef.current = window.setTimeout(() => {
      themeTimerRef.current = null
      switchTheme(id)
    }, 30)
  }, [])

  let page: ReactNode
  switch (location.path) {
    case '/lernen':
      page = <LearnPage progress={progress} />
      break
    case '/trainer':
      page = (
        <TrainerPage
          progress={progress}
          onProgressChange={updateProgress}
          onActiveChange={setTypingActive}
        />
      )
      break
    case '/methode':
      page = <MethodPage progress={progress} onStart={startTraining} />
      break
    case '/themes':
      page = (
        <ThemesPage
          themeId={themeId}
          onSelectTheme={selectTheme}
          onOpenPicker={openPicker}
        />
      )
      break
    case '/ueber':
      page = <AboutPage onStart={startTraining} />
      break
    case '/zahlen':
      page = <NumbersPage />
      break
    case '/prinzipien':
      page = <PrinciplesPage />
      break
    case '/statistik':
      page = <StatisticsPage progress={progress} />
      break
    default:
      page = <HomePage onStart={startTraining} onOpenPicker={openPicker} />
  }

  return (
    <div className="site" id="top">
      <a className="skip-link" href="#main">
        Zum Inhalt springen
      </a>
      <Header
        path={location.path}
        onOpenPicker={openPicker}
        onStart={startTraining}
        themeShortcut={location.path !== '/trainer'}
      />

      <main id="main" tabIndex={-1}>
        <Suspense fallback={<RouteFallback />}>{page}</Suspense>
      </main>

      <Footer
        currentTheme={themeId}
        onSelectTheme={selectTheme}
        onOpenPicker={openPicker}
        onStart={startTraining}
      />

      <ThemePicker
        open={pickerOpen}
        current={themeId}
        onSelect={selectThemeFromPicker}
        onClose={closePicker}
        shortcutDisabled={location.path === '/trainer'}
      />
    </div>
  )
}
