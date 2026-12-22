/**
 * Keyboard layouts with ten-finger zones.
 *
 * Key data is based on the keybr keyboard layouts (keybr-keyboard de_de and
 * en_us, commit 05a37bc5265f65ff538c59c613db29442f345d51) and the standard
 * touch-typing finger assignment. The German layout keeps the typeable code
 * points and weights of the previous layout-de.ts; dead keys are shown on the
 * keyboard but their unshifted character is not part of the typeable set.
 */
import type { CodePoint, WeightedCodePointSet } from './keybr/types'

export const KEYBOARD_LAYOUT_IDS = ['de-qwertz', 'us-qwerty'] as const
export type KeyboardLayoutId = (typeof KEYBOARD_LAYOUT_IDS)[number]

export const DEFAULT_KEYBOARD_LAYOUT: KeyboardLayoutId = 'de-qwertz'

export const KEYBOARD_LAYOUT_LABELS: Readonly<Record<KeyboardLayoutId, string>> = Object.freeze({
  'de-qwertz': 'Deutsch QWERTZ',
  'us-qwerty': 'US QWERTY',
})

/**
 * Finger zones:
 * 0 left pinky, 1 left ring, 2 left middle, 3 left index,
 * 4 right index, 5 right middle, 6 right ring, 7 right pinky, 8 thumb.
 */
export type FingerIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
export type Hand = 'left' | 'right' | 'both'

export type FingerInfo = {
  readonly index: FingerIndex
  readonly hand: Hand
  readonly label: string
}

export const FINGERS: readonly FingerInfo[] = [
  { index: 0, hand: 'left', label: 'linker kleiner Finger' },
  { index: 1, hand: 'left', label: 'linker Ringfinger' },
  { index: 2, hand: 'left', label: 'linker Mittelfinger' },
  { index: 3, hand: 'left', label: 'linker Zeigefinger' },
  { index: 4, hand: 'right', label: 'rechter Zeigefinger' },
  { index: 5, hand: 'right', label: 'rechter Mittelfinger' },
  { index: 6, hand: 'right', label: 'rechter Ringfinger' },
  { index: 7, hand: 'right', label: 'rechter kleiner Finger' },
  { index: 8, hand: 'both', label: 'Daumen' },
]

export const FINGER_LABELS: readonly string[] = FINGERS.map((finger) => finger.label)

export const KEYBOARD_ROW_IDS = ['number', 'top', 'home', 'bottom', 'space'] as const
export type KeyboardRowId = (typeof KEYBOARD_ROW_IDS)[number]

export type LayoutKey = {
  readonly id: string
  /** Character produced without Shift. */
  readonly unshifted: string
  /** Character produced with Shift. */
  readonly shifted?: string
  /** Character produced with AltGr. */
  readonly altGr?: string
  /** Character produced with Shift + AltGr. */
  readonly altGrShift?: string
  readonly finger: FingerIndex
  readonly hand: Hand
  readonly row: KeyboardRowId
  readonly wide?: boolean
  readonly label?: string
  /** The unshifted character is a dead key; it is shown, but not typeable alone. */
  readonly dead?: boolean
}

export type LayoutRow = {
  readonly id: KeyboardRowId
  readonly keys: readonly LayoutKey[]
}

export type KeyboardLayout = {
  readonly id: KeyboardLayoutId
  readonly label: string
  readonly rows: readonly LayoutRow[]
  readonly keys: readonly LayoutKey[]
  readonly codePoints: WeightedCodePointSet
}

type KeyOptions = Pick<Partial<LayoutKey>, 'altGr' | 'altGrShift' | 'wide' | 'label' | 'dead'>

function makeKey(
  row: KeyboardRowId,
  id: string,
  unshifted: string,
  shifted: string | undefined,
  finger: FingerIndex,
  options: KeyOptions = {},
): LayoutKey {
  return {
    id,
    row,
    unshifted,
    ...(shifted != null ? { shifted } : {}),
    ...options,
    finger,
    hand: FINGERS[finger].hand,
  }
}

function makeRow(id: KeyboardRowId, keys: LayoutKey[]): LayoutRow {
  return { id, keys }
}

