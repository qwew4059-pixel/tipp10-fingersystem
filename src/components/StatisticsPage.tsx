import { useMemo, type ComponentType, type ReactNode } from 'react'
import {
  computeStatistics,
  computeToday,
  formatInteger,
  formatPercent,
  formatPracticeTime,
  HISTORY_LIMIT,
  type LetterProgress,
  type TodayGoal as TodayGoalState,
} from '../lib/statistics'
import { cpmToWpm, type KeybrProgress } from '../lib/progressStore'
import { formatForecast } from '../lib/forecastText'
import { barPercent, plural } from '../lib/format'
import { KEYBOARD_LAYOUT_LABELS } from '../lib/layouts'
import { HistoryChartCard } from './StatisticsCharts'
import {
  ArrowRightIcon,
  BoltIcon,
  CalendarIcon,
  ChartIcon,
  CheckIcon,
  ClockIcon,
  LayersIcon,
  PlayIcon,
  TargetIcon,
} from './Icons'
import { PageIntro } from './PageIntro'
import { TodayGoalCard } from './TodayGoal'

type IconComponent = ComponentType<{ size?: number; className?: string }>

type KpiProps = {
  label: string
  value: string
  note: string
  Icon: IconComponent
  wide?: boolean
}

function KpiCard({ label, value, note, Icon, wide = false }: KpiProps) {
  return (
    <article className={`stats-kpi${wide ? ' stats-kpi--wide' : ''}`}>
      <div className="stats-kpi-head">
        <span className="stats-kpi-label">{label}</span>
        <span className="stats-kpi-icon" aria-hidden="true">
          <Icon size={16} />
        </span>
      </div>
      <p className="stats-kpi-value">{value}</p>
      <p className="stats-kpi-note">{note}</p>
    </article>
  )
}

function daysLabel(days: number): string {
  return `${formatInteger(days)} ${plural(days, 'Tag', 'Tage')}`
}

function EmptyState({ today }: { today: TodayGoalState }) {
  return (
    <section className="section stats-section" aria-labelledby="stats-empty-title">
      <div className="container">
        {today.enabled && (
          <div className="stats-today-standalone">
            <TodayGoalCard today={today} />
          </div>
        )}
        <div className="stats-empty">
          <span className="stats-empty-icon" aria-hidden="true">
            <ChartIcon size={28} />
          </span>
          <p className="mono-kicker">Noch keine Lektionen</p>
          <h2 className="stats-empty-title" id="stats-empty-title">
            Deine Statistik wächst mit deiner ersten Lektion.
          </h2>
          <p className="stats-empty-text">
            Alle Werte entstehen aus deinen gespeicherten Ergebnissen – lokal in deinem Browser,
            ohne Konto. Nach den ersten Lektionen erscheinen hier:
          </p>
          <ul className="stats-empty-list">
            <li>
              <CheckIcon size={15} />
              Kennzahlen zu Lektionen, Übungszeit, Tempo, Genauigkeit und deiner Serie
            </li>
            <li>
              <CheckIcon size={15} />
              Der Verlauf von Tempo und Genauigkeit als Diagramm
            </li>
            <li>
              <CheckIcon size={15} />
              Stärke und Fehlerquote für jeden Buchstaben deines Layouts
            </li>
            <li>
              <CheckIcon size={15} />
              Deine schwächsten Tasten und der Stand deiner Freischaltungen
            </li>
            <li>
              <CheckIcon size={15} />
              Lernrate und Prognose je Fokus-Buchstabe, sobald genug Daten da sind
            </li>
          </ul>
          <a className="btn btn--primary btn--lg stats-empty-action" href="/trainer">
            <PlayIcon size={16} />
            Erste Lektion starten
          </a>
        </div>
      </div>
    </section>
  )
}

type StatsPanelProps = {
  title: string
  badge: ReactNode
  note: ReactNode
  children: ReactNode
}

function StatsPanel({ title, badge, note, children }: StatsPanelProps) {
  return (
    <article className="stats-panel">
      <div className="stats-panel-head">
        <h3 className="stats-panel-title">{title}</h3>
        <span className="pill">{badge}</span>
      </div>
      {children}
      <p className="stats-panel-note">{note}</p>
    </article>
  )
}

function LetterCard({ letter }: { letter: LetterProgress }) {
  const unmeasured = letter.strength == null && letter.errorRate == null
  return (
    <article className={`stats-letter${unmeasured ? ' stats-letter--unmeasured' : ''}`}>
      <div className="stats-letter-top">
        <kbd className="stats-letter-key">{letter.label}</kbd>
        <span className="stats-letter-error">
          Fehler <strong>{letter.errorRate != null ? formatPercent(letter.errorRate, 1) : '–'}</strong>
        </span>
      </div>
      <div className="stats-letter-strength">
        <span className="stats-letter-value">
          {letter.strength != null ? formatPercent(letter.strength, 0) : '–'}
        </span>
        <span className="stats-letter-label">Stärke</span>
      </div>
      <span className="bar stats-letter-bar" aria-hidden="true">
        <span style={{ width: `${barPercent(letter.strength)}%` }} />
      </span>
    </article>
  )
}

