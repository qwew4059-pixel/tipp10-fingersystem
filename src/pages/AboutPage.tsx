import { Button } from '../components/Button'
import { ArrowRightIcon, PlayIcon } from '../components/Icons'
import { PageIntro } from '../components/PageIntro'
import { PixelWordmark } from '../components/PixelWordmark'
import { Section } from '../components/Section'
import { TypewriterTail } from '../components/TypewriterTail'

const FIXES = [' weg.', ' schneller.', ' sicher.', ' in Rekordzeit.'] as const

function AboutSection({ onStart }: { onStart: () => void }) {
  return (
    <Section id="ueber" className="about-section">
      <div className="about-grid">
        <div>
          <p className="about-copy">
            Tippen ist wie Gehen: Am Anfang denkst du über jeden Schritt nach. TIPP10 bringt deinen
            zehn Fingern bei, die Tastatur blind zu finden – mit kurzen Lektionen, die genau dort
            ansetzen, wo es noch hakt.
          </p>
          <p className="about-copy">
            Statt immer dasselbe Übungsblatt zu wiederholen, baut der Algorithmus jede Lektion neu.
            Er misst für jede Taste die Konfidenz – Zieltempo geteilt durch dein Tempo. Neue
            Buchstaben kommen erst dazu, wenn die aktiven sitzen. Was wackelt, bestimmt den Fokus.
          </p>
          <p className="about-copy">
            Dahinter steht das TIPP10-Prinzip: Erst richtig, dann schnell. Jede Lektion ist so
            gebaut, dass du sie in wenigen Minuten schaffst – und dass du dabei ein Stück sicherer
            wirst. Ohne Konto, ohne Cloud, ohne Ablenkung.
          </p>
          <div className="trainer-actions">
            <Button variant="primary" onClick={onStart}>
              <PlayIcon size={15} />
              Erste Lektion starten
            </Button>
            <a className="section-link" href="/methode">
              Wie der Algorithmus arbeitet
              <ArrowRightIcon size={18} />
            </a>
          </div>
        </div>

        <figure className="quote-card">
          <div className="quote-mark" aria-hidden="true">
            &ldquo;
          </div>
          <blockquote>
            Zehn Finger sind kein Talent. Sie sind eine Gewohnheit, die man lernen kann.
          </blockquote>
          <figcaption>
            <span className="quote-avatar" aria-hidden="true">
              <PixelWordmark mark />
            </span>
            <span className="quote-who">
              <span className="quote-name">Das TIPP10-Prinzip</span>
              <span className="quote-role">Erst richtig, dann schnell.</span>
            </span>
            <button
              type="button"
              className="quote-play"
              aria-label="Erste Lektion starten"
              onClick={onStart}
            >
              <PlayIcon size={20} />
            </button>
          </figcaption>
        </figure>
      </div>
    </Section>
  )
}

export function AboutPage({ onStart }: { onStart: () => void }) {
  return (
    <>
      <PageIntro
        kicker="Das TIPP10-Prinzip"
        title={
          <>
            <span className="sr-only">Wir tippen jedes Problem weg.</span>
            <span aria-hidden="true">
              Wir tippen jedes Problem
              <TypewriterTail phrases={FIXES} />
            </span>
          </>
        }
        typedBlock
      />
      <AboutSection onStart={onStart} />
    </>
  )
}