const DE_ROWS: readonly LayoutRow[] = [
  makeRow('number', [
    makeKey('number', 'de-num-0', '^', '°', 0, { dead: true }),
    makeKey('number', 'de-num-1', '1', '!', 0),
    makeKey('number', 'de-num-2', '2', '"', 1, { altGr: '²' }),
    makeKey('number', 'de-num-3', '3', '§', 2, { altGr: '³' }),
    makeKey('number', 'de-num-4', '4', '$', 3),
    makeKey('number', 'de-num-5', '5', '%', 3),
    makeKey('number', 'de-num-6', '6', '&', 4),
    makeKey('number', 'de-num-7', '7', '/', 4, { altGr: '{' }),
    makeKey('number', 'de-num-8', '8', '(', 5, { altGr: '[' }),
    makeKey('number', 'de-num-9', '9', ')', 6, { altGr: ']' }),
    makeKey('number', 'de-num-10', '0', '=', 7, { altGr: '}' }),
    makeKey('number', 'de-num-11', 'ß', '?', 7, { altGr: '\\', altGrShift: 'ẞ' }),
    makeKey('number', 'de-num-12', '´', '`', 7, { dead: true }),
  ]),
  makeRow('top', [
    makeKey('top', 'de-top-0', 'q', 'Q', 0, { altGr: '@' }),
    makeKey('top', 'de-top-1', 'w', 'W', 1),
    makeKey('top', 'de-top-2', 'e', 'E', 2, { altGr: '€' }),
    makeKey('top', 'de-top-3', 'r', 'R', 3),
    makeKey('top', 'de-top-4', 't', 'T', 3),
    makeKey('top', 'de-top-5', 'z', 'Z', 4),
    makeKey('top', 'de-top-6', 'u', 'U', 4),
    makeKey('top', 'de-top-7', 'i', 'I', 5),
    makeKey('top', 'de-top-8', 'o', 'O', 6),
    makeKey('top', 'de-top-9', 'p', 'P', 7),
    makeKey('top', 'de-top-10', 'ü', 'Ü', 7),
    makeKey('top', 'de-top-11', '+', '*', 7, { altGr: '~' }),
  ]),
  makeRow('home', [
    makeKey('home', 'de-home-0', 'a', 'A', 0),
    makeKey('home', 'de-home-1', 's', 'S', 1),
    makeKey('home', 'de-home-2', 'd', 'D', 2),
    makeKey('home', 'de-home-3', 'f', 'F', 3),
    makeKey('home', 'de-home-4', 'g', 'G', 3),
    makeKey('home', 'de-home-5', 'h', 'H', 4),
    makeKey('home', 'de-home-6', 'j', 'J', 4),
    makeKey('home', 'de-home-7', 'k', 'K', 5),
    makeKey('home', 'de-home-8', 'l', 'L', 6),
    makeKey('home', 'de-home-9', 'ö', 'Ö', 7),
    makeKey('home', 'de-home-10', 'ä', 'Ä', 7),
    makeKey('home', 'de-home-11', '#', "'", 7),
  ]),
  makeRow('bottom', [
    makeKey('bottom', 'de-bottom-0', '<', '>', 0, { altGr: '|' }),
    makeKey('bottom', 'de-bottom-1', 'y', 'Y', 0),
    makeKey('bottom', 'de-bottom-2', 'x', 'X', 1),
    makeKey('bottom', 'de-bottom-3', 'c', 'C', 2),
    makeKey('bottom', 'de-bottom-4', 'v', 'V', 3),
    makeKey('bottom', 'de-bottom-5', 'b', 'B', 3),
    makeKey('bottom', 'de-bottom-6', 'n', 'N', 4),
    makeKey('bottom', 'de-bottom-7', 'm', 'M', 4, { altGr: 'µ' }),
    makeKey('bottom', 'de-bottom-8', ',', ';', 5),
    makeKey('bottom', 'de-bottom-9', '.', ':', 6),
    makeKey('bottom', 'de-bottom-10', '-', '_', 7),
  ]),
  makeRow('space', [
    makeKey('space', 'space', ' ', undefined, 8, { wide: true, label: 'Leertaste' }),
  ]),
]

