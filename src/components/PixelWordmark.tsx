import { HERO_GLYPH, MARK_GLYPH, bandForRow, type Glyph } from '../lib/glyphs'

type WordmarkProps = { className?: string; mark?: boolean }

/**
 * Static fallback for the canvas wordmark. It uses the same bitmap and the
 * same brand bands, so the pixel grid never shifts when the canvas takes over.
 */
export function PixelWordmark({ className, mark = false }: WordmarkProps) {
  const glyph: Glyph = mark ? MARK_GLYPH : HERO_GLYPH
  const rects = []
  for (let row = 0; row < glyph.height; row++) {
    const bits = glyph.rows[row]
    for (let col = 0; col < glyph.width; col++) {
      if (bits[col] !== '1') continue
      const fill = mark ? 'currentColor' : `var(--t-field-${bandForRow(row)})`
      rects.push(<rect key={`${row}-${col}`} x={col} y={row} width={1} height={1} fill={fill} />)
    }
  }
  return (
    <svg
      viewBox={`0 0 ${glyph.width} ${glyph.height}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
      preserveAspectRatio="none"
    >
      {rects}
    </svg>
  )
}
