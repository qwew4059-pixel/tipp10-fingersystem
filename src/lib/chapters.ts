import { DE_ALPHABET, type KeybrSettings, type LessonKeys } from './keybr'
import { confidenceFor } from './trainerLogic'

type ChapterId = 'home' | 'rows' | 'signs' | 'words'
type ChapterIcon = 'home' | 'rows' | 'numbers' | 'words'
type ChapterKind = 'letters' | 'signs' | 'words'

type Chapter = {
  id: ChapterId
  kicker: string
  title: string
  description: string
  icon: ChapterIcon
  kind: ChapterKind
  /** Lowercase letters this chapter cares about (empty for non-letter chapters). */
  keys: readonly string[]
}

const HOME_ROW = ['a', 's', 'd', 'f', 'j', 'k', 'l', 'ö'] as const
const ALL_LETTERS = DE_ALPHABET.map((codePoint) => String.fromCodePoint(codePoint))
const OTHER_LETTERS = ALL_LETTERS.filter(
  (char) => !HOME_ROW.includes(char as (typeof HOME_ROW)[number]),
)

/**
 * The four stages shown on the page. They are display only: the keybr engine
 * decides on its own which letters are active, focused and unlocked.
 */
export const CHAPTERS: readonly Chapter[] = [
  {
    id: 'home',
    kicker: 'Stufe 01',
    title: 'Grundreihe',
    description:
      'Die Ruheposition: A S D F und J K L Ö. Der Kurs startet mit den sechs häufigsten Buchstaben und nimmt die Grundreihe zuerst dran.',
    icon: 'home',
    kind: 'letters',
    keys: HOME_ROW,
  },
  {
    id: 'rows',
    kicker: 'Stufe 02',
    title: 'Ober- & Unterreihe',
    description:
      'Die übrigen Buchstaben: E, N, I, R … bis Q, X und Y. Ein neuer Buchstabe kommt erst dazu, wenn die aktiven das Zieltempo erreichen.',
    icon: 'rows',
    kind: 'letters',
    keys: OTHER_LETTERS,
  },
  {
    id: 'signs',
    kicker: 'Stufe 03',
    title: 'Groß- & Zeichenschreibung',
    description:
      'Großbuchstaben und Satzzeichen. Schalte beides in den Trainer-Einstellungen ein – dann mischt der Wortgenerator sie in jede Lektion.',
    icon: 'numbers',
    kind: 'signs',
    keys: [],
  },
  {
    id: 'words',
    kicker: 'Stufe 04',
    title: 'Wörter & Sätze',
    description:
      'Echte Wörter aus 10.000 deutschen Begriffen, gemischt mit Kunstwörtern aus dem Sprachmodell. Jedes Wort enthält deinen Fokus-Buchstaben.',
    icon: 'words',
    kind: 'words',
    keys: [],
  },
]

type ChapterStatus = {
  done: number
  total: number
  percent: number
  /** Short next step for the card footer, or null when everything is done. */
  next: string | null
  unit: string
  active: boolean
}

const upper = (char: string) => char.toLocaleUpperCase('de-DE')
const targetStep = (char: string) => `Buchstabe ${upper(char)} auf Zieltempo bringen`

/** Progress of a chapter, derived from the live keybr lesson keys. */
export function chapterStatus(
  chapter: Chapter,
  { lessonKeys, settings }: { lessonKeys: LessonKeys; settings: KeybrSettings },
): ChapterStatus {
  if (chapter.kind === 'signs') {
    const done = (settings.capitals > 0 ? 1 : 0) + (settings.punctuators > 0 ? 1 : 0)
    const next =
      settings.capitals <= 0
        ? 'Großschreibung im Trainer einschalten'
        : settings.punctuators <= 0
          ? 'Satzzeichen im Trainer einschalten'
          : null
    return { done, total: 2, percent: done * 50, next, unit: 'Zeichenarten', active: done > 0 }
  }

  const chapterKeys = chapter.kind === 'letters' ? chapter.keys : ALL_LETTERS
  const keys = chapterKeys.filter((char) => lessonKeys.find(char.codePointAt(0)!) != null)
  let done = 0
  let focused: string | null = null
  let firstOpen: string | null = null
  let firstLocked: string | null = null
  for (const char of keys) {
    const key = lessonKeys.find(char.codePointAt(0)!)
    if (!key) continue
    if (key.isIncluded && (confidenceFor(key, settings.recoverKeys) ?? 0) >= 1) {
      done += 1
    } else if (key.isIncluded) {
      if (key.isFocused) focused = char
      if (firstOpen == null) firstOpen = char
    } else if (firstLocked == null) {
      firstLocked = char
    }
  }
  const nextChar = focused ?? firstOpen
  const next = nextChar
    ? targetStep(nextChar)
    : firstLocked
      ? `Buchstabe ${upper(firstLocked)} wird als Nächstes freigeschaltet`
      : null
  return {
    done,
    total: keys.length,
    percent: keys.length > 0 ? Math.round((done / keys.length) * 100) : 0,
    next,
    unit: 'Buchstaben',
    active: chapter.kind === 'words' ? done === keys.length : focused != null,
  }
}

/** The chapter a focus letter belongs to (for the trainer's stage label). */
export function chapterForLetter(char: string): Chapter {
  const lower = char.toLocaleLowerCase('de-DE')
  if (HOME_ROW.includes(lower as (typeof HOME_ROW)[number])) return CHAPTERS[0]
  if (ALL_LETTERS.includes(lower)) return CHAPTERS[1]
  return CHAPTERS[2]
}
