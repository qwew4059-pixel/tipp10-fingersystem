import { memo, type ReactNode } from 'react'
import { confidenceWidth, formatConfidence } from '../../lib/format'
import { analyzeLearningRate, type LessonMode, type LessonKeys } from '../../lib/keybr'
import { formatForecast } from '../../lib/forecastText'
import { formatKeyLabel } from '../TypingKeyboard'
import { confidenceFor } from '../../lib/trainerLogic'

type TrainerOverviewProps = {
  currentKeys: LessonKeys
  activeMode: LessonMode
  recoverKeys: boolean
  targetWpm: number
  /** Exact target speed in characters per minute for the forecast. */
  targetSpeed: number
}

type LearningCardProps = {
  tone: 'focus' | 'weak' | 'unlocked'
  label: string
  count?: number
  children: ReactNode
}

function LearningCard({ tone, label, count, children }: LearningCardProps) {
  return (
    <div className={`learning-card learning-card--${tone}`}>
      <span className="learning-card-label">
        {label}
        {count != null && <span className="learning-card-count">{count}</span>}
      </span>
      {children}
    </div>
  )
}

/** Key confidence, weak keys and unlocked letters of the running lesson. */
export const TrainerOverview = memo(function TrainerOverview({
  currentKeys,
  activeMode,
  recoverKeys,
  targetWpm,
  targetSpeed,
}: TrainerOverviewProps) {
  const allKeys = [...currentKeys]
  const included = allKeys.filter((key) => key.isIncluded)
  const focusKey = currentKeys.findFocusedKey()
  const unitLabel = activeMode === 'numbers' ? 'Ziffern' : 'Buchstaben'
  // The guided lesson picks the focus by current confidence (recoverKeys)
  // or by best confidence; the overview uses the same measure.
  const confidenceValue = (key: Parameters<typeof confidenceFor>[0]): number | null =>
    confidenceFor(key, recoverKeys)
  const weakKeys = included
    .filter((key) => !key.isFocused && (confidenceValue(key) ?? 0) < 1)
    .sort((a, b) => (confidenceValue(a) ?? 0) - (confidenceValue(b) ?? 0))
  const focusChar = focusKey ? String.fromCodePoint(focusKey.letter.codePoint) : null
  const focusLabel = focusChar ? formatKeyLabel(focusChar) : null
  const focusConfidence = focusKey ? confidenceValue(focusKey) : null
  const focusTitle =
    focusConfidence == null
      ? 'Noch keine Messung'
      : `${formatConfidence(focusConfidence)} Sicherheit`
  const focusForecast = focusKey
    ? formatForecast(analyzeLearningRate(focusKey.samples, targetSpeed))
    : null

  return (
    <section className="learning-overview" aria-label="Lernübersicht">
      <div className="learning-overview-head">
        <h2 className="learning-overview-title">Lernübersicht</h2>
        <span className="learning-overview-meta">
          {included.length} von {allKeys.length} {unitLabel} freigeschaltet
        </span>
      </div>
      <div className="learning-overview-grid">
        <LearningCard tone="focus" label="Im Fokus">
          {focusKey && focusLabel ? (
            <>
              <div className="learning-focus">
                <kbd className="learning-focus-key">{focusLabel}</kbd>
                <span className="learning-focus-copy">
                  <span className="learning-focus-value">{focusTitle}</span>
                  <span className="learning-meter" aria-hidden="true">
                    <span style={{ width: `${confidenceWidth(focusConfidence)}%` }} />
                  </span>
                  <span className="learning-card-note">Zieltempo: {targetWpm} WPM</span>
                </span>
              </div>

              {focusForecast && (
                <div className="learning-forecast" aria-label="Lernrate und Prognose (Schätzung)">
                  <span className="learning-forecast-label">Lernrate · Schätzung</span>
                  {focusForecast.rate && (
                    <span className="learning-forecast-rate">{focusForecast.rate}</span>
                  )}
                  <span className="learning-forecast-estimate">{focusForecast.estimate}</span>
                  {focusForecast.basis && (
                    <span className="learning-forecast-basis">{focusForecast.basis}</span>
                  )}
                </div>
              )}

              <p className="learning-card-note">
                Jedes Wort der Lektion enthält <kbd>{focusLabel}</kbd>.
              </p>
            </>
          ) : (
            <p className="learning-card-note">
              {activeMode === 'custom'
                ? 'Im eigenen Text wird kein Fokusbuchstabe erzwungen.'
                : activeMode === 'wordlist'
                  ? 'In der Wortliste wird kein Fokusbuchstabe erzwungen.'
                  : activeMode === 'code'
                    ? 'Im Code-Modus wird kein Fokusbuchstabe erzwungen.'
                    : activeMode === 'numbers'
                      ? 'Im Zahlen-Modus sind alle Ziffern aktiv.'
                      : 'Alle aktiven Buchstaben sind im Zieltempo.'}
            </p>
          )}
        </LearningCard>

        <LearningCard
          tone="weak"
          label="Noch schwach"
          count={weakKeys.length > 0 ? weakKeys.length : undefined}
        >
          {weakKeys.length > 0 ? (
            <ul className="learning-chips" aria-label="Schwache Tasten">
              {weakKeys.map((key) => {
                const char = String.fromCodePoint(key.letter.codePoint)
                const label = formatKeyLabel(char)
                const value = confidenceValue(key)
                return (
                  <li
                    className="learning-chip learning-chip--weak"
                    key={key.letter.codePoint}
                    title={`${label} · ${value == null ? 'noch keine Messung' : `${formatConfidence(value)} Sicherheit`}`}
                  >
                    <kbd>{label}</kbd>
                    <span className="learning-chip-value">{formatConfidence(value)}</span>
                    <span className="learning-chip-bar" aria-hidden="true">
                      <span style={{ width: `${confidenceWidth(value)}%` }} />
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="learning-card-note">
              Keine – alle aktiven Tasten außer dem Fokus sind im Zieltempo.
            </p>
          )}
          <p className="learning-card-note">
            Unter dem Zieltempo oder noch ohne Messung. Der Fokus ist die schwächste
            aktive Taste.
          </p>
        </LearningCard>

        <LearningCard tone="unlocked" label="Freigeschaltet">
          <ul className="learning-chips learning-chips--unlocked" aria-label="Freigeschaltete Buchstaben">
            {included.map((key) => {
              const char = String.fromCodePoint(key.letter.codePoint)
              const label = formatKeyLabel(char)
              const value = confidenceValue(key)
              const title = `${label} · ${key.isFocused ? 'Im Fokus' : key.isForced ? 'Neu dabei' : 'Aktiv'} · ${value == null ? 'noch keine Messung' : `${formatConfidence(value)} Sicherheit`}`
              return (
                <li
                  className={`learning-chip learning-chip--unlocked${key.isFocused ? ' learning-chip--focus' : ''}`}
                  key={key.letter.codePoint}
                  title={title}
                >
                  <kbd>{label}</kbd>
                  {key.isFocused && <span className="learning-chip-tag">Fokus</span>}
                </li>
              )
            })}
          </ul>
          <p className="learning-card-note">
            {activeMode === 'custom'
              ? 'Im eigenen Text sind alle Buchstaben aktiv; der Fokus pausiert.'
              : activeMode === 'wordlist'
                ? 'In der Wortliste sind alle Buchstaben aktiv; der Fokus pausiert.'
                : activeMode === 'code'
                  ? 'Im Code-Modus sind alle Buchstaben aktiv; der Fokus pausiert.'
                  : activeMode === 'numbers'
                    ? 'Im Zahlen-Modus üben alle Ziffern gleichzeitig.'
                    : 'Ein neuer Buchstabe kommt dazu, wenn alle aktiven das Zieltempo erreichen.'}
          </p>
        </LearningCard>
      </div>
      {activeMode !== 'wordlist' && activeMode !== 'code' && (
        <p className="learning-overview-foot">
          {activeMode === 'custom'
            ? 'Dein eigener Text wird gefiltert und als Lektion verwendet. Der adaptive Fokus pausiert, bis du zum adaptiven Modus zurückkehrst.'
            : activeMode === 'numbers'
              ? 'Zahlen wechseln sich mit 3 bis 6 Ziffern ab; jede Ziffer ist aktiv. Die erste Ziffer folgt dem Benford-Gesetz, wenn die Option eingeschaltet ist.'
              : `So arbeitet der keybr-Algorithmus: Er misst deine Zeit pro Taste, vergleicht sie
          mit dem Zieltempo (${targetWpm} WPM) und übt zuerst den unsichersten aktiven
          Buchstaben.`}
        </p>
      )}
    </section>
  )
})
