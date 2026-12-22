import { ClockIcon, KeyboardIcon, ShieldIcon } from '../components/Icons'
import { PageIntro } from '../components/PageIntro'
import { Section } from '../components/Section'

const PRINCIPLES = [
  {
    kicker: '01 · Haltung',
    title: 'Ruhe in den Fingern',
    text: 'Die Grundstellung ist dein Zuhause: A S D F für die linke Hand, J K L Ö für die rechte. Jeder Finger kehrt nach jedem Anschlag dorthin zurück. Der Kurs startet mit den sechs häufigsten Buchstaben und nimmt die Grundreihe zuerst dran – neue Tasten kommen erst, wenn die alten sitzen.',
    Icon: KeyboardIcon,
  },
  {
    kicker: '02 · Rhythmus',
    title: 'Erst richtig, dann schnell',
    text: 'Tempo ist kein Startwert, sondern eine Folge von Genauigkeit. Für jede Taste misst der Algorithmus die Zeit bis zum nächsten richtigen Anschlag. Deine Konfidenz ist Zielzeit geteilt durch deine Zeit: 100 % heißt, du tippst im Zieltempo. Der Fokus wandert immer zu der Taste, die noch am meisten hakt.',
    Icon: ClockIcon,
  },
  {
    kicker: '03 · Vertrauen',
    title: 'Dein Fortschritt bleibt bei dir',
    text: 'Kein Konto, kein Server, keine Rangliste, die dich unter Druck setzt. Dein Lernprofil – Lektionsergebnisse, Konfidenz pro Taste und Einstellungen – liegt lokal in deinem Browser. Du kannst jederzeit aufhören, zurückkommen und genau dort weitermachen, wo du warst.',
    Icon: ShieldIcon,
  },
]

function PrinciplesGrid() {
  return (
    <div className="principles-grid">
      {PRINCIPLES.map((principle, index) => {
        const Icon = principle.Icon
        return (
          <article className="principle" key={principle.kicker}>
            <p className="mono-kicker">{principle.kicker}</p>
            <h2 className="principle-title">{principle.title}</h2>
            <p className="principle-text">{principle.text}</p>
            <div className="principle-visual" aria-hidden="true">
              {index === 0 && (
                <div className="principle-keys">
                  {['a', 's', 'd', 'f', 'j', 'k', 'l', 'ö'].map((key) => (
                    <span
                      className={`principle-key${key === 'f' || key === 'j' ? ' principle-key--home' : ''}`}
                      key={key}
                    >
                      {key}
                    </span>
                  ))}
                </div>
              )}
              {index === 1 && (
                <div className="principle-rhythm">
                  {[34, 52, 46, 68, 58, 74, 62, 82, 70, 90, 84, 96].map((height, barIndex) => (
                    <span key={barIndex} style={{ height: `${height}%` }} />
                  ))}
                </div>
              )}
              {index === 2 && (
                <div className="principle-badge">
                  <Icon size={16} />
                  <span>
                    <strong>Lokal gespeichert</strong>
                    <small>localStorage · keine Cloud</small>
                  </span>
                </div>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}

export function PrinciplesPage() {
  return (
    <>
      <PageIntro
        kicker="Prinzipien"
        title="Drei Dinge, die den Unterschied machen"
        desc="TIPP10 ist bewusst klein gehalten. Alles, was du siehst, arbeitet auf ein Ziel hin: dass deine Finger sicher werden und dein Kopf frei bleibt."
      />
      <Section id="prinzipien">
        <PrinciplesGrid />
      </Section>
    </>
  )
}
