/**
 * Music theory & 28-key extended piano layout.
 *
 * Core two octaves: offsets 0..23 (C to B, repeated twice).
 * Extended by 2 semitones on each side:
 *   Left  : -2 (A#), -1 (B)
 *   Right : 24 (C),  25 (C#)
 * Total  : 28 keys (16 white keys, 12 black keys).
 */

export const NOTE_NAMES = Object.freeze([
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B',
]);

export const IS_BLACK_SEMITONE = Object.freeze([
  false, // C
  true,  // C#
  false, // D
  true,  // D#
  false, // E
  false, // F
  true,  // F#
  false, // G
  true,  // G#
  false, // A
  true,  // A#
  false, // B
]);

export const KEY_OFFSET_MIN = -2;
export const KEY_OFFSET_MAX = 25;
export const TOTAL_KEYS = KEY_OFFSET_MAX - KEY_OFFSET_MIN + 1; // 28

export const DEFAULT_BASE_OCTAVE = 3; // Core: C3..B4, Extended: A#2..C#5
export const MIN_BASE_OCTAVE = 1;     // Core: C1..B2, Extended: A#0..C#3 (MIDI 22..50)
export const MAX_BASE_OCTAVE = 6;     // Core: C6..B7, Extended: A#5..C#8 (MIDI 82..109)

/**
 * Fine horizontal alignment offset of each black key center relative to the
 * boundary immediately to the right of its preceding white key (in white-key pitch units).
 */
const BLACK_KEY_SHIFT = Object.freeze({
  1: -0.04,  // C# slightly closer to C
  3:  0.04,  // D# slightly closer to E
  6: -0.06,  // F# slightly closer to F
  8:  0.00,  // G# centered between G and A
  10: 0.06,  // A# slightly closer to B
});

export function mod12(n) {
  return ((n % 12) + 12) % 12;
}

/**
 * Convert a key slot offset (-2..25) and baseOctave (1..6) to its MIDI note number.
 * Uses standard MIDI convention where C4 = 60 and C0 = 12.
 */
export function offsetToMidi(offset, baseOctave) {
  return (baseOctave + 1) * 12 + offset;
}

export function midiToFrequency(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToNoteName(midi) {
  const pitchClass = mod12(midi);
  const octave = Math.floor(midi / 12) - 1;
  return `${NOTE_NAMES[pitchClass]}${octave}`;
}

export function getRangeLabel(baseOctave) {
  const lowMidi = offsetToMidi(KEY_OFFSET_MIN, baseOctave);
  const highMidi = offsetToMidi(KEY_OFFSET_MAX, baseOctave);
  return `${midiToNoteName(lowMidi)} – ${midiToNoteName(highMidi)}`;
}

/**
 * Build the static 28-key geometric descriptor array.
 * Coordinates are expressed in normalized white-key pitch units (center-to-center = 1.0).
 *
 * Returns { keys, whiteCount, blackCount, minX, maxX, spanWidth }.
 */
export function buildKeyLayout() {
  const keys = [];
  let whiteIndex = 0;

  // First pass: place all white keys sequentially (indices 0..15).
  for (let offset = KEY_OFFSET_MIN; offset <= KEY_OFFSET_MAX; offset += 1) {
    const pitchClass = mod12(offset);
    const isBlack = IS_BLACK_SEMITONE[pitchClass];
    if (!isBlack) {
      keys.push({
        slotIndex: offset - KEY_OFFSET_MIN, // 0..27
        offset,
        pitchClass,
        noteBase: NOTE_NAMES[pitchClass],
        isBlack: false,
        whiteIndex,
        // Placeholder X, filled after centering below
        xUnit: whiteIndex,
      });
      whiteIndex += 1;
    } else {
      // Preceding white key center is at (whiteIndex - 1),
      // so the boundary right between preceding and following white key is at (whiteIndex - 0.5).
      const shift = BLACK_KEY_SHIFT[pitchClass] ?? 0;
      keys.push({
        slotIndex: offset - KEY_OFFSET_MIN, // 0..27
        offset,
        pitchClass,
        noteBase: NOTE_NAMES[pitchClass],
        isBlack: true,
        whiteIndex: null,
        xUnit: whiteIndex - 0.5 + shift,
      });
    }
  }

  const whiteCount = whiteIndex; // 16
  const blackCount = keys.length - whiteCount; // 12
  const centerX = (whiteCount - 1) / 2;

  for (const k of keys) {
    k.xUnit -= centerX;
  }

  return {
    keys,
    whiteCount,
    blackCount,
    minWhiteCenter: -centerX,
    maxWhiteCenter: centerX,
    spanUnits: whiteCount,
  };
}
