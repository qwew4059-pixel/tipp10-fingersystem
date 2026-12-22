import { useEffect, useRef } from 'react'
import { HERO_GLYPH, STAMP_GLYPH, bandForRow } from '../lib/glyphs'
import { THEME_EVENT } from '../themes'

type Variant = 'hero' | 'field'

type Props = {
  variant?: Variant
  onWordPress?: () => void
  className?: string
}

type Palette = {
  bg: string
  dim: string
  mid: string
  lit: string
  hover: string
  crest: string
}

type Ping = {
  x: number
  y: number
  born: number
  from: number
  to: number
  life: number
}

type Box = { l: number; t: number; r: number; b: number }

const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38,
  60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
]

const NOISE_SIZE = 64
const CELLS_PER_NOISE = 9
const CURSOR_CELLS = 12
const CLEAR_REACH = 150
const QUIET_REACH = 96
const FIELD_DENSITY = 0.56

function buildNoise(seed: number): Float32Array {
  const size = NOISE_SIZE
  let state = seed >>> 0
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
  let field = new Float32Array(size * size)
  for (let i = 0; i < field.length; i++) field[i] = random()
  for (let pass = 0; pass < 2; pass++) {
    const next = new Float32Array(size * size)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let sum = 0
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const sx = (x + dx + size) % size
            const sy = (y + dy + size) % size
            sum += field[sy * size + sx]
          }
        }
        next[y * size + x] = sum / 9
      }
    }
    field = next
  }
  let min = Infinity
  let max = -Infinity
  for (const value of field) {
    if (value < min) min = value
    if (value > max) max = value
  }
  const span = max - min || 1
  for (let i = 0; i < field.length; i++) field[i] = (field[i] - min) / span
  return field
}

function buildJitter(seed: number): Float32Array {
  let state = seed >>> 0
  const tile = new Float32Array(64 * 64)
  for (let i = 0; i < tile.length; i++) {
    state = (state * 1664525 + 1013904223) >>> 0
    tile[i] = state / 4294967296
  }
  return tile
}

