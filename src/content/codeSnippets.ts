/**
 * Code-snippet practice content, loaded on demand by practiceContent.ts.
 * Source: docs/content/code-snippets.json (own snippets, created 2026-12-24).
 * License: AGPL-3.0-only (project license, see LICENSE).
 */
import raw from '../../docs/content/code-snippets.json'
import type { CodeLanguage, CodeSnippet } from '../lib/keybr/code'

export const CODE_SNIPPETS: readonly CodeSnippet[] = raw.snippets.map((snippet) => ({
  id: snippet.id,
  language: snippet.language as CodeLanguage,
  title: snippet.title,
  text: snippet.text,
  source: snippet.source,
  license: snippet.license,
}))
