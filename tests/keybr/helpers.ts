import {
  Filter,
  Letter,
  PhoneticModel,
  randomSample,
  speedToTime,
  type KeyStats,
  type KeyStatsMap,
  type Language,
  type RNG,
  type KeybrSettings,
} from '../../src/lib/keybr'

/** Deterministic RNG from keybr's test helpers: cycles 0, 1/n, 2/n, ... */
function FakeRNGStream(length: number): RNG {
  let index = 0
  return () => {
    const value = index / length
    index += 1
    if (index === length) {
      index = 0
    }
    return value
  }
}

const FAKE_LANGUAGE: Language = {
  id: 'en',
  capitalCase: (value) => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase(),
  letterName: (codePoint) => String.fromCodePoint(codePoint).toUpperCase(),
  lowerCase: (value) => value.toLowerCase(),
  includes: (codePoint) => /^[a-z]$/i.test(String.fromCodePoint(codePoint)),
  test: (value) => /^[a-z]*$/i.test(value),
}

export const LETTERS = [
  new Letter(0x0061, 0.1, 'A'),
  new Letter(0x0062, 0.09, 'B'),
  new Letter(0x0063, 0.08, 'C'),
  new Letter(0x0064, 0.07, 'D'),
  new Letter(0x0065, 0.06, 'E'),
  new Letter(0x0066, 0.05, 'F'),
  new Letter(0x0067, 0.04, 'G'),
  new Letter(0x0068, 0.03, 'H'),
  new Letter(0x0069, 0.02, 'I'),
  new Letter(0x006a, 0.01, 'J'),
] as const

/** A phonetic model that returns random words from a fixed list. */
export class FakePhoneticModel extends PhoneticModel {
  readonly rng: RNG

  constructor(
    readonly words: readonly string[] = ['abc', 'def', 'ghi'],
    rng: RNG = FakeRNGStream(words.length),
  ) {
    super(FAKE_LANGUAGE, LETTERS)
    this.rng = rng
  }

  override nextWord(_filter: Filter, rng: RNG = this.rng): string {
    return randomSample(this.words, rng)
  }
}

/** Builds a KeyStatsMap from explicit confidence values, like keybr's fakes. */
export function fakeKeyStatsMap(
  settings: KeybrSettings,
  items: [letter: Letter, confidence: number | null, bestConfidence: number | null][],
): KeyStatsMap {
  const map = new Map<Letter, KeyStats>(
    items.map(([letter, confidence, bestConfidence]) => {
      const timeToType =
        confidence == null ? null : speedToTime(settings.targetSpeed) / confidence
      const bestTimeToType =
        bestConfidence == null ? null : speedToTime(settings.targetSpeed) / bestConfidence
      return [letter, { letter, samples: [], timeToType, bestTimeToType }]
    }),
  )
  return {
    letters: [...map.keys()],
    results: [],
    get: (letter) => map.get(letter)!,
    [Symbol.iterator]: () => map.values(),
  }
}

/** Prints lesson keys like keybr's tests: [F] for focus, !G for forced. */
export function printLessonKeys(lessonKeys: {
  findIncludedKeys(): { letter: Letter; isForced: boolean; isFocused: boolean }[]
}): string {
  return lessonKeys
    .findIncludedKeys()
    .map((key) => {
      let text = `${key.letter}`
      if (key.isForced) text = `!${text}`
      if (key.isFocused) text = `[${text}]`
      return text
    })
    .join('')
}
