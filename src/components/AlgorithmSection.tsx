import { useMemo, type ReactNode } from 'react'
import { confidenceWidth, formatConfidence, plural } from '../lib/format'
import { LCG } from '../lib/keybr'
import { cpmToWpm, prepareLesson, type KeybrProgress } from '../lib/keybrProgress'
import { confidenceFor } from '../lib/trainerLogic'
import {
  BrainIcon,
  CheckIcon,
  ClockIcon,
  CpuIcon,
  LayersIcon,
} from './Icons'

type Props = {
  progress: KeybrProgress
}

const upper = (value: string) => value.toLocaleUpperCase('de-DE')

type AlgorithmCardProps = {
  icon: ReactNode
  kicker: string
  title: string
  children: ReactNode
  visual: ReactNode
}

function AlgorithmCard({ icon, kicker, title, children, visual }: AlgorithmCardProps) {
  return (
    <article className="algo-card">
      <div className="algo-card-head">
        <span className="algo-card-icon">{icon}</span>
        <span className="mono-kicker">{kicker}</span>
      </div>
      <h2 className="algo-card-title">{title}</h2>
      <p className="algo-card-text">{children}</p>
      <div className="algo-visual">{visual}</div>
    </article>
  )
}

/**
 * Explains the four keybr mechanisms — confidence, unlocking, word generator
 * and the adaptive lesson — and shows the learner's live state next to them.
 */
