/**
 * Carnatic 12-semitone (swarasthana) mapping relative to any selectable tonic (Sa).
 *
 * Interval semitones from Sa:
 *   0  -> Sa   (Shadjam)
 *   1  -> Ri₁  (Shuddha Rishabham)
 *   2  -> Ri₂  (Chatushruti Rishabham)
 *   3  -> Ga₂  (Sadharana Gandharam)
 *   4  -> Ga₃  (Antara Gandharam)
 *   5  -> Ma₁  (Shuddha Madhyamam)
 *   6  -> Ma₂  (Prati Madhyamam)
 *   7  -> Pa   (Panchamam)
 *   8  -> Da₁  (Shuddha Dhaivatam)
 *   9  -> Da₂  (Chatushruti Dhaivatam)
 *   10 -> Ni₂  (Kaisiki Nishadam)
 *   11 -> Ni₃  (Kakali Nishadam)
 */

import { mod12 } from './musicTheory.js';

export const CARNATIC_SWARAS = Object.freeze([
  { base: 'Sa', variant: '',  fullName: 'Shadjam',                label: 'Sa' },
  { base: 'Ri', variant: '1', fullName: 'Shuddha Rishabham',      label: 'Ri₁' },
  { base: 'Ri', variant: '2', fullName: 'Chatushruti Rishabham',  label: 'Ri₂' },
  { base: 'Ga', variant: '2', fullName: 'Sadharana Gandharam',    label: 'Ga₂' },
  { base: 'Ga', variant: '3', fullName: 'Antara Gandharam',       label: 'Ga₃' },
  { base: 'Ma', variant: '1', fullName: 'Shuddha Madhyamam',      label: 'Ma₁' },
  { base: 'Ma', variant: '2', fullName: 'Prati Madhyamam',        label: 'Ma₂' },
  { base: 'Pa', variant: '',  fullName: 'Panchamam',              label: 'Pa' },
  { base: 'Da', variant: '1', fullName: 'Shuddha Dhaivatam',      label: 'Da₁' },
  { base: 'Da', variant: '2', fullName: 'Chatushruti Dhaivatam',  label: 'Da₂' },
  { base: 'Ni', variant: '2', fullName: 'Kaisiki Nishadam',       label: 'Ni₂' },
  { base: 'Ni', variant: '3', fullName: 'Kakali Nishadam',        label: 'Ni₃' },
]);

/**
 * Resolve the Carnatic swara for a given MIDI note and tonic pitch class (0=C .. 11=B).
 */
export function getSwaraForMidi(midiNote, tonicPitchClass = 0) {
  const interval = mod12(midiNote - tonicPitchClass);
  const swara = CARNATIC_SWARAS[interval];
  return {
    interval,
    ...swara,
  };
}

/**
 * Render clean HTML markup for the plain swara text (e.g., "Sa" or "Ri<sub>1</sub>").
 */
export function formatSwaraHTML(swara) {
  return swara.variant ? `${swara.base}<sub>${swara.variant}</sub>` : swara.base;
}
