/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
import { replace } from './normalize'
import type { Step } from './stats'
import type { CodePoint } from './types'

/** Visual state of one character in the lesson text. */
export enum Attr {
  Normal = 0,
  Hit = 1,
  Miss = 2,
  Garbage = 4,
  Cursor = 8,
}

export type Char = {
  readonly codePoint: CodePoint
  readonly attrs: Attr
}

export enum Feedback {
  Succeeded,
  Recovered,
  Failed,
}

export type InputSettings = {
  /** Stop advancing until the right key is pressed; no garbage is kept. */
  readonly stopOnError: boolean
  /** Forgive simple errors like a replaced or skipped character. */
  readonly forgiveErrors: boolean
  /** Space skips the rest of the current word. */
  readonly spaceSkipsWords: boolean
}

export type InputType = 'appendChar' | 'appendLineBreak' | 'clearChar' | 'clearWord'

export type StepListener = (step: Step) => void

const SPACE = 0x0020
const recoverBufferLength = 3
const garbageBufferLength = 10

/**
 * Text input state machine, ported 1:1 from keybr (keybr-textinput). It turns
 * key presses into lesson steps and keeps the visual state of every character.
 */
export class TextInput {
  readonly text: string
  stopOnError: boolean
  forgiveErrors: boolean
  spaceSkipsWords: boolean
  readonly onStep: StepListener
  readonly #chars: readonly CodePoint[]
  #steps: { readonly step: Step; readonly attrs: Attr }[] = []
  #garbage: { readonly step: Step; readonly codePoint: CodePoint }[] = []
  #typo = false
  #output: Char[] = []
  #remaining: readonly Char[] = []

  constructor(
    text: string,
    { stopOnError, forgiveErrors, spaceSkipsWords }: InputSettings,
    onStep: StepListener = () => {},
  ) {
    this.text = text
    this.stopOnError = stopOnError
    this.forgiveErrors = forgiveErrors
    this.spaceSkipsWords = spaceSkipsWords
    this.onStep = onStep
    this.#chars = [...text].map((char) => char.codePointAt(0)!)
    this.reset()
  }

  /** Back to the start of the text, like keybr's TextInput.reset(). */
  reset(): void {
    this.#steps = []
    this.#garbage = []
    this.#typo = false
    this.#update()
  }

  /**
   * Local addition: apply input settings to a running lesson, like the
   * settings of keybr's TextInput can change between lessons. Switching
   * stopOnError on drops collected garbage.
   */
  applySettings({ stopOnError, forgiveErrors, spaceSkipsWords }: InputSettings): void {
    if (!this.stopOnError && stopOnError) {
      this.#garbage = []
    }
    this.stopOnError = stopOnError
    this.forgiveErrors = forgiveErrors
    this.spaceSkipsWords = spaceSkipsWords
    this.#update()
  }

  get length(): number {
    return this.#chars.length
  }

  at(index: number): CodePoint {
    return this.#chars[index]
  }

  get pos(): number {
    return this.#steps.length
  }

  get completed(): boolean {
    return this.pos === this.length
  }

  get steps(): readonly Step[] {
    return this.#steps.map(({ step }) => step)
  }

  get chars(): readonly Char[] {
    return this.#output
  }

  /** The characters that are still to type, without the cursor attribute. */
  get remaining(): readonly Char[] {
    return this.#remaining
  }

  /** True after a wrong key until the cursor moves on. */
  get hasTypo(): boolean {
    return this.#typo
  }

  onInput(
    timeStamp: number,
    inputType: InputType,
    codePoint: CodePoint,
    timeToType: number,
  ): Feedback {
    switch (inputType) {
      case 'appendChar':
        return this.appendChar(timeStamp, codePoint, timeToType)
      case 'appendLineBreak':
        return this.appendChar(timeStamp, SPACE, timeToType)
      case 'clearChar':
        return this.clearChar()
      case 'clearWord':
        return this.clearWord()
    }
  }

  clearChar(): Feedback {
    this.#garbage.pop()
    this.#typo = true
    return this.#return(Feedback.Succeeded)
  }

  clearWord(): Feedback {
    this.#garbage = []
    while (this.pos > 0 && this.at(this.pos - 1) !== SPACE) {
      this.#steps.pop()
    }
    this.#typo = true
    return this.#return(Feedback.Succeeded)
  }

