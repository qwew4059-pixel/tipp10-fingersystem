/** Bitmap data for the pixel brand and the canvas field. */

export type Glyph = {
  rows: readonly string[]
  width: number
  height: number
}

const LETTERS: Record<string, readonly string[]> = {
  T: [
    '111111111',
    '111111111',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
  ],
  I: [
    '111111111',
    '111111111',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '111111111',
    '111111111',
  ],
  P: [
    '111111110',
    '111111111',
    '110000011',
    '110000011',
    '110000011',
    '110000011',
    '111111111',
    '111111110',
    '110000000',
    '110000000',
    '110000000',
    '110000000',
    '110000000',
  ],
  '1': [
    '000110000',
    '001110000',
    '011110000',
    '000110000',
    '000110000',
    '000110000',
    '000110000',
    '000110000',
    '000110000',
    '000110000',
    '000110000',
    '000110000',
    '111111111',
  ],
  '0': [
    '001111100',
    '011111110',
    '111000111',
    '111000111',
    '111000111',
    '111000111',
    '111000111',
    '111000111',
    '111000111',
    '111000111',
    '111000111',
    '011111110',
    '001111100',
  ],
}

function wordGlyph(word: string): Glyph {
  const letters = [...word].map((char) => LETTERS[char])
  const height = letters[0].length
  const rows = Array.from({ length: height }, (_, row) =>
    letters.map((letter) => letter[row]).join('0'),
  )
  return {
    rows,
    width: rows[0].length,
    height,
  }
}

/** TIPP10 as a 59 x 13 pixel wordmark, the same proportions as the hero. */
export const HERO_GLYPH: Glyph = wordGlyph('TIPP10')

/** 7 x 7 key mark used in the navigation, footer and favicon. */
export const MARK_GLYPH: Glyph = {
  width: 7,
  height: 7,
  rows: [
    '1111111',
    '1000001',
    '1011101',
    '1010101',
    '1011101',
    '1000001',
    '1111111',
  ],
}

/** 11 x 11 key cap that a click stamps onto the hero field. */
export const STAMP_GLYPH: Glyph = {
  width: 11,
  height: 11,
  rows: [
    '11111111111',
    '10000000001',
    '10000000001',
    '10011111001',
    '10010001001',
    '10010001001',
    '10010001001',
    '10011111001',
    '10000000001',
    '10000000001',
    '11111111111',
  ],
}

/** Brand band per wordmark row, from crest at the top to dim at the bottom. */
type BandName = 'crest' | 'hover' | 'lit' | 'mid' | 'dim'

const WORDMARK_BANDS: { from: number; to: number; band: BandName }[] = [
  { from: 0, to: 2, band: 'crest' },
  { from: 3, to: 4, band: 'hover' },
  { from: 5, to: 7, band: 'lit' },
  { from: 8, to: 9, band: 'mid' },
  { from: 10, to: 12, band: 'dim' },
]

export function bandForRow(row: number): BandName {
  return WORDMARK_BANDS.find((entry) => row >= entry.from && row <= entry.to)?.band ?? 'dim'
}
