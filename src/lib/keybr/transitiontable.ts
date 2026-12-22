/**
 * Ported from keybr.com (https://github.com/aradzie/keybr.com),
 * commit 05a37bc5265f65ff538c59c613db29442f345d51.
 * Copyright (C) aradzie and contributors.
 * Licensed under the GNU Affero General Public License v3.0 (see LICENSE).
 * Changes: TypeScript port for TIPP10, German defaults, simplified API;
 * modified 2026-12-21.
 */
import { Letter } from './letter'
import type { CodePoint } from './types'

const SIGNATURE = [0x6b, 0x65, 0x79, 0x62, 0x72, 0x2e, 0x63, 0x6f, 0x6d]

type Entry = {
  readonly codePoint: CodePoint
  readonly frequency: number
}

type Segment = readonly Entry[]

/** Reads big-endian integers and fails loudly on broken model data. */
class Reader {
  private offset = 0

  constructor(private readonly buffer: Uint8Array) {}

  getUint8(): number {
    if (this.offset >= this.buffer.length) {
      throw new Error('Unexpected end of model data')
    }
    return this.buffer[this.offset++]
  }

  getUint16(): number {
    return (this.getUint8() << 8) | this.getUint8()
  }

  remaining(): number {
    return this.buffer.length - this.offset
  }
}

/** The Markov chain dimensions of a transition table. */
class Chain {
  readonly size: number
  readonly segments: number
  readonly offsets: readonly number[]

  constructor(
    readonly order: number,
    readonly alphabet: readonly CodePoint[],
  ) {
    this.size = this.alphabet.length
    this.segments = Math.pow(this.size, this.order - 1)
    const offsets = new Array<number>(this.order)
    for (let i = 0; i < this.order; i++) {
      offsets[i] = Math.pow(this.size, this.order - i - 1)
    }
    this.offsets = offsets
  }

  /** Segment index for the last `order - 1` characters of the chain. */
  segmentIndex(chain: readonly CodePoint[]): number {
    const { order, offsets } = this
    const { length } = chain
    let index = 0
    for (let i = 0; i < order - 1; i++) {
      const codePoint = chain[length - order + i + 1] || 0x0020
      index += this.index(codePoint) * offsets[i + 1]
    }
    return index
  }

  index(codePoint: CodePoint): number {
    return this.alphabet.indexOf(codePoint)
  }
}

/**
 * The n-gram transition table from a keybr `.data` model file. It tells the
 * word generator which character can follow a given prefix and how often.
 */
export class TransitionTable {
  static load(buffer: Uint8Array): TransitionTable {
    const reader = new Reader(buffer)
    for (const expected of SIGNATURE) {
      if (reader.getUint8() !== expected) {
        throw new Error('Not a keybr phonetic model')
      }
    }
    const order = reader.getUint8()
    const size = reader.getUint8()
    const alphabet: CodePoint[] = []
    for (let i = 0; i < size; i++) {
      alphabet.push(reader.getUint16())
    }
    const chain = new Chain(order, alphabet)
    const segments: Segment[] = []
    for (let segmentIndex = 0; segmentIndex < chain.segments; segmentIndex++) {
      const length = reader.getUint8()
      if (length > chain.size) {
        throw new Error('Broken model segment')
      }
      const segment: Entry[] = []
      for (let entryIndex = 0; entryIndex < length; entryIndex++) {
        const index = reader.getUint8()
        if (index >= chain.size) {
          throw new Error('Broken model entry')
        }
        const frequency = reader.getUint8()
        if (frequency === 0) {
          throw new Error('Broken model frequency')
        }
        segment.push({ codePoint: chain.alphabet[index], frequency })
      }
      segments.push(segment)
    }
    if (reader.remaining() > 0) {
      throw new Error('Trailing bytes in model data')
    }
    return new TransitionTable(chain, segments)
  }

  constructor(
    readonly chain: Chain,
    readonly segments: readonly Segment[],
  ) {
    if (segments.length !== chain.segments) {
      throw new Error('Model segments do not match the chain')
    }
  }

  get alphabet(): readonly CodePoint[] {
    return this.chain.alphabet
  }

  get size(): number {
    return this.chain.size
  }

  segment(chain: readonly CodePoint[]): Segment {
    return this.segments[this.chain.segmentIndex(chain)]
  }

  /** Letter frequencies summed over all transition segments. */
  letters(letterName: (codePoint: CodePoint) => string): Letter[] {
    const frequencies = new Map<CodePoint, number>(
      this.alphabet.map((codePoint) => [codePoint, 0]),
    )
    for (const segment of this.segments) {
      for (const { codePoint, frequency } of segment) {
        frequencies.set(codePoint, (frequencies.get(codePoint) ?? 0) + frequency)
      }
    }
    return [...frequencies.entries()].map(
      ([codePoint, f]) => new Letter(codePoint, f, letterName(codePoint)),
    )
  }
}
