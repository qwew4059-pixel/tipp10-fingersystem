import { AlgorithmSection } from '../components/AlgorithmSection'
import { ArrowRightIcon } from '../components/Icons'
import { PageIntro } from '../components/PageIntro'
import { Section } from '../components/Section'
import type { KeybrProgress } from '../lib/keybrProgress'

type MethodPageProps = {
  progress: KeybrProgress
  onStart: () => void
}

export function MethodPage({ progress, onStart }: MethodPageProps) {
  return (
    <>
      <PageIntro
        kicker="Methode"
        title="Ein Algorithmus, der mitdenkt"
        desc="Kein fester Übungsplan. Vier Mechanismen entscheiden bei jeder Lektion neu, was du als Nächstes tippst – und sie lernen mit jedem Anschlag dazu."
        action={
          <button type="button" className="section-link section-link--button" onClick={onStart}>
            Lektion starten
            <ArrowRightIcon size={18} />
          </button>
        }
      />
      <Section id="methode">
        <AlgorithmSection progress={progress} />
      </Section>
    </>
  )
}
