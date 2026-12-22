import { useId } from 'react'
import { formatInteger, formatNumber, plural } from '../lib/format'
import type { HistoryPoint } from '../lib/statistics'

type ChartMetric = 'wpm' | 'accuracy'

const WIDTH = 360
const HEIGHT = 178
const MARGIN = { top: 16, right: 14, bottom: 28, left: 46 }
const PLOT_WIDTH = WIDTH - MARGIN.left - MARGIN.right
const PLOT_HEIGHT = HEIGHT - MARGIN.top - MARGIN.bottom
const PLOT_BOTTOM = MARGIN.top + PLOT_HEIGHT

function niceStep(range: number, targetTicks = 4): number {
  if (!Number.isFinite(range) || range <= 0) return 1
  const rough = range / targetTicks
  const power = 10 ** Math.floor(Math.log10(rough))
  const fraction = rough / power
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10
  return nice * power
}

type ChartScale = {
  min: number
  max: number
  ticks: number[]
}

function buildScale(values: number[], metric: ChartMetric): ChartScale {
  const rawMin = Math.min(...values)
  const rawMax = Math.max(...values)
  const span = rawMax - rawMin
  const zeroSpanPadding =
    metric === 'accuracy'
      ? Math.max(2, Math.abs(rawMax) * 0.1)
      : Math.max(2, Math.abs(rawMax) * 0.05)
  const padding = span > 0 ? span * 0.18 : zeroSpanPadding
  const roughRange = Math.max(metric === 'accuracy' ? 2 : 5, span + padding * 2)
  let step = niceStep(roughRange, 4)
  if (metric === 'wpm') step = Math.max(5, Math.ceil(step / 5) * 5)
  else step = step === 2.5 ? 5 : Math.max(1, step)

  let min = Math.floor((rawMin - padding) / step) * step
  let max = Math.ceil((rawMax + padding) / step) * step
  if (metric === 'accuracy') {
    min = Math.max(0, min)
    max = Math.min(100, max)
  } else {
    min = Math.max(0, min)
  }
  if (max - min < step) {
    if (metric === 'accuracy' && max + step <= 100) max += step
    else if (metric === 'accuracy') min = Math.max(0, min - step)
    else max = min + step
  }
  if (!(max > min)) max = min + step

  const ticks: number[] = []
  for (let value = min; value <= max + step * 1e-6; value += step) {
    ticks.push(Number(value.toFixed(6)))
  }
  return { min, max: ticks[ticks.length - 1] ?? max, ticks }
}

function metricValue(point: HistoryPoint, metric: ChartMetric): number {
  return metric === 'wpm' ? point.wpm : point.accuracy * 100
}

function formatTick(value: number, metric: ChartMetric): string {
  const digits = Number.isInteger(value) ? 0 : 1
  const text = formatNumber(value, digits)
  return metric === 'accuracy' ? `${text} %` : text
}

function shortDay(day: string): string {
  return `${day.slice(8, 10)}.${day.slice(5, 7)}.`
}

function fullDay(day: string): string {
  return `${day.slice(8, 10)}.${day.slice(5, 7)}.${day.slice(0, 4)}`
}

function countLabel(count: number): string {
  return `${formatInteger(count)} ${plural(count, 'Ergebnis', 'Ergebnisse')}`
}

type HistoryChartCardProps = {
  metric: ChartMetric
  history: readonly HistoryPoint[]
  resultCount: number
}

/**
 * One responsive SVG history chart (speed or accuracy) with its current
 * value and period. Pure SVG/CSS, no chart library.
 */