export function AlgorithmSection({ progress }: Props) {
  const { settings } = progress
  const targetWpm = Math.round(cpmToWpm(settings.targetSpeed))
  const targetCpm = Math.round(settings.targetSpeed)

  const { lesson, lessonKeys, focused, included, nextLetter, letterCount } = useMemo(() => {
    const { lesson, lessonKeys } = prepareLesson(progress)
    return {
      lesson,
      lessonKeys,
      focused: lessonKeys.findFocusedKey(),
      included: lessonKeys.findIncludedKeys(),
      nextLetter: lessonKeys.findExcludedKeys()[0] ?? null,
      letterCount: lesson.letters.length,
    }
  }, [progress])

  const weakRows = included
    .map((key) => {
      const confidence = confidenceFor(key, settings.recoverKeys)
      return {
        char: String.fromCodePoint(key.letter.codePoint),
        strength: confidence == null ? 0.04 : Math.min(1, Math.max(0.04, confidence)),
        label: confidence == null ? 'neu' : formatConfidence(confidence),
        confidence,
      }
    })
    .sort((a, b) => (a.confidence ?? 0) - (b.confidence ?? 0))
    .slice(0, 5)

  const focusChar = focused ? String.fromCodePoint(focused.letter.codePoint) : null

  // A live sample of the text the word generator would build right now.
  const sampleWords = useMemo(() => {
    if (!focused) return []
    return lesson.generate(lessonKeys, LCG(progress.lessons + 1)).split(' ').slice(0, 7)
  }, [lesson, lessonKeys, focused, progress.lessons])

  const focusedConfidence = focused ? confidenceFor(focused, settings.recoverKeys) : null

  return (
    <div className="algo-grid">
      <AlgorithmCard
        icon={<BrainIcon size={20} />}
        kicker="01 · Konfidenz"
        title="Deine schwächsten Tasten zuerst"
        visual={
          <>
            <div className="algo-rows">
              {weakRows.map((row) => (
                <div className="algo-row" key={row.char}>
                  <kbd className="algo-row-key">{row.char}</kbd>
                  <span className="algo-row-bar">
                    <span
                      className={
                        row.strength < 0.55 ? 'algo-row-fill algo-row-fill--low' : 'algo-row-fill'
                      }
                      style={{ width: `${confidenceWidth(row.strength)}%` }}
                    />
                  </span>
                  <span className="algo-row-value">{row.label}</span>
                </div>
              ))}
            </div>
            <p className="algo-visual-note">
              {progress.lessons > 0
                ? `Dein aktuelles Profil bei Zieltempo ${targetWpm} WPM – aktualisiert nach jeder gültigen Lektion.`
                : `Startprofil bei Zieltempo ${targetWpm} WPM. Nach der ersten Lektion stehen hier deine echten Werte.`}
            </p>
          </>
        }
      >
        Für jede aktive Taste misst der Algorithmus die Zeit bis zum nächsten richtigen
        Anschlag. Konfidenz heißt: Zielzeit geteilt durch deine Zeit. 100 % bedeutet, du tippst
        die Taste im Zieltempo. Der Fokus liegt auf der schwächsten aktiven Taste, die das
        Zieltempo noch nicht erreicht.
      </AlgorithmCard>

      <AlgorithmCard
        icon={<LayersIcon size={20} />}
        kicker="02 · Freischalten"
        title="Neue Buchstaben erst, wenn die alten sitzen"
        visual={
          <>
            <div className="algo-unit">
              <div className="algo-unit-head">
                <span className="mono-kicker">Aktive Buchstaben</span>
                <span className="algo-unit-count">
                  {included.length} / {letterCount}
                </span>
              </div>
              <div className="algo-unit-keys">
                {included.map(({ letter, isFocused }) => {
                  const char = String.fromCodePoint(letter.codePoint)
                  return (
                    <kbd key={letter.codePoint} className={isFocused ? 'algo-key--focus' : undefined}>
                      {char}
                    </kbd>
                  )
                })}
              </div>
            </div>
            <div className="algo-due">
              <span className={`algo-due-badge${nextLetter ? ' algo-due-badge--active' : ''}`}>
                {nextLetter ? `Nächster: ${nextLetter.letter.label}` : 'Alle aktiv'}
              </span>
              <span>
                {nextLetter
                  ? `Buchstabe ${nextLetter.letter.label} kommt dazu, sobald alle aktiven Tasten im Zieltempo sind.`
                  : 'Das ganze Alphabet ist freigeschaltet.'}
              </span>
            </div>
          </>
        }
      >
        Der Kurs startet mit den sechs häufigsten Buchstaben. Ein neuer kommt erst dazu, wenn
        alle aktiven Tasten 100 % Konfidenz erreichen – oder ein Buchstabe schon einmal so
        schnell war. So wächst dein Alphabet mit deinem Tempo.
      </AlgorithmCard>

      <AlgorithmCard
        icon={<ClockIcon size={20} />}
        kicker="03 · Wortgenerator"
        title="Echte Wörter, gemischt mit Kunstwörtern"
        visual={
          <>
            <div className="algo-unit-keys" aria-label="Beispielwörter aus deinem aktuellen Stand">
              {(sampleWords.length > 0 ? sampleWords : ['…']).map((word, index) => (
                <kbd key={`${word}-${index}`}>{word}</kbd>
              ))}
            </div>
            <p className="algo-visual-note">
              {focusChar
                ? `Beispieltext für Fokus ${upper(focusChar)} – jede Lektion wird neu gemischt.`
                : 'Jede Lektion wird neu gemischt.'}
            </p>
          </>
        }
      >
        Der Text entsteht aus einem deutschen Sprachmodell: Es lernt, welche Buchstaben
        aufeinander folgen, und baut daraus Wörter. Dazu mischen sich echte Wörter aus einer
        Liste mit 10.000 deutschen Begriffen. Jedes Wort enthält deinen Fokus-Buchstaben.
      </AlgorithmCard>

      <AlgorithmCard
        icon={<CpuIcon size={20} />}
        kicker="04 · Adaptive Lektion"
        title="Jede Lektion ist ein Unikat"
        visual={
          <>
            <div className="algo-unit">
              <div className="algo-unit-head">
                <span className="mono-kicker">Dein Stand</span>
                <span className="algo-unit-count">
                  {progress.lessons} {plural(progress.lessons, 'Lektion', 'Lektionen')} · Bestwert{' '}
                  {Math.round(progress.bestWpm)} WPM
                </span>
              </div>
              <div className="algo-unit-title">
                <span className="algo-unit-number">
                  {String(included.length).padStart(2, '0')} / {letterCount}
                </span>
                {focusChar
                  ? `Fokus auf ${upper(focusChar)}`
                  : 'Alle Tasten im Zieltempo'}
              </div>
            </div>
            <ul className="algo-criteria">
              <li>
                <CheckIcon size={14} /> Zieltempo {targetWpm} WPM ({targetCpm} Zeichen/Min.)
              </li>
              <li>
                <CheckIcon size={14} /> gültig ab 10 Zeichen, 1000 ms und 3 verschiedenen Zeichen
              </li>
              <li>
                <CheckIcon size={14} />{' '}
                {focusedConfidence == null
                  ? `${focusChar ? `Buchstabe ${upper(focusChar)}` : 'Fokus'} hat noch keine Messung`
                  : `Fokus-Konfidenz ${formatConfidence(focusedConfidence)}`}
              </li>
            </ul>
          </>
        }
      >
        Eine Lektion ist 100 bis 200 Zeichen lang. Der Fokus-Buchstabe kommt in jedem Wort vor,
        die übrigen aktiven Buchstaben füllen die Wörter auf. Nach jeder gültigen Lektion
        rechnet der Algorithmus deine Konfidenz neu aus – und wählt den nächsten Fokus.
      </AlgorithmCard>
    </div>
  )
}
