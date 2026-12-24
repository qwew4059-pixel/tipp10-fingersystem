/**
 * Lazy loader and in-memory registry for practice content (word lists and
 * code snippets). The JSON content lives in docs/content/ and is imported
 * only through dynamic import when a content mode is selected or restored.
 * Created 2026-12-24, AGPL-3.0-only (see LICENSE).
 */
import {
  CODE_LANGUAGES,
  isCodeLanguage,
  isWordListId,
  WORD_LIST_IDS,
  type CodeLanguage,
  type WordListId,
} from './keybr/contentids'
import type { CodeSnippet } from './keybr/code'
import type { WordListContent } from './keybr/wordlist'

export type PracticeContentMode = 'wordlist' | 'code'

export type PracticeContentSettings = {
  keyboardLayout?: unknown
  wordListId?: unknown
  codeLanguage?: unknown
}

export const WORD_LIST_LABELS: Readonly<Record<WordListId, string>> = Object.freeze({
  'alltag-woerter': 'Häufige Wörter',
  'satzzeichen-grossschreibung': 'Satzzeichen & Großschreibung',
})

export const CODE_LANGUAGE_LABELS: Readonly<Record<CodeLanguage, string>> = Object.freeze({
  javascript: 'JavaScript',
  python: 'Python',
  shell: 'Shell',
})

export type PracticeContentInfo = {
  id: string
  title: string
  description: string
  count: number
  unit: string
  source: string
  license: string
}

let wordLists: readonly WordListContent[] | null = null
let codeSnippets: readonly CodeSnippet[] | null = null
let wordListsPromise: Promise<void> | null = null
let codeSnippetsPromise: Promise<void> | null = null

export function isContentMode(mode: unknown): mode is PracticeContentMode {
  return mode === 'wordlist' || mode === 'code'
}

export function registerWordLists(lists: readonly WordListContent[]): void {
  wordLists = lists
}

export function registerCodeSnippets(snippets: readonly CodeSnippet[]): void {
  codeSnippets = snippets
}

export function getLoadedWordList(id: WordListId): WordListContent | null {
  return wordLists?.find((list) => list.id === id) ?? null
}

export function getLoadedCodeSnippets(language: CodeLanguage): readonly CodeSnippet[] | null {
  const matching = codeSnippets?.filter((snippet) => snippet.language === language) ?? []
  return matching.length > 0 ? matching : null
}

export function isPracticeContentLoaded(
  mode: PracticeContentMode,
  settings: PracticeContentSettings,
): boolean {
  if (mode === 'wordlist') {
    const id = isWordListId(settings.wordListId) ? settings.wordListId : WORD_LIST_IDS[0]
    return getLoadedWordList(id) != null
  }
  const language = isCodeLanguage(settings.codeLanguage) ? settings.codeLanguage : CODE_LANGUAGES[0]
  return getLoadedCodeSnippets(language) != null
}

export async function loadPracticeContent(mode: PracticeContentMode): Promise<void> {
  if (mode === 'wordlist') {
    if (wordLists == null) {
      wordListsPromise ??= import('../content/wordlists').then((mod) => {
        wordLists = mod.WORD_LISTS
      })
      await wordListsPromise
    }
    return
  }
  if (codeSnippets == null) {
    codeSnippetsPromise ??= import('../content/codeSnippets').then((mod) => {
      codeSnippets = mod.CODE_SNIPPETS
    })
    await codeSnippetsPromise
  }
}

export function getPracticeContentInfo(
  mode: PracticeContentMode,
  settings: PracticeContentSettings,
): PracticeContentInfo | null {
  if (mode === 'wordlist') {
    const id = isWordListId(settings.wordListId) ? settings.wordListId : WORD_LIST_IDS[0]
    const list = getLoadedWordList(id)
    if (list == null) return null
    return {
      id: list.id,
      title: list.title,
      description: list.description,
      count: list.items.length,
      unit: list.kind === 'sentences' ? 'Sätze' : 'Wörter',
      source: list.source,
      license: list.license,
    }
  }
  const language = isCodeLanguage(settings.codeLanguage) ? settings.codeLanguage : CODE_LANGUAGES[0]
  const snippets = getLoadedCodeSnippets(language)
  if (snippets == null) return null
  return {
    id: language,
    title: CODE_LANGUAGE_LABELS[language],
    description: 'Kurze, selbst geschriebene Code-Snippets, ein Snippet je Lektion.',
    count: snippets.length,
    unit: 'Snippets',
    source: snippets[0].source,
    license: snippets[0].license,
  }
}
