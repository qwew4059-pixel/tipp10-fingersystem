/**
 * Local TIPP10 extension for code-snippet lessons (Schritt 4, 2026-12-24).
 * The snippets come from this project's own content (docs/content); the
 * lesson reuses keybr's include-all lesson keys and text filter.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 */
import { layoutCodePoints } from '../layouts'
import type { CodeLanguage } from './contentids'
import { DE_LANGUAGE, germanModel } from './german'
import { LessonKeys } from './key'
import type { KeyStatsMap } from './keystats'
import type { Letter } from './letter'
import { PhoneticModel } from './phoneticmodel'
import { Target, type KeybrSettings } from './settings'
import { filterText } from './textfilter'
import type { Language, RNGStream, WeightedCodePointSet } from './types'

export { CODE_LANGUAGES, isCodeLanguage, type CodeLanguage } from './contentids'

export type CodeSnippet = {
  id: string
  language: CodeLanguage
  title: string
  text: string
  source: string
  license: string
}

/**
 * A code-snippet lesson: one short snippet per lesson in sequence. All model
 * letters are active and there is no focus letter, like the custom-text
 * lesson. Text is filtered against the active layout, so every character
 * is typeable on German QWERTZ and US QWERTY.
 */
export class CodeLesson {
  readonly settings: KeybrSettings
  readonly codePoints: WeightedCodePointSet
  readonly model: PhoneticModel
  readonly language: Language
  readonly snippets: readonly CodeSnippet[]
  #cursor = 0

  constructor(
    settings: KeybrSettings,
    snippets: readonly CodeSnippet[],
    codePoints: WeightedCodePointSet = layoutCodePoints(settings.keyboardLayout),
    language: Language = DE_LANGUAGE,
  ) {
    this.settings = settings
    this.codePoints = codePoints
    this.language = language
    this.model = PhoneticModel.restrict(germanModel(), codePoints)
    this.snippets = snippets
      .map((snippet) => ({ ...snippet, text: filterText(snippet.text, codePoints) }))
      .filter((snippet) => snippet.text.length > 0)
  }

  get letters(): readonly Letter[] {
    return this.model.letters
  }

  update(keyStatsMap: KeyStatsMap): LessonKeys {
    return LessonKeys.includeAll(keyStatsMap, new Target(this.settings))
  }

  generate(_lessonKeys?: LessonKeys, _rng?: RNGStream): string {
    if (this.snippets.length === 0) return '?'
    const snippet = this.snippets[this.#cursor % this.snippets.length]
    this.#cursor = (this.#cursor + 1) % this.snippets.length
    return snippet.text
  }
}