export function HistoryChartCard({ metric, history, resultCount }: HistoryChartCardProps) {
  const id = useId()
  if (history.length === 0) return null

  const isSpeed = metric === 'wpm'
  const title = isSpeed ? 'Tempo' : 'Genauigkeit'
  const kicker = isSpeed ? 'Tempo in WPM' : 'Genauigkeit in Prozent'
  const values = history.map((point) => metricValue(point, metric))
  const scale = buildScale(values, metric)
  const first = history[0]
  const last = history[history.length - 1]
  const latestText = isSpeed
    ? `${formatInteger(Math.round(last.wpm))} WPM`
    : `${formatNumber(last.accuracy * 100, 1)} %`

  const count = history.length
  const xFor = (index: number) =>
    count === 1
      ? MARGIN.left + PLOT_WIDTH / 2
      : MARGIN.left + (index / (count - 1)) * PLOT_WIDTH
  const yFor = (value: number) =>
    MARGIN.top + (1 - (value - scale.min) / (scale.max - scale.min)) * PLOT_HEIGHT

  const coordinates = history.map((point, index) => ({
    point,
    x: xFor(index),
    y: yFor(metricValue(point, metric)),
  }))
  const linePath = coordinates
    .map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(' ')
  const firstCoordinate = coordinates[0]
  const lastCoordinate = coordinates[coordinates.length - 1]
  const areaPath =
    count > 1
      ? `${linePath} L${lastCoordinate.x.toFixed(2)} ${PLOT_BOTTOM} L${firstCoordinate.x.toFixed(2)} ${PLOT_BOTTOM} Z`
      : null

  const xLabels: { x: number; text: string; anchor: 'start' | 'middle' | 'end' }[] = []
  if (count === 1 || first.day === last.day) {
    xLabels.push({ x: xFor(count === 1 ? 0 : Math.floor(count / 2)), text: shortDay(first.day), anchor: 'middle' })
  } else {
    xLabels.push({ x: xFor(0), text: shortDay(first.day), anchor: 'start' })
    if (count >= 3) {
      const middle = Math.floor((count - 1) / 2)
      const middleDay = history[middle].day
      if (middleDay !== first.day && middleDay !== last.day) {
        xLabels.push({ x: xFor(middle), text: shortDay(middleDay), anchor: 'middle' })
      }
    }
    xLabels.push({ x: xFor(count - 1), text: shortDay(last.day), anchor: 'end' })
  }

  const period = first.day === last.day ? fullDay(first.day) : `${fullDay(first.day)} – ${fullDay(last.day)}`
  const scope =
    resultCount > count
      ? `Ausschnitt: letzte ${count} von ${formatInteger(resultCount)} Ergebnissen`
      : countLabel(resultCount)
  const titleId = `${id}-title`
  const descId = `${id}-desc`
  const announcement = `${kicker}: ${title}. ${count === 1 ? `Ein Messpunkt am ${fullDay(first.day)}` : `${count} Messpunkte vom ${fullDay(first.day)} bis ${fullDay(last.day)}`}. Zuletzt ${latestText}.`

  return (
    <article className="stats-chart-card">
      <div className="stats-chart-head">
        <div className="stats-chart-heading">
          <p className="mono-kicker">{kicker}</p>
          <h3 className="stats-chart-title">{title}</h3>
        </div>
        <div className="stats-chart-latest">
          <span className="stats-chart-latest-value">{latestText}</span>
          <span className="stats-chart-latest-label">zuletzt</span>
        </div>
      </div>

      <svg
        className="stats-chart-svg"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
      >
        <title id={titleId}>{announcement}</title>
        <desc id={descId}>
          {isSpeed
            ? 'Liniendiagramm des Tempos in WPM über die gespeicherten Lektionen.'
            : 'Liniendiagramm der Genauigkeit in Prozent über die gespeicherten Lektionen.'}
        </desc>

        {scale.ticks.map((tick) => {
          const y = yFor(tick)
          return (
            <g key={tick}>
              <line
                className="stats-chart-gridline"
                x1={MARGIN.left}
                x2={WIDTH - MARGIN.right}
                y1={y}
                y2={y}
              />
              <text
                className="stats-chart-tick"
                x={MARGIN.left - 7}
                y={y}
                textAnchor="end"
                dominantBaseline="middle"
              >
                {formatTick(tick, metric)}
              </text>
            </g>
          )
        })}

        {xLabels.map((label, index) => (
          <text
            key={`${label.text}-${index}`}
            className="stats-chart-tick"
            x={label.x}
            y={HEIGHT - 8}
            textAnchor={label.anchor}
          >
            {label.text}
          </text>
        ))}

        {areaPath && <path className="stats-chart-area" d={areaPath} />}
        {count > 1 && <path className="stats-chart-line" d={linePath} />}
        {coordinates.map(({ point, x, y }, index) => (
          <circle
            key={`${point.index}-${index}`}
            className={`stats-chart-dot${index === coordinates.length - 1 ? ' stats-chart-dot--last' : ''}`}
            cx={x}
            cy={y}
            r={index === coordinates.length - 1 ? 4 : 2.8}
          />
        ))}
      </svg>

      <p className="stats-chart-foot">
        <span>{scope}</span>
        <span className="stats-chart-foot-sep" aria-hidden="true">
          ·
        </span>
        <span>{period}</span>
      </p>
    </article>
  )
}
