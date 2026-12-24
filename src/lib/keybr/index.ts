/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
/**
 * The keybr.com learning engine, ported 1:1 from the original packages:
 * typing statistics and confidence (keybr-textinput, keybr-result), the
 * phonetic word generator (keybr-phonetic-model), and the guided lesson that
 * unlocks letters and picks the focus key (keybr-lesson).
 *
 * All code here is pure TypeScript without DOM or UI dependencies.
 */
export * from './types'
export * from './rand'
export * from './letter'
export * from './filter'
export * from './transitiontable'
export * from './phoneticmodel'
export * from './stats'
export * from './summary'
export * from './textinput'
export * from './keystats'
export * from './learningsession'
export * from './learningrate'
export * from './settings'
export * from './key'
export * from './dictionary'
export * from './words'
export * from './normalize'
export * from './timetotype'
export * from './numbers'
export * from './german'
export * from './guided'
export * from './textfilter'
export * from './customtext'
export * from './contentids'
export * from './wordlist'
export * from './code'
export * from './lessonmodes'
