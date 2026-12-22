import { PageIntro } from '../components/PageIntro'
import { Section } from '../components/Section'
import { Trainer } from '../components/Trainer'
import type { KeybrProgress } from '../lib/keybrProgress'

type TrainerPageProps = {
  progress: KeybrProgress
  onProgressChange: (next: KeybrProgress) => void
  onActiveChange: (active: boolean) => void
}

export function TrainerPage({ progress, onProgressChange, onActiveChange }: TrainerPageProps) {
  return (
    <>
      <PageIntro
        kicker="Trainer"
        title="Tippe. Der Algorithmus denkt mit."
        desc="Der Trainer läuft durch: Jede Lektion entsteht sofort nach der vorigen – aus deiner Konfidenz pro Taste, deinem Zieltempo und einem frischen Text aus echten Wörtern."
      />
      <Section id="trainer" className="trainer-section">
        <Trainer
          progress={progress}
          onProgressChange={onProgressChange}
          onActiveChange={onActiveChange}
        />
        <p className="trainer-hint">
          Tippe einfach los – die erste Lektion wartet schon. Der Trainer zeigt dir Finger und
          Shift-Hinweis und startet nach jeder Lektion sofort die nächste. Mit <kbd>Esc</kbd>{' '}
          startest du die Lektion neu, mit <kbd>Ctrl</kbd> + <kbd>→</kbd> überspringst du sie.
        </p>
      </Section>
    </>
  )
}