function sample(field: Float32Array, x: number, y: number): number {
  const size = NOISE_SIZE
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const fx = x - xi
  const fy = y - yi
  const x0 = ((xi % size) + size) % size
  const y0 = ((yi % size) + size) % size
  const x1 = (x0 + 1) % size
  const y1 = (y0 + 1) % size
  const sx = fx * fx * (3 - 2 * fx)
  const sy = fy * fy * (3 - 2 * fy)
  const a = field[y0 * size + x0]
  const b = field[y0 * size + x1]
  const c = field[y1 * size + x0]
  const d = field[y1 * size + x1]
  return (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy
}

function parseColor(css: string): [number, number, number] {
  const trimmed = css.trim()
  const hex = /^#([0-9a-f]{6})$/i.exec(trimmed)
  if (hex) {
    const value = parseInt(hex[1], 16)
    return [value >> 16, (value >> 8) & 255, value & 255]
  }
  const rgb = /^rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(trimmed)
  return rgb ? [+rgb[1], +rgb[2], +rgb[3]] : [158, 206, 106]
}

function rgba(css: string, alpha: number): string {
  const [r, g, b] = parseColor(css)
  return `rgba(${r},${g},${b},${alpha})`
}

function readPalette(): Palette {
  const style = getComputedStyle(document.documentElement)
  const token = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback
  return {
    bg: token('--t-field-bg', '#0e0e14'),
    dim: token('--t-field-dim', '#39482e'),
    mid: token('--t-field-mid', '#678549'),
    lit: token('--t-field-lit', '#9ece6a'),
    hover: token('--t-field-hover', '#bbdd97'),
    crest: token('--t-field-crest', '#daecc6'),
  }
}

function quietDistance(x: number, y: number, boxes: Box[]): number {
  let nearest = Infinity
  for (const box of boxes) {
    const dx = Math.max(box.l - x, 0, x - box.r)
    const dy = Math.max(box.t - y, 0, y - box.b)
    const distance = Math.sqrt(dx * dx + dy * dy)
    if (distance < nearest) nearest = distance
  }
  return nearest
}

/**
 * The living pixel field. On the hero it draws the wordmark, drifting pixel
 * clouds, a wandering sprite that stamps key caps, click stamps and the
 * pointer glow. In the footer it is the same field without the word.
 */
export function PixelField({ variant = 'hero', onWordPress, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pressRef = useRef(onWordPress)
  pressRef.current = onWordPress

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    if (!canvas || !host) return
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    const isHero = variant === 'hero'
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const section = host.closest('section')
    const slot = isHero ? section?.querySelector<HTMLElement>('[data-hero-wordmark]') : null
    const glyph = HERO_GLYPH
    const noise = buildNoise(0x9ece6a)
    const jitter = buildJitter(0x0a1f14)
    let palette = readPalette()

    let dpr = 1
    let width = 0
    let height = 0
    let cols = 0
    let rows = 0
    let cMin = 0
    let rMin = 0
    let cellW = 10
    let cellH = 10
    let originX = 0
    let originY = 0
    let ramp = new Float32Array(0)
    let wmX = 0
    let wmY = 0
    let wmW = 0
    let wmH = 0
    let wmCW = 10
    let wmCH = 10
    let quietDevice: Box[] = []
    let quietClient: Box[] = []

    let visible = true
    let lastDraw = 0
    let strength = 0
    let targetStrength = 0
    const pointer = { x: -1e4, y: -1e4 }
    const sprite = { x: -1e4, y: -1e4, strength: 0, nextAt: Infinity, hold: null as null | Hold }
    let holding: Hold | null = null
    let pings: Ping[] = []
    let logoPending = false
    let animStart = performance.now()

    let introSeen = true
    try {
      introSeen = sessionStorage.getItem('tipp10-intro-seen') === '1'
      if (!introSeen) sessionStorage.setItem('tipp10-intro-seen', '1')
    } catch {
      introSeen = true
    }
    // The intro starts on the first visible frame, not on mount, so it does
    // not run out unseen in a background tab.
    let introPending = isHero && !introSeen
    let wordStart = introPending ? Infinity : 0

    type Hold = { x: number; y: number; start: number; charge: number }

    const measureQuiet = () => {
      const box = host.getBoundingClientRect()
      let elements: HTMLElement[] = []
      if (isHero) {
        elements = [...(section?.querySelectorAll<HTMLElement>('[data-hero-quiet]') ?? [])]
          .flatMap((el) => [...el.children] as HTMLElement[])
          .filter((el) => el.getClientRects().length > 0)
      } else {
        elements = [...(host.parentElement?.querySelectorAll<HTMLElement>('[data-quiet]') ?? [])].filter(
          (el) => el.getClientRects().length > 0,
        )
      }
      quietClient = elements
        .map((element) => {
          const rect = element.getBoundingClientRect()
          return { l: rect.left, t: rect.top, r: rect.right, b: rect.bottom }
        })
        .filter((rect) => rect.r - rect.l >= 1 && rect.b - rect.t >= 1)
      quietDevice = quietClient.map((rect) => ({
        l: (rect.l - box.left) * dpr,
        t: (rect.t - box.top) * dpr,
        r: (rect.r - box.left) * dpr,
        b: (rect.b - box.top) * dpr,
      }))
    }

    const measure = (): boolean => {
      const box = host.getBoundingClientRect()
      if (box.width < 1 || box.height < 1) return false
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const nextWidth = Math.round(box.width * dpr)
      const nextHeight = Math.round(box.height * dpr)
      if (nextWidth !== width || nextHeight !== height) {
        width = nextWidth
        height = nextHeight
        canvas.width = width
        canvas.height = height
      }
      canvas.style.width = `${box.width}px`
      canvas.style.height = `${box.height}px`
      measureQuiet()

      if (isHero) {
        const slotBox = slot?.getBoundingClientRect()
        const fallbackWidth = Math.min(0.88 * box.width, 896)
        const fallbackHeight = (fallbackWidth * glyph.height) / glyph.width
        const hasSlot = Boolean(slotBox && slotBox.width > 1 && slotBox.height > 1)
        wmX = hasSlot && slotBox ? (slotBox.left - box.left) * dpr : ((box.width - fallbackWidth) / 2) * dpr
        wmY = hasSlot && slotBox ? (slotBox.top - box.top) * dpr : Math.max(0, box.height * 0.24) * dpr
        wmW = (hasSlot && slotBox ? slotBox.width : fallbackWidth) * dpr
        wmH = (hasSlot && slotBox ? slotBox.height : fallbackHeight) * dpr
        wmCW = wmW / glyph.width
        wmCH = wmH / glyph.height
        cMin = -Math.ceil(wmX / wmCW) - 1
        rMin = -Math.ceil(wmY / wmCH) - 1
        cols = Math.ceil((width - wmX) / wmCW) - cMin + 1
        rows = Math.ceil((height - wmY) / wmCH) - rMin + 1
        originX = wmX
        originY = wmY
        cellW = wmCW
        cellH = wmCH
      } else {
        cellW = Math.max(7, Math.round(15 * dpr))
        cellH = cellW
        cMin = 0
        rMin = 0
        cols = Math.ceil(width / cellW)
        rows = Math.ceil(height / cellH)
        originX = 0
        originY = 0
        wmX = 0
        wmY = 0
        wmW = 0
        wmH = 0
        wmCW = cellW
        wmCH = cellH
      }

      const clearReachCss = isHero ? CLEAR_REACH : 58
      const clearReachDevice = clearReachCss * dpr
      ramp = new Float32Array(cols * rows)
      for (let r = 0; r < rows; r++) {
        const y = originY + (rMin + r + 0.5) * cellH
        const ny = (y / height) * 2 - 1
        for (let c = 0; c < cols; c++) {
          const x = originX + (cMin + c + 0.5) * cellW
          const nx = (x / width) * 2 - 1
          let shade: number
          if (isHero) {
            const rr = Math.sqrt(nx * nx + ny * ny * 0.82)
            const eased = Math.min(1, Math.max(0, (rr - 0.42) / 0.85))
            const topClear = Math.min(1, Math.max(0.16, (y / dpr - 24) / 130))
            shade = eased * eased * topClear
          } else {
            shade = FIELD_DENSITY
          }
          if (quietDevice.length > 0) {
            const distance = quietDistance(x, y, quietDevice)
            if (distance < clearReachDevice) {
              shade *= Math.pow(Math.max(0, distance) / clearReachDevice, 3)
            }
          }
          ramp[r * cols + c] = shade
        }
      }
      return true
    }

    const strengthAt = (clientX: number, clientY: number): number => {
      if (quietClient.length === 0) return 1
      const distance = quietDistance(clientX, clientY, quietClient)
      const reach = isHero ? QUIET_REACH : 58
      return distance >= reach ? 1 : Math.pow(Math.max(0, distance) / reach, 3)
    }

    const chargeOf = (now: number, start: number) => Math.min(1, Math.max(0, (now - start) / 1000 / 1.05))

    const launch = (x: number, y: number, charge: number, now: number) => {
      pings = [
        ...pings.slice(-4),
        {
          x,
          y,
          born: now,
          from: 0.6 + 0.6 * charge,
          to: (1.8 + 3.4 * charge) * (0.92 + Math.random() * 0.16),
          life: (0.7 + 0.6 * charge) * (0.92 + Math.random() * 0.16),
        },
      ]
    }

    const draw = (now: number) => {
      if (introPending && document.visibilityState === 'visible') {
        introPending = false
        wordStart = now + 420
      }
      const reduced = reduceQuery.matches
      const t = reduced ? 0 : (now - animStart) / 1000
      strength += (targetStrength - strength) * 0.28

      let spriteGoal = 0
      if (isHero && !reduced) {
        const ts = now / 1000
        const rx = 0.43 * (1 + 0.09 * Math.sin(ts * 0.11))
        const ry = 0.36 * (1 + 0.09 * Math.sin(ts * 0.09 + 2))
        sprite.x = width * (0.5 + rx * Math.sin(ts * 0.55))
        sprite.y = height * (0.47 + ry * Math.sin(ts * 0.37 + 1.1))
        spriteGoal = 0.6 * strengthAt(host.getBoundingClientRect().left + sprite.x / dpr, host.getBoundingClientRect().top + sprite.y / dpr)
        if (!sprite.hold && now >= sprite.nextAt) {
          sprite.hold = { x: sprite.x, y: sprite.y, start: now, charge: 0.18 + Math.random() * 0.5 }
        }
        if (sprite.hold) {
          sprite.hold.x = sprite.x
          sprite.hold.y = sprite.y
          spriteGoal *= 0.35
          if (chargeOf(now, sprite.hold.start) >= sprite.hold.charge) {
            launch(sprite.hold.x, sprite.hold.y, sprite.hold.charge, now)
            sprite.hold = null
            sprite.nextAt = now + 2200 + Math.random() * 1800
          }
        }
      }
      sprite.strength += (spriteGoal - sprite.strength) * 0.08

      ctx.fillStyle = palette.bg
      ctx.fillRect(0, 0, width, height)

      const reachOf = (level: number) => CURSOR_CELLS * cellW * (0.45 + 0.55 * level)
      const glows: { x: number; y: number; strength: number; reach: number }[] = []
      if (strength > 0.01) glows.push({ x: pointer.x, y: pointer.y, strength, reach: reachOf(strength) })
      if (sprite.strength > 0.01) {
        glows.push({ x: sprite.x, y: sprite.y, strength: sprite.strength, reach: reachOf(sprite.strength) })
      }

      const stamps: { x: number; y: number; cellPx: number; amp: number }[] = []
      if (pings.length > 0) {
        pings = pings.filter((ping) => (now - ping.born) / 1000 < ping.life)
        for (const ping of pings) {
          const age = (now - ping.born) / 1000 / ping.life
          const grow = 1 - Math.pow(1 - age, 3)
          stamps.push({
            x: ping.x,
            y: ping.y,
            cellPx: wmCW * (ping.from + (ping.to - ping.from) * grow),
            amp: Math.pow(1 - age, 1.7),
          })
        }
      }
      for (const charging of [holding, sprite.hold]) {
        if (!charging) continue
        stamps.push({
          x: charging.x,
          y: charging.y,
          cellPx: wmCW * (0.6 + 1.5 * chargeOf(now, charging.start)),
          amp: 0.9,
        })
      }

      const stampAt = (cx: number, cy: number): number => {
        let amp = 0
        for (const stamp of stamps) {
          const lx = Math.floor((cx - stamp.x) / stamp.cellPx + STAMP_GLYPH.width / 2)
          const ly = Math.floor((cy - stamp.y) / stamp.cellPx + STAMP_GLYPH.height / 2)
          if (lx < 0 || ly < 0 || lx >= STAMP_GLYPH.width || ly >= STAMP_GLYPH.height) continue
          if (STAMP_GLYPH.rows[ly][lx] === '1' && stamp.amp > amp) amp = stamp.amp
        }
        return amp
      }

      for (let r = 0; r < rows; r++) {
        const row = rMin + r
        const yTop = originY + row * cellH
        const y = Math.round(yTop)
        const cellHeight = Math.round(yTop + cellH) - y
        if (cellHeight <= 0) continue
        const cy = yTop + cellH / 2
        if (y + cellHeight < 0 || y > height) continue
        for (let c = 0; c < cols; c++) {
          const col = cMin + c
          if (
            isHero &&
            col >= 0 &&
            col < glyph.width &&
            row >= 0 &&
            row < glyph.height &&
            glyph.rows[row][col] === '1'
          ) {
            continue
          }
          const shade = ramp[r * cols + c]
          if (shade <= 0.002) continue
          const xLeft = originX + col * cellW
          if (xLeft + cellW < 0 || xLeft > width) continue
          const cx = xLeft + cellW / 2

          const u = col / CELLS_PER_NOISE
          const v = row / CELLS_PER_NOISE
          const base =
            0.6 * sample(noise, u + t * 0.14, v - t * 0.055) +
            0.4 * sample(noise, u * 0.55 - t * 0.08, v * 0.55 + t * 0.06)
          const twinkle = 0.5 + 0.5 * Math.sin(t * 1.1 + jitter[(row * 37 + col * 11) & 4095] * 6.283)
          let lum = shade * (0.3 + 0.52 * base * base + 0.18 * twinkle) * 0.62

          let glowAmount = 0
          for (const glow of glows) {
            const dx = cx - glow.x
            const dy = cy - glow.y
            const distance = Math.sqrt(dx * dx + dy * dy)
            if (distance < glow.reach) {
              const falloff = 1 - distance / glow.reach
              const amount = falloff * falloff * glow.strength
              if (amount > glowAmount) glowAmount = amount
            }
          }
          lum += glowAmount * 0.6
          const waveAmount = stamps.length > 0 ? stampAt(cx, cy) : 0
          lum += waveAmount * 1.15

          const threshold =
            0.78 * ((BAYER[(row & 7) * 8 + (col & 7)] + 0.5) / 64) +
            0.22 * jitter[(row & 63) * 64 + (col & 63)]
          if (lum <= threshold) continue

          const heat = Math.max(glowAmount, waveAmount)
          ctx.fillStyle = heat > 0.34 ? palette.lit : heat > 0.1 ? palette.mid : palette.dim
          const x = Math.round(xLeft)
          const w = Math.round(xLeft + cellW) - x
          if (w > 0) ctx.fillRect(x, y, w, cellHeight)
        }
      }

      if (isHero) {
        const revealRaw = reduced ? 1 : Math.min(1, Math.max(0, (now - wordStart) / 1550))
        const reveal = revealRaw >= 1 ? 1 : 1 - Math.pow(1 - revealRaw, 2.1)
        const glowsOnWordmark = glows.filter(
          (glow) =>
            glow.x > wmX - glow.reach &&
            glow.x < wmX + wmW + glow.reach &&
            glow.y > wmY - glow.reach &&
            glow.y < wmY + wmH + glow.reach,
        )

        for (let row = 0; row < glyph.height; row++) {
          const bits = glyph.rows[row]
          const baseInk = palette[bandForRow(row)]
          const yTop = wmY + row * wmCH
          const y = Math.round(yTop)
          const rowHeight = Math.round(yTop + wmCH) - y
          if (rowHeight <= 0) continue
          const cy = yTop + wmCH / 2
          for (let col = 0; col < glyph.width; col++) {
            if (bits[col] !== '1') continue
            const frac = (col + 0.5) / glyph.width
            if (revealRaw < 1 && frac > reveal * 1.035) continue
            const xLeft = wmX + col * wmCW
            const x = Math.round(xLeft)
            const w = Math.round(xLeft + wmCW) - x
            if (w <= 0) continue
            const cx = xLeft + wmCW / 2
            let lift = stamps.length > 0 ? stampAt(cx, cy) : 0
            for (const glow of glowsOnWordmark) {
              const dx = cx - glow.x
              const dy = cy - glow.y
              const distance = Math.sqrt(dx * dx + dy * dy)
              if (distance < glow.reach) {
                const falloff = 1 - distance / glow.reach
                const hit = falloff * falloff * glow.strength
                if (hit > lift) lift = hit
              }
            }
            let ink = baseInk
            if (revealRaw < 1 && frac > reveal * 1.035 - 0.09) ink = palette.crest
            else if (lift > 0.45) ink = palette.crest
            else if (lift > 0.12) ink = palette.hover
            ctx.fillStyle = ink
            ctx.fillRect(x, y, w, rowHeight)
          }
        }

        if (revealRaw > 0.003 && revealRaw < 0.997) {
          const laserX = Math.round(wmX + reveal * wmW)
          const top = Math.round(wmY - 10 * dpr)
          const span = Math.round(wmH + 20 * dpr)
          ctx.fillStyle = rgba(palette.crest, 0.16)
          ctx.fillRect(laserX - Math.round(7 * dpr), top, Math.round(14 * dpr), span)
          ctx.fillStyle = palette.crest
          ctx.fillRect(laserX - Math.max(1, Math.round(dpr)), top, Math.max(2, Math.round(2 * dpr)), span)
        }
      }
    }

    let loopFrame = 0
    const loop = (time: number) => {
      loopFrame = requestAnimationFrame(loop)
      if (time - lastDraw < 28) return
      lastDraw = time
      draw(time)
    }

    const startLoop = () => {
      if (reduceQuery.matches) {
        draw(performance.now())
        return
      }
      if (loopFrame === 0) loopFrame = requestAnimationFrame(loop)
    }
    const stopLoop = () => {
      if (loopFrame !== 0) cancelAnimationFrame(loopFrame)
      loopFrame = 0
    }

    const onTheme = () => {
      palette = readPalette()
      if (!reduceQuery.matches && isHero) wordStart = performance.now()
      draw(performance.now())
    }

    const onVisibility = (entries: IntersectionObserverEntry[]) => {
      visible = entries[0]?.isIntersecting ?? true
      if (reduceQuery.matches) return
      if (visible) startLoop()
      else stopLoop()
    }

    const locate = (event: PointerEvent) => {
      const box = host.getBoundingClientRect()
      const inside =
        event.clientX >= box.left &&
        event.clientX <= box.right &&
        event.clientY >= box.top &&
        event.clientY <= box.bottom
      return {
        inside,
        box,
        x: (event.clientX - box.left) * dpr,
        y: (event.clientY - box.top) * dpr,
      }
    }

    const onWordAt = (x: number, y: number) =>
      isHero && x >= wmX && y >= wmY && x < wmX + wmW && y < wmY + wmH

    let hoverCursor = false
    const onPointerMove = (event: PointerEvent) => {
      if (!visible) return
      const { inside, x, y } = locate(event)
      targetStrength = inside && !holding ? strengthAt(event.clientX, event.clientY) : 0
      const overWord = isHero && inside && onWordAt(x, y) && Boolean(pressRef.current)
      if (overWord !== hoverCursor) {
        hoverCursor = overWord
        if (section) section.style.cursor = overWord ? 'pointer' : ''
      }
      if (!inside) return
      pointer.x = x
      pointer.y = y
      if (reduceQuery.matches) draw(performance.now())
    }

    const onControl = (target: EventTarget | null) =>
      target instanceof Element &&
      target.closest('a, button, input, textarea, select, label, [role="button"], header, [data-no-stamp]') !== null

    const onPointerDown = (event: PointerEvent) => {
      if (!visible) return
      const { inside, x, y } = locate(event)
      if (!inside) return
      pointer.x = x
      pointer.y = y
      if (isHero && onWordAt(x, y)) {
        logoPending = true
        return
      }
      logoPending = false
      if (reduceQuery.matches || onControl(event.target)) return
      targetStrength = 0
      holding = { x, y, start: performance.now(), charge: 0 }
    }

    const onPointerUp = (event: PointerEvent) => {
      if (logoPending) {
        logoPending = false
        const { inside } = locate(event)
        if (inside) pressRef.current?.()
        return
      }
      if (!holding) return
      const now = performance.now()
      if (finePointer) targetStrength = 0
      launch(holding.x, holding.y, chargeOf(now, holding.start), now)
      holding = null
    }

    const onPointerCancel = () => {
      holding = null
      logoPending = false
    }

    const onResize = () => {
      if (!measure()) return
      draw(performance.now())
    }

    if (isHero && !reduceQuery.matches) sprite.nextAt = performance.now() + 1900

    measure()
    draw(performance.now())
    startLoop()

    const visibility = new IntersectionObserver(onVisibility, { rootMargin: '64px' })
    visibility.observe(host)

    const observer = new ResizeObserver(onResize)
    observer.observe(host)
    if (slot) observer.observe(slot)

    window.addEventListener(THEME_EVENT, onTheme)
    if (finePointer) window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('pointercancel', onPointerCancel, { passive: true })
    window.addEventListener('resize', onResize)
    let cancelled = false
    const onFonts = () => {
      if (!cancelled) onResize()
    }
    if (document.fonts?.ready) void document.fonts.ready.then(onFonts)

    const onReducedMotion = () => {
      if (reduceQuery.matches) {
        stopLoop()
        draw(performance.now())
      } else if (visible) {
        startLoop()
      }
    }
    reduceQuery.addEventListener('change', onReducedMotion)

    return () => {
      cancelled = true
      stopLoop()
      observer.disconnect()
      visibility.disconnect()
      reduceQuery.removeEventListener('change', onReducedMotion)
      window.removeEventListener(THEME_EVENT, onTheme)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerCancel)
      window.removeEventListener('resize', onResize)
      if (section) section.style.cursor = ''
    }
  }, [variant])

  return <canvas ref={canvasRef} aria-hidden="true" className={`pixel-field ${className ?? ''}`} />
}
