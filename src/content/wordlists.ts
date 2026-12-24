/**
 * Word-list practice content, loaded on demand by practiceContent.ts.
 * Source: docs/content/wordlists.json (own lists, created 2026-12-24).
 * License: AGPL-3.0-only (project license, see LICENSE).
 */
import raw from '../../docs/content/wordlists.json'
import type { WordListContent, WordListId } from '../lib/keybr/wordlist'

export const WORD_LISTS: readonly WordListContent[] = raw.lists.map((list) => ({
  id: list.id as WordListId,
  title: list.title,
  description: list.description,
  kind: list.kind as WordListContent['kind'],
  source: list.source,
  license: list.license,
  items: list.items,
}))
