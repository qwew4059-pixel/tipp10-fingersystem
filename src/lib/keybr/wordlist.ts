/**
 * Local TIPP10 extension for word-list lessons (Schritt 4, 2026-12-24).
 * Built from the existing keybr building blocks (filterText, wordSequence,
 * generateFragment, LessonKeys.includeAll); no upstream code copied.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 */
import { layoutCodePoints } from '../layouts'
import type { WordListId } from './contentids'
import { DE_LANGUAGE, germanModel } from './german'
import { LessonKeys } from './key'
import type { KeyStatsMap } from './keystats'
import type { Letter } from './letter'
import { PhoneticModel } from './phoneticmodel'
import { Target, type KeybrSettings } from './settings'
import { filterText } from './textfilter'
import type { CodePoint, Language, RNGStream, WeightedCodePointSet } from './types'
import { generateFragment, wordSequence } from './words'

export { WORD_LIST_IDS, isWordListId, type WordListId } from './contentids'

export type WordListKind = 'words' | 'sentences'

export type WordListContent = {
  id: WordListId
  title: string
  description: string
  kind: WordListKind
  source: string
  license: string
  items: readonly string[]
}

/**
 * A word-list lesson: all model letters are active (like keybr's word-list
 * and custom-text lessons), there is no focus letter, and generated text
 * uses only characters the active layout can type. Word lists produce
 * 100–200-character fragments in sequence; sentence lists add whole
 * sentences until the selected lesson length is reached.
 */
export class WordListLesson {
  readonly settings: KeybrSettings
  readonly codePoints: WeightedCodePointSet
  readonly model: PhoneticModel
  readonly language: Language
  readonly kind: WordListKind
  readonly items: readonly string[]
  #cursor = { wordIndex: 0 }

  constructor(
    settings: KeybrSettings,
    content: WordListContent,
    codePoints: WeightedCodePointSet = layoutCodePoints(settings.keyboardLayout),
    language: Language = DE_LANGUAGE,
  ) {
    this.settings = settings
    this.codePoints = codePoints
    this.language = language
    this.kind = content.kind
    this.model = PhoneticModel.restrict(germanModel(), codePoints)
    this.items = content.items
      .map((item) => filterText(item, codePoints))
      .filter((item) => item.length > 0)
  }

  get letters(): readonly Letter[] {
    return this.model.letters
  }

  update(keyStatsMap: KeyStatsMap): LessonKeys {
    return LessonKeys.includeAll(keyStatsMap, new Target(this.settings))
  }

  generate(_lessonKeys?: LessonKeys, _rng?: RNGStream): string {
    if (this.items.length === 0) return '?'
    if (this.kind === 'words') {
      return generateFragment(this.settings, wordSequence(this.items, this.#cursor), {
        repeatWords: 1,
      })
    }
    const target = 100 + Math.round(this.settings.length * 100)
    const parts: string[] = []
    let length = 0
    for (let guard = 0; guard < 1000 && (parts.length === 0 || length < target); guard++) {
      const index = this.#cursor.wordIndex % this.items.length
      const item = this.items[index]
      this.#cursor.wordIndex = index + 1
      parts.push(item)
      length += Array.from(item).length + (parts.length > 1 ? 1 : 0)
    }
    return parts.join(' ') || '?'
  }
}

/** Typeable code points of a lesson's filtered items (used by tests). */
export function wordListItemCodePoints(lesson: WordListLesson): Set<CodePoint> {
  const set = new Set<CodePoint>()
  for (const item of lesson.items) {
    for (const char of item) set.add(char.codePointAt(0)!)
  }
  return set
}
