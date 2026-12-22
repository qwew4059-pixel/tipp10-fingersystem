/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * packages/keybr-textinput-events/lib/timetotype.ts,
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10 with a local keyboard event shape;
 * modified 2026-12-21.
 */

export type KeyboardInputEvent = {
  readonly type: 'keydown' | 'keyup'
  readonly code: string
  readonly key: string
  readonly timeStamp: number
}

/**
 * Measures the time taken to type a character, like keybr's TimeToType.
 * The time between two input events is divided by the number of modifier
 * keys held during that time plus one. A dead key's keydown timestamp
 * becomes the start of the measured interval until the next input event.
 */
export class TimeToType {
  readonly #down = new Map<string, KeyboardInputEvent>()
  #timeStamp = 0

  add(event: KeyboardInputEvent): void {
    const { type, code, key } = event
    if (code && key) {
      if (type === 'keydown') {
        if (key === 'Shift' || key === 'Alt' || key === 'AltGraph' || key === 'Dead') {
          this.#down.set(code, event)
        }
      }
      if (type === 'keyup') {
        const down = this.#down.get(code)
        if (down != null && down.key === 'Dead') {
          this.#timeStamp = down.timeStamp
        }
        this.#down.delete(code)
      }
    }
  }

  measure({ timeStamp }: { readonly timeStamp: number }): number {
    const size = this.#down.size
    this.#down.clear()
    const duration = timeStamp - this.#timeStamp
    this.#timeStamp = timeStamp
    return duration / (size + 1)
  }
}