  appendChar(timeStamp: number, codePoint: CodePoint, timeToType: number): Feedback {
    if (this.completed) {
      throw new Error('Lesson is already completed')
    }
    const expected = this.at(this.pos)

    if (expected !== SPACE && codePoint === SPACE) {
      if (
        this.spaceSkipsWords &&
        ((this.pos > 0 && this.at(this.pos - 1) !== SPACE) || this.#typo)
      ) {
        this.#skipWord(timeStamp)
        return this.#return(Feedback.Recovered)
      }
      if (this.#garbage.length === 0 && !this.#typo) {
        return this.#return(Feedback.Succeeded)
      }
    }

    if (
      (expected === codePoint || (replace(expected) ?? expected) === codePoint) &&
      (this.forgiveErrors || this.#garbage.length === 0)
    ) {
      const typo = this.#typo
      this.#addStep({ timeStamp, codePoint, timeToType, typo })
      this.#garbage = []
      this.#typo = false
      return this.#return(typo ? Feedback.Recovered : Feedback.Succeeded)
    }

    this.#typo = true
    if (!this.stopOnError || this.forgiveErrors) {
      if (this.#garbage.length < garbageBufferLength) {
        this.#garbage.push({
          step: { timeStamp, codePoint, timeToType, typo: false },
          codePoint,
        })
      }
    }
    if (
      this.forgiveErrors &&
      (this.#handleReplacedCharacter() || this.#handleSkippedCharacter())
    ) {
      return this.#return(Feedback.Recovered)
    }
    return this.#return(Feedback.Failed)
  }

  #return(feedback: Feedback): Feedback {
    this.#update()
    return feedback
  }

  #update(): void {
    const chars: Char[] = this.#steps.map(({ step, attrs }) => ({
      codePoint: step.codePoint,
      attrs,
    }))
    if (!this.stopOnError) {
      for (const { codePoint } of this.#garbage) {
        chars.push({ codePoint, attrs: Attr.Garbage })
      }
    }
    const remaining: Char[] = []
    for (let i = this.pos; i < this.length; i++) {
      remaining.push({ codePoint: this.at(i), attrs: Attr.Normal })
    }
    for (let i = 0; i < remaining.length; i++) {
      chars.push({
        codePoint: remaining[i].codePoint,
        attrs: i === 0 ? Attr.Cursor : Attr.Normal,
      })
    }
    this.#output = chars
    this.#remaining = remaining
  }

  #addStep(step: Step): void {
    this.#steps.push({ step, attrs: step.typo ? Attr.Miss : Attr.Hit })
    this.onStep(step)
  }

  #skipWord(timeStamp: number): void {
    // Mark the rest of the word as typos, then move past the space.
    while (this.pos < this.length && this.at(this.pos) !== SPACE) {
      this.#addStep({
        timeStamp,
        codePoint: this.at(this.pos),
        timeToType: 0,
        typo: true,
      })
    }
    if (this.pos < this.length && this.at(this.pos) === SPACE) {
      this.#addStep({
        timeStamp,
        codePoint: SPACE,
        timeToType: 0,
        typo: false,
      })
    }
    this.#garbage = []
    this.#typo = false
  }

  #handleReplacedCharacter(): boolean {
    // text: abcd, garbage: xbcd -> accept a as a typo and bcd as hits.
    if (
      this.pos + recoverBufferLength + 1 > this.length ||
      this.#garbage.length < recoverBufferLength + 1
    ) {
      return false
    }
    for (let i = 0; i < recoverBufferLength; i++) {
      if (this.at(this.pos + i + 1) !== this.#garbage[i + 1].codePoint) {
        return false
      }
    }
    this.#addStep({
      timeStamp: this.#garbage[0].step.timeStamp,
      codePoint: this.at(this.pos),
      timeToType: 0,
      typo: true,
    })
    for (let i = 1; i < this.#garbage.length; i++) {
      this.#addStep(this.#garbage[i].step)
    }
    this.#garbage = []
    this.#typo = false
    return true
  }

  #handleSkippedCharacter(): boolean {
    // text: abcd, garbage: bcd -> accept a as a typo and bcd as hits.
    if (
      this.pos + recoverBufferLength + 1 > this.length ||
      this.#garbage.length < recoverBufferLength
    ) {
      return false
    }
    for (let i = 0; i < recoverBufferLength; i++) {
      if (this.at(this.pos + i + 1) !== this.#garbage[i].codePoint) {
        return false
      }
    }
    this.#addStep({
      timeStamp: this.#garbage[0].step.timeStamp,
      codePoint: this.at(this.pos),
      timeToType: 0,
      typo: true,
    })
    for (const item of this.#garbage) {
      this.#addStep(item.step)
    }
    this.#garbage = []
    this.#typo = false
    return true
  }
}
