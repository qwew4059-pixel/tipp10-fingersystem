import { useEffect, useRef, useState } from 'react'
import { KeyboardIcon, LayersIcon, TargetIcon } from './Icons'

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        setInView(true)
      },
      { threshold: 0.5 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return { ref, inView }
}

function Count({ value, live }: { value: number; live: boolean }) {
  const [shown, setShown] = useState(value)
  useEffect(() => {
    if (!live) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(value)
      return
    }
    const start = performance.now()
    let frame = 0
    const step = (time: number) => {
      const progress = Math.min(1, (time - start) / 1100)
      setShown(Math.round(value * (1 - Math.pow(1 - progress, 3))))
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [live, value])
  return <>{shown}</>
}

const FIGURES = [
  {
    value: 10,
    label: 'Finger teilen sich die Arbeit',
    linkLabel: 'Erste Lektion starten',
    href: '/trainer',
    Icon: KeyboardIcon,
  },
  {
    value: 10000,
    label: 'deutsche Wörter im Wortgenerator',
    linkLabel: 'So arbeitet der Algorithmus',
    href: '/methode',
    Icon: LayersIcon,
  },
  {
    value: 4,
    label: 'Stufen im Lernpfad',
    linkLabel: 'Lernpfad ansehen',
    href: '/lernen',
    Icon: TargetIcon,
  },
]

/** Three counters that run once when the section scrolls into view. */
export function Figures() {
  const first = useInView<HTMLDivElement>()
  const second = useInView<HTMLDivElement>()
  const third = useInView<HTMLDivElement>()
  const refs = [first, second, third]

  return (
    <div className="figures-grid">
      {FIGURES.map((figure, index) => {
        const { ref, inView } = refs[index]
        const Icon = figure.Icon
        return (
          <div className="figure-card" key={figure.label} ref={ref}>
            <Icon size={20} className="figure-icon" />
            <span className="figure-number">
              <Count value={figure.value} live={inView} />
            </span>
            <span className="figure-label">{figure.label}</span>
            <a className="figure-link" href={figure.href}>
              {figure.linkLabel}
            </a>
          </div>
        )
      })}
    </div>
  )
}
