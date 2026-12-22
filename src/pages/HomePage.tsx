import type { CSSProperties } from 'react'
import { Button } from '../components/Button'
import { ArrowRightIcon, KeyboardIcon, PaletteIcon, PlayIcon } from '../components/Icons'
import { PixelField } from '../components/PixelField'

type HomePageProps = {
  onStart: () => void
  onOpenPicker: () => void
}

function Hero({ onStart, onOpenPicker }: HomePageProps) {
  return (
    <section
      id="home"
      className="hero hero-intro"
      data-hero-sentinel
      style={{ background: 'var(--t-field-bg)' }}
    >
      <PixelField variant="hero" onWordPress={onOpenPicker} />
      <div className="hero-inner">
        <div className="hero-spacer" aria-hidden="true" />

        <div className="hero-callout" data-hero-quiet>
          <a className="hero-callout-link" href="/methode">
            <span>Neu: Der adaptive Lernalgorithmus plant jede Lektion für dich</span>
            <ArrowRightIcon size={16} />
          </a>
        </div>

        {/* Layout slot for the canvas wordmark. The canvas paints the
            wordmark itself, so the intro reveal stays visible. */}
        <div className="hero-wordmark" data-hero-wordmark aria-hidden="true" />

        <div className="hero-copy" data-hero-quiet>
          <h1 data-hero-stagger style={{ '--stagger': 0 } as CSSProperties}>
            Zehn Finger. Ein System. Dein Tempo.
          </h1>
          <p data-hero-stagger style={{ '--stagger': 1 } as CSSProperties}>
            <span>Das adaptive Tipp-Training für zehn Finger.</span>
            <span>
              Der Algorithmus findet deine schwächsten Tasten – du tippst nur, was dich
              weiterbringt.
            </span>
          </p>
          <div
            className="hero-cta"
            data-hero-stagger
            style={{ '--stagger': 2 } as CSSProperties}
          >
            <Button variant="primary" size="lg" onClick={onStart}>
              <KeyboardIcon size={18} />
              Jetzt tippen lernen
            </Button>
            <a className="btn btn--outline btn--lg" href="/methode">
              <PlayIcon size={16} />
              So lernt es
            </a>
          </div>
        </div>

        <div className="hero-spacer" aria-hidden="true" />
      </div>
    </section>
  )
}

function CtaBand({ onStart, onOpenPicker }: HomePageProps) {
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <div className="container cta-inner">
        <p className="mono-kicker">Bereit für den ersten Anschlag?</p>
        <h2 className="cta-title" id="cta-title">
          Zehn Finger. Ein System. Dein Tempo.
        </h2>
        <p className="cta-text">
          Die erste Lektion dauert keine zwei Minuten. Danach weiß der Algorithmus, wo du stehst.
        </p>
        <div className="hero-cta hero-cta--center">
          <Button variant="primary" size="lg" onClick={onStart}>
            <PlayIcon size={16} />
            Erste Lektion starten
          </Button>
          <Button variant="outline" size="lg" onClick={onOpenPicker}>
            <PaletteIcon size={17} />
            Theme wechseln
          </Button>
        </div>
        <div className="cta-stats">
          <a className="section-link" href="/statistik">
            Persönliche Statistik ansehen
            <ArrowRightIcon size={18} />
          </a>
        </div>
      </div>
    </section>
  )
}

export function HomePage({ onStart, onOpenPicker }: HomePageProps) {
  return (
    <>
      <Hero onStart={onStart} onOpenPicker={onOpenPicker} />
      <CtaBand onStart={onStart} onOpenPicker={onOpenPicker} />
    </>
  )
}