const US_ROWS: readonly LayoutRow[] = [
  makeRow('number', [
    makeKey('number', 'us-num-0', '`', '~', 0),
    makeKey('number', 'us-num-1', '1', '!', 0),
    makeKey('number', 'us-num-2', '2', '@', 1),
    makeKey('number', 'us-num-3', '3', '#', 2),
    makeKey('number', 'us-num-4', '4', '$', 3),
    makeKey('number', 'us-num-5', '5', '%', 3),
    makeKey('number', 'us-num-6', '6', '^', 4),
    makeKey('number', 'us-num-7', '7', '&', 4),
    makeKey('number', 'us-num-8', '8', '*', 5),
    makeKey('number', 'us-num-9', '9', '(', 6),
    makeKey('number', 'us-num-10', '0', ')', 7),
    makeKey('number', 'us-num-11', '-', '_', 7),
    makeKey('number', 'us-num-12', '=', '+', 7),
  ]),
  makeRow('top', [
    makeKey('top', 'us-top-0', 'q', 'Q', 0),
    makeKey('top', 'us-top-1', 'w', 'W', 1),
    makeKey('top', 'us-top-2', 'e', 'E', 2),
    makeKey('top', 'us-top-3', 'r', 'R', 3),
    makeKey('top', 'us-top-4', 't', 'T', 3),
    makeKey('top', 'us-top-5', 'y', 'Y', 4),
    makeKey('top', 'us-top-6', 'u', 'U', 4),
    makeKey('top', 'us-top-7', 'i', 'I', 5),
    makeKey('top', 'us-top-8', 'o', 'O', 6),
    makeKey('top', 'us-top-9', 'p', 'P', 7),
    makeKey('top', 'us-top-10', '[', '{', 7),
    makeKey('top', 'us-top-11', ']', '}', 7),
    makeKey('top', 'us-top-12', '\\', '|', 7),
  ]),
  makeRow('home', [
    makeKey('home', 'us-home-0', 'a', 'A', 0),
    makeKey('home', 'us-home-1', 's', 'S', 1),
    makeKey('home', 'us-home-2', 'd', 'D', 2),
    makeKey('home', 'us-home-3', 'f', 'F', 3),
    makeKey('home', 'us-home-4', 'g', 'G', 3),
    makeKey('home', 'us-home-5', 'h', 'H', 4),
    makeKey('home', 'us-home-6', 'j', 'J', 4),
    makeKey('home', 'us-home-7', 'k', 'K', 5),
    makeKey('home', 'us-home-8', 'l', 'L', 6),
    makeKey('home', 'us-home-9', ';', ':', 7),
    makeKey('home', 'us-home-10', "'", '"', 7),
  ]),
  makeRow('bottom', [
    makeKey('bottom', 'us-bottom-0', 'z', 'Z', 0),
    makeKey('bottom', 'us-bottom-1', 'x', 'X', 1),
    makeKey('bottom', 'us-bottom-2', 'c', 'C', 2),
    makeKey('bottom', 'us-bottom-3', 'v', 'V', 3),
    makeKey('bottom', 'us-bottom-4', 'b', 'B', 3),
    makeKey('bottom', 'us-bottom-5', 'n', 'N', 4),
    makeKey('bottom', 'us-bottom-6', 'm', 'M', 4),
    makeKey('bottom', 'us-bottom-7', ',', '<', 5),
    makeKey('bottom', 'us-bottom-8', '.', '>', 6),
    makeKey('bottom', 'us-bottom-9', '/', '?', 7),
  ]),
  makeRow('space', [
    makeKey('space', 'space', ' ', undefined, 8, { wide: true, label: 'Leertaste' }),
  ]),
]

const ROW_WEIGHTS: Readonly<Record<KeyboardRowId, number>> = {
  number: 2,
  top: 2,
  home: 1,
  bottom: 1000,
  space: 1000,
}

function buildCodePoints(keys: readonly LayoutKey[]): WeightedCodePointSet {
  const weights = new Map<CodePoint, number>()
  const add = (char: string | undefined, weight: number) => {
    if (!char) return
    for (const part of char) {
      const codePoint = part.codePointAt(0)!
      const previous = weights.get(codePoint)
      if (previous == null || weight < previous) {
        weights.set(codePoint, weight)
      }
    }
  }
  for (const key of keys) {
    const weight = ROW_WEIGHTS[key.row]
    if (!key.dead) add(key.unshifted, weight)
    add(key.shifted, weight)
    add(key.altGr, weight)
    add(key.altGrShift, weight)
  }
  const codePoints = new Set([...weights.keys()].sort((a, b) => a - b))
  return {
    get size(): number {
      return codePoints.size
    },
    has: (codePoint) => codePoints.has(codePoint),
    weight: (codePoint) => weights.get(codePoint) ?? 1000,
    [Symbol.iterator]: () => codePoints[Symbol.iterator](),
  }
}

