import '@fontsource-variable/geist'
import '@fontsource-variable/jetbrains-mono'
import { createRoot } from 'react-dom/client'
import App from './App'
import { ErrorBoundary } from './components/ErrorBoundary'
import { buildThemeCss, initTheme } from './themes'
import './styles.css'
import './styles-today-goal.css'
import './styles-practice-content.css'
import './styles-prognose.css'

// One source of truth: every theme's CSS custom properties come from themes.ts.
const tokens = document.createElement('style')
tokens.id = 'tipp10-theme-tokens'
tokens.textContent = buildThemeCss()
document.head.prepend(tokens)

// Apply the validated stored theme before React renders (meta theme-color included).
initTheme()

const container = document.getElementById('root')
if (container) {
  createRoot(container).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>,
  )
}