function WeakKeysPanel({ weakestKeys }: { weakestKeys: readonly LetterProgress[] }) {
  return (
    <StatsPanel
      title="Schwächste Tasten"
      badge={`${weakestKeys.length} gemessen`}
      note="Sortiert nach geringster Stärke, bei Gleichstand nach höherer Fehlerquote. Lernrate und Prognose sind Schätzungen aus deinen letzten Lektionen."
    >
      {weakestKeys.length === 0 ? (
        <p className="stats-panel-empty">
          Noch keine gemessenen Tasten. Sobald deine Ergebnisse Anschläge für dein Layout enthalten,
          stehen hier die schwächsten.
        </p>
      ) : (
        <ol className="stats-weak-list">
          {weakestKeys.map((letter, index) => {
            const forecast = formatForecast(letter.forecast)
            return (
              <li className="stats-weak-row" key={letter.codePoint}>
                <span className="stats-weak-rank" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <kbd className="stats-weak-key">{letter.label}</kbd>
                <div className="stats-weak-main">
                  <span className="bar" aria-hidden="true">
                    <span style={{ width: `${barPercent(letter.strength)}%` }} />
                  </span>
                  <span className="stats-weak-meta">
                    Stärke {letter.strength != null ? formatPercent(letter.strength, 0) : '–'}
                  </span>
                </div>
                <span className="stats-weak-error">
                  <span>Fehlerquote</span>
                  <strong>
                    {letter.errorRate != null ? formatPercent(letter.errorRate, 1) : '–'}
                  </strong>
                </span>
                <p className="stats-weak-forecast" title={forecast.basis ?? undefined}>
                  {forecast.compact}
                </p>
              </li>
            )
          })}
        </ol>
      )}
    </StatsPanel>
  )
}

function UnlocksPanel({
  included,
  excluded,
  total,
  targetWpm,
}: {
  included: readonly string[]
  excluded: readonly string[]
  total: number
  targetWpm: number
}) {
  const percent = total > 0 ? included.length / total : 0
  return (
    <StatsPanel
      title="Freischaltungen"
      badge={`${included.length} / ${total}`}
      note={<>Ein neuer Buchstabe kommt dazu, sobald alle aktiven Tasten das Zieltempo von {targetWpm} WPM erreichen.</>}
    >
      <div className="stats-unlock-summary">
        <div className="stats-unlock-count">
          <span className="stats-unlock-number">
            {formatInteger(included.length)} von {formatInteger(total)}
          </span>
          <span className="stats-unlock-caption">Buchstaben aktiv</span>
        </div>
        <span className="stats-unlock-percent">{formatPercent(percent, 0)}</span>
      </div>
      <span className="bar" aria-hidden="true">
        <span style={{ width: `${barPercent(percent)}%` }} />
      </span>
      <div className="stats-unlock-group">
        <h4 className="stats-unlock-title">
          Aktiv <span>{included.length}</span>
        </h4>
        <ul className="stats-unlock-keys" aria-label="Freigeschaltete Buchstaben">
          {included.map((label) => (
            <li key={label}>
              <kbd className="stats-unlock-key stats-unlock-key--on">{label}</kbd>
            </li>
          ))}
        </ul>
      </div>
      <div className="stats-unlock-group">
        <h4 className="stats-unlock-title">
          Noch gesperrt <span>{excluded.length}</span>
        </h4>
        {excluded.length > 0 ? (
          <ul className="stats-unlock-keys" aria-label="Noch gesperrte Buchstaben">
            {excluded.map((label) => (
              <li key={label}>
                <kbd className="stats-unlock-key stats-unlock-key--off">{label}</kbd>
              </li>
            ))}
          </ul>
        ) : (
          <p className="stats-panel-empty">Das ganze Alphabet deines Layouts ist freigeschaltet.</p>
        )}
      </div>
    </StatsPanel>
  )
}

