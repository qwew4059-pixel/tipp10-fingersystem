/**
 * Local TIPP10 extension: identifiers for the practice-content modes
 * (word lists and code snippets). Independent of lesson logic so settings
 * and storage validation can use them without loading any content.
 * Created 2026-12-24, AGPL-3.0-only (see LICENSE).
 */

export const WORD_LIST_IDS = ['alltag-woerter', 'satzzeichen-grossschreibung'] as const
export type WordListId = (typeof WORD_LIST_IDS)[number]

export function isWordListId(value: unknown): value is WordListId {
  return typeof value === 'string' && (WORD_LIST_IDS as readonly string[]).includes(value)
}

export const CODE_LANGUAGES = ['javascript', 'python', 'shell'] as const
export type CodeLanguage = (typeof CODE_LANGUAGES)[number]

export function isCodeLanguage(value: unknown): value is CodeLanguage {
  return typeof value === 'string' && (CODE_LANGUAGES as readonly string[]).includes(value)
}
