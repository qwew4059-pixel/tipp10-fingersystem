import { Figures } from '../components/Figures'
import { PageIntro } from '../components/PageIntro'
import { Section } from '../components/Section'

export function NumbersPage() {
  return (
    <>
      <PageIntro
        kicker="Zahlen"
        title="Zahlen, die für sich sprechen"
        desc="Kein Zufall, kein starres Schema: Der Kurs wächst mit deinem Tempo und greift dabei auf ein deutsches Sprachmodell und 10.000 echte Wörter zurück."
      />
      <Section id="zahlen">
        <Figures />
      </Section>
    </>
  )
}
