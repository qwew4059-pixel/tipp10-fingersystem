import { useMemo } from 'react'
import { ArrowRightIcon, HomeIcon, NumbersIcon, RowsIcon, WordsIcon } from '../components/Icons'
import { PageIntro } from '../components/PageIntro'
import { Section } from '../components/Section'
import { CHAPTERS, chapterStatus } from '../lib/chapters'
import { prepareLesson, type KeybrProgress } from '../lib/keybrProgress'

const CHAPTER_ICONS = {
  home: HomeIcon,
  rows: RowsIcon,
  numbers: NumbersIcon,
  words: WordsIcon,
} as const

type LearningSectionProps = {
  progress: KeybrProgress
  lessonKeys: ReturnType<typeof prepareLesson>['lessonKeys']
}

type LearnPageProps = { progress: KeybrProgress }

function LearningSection({ progress, lessonKeys }: LearningSectionProps) {
  return (
    <Section id="lernen">
      <div className="chapter-grid">
        {CHAPTERS.map((chapter) => {
          const Icon = CHAPTER_ICONS[chapter.icon]
          const cs = chapterStatus(chapter, { lessonKeys, settings: progress.settings })
          return (
            <article
              className={`chapter-card${cs.active ? ' chapter-card--active' : ''}`}
              key={chapter.id}
            >
              <div className="chapter-card-head">
                <span className="chapter-icon">
                  <Icon size={20} />
                </span>
                <h2>{chapter.title}</h2>
                <span className="chapter-kicker mono">{chapter.kicker}</span>
              </div>
              <p className="chapter-desc">{chapter.description}</p>
              <div className="chapter-progress">
                <div className="chapter-progress-label">
                  <span>
                    {cs.done} von {cs.total} {cs.unit}{' '}
                    {chapter.kind === 'signs' ? 'aktiv' : 'sicher'}
                  </span>
                  <span>{cs.percent}%</span>
                </div>
                <div className="bar" aria-hidden="true">
                  <span style={{ width: `${cs.percent}%` }} />
                </div>
              </div>
              <div className="chapter-card-foot">
                <span className="chapter-next">
                  {cs.next ?? 'Alles sicher – dieser Teil sitzt.'}
                </span>
              </div>
            </article>
          )
        })}
      </div>

      <p className="section-note">
        Die Stufen sind reine Anzeige. Neue Buchstaben schaltet der Algorithmus automatisch frei,
        sobald deine aktiven Tasten das Zieltempo erreichen – unabhängig davon, in welcher Stufe du
        gerade bist.
      </p>
    </Section>
  )
}

export function LearnPage({ progress }: LearnPageProps) {
  // The chapters are display only: their progress comes from the keybr lesson keys.
  const lessonKeys = useMemo(() => prepareLesson(progress).lessonKeys, [progress])

  return (
    <>
      <PageIntro
        kicker="Lernen"
        title="Dein Lernpfad in vier Stufen"
        desc="Die vier Stufen zeigen, wo du stehst: welche Buchstaben aktiv sind, welche sicher sitzen und was als Nächstes dazukommt."
        action={
          <a className="section-link" href="/trainer">
            Zum Live-Trainer
            <ArrowRightIcon size={18} />
          </a>
        }
      />
      <LearningSection progress={progress} lessonKeys={lessonKeys} />
    </>
  )
}
