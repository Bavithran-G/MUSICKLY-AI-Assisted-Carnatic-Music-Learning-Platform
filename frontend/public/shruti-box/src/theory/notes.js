/**
 * Chromatic note definitions and tuning utilities for the Shruti Box / Tambura.
 *
 * Uses standard 12-tone equal temperament (A4 = 440 Hz) anchored to the
 * 12 chromatic pitch classes: C, C#, D, D#, E, F, F#, G, G#, A, A#, B.
 */

export const CHROMATIC_NOTES = Object.freeze([
  Object.freeze({ index: 0,  name: 'C',  kattai: '1 Kattai',   isSharp: false, freq3: 130.8128 }),
  Object.freeze({ index: 1,  name: 'C#', kattai: '1½ Kattai',  isSharp: true,  freq3: 138.5913 }),
  Object.freeze({ index: 2,  name: 'D',  kattai: '2 Kattai',   isSharp: false, freq3: 146.8324 }),
  Object.freeze({ index: 3,  name: 'D#', kattai: '2½ Kattai',  isSharp: true,  freq3: 155.5635 }),
  Object.freeze({ index: 4,  name: 'E',  kattai: '3 Kattai',   isSharp: false, freq3: 164.8138 }),
  Object.freeze({ index: 5,  name: 'F',  kattai: '4 Kattai',   isSharp: false, freq3: 174.6141 }),
  Object.freeze({ index: 6,  name: 'F#', kattai: '4½ Kattai',  isSharp: true,  freq3: 184.9972 }),
  Object.freeze({ index: 7,  name: 'G',  kattai: '5 Kattai',   isSharp: false, freq3: 195.9977 }),
  Object.freeze({ index: 8,  name: 'G#', kattai: '5½ Kattai',  isSharp: true,  freq3: 207.6523 }),
  Object.freeze({ index: 9,  name: 'A',  kattai: '6 Kattai',   isSharp: false, freq3: 220.0000 }),
  Object.freeze({ index: 10, name: 'A#', kattai: '6½ Kattai',  isSharp: true,  freq3: 233.0819 }),
  Object.freeze({ index: 11, name: 'B',  kattai: '7 Kattai',   isSharp: false, freq3: 246.9417 }),
]);

/**
 * Normalizes any integer pitch class to the range [0, 11].
 * @param {number} pitchClass
 * @returns {number}
 */
export function normalizePitchClass(pitchClass) {
  const n = Math.round(Number(pitchClass) || 0);
  return ((n % 12) + 12) % 12;
}

/**
 * Looks up a note object by pitch class index (0 = C ... 11 = B) or note name.
 * @param {number|string} note
 * @returns {Readonly<{index: number, name: string, kattai: string, isSharp: boolean, freq3: number}>}
 */
export function getNoteInfo(note) {
  if (typeof note === 'string') {
    const normalized = note.trim().toUpperCase().replace('♯', '#');
    const enharmonic = {
      DB: 'C#',
      EB: 'D#',
      GB: 'F#',
      AB: 'G#',
      BB: 'A#',
    };
    const target = enharmonic[normalized] || normalized;
    const found = CHROMATIC_NOTES.find((n) => n.name === target);
    if (found) return found;
  }
  return CHROMATIC_NOTES[normalizePitchClass(note)];
}

/**
 * Computes the playbackRate multiplier needed to shift a sample recorded at
 * `baseMidi` (with optional `baseCentsOffset` tuning correction) to the
 * target pitch class index, choosing the octave closest to `1.0` so the
 * acoustic Tambura timbre stays maximally natural and warm.
 *
 * @param {number} targetPitchClass  0..11 (C..B)
 * @param {number} basePitchClass    0..11 pitch class of the recorded sample
 * @param {number} [baseCentsOffset=0] fine-tuning offset of the recording in cents
 * @returns {number} playbackRate multiplier
 */
export function computePlaybackRate(targetPitchClass, basePitchClass, baseCentsOffset = 0) {
  const target = normalizePitchClass(targetPitchClass);
  const base = normalizePitchClass(basePitchClass);

  // Choose the shortest signed semitone distance in [-6, +5] so we never
  // stretch the acoustic recording too far in either direction.
  let semitones = target - base;
  if (semitones > 5) semitones -= 12;
  if (semitones < -6) semitones += 12;

  const totalCents = semitones * 100 - baseCentsOffset;
  return Math.pow(2, totalCents / 1200);
}
