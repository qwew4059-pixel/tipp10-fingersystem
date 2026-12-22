import { ArrowRightIcon } from '../components/Icons'
import { PageIntro } from '../components/PageIntro'
import { Section } from '../components/Section'
import { ThemeShowcase } from '../components/ThemeShowcase'

type ThemesPageProps = {
  themeId: string
  onSelectTheme: (id: string) => void
  onOpenPicker: () => void
}

export function ThemesPage({ themeId, onSelectTheme, onOpenPicker }: ThemesPageProps) {
  return (
    <>
      <PageIntro
        kicker="Themes"
        title="Ein Theme, das alles verändert"
        desc={
          <>
            Farben, Pixel und Kontrast wechseln gemeinsam: Header, Hero, Trainer und Footer tragen
            dasselbe Theme. Wähle eines aus – oder drücke{' '}
            <kbd className="inline-kbd">T</kbd>, um durchzuwechseln.
          </>
        }
        action={
          <button type="button" className="section-link section-link--button" onClick={onOpenPicker}>
            Alle Themes
            <ArrowRightIcon size={18} />
          </button>
        }
      />
      <Section id="themes">
        <ThemeShowcase current={themeId} onSelect={onSelectTheme} onOpenPicker={onOpenPicker} />
      </Section>
    </>
  )
}
