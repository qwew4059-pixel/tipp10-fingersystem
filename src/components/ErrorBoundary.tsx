import { Component, type ReactNode } from 'react'

type ErrorBoundaryProps = { children: ReactNode }
type ErrorBoundaryState = { hasError: boolean }

/** Catches render and lazy-chunk failures and offers a visible reload. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div className="site">
        <main id="main" className="error-page" tabIndex={-1}>
          <div className="container">
            <div className="error-panel" role="alert" aria-labelledby="error-title">
              <p className="mono-kicker">Etwas ist schiefgelaufen</p>
              <h1 className="error-title" id="error-title">
                Diese Ansicht konnte nicht geladen werden.
              </h1>
              <p className="error-text">
                Dein Lernfortschritt bleibt auf diesem Gerät gespeichert. Lade die Seite neu, um es
                noch einmal zu versuchen.
              </p>
              <div className="error-actions">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => window.location.reload()}
                >
                  Neu laden
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    )
  }
}