/** Personal statistics page, calculated only from the saved profile. */
export function StatisticsPage({ progress }: { progress: KeybrProgress }) {
  const statistics = useMemo(() => computeStatistics(progress), [progress])
  const today = useMemo(() => computeToday(progress), [progress])
  const { summary, history, letters, weakestKeys, unlocks } = statistics
  const targetWpm = Math.round(cpmToWpm(progress.settings.targetSpeed))
  const activeLayout = KEYBOARD_LAYOUT_LABELS[progress.settings.keyboardLayout]

  return (
    <>
      <PageIntro
        kicker="Statistik"
        title="Dein Fortschritt in Zahlen"
        desc="Alle Kennzahlen entstehen aus deinem gespeicherten Lernprofil – ohne Konto, ohne Cloud. Was du hier siehst, wächst mit jeder Lektion."
        action={
          summary.isEmpty ? undefined : (
            <a className="section-link" href="/trainer">
              Weiter trainieren
              <ArrowRightIcon size={18} />
            </a>
          )
        }
      />

      {summary.isEmpty ? (
        <EmptyState today={today} />
      ) : (
        <>
          <section className="section stats-section" aria-labelledby="stats-overview-title">
            <div className="container">
              <h2 className="sr-only" id="stats-overview-title">
                Kennzahlen
              </h2>
              <div className="stats-kpi-grid" aria-label="Kennzahlen">
                {today.enabled && <TodayGoalCard today={today} />}
                <KpiCard
                  wide
                  Icon={LayersIcon}
                  label="Lektionen gesamt"
                  value={formatInteger(summary.totalLessons)}
                  note={`${formatInteger(summary.resultCount)} ${plural(summary.resultCount, 'Ergebnis', 'Ergebnisse')} gespeichert`}
                />
                <KpiCard
                  Icon={ClockIcon}
                  label="Übungszeit"
                  value={formatPracticeTime(summary.practiceTimeMs)}
                  note="Summe aller gespeicherten Lektionen"
                />
                <KpiCard
                  Icon={BoltIcon}
                  label="Bestes Tempo"
                  value={`${formatInteger(summary.bestWpm ?? 0)} WPM`}
                  note={`Zieltempo ${formatInteger(targetWpm)} WPM`}
                />
                <KpiCard
                  Icon={ArrowRightIcon}
                  label="Letztes Tempo"
                  value={`${formatInteger(summary.lastWpm ?? 0)} WPM`}
                  note="Letzte gespeicherte Lektion"
                />
                <KpiCard
                  Icon={TargetIcon}
                  label="Ø Genauigkeit"
                  value={formatPercent(summary.averageAccuracy)}
                  note="Mittel über alle Ergebnisse"
                />
                <KpiCard
                  Icon={CalendarIcon}
                  label="Aktuelle Serie"
                  value={daysLabel(summary.currentStreakDays)}
                  note={`Längste Serie: ${daysLabel(summary.longestStreakDays)}`}
                />
                <KpiCard
                  Icon={ChartIcon}
                  label="Aktive Tage"
                  value={daysLabel(summary.activeDays)}
                  note="Tage mit mindestens einer Lektion"
                />
              </div>
            </div>
          </section>

          <section className="section stats-section" aria-labelledby="stats-history-title">
            <div className="container">
              <div className="stats-section-head">
                <p className="mono-kicker">Verlauf</p>
                <h2 className="stats-section-title" id="stats-history-title">
                  Tempo und Genauigkeit über Zeit
                </h2>
                <p className="stats-section-desc">
                  Jeder Punkt ist eine gespeicherte Lektion. Die Diagramme zeigen den Verlauf der
                  letzten {Math.min(HISTORY_LIMIT, summary.resultCount)}{' '}
                  {plural(summary.resultCount, 'Lektion', 'Lektionen')}, neueste rechts.
                </p>
              </div>
              <div className="stats-chart-grid">
                <HistoryChartCard metric="wpm" history={history} resultCount={summary.resultCount} />
                <HistoryChartCard
                  metric="accuracy"
                  history={history}
                  resultCount={summary.resultCount}
                />
              </div>
            </div>
          </section>

          <section className="section stats-section" aria-labelledby="stats-letters-title">
            <div className="container">
              <div className="stats-section-head">
                <div className="stats-section-kicker">
                  <p className="mono-kicker">Buchstaben</p>
                  <span className="pill">Layout · {activeLayout}</span>
                </div>
                <h2 className="stats-section-title" id="stats-letters-title">
                  Fortschritt pro Buchstabe
                </h2>
                <p className="stats-section-desc">
                  Stärke ist deine Konfidenz gegen das Zieltempo von {formatInteger(targetWpm)} WPM:
                  100 % heißt, du tippst im Zieltempo. Die Fehlerquote zählt Fehlanschläge geteilt
                  durch alle Anschläge dieses Buchstabens.
                </p>
              </div>
              <div className="stats-letter-grid" aria-label={`Buchstabenfortschritt (${activeLayout})`}>
                {letters.map((letter) => (
                  <LetterCard key={letter.codePoint} letter={letter} />
                ))}
              </div>
              <p className="stats-note">
                Noch nicht gemessene Buchstaben bleiben blass, bis eine gespeicherte Lektion
                Anschläge für sie enthält.
              </p>
            </div>
          </section>

          <section className="section stats-section" aria-labelledby="stats-focus-title">
            <div className="container">
              <div className="stats-section-head">
                <p className="mono-kicker">Fokus</p>
                <h2 className="stats-section-title" id="stats-focus-title">
                  Schwächste Tasten und Freischaltungen
                </h2>
                <p className="stats-section-desc">
                  Was als Nächstes dran ist: die Tasten mit der geringsten Stärke und der Stand
                  deines Alphabets im adaptiven Lernpfad. Für die schwächsten Tasten – deine
                  Fokus-Buchstaben – siehst du eine geschätzte Lernrate und, wenn die Daten es
                  tragen, eine geschätzte Zahl an Lektionen bis zum Zieltempo.
                </p>
              </div>
              <div className="stats-split">
                <WeakKeysPanel weakestKeys={weakestKeys} />
                <UnlocksPanel
                  included={unlocks.included}
                  excluded={unlocks.excluded}
                  total={unlocks.total}
                  targetWpm={targetWpm}
                />
              </div>
            </div>
          </section>
        </>
      )}
    </>
  )
}