function defineLayout(
  id: KeyboardLayoutId,
  label: string,
  rows: readonly LayoutRow[],
): KeyboardLayout {
  const keys = rows.flatMap((row) => row.keys)
  return { id, label, rows, keys, codePoints: buildCodePoints(keys) }
}

const DE_LAYOUT = defineLayout('de-qwertz', KEYBOARD_LAYOUT_LABELS['de-qwertz'], DE_ROWS)
const US_LAYOUT = defineLayout('us-qwerty', KEYBOARD_LAYOUT_LABELS['us-qwerty'], US_ROWS)

export const KEYBOARD_LAYOUTS: Readonly<Record<KeyboardLayoutId, KeyboardLayout>> =
  Object.freeze({
    'de-qwertz': DE_LAYOUT,
    'us-qwerty': US_LAYOUT,
  })

export const DEFAULT_LAYOUT: KeyboardLayout = KEYBOARD_LAYOUTS[DEFAULT_KEYBOARD_LAYOUT]

export function isKeyboardLayoutId(value: unknown): value is KeyboardLayoutId {
  return (
    typeof value === 'string' && (KEYBOARD_LAYOUT_IDS as readonly string[]).includes(value)
  )
}

/** Returns a known layout id, or the fallback (German QWERTZ by default). */
export function parseKeyboardLayout(
  value: unknown,
  fallback: KeyboardLayoutId = DEFAULT_KEYBOARD_LAYOUT,
): KeyboardLayoutId {
  return isKeyboardLayoutId(value) ? value : fallback
}

export function getKeyboardLayout(
  id: KeyboardLayoutId = DEFAULT_KEYBOARD_LAYOUT,
): KeyboardLayout {
  return KEYBOARD_LAYOUTS[id] ?? DEFAULT_LAYOUT
}

/** Typeable code points of a layout, weighted like keybr's keyboard model. */
export function layoutCodePoints(
  id: KeyboardLayoutId = DEFAULT_KEYBOARD_LAYOUT,
): WeightedCodePointSet {
  return getKeyboardLayout(id).codePoints
}

const KEY_LOOKUPS = new WeakMap<KeyboardLayout, Map<string, LayoutKey>>()

function lookupFor(layout: KeyboardLayout): Map<string, LayoutKey> {
  let lookup = KEY_LOOKUPS.get(layout)
  if (lookup == null) {
    lookup = new Map<string, LayoutKey>()
    for (const key of layout.keys) {
      for (const char of [key.unshifted, key.shifted, key.altGr, key.altGrShift]) {
        if (char && !lookup.has(char)) lookup.set(char, key)
      }
    }
    KEY_LOOKUPS.set(layout, lookup)
  }
  return lookup
}

export function keyForChar(
  char: string,
  layout: KeyboardLayout = DEFAULT_LAYOUT,
): LayoutKey | null {
  if (char === '') return null
  const lookup = lookupFor(layout)
  const direct = lookup.get(char)
  if (direct != null) return direct
  const lower = char.toLocaleLowerCase()
  return lower !== char ? (lookup.get(lower) ?? null) : null
}

export function fingerForChar(
  char: string,
  layout: KeyboardLayout = DEFAULT_LAYOUT,
): string | null {
  const key = keyForChar(char, layout)
  return key ? FINGER_LABELS[key.finger] : null
}

/** True when the character sits on the Shift or Shift+AltGr level of its key. */
export function shiftNeeded(char: string, layout: KeyboardLayout = DEFAULT_LAYOUT): boolean {
  const key = keyForChar(char, layout)
  return Boolean(key && (key.shifted === char || key.altGrShift === char))
}

/** True when the character sits on the AltGr or Shift+AltGr level of its key. */
export function altGrNeeded(char: string, layout: KeyboardLayout = DEFAULT_LAYOUT): boolean {
  const key = keyForChar(char, layout)
  return Boolean(key && (key.altGr === char || key.altGrShift === char))
}
