/**
 * Application bootstrap for the standalone 3D Virtual Sitar Piano.
 */

import {
  DEFAULT_BASE_OCTAVE,
  KEY_OFFSET_MIN,
  MAX_BASE_OCTAVE,
  MIN_BASE_OCTAVE,
  TOTAL_KEYS,
  getRangeLabel,
  offsetToMidi,
} from './theory/musicTheory.js';
import { SitarEngine } from './audio/sitarEngine.js';
import { PianoScene } from './scene/pianoScene.js';
import { InputController } from './input/inputController.js';
import { SwaraPopup } from './ui/swaraPopup.js';

function showNotice(message) {
  const el = document.getElementById('status-notice');
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
}

function init() {
  const container = document.getElementById('canvas-container');
  const swaraContainer = document.getElementById('swara-popup');
  const tonicSelect = document.getElementById('tonic-select');
  const octaveReadout = document.getElementById('octave-readout');

  let baseOctave = DEFAULT_BASE_OCTAVE;
  let tonicPitchClass = Number(tonicSelect.value) || 0;

  // Map currently depressed key slots to the exact MIDI note triggered on noteOn
  // so octave shifts cleanly release the exact note that was started.
  const activeSlotMidi = new Map();

  let pianoScene;
  try {
    pianoScene = new PianoScene(container);
  } catch (err) {
    console.error('Failed to initialize 3D renderer:', err);
    showNotice('WebGL is required to display the 3D Virtual Sitar Piano.');
    return;
  }

  const sitar = new SitarEngine();
  const swaraPopup = new SwaraPopup(swaraContainer, tonicPitchClass);

  const syncOctaveUI = ({ keepDragX = false } = {}) => {
    octaveReadout.textContent = getRangeLabel(baseOctave);
    pianoScene.setOctaveButtonState('prev', { disabled: baseOctave <= MIN_BASE_OCTAVE });
    pianoScene.setOctaveButtonState('next', { disabled: baseOctave >= MAX_BASE_OCTAVE });
    if (!keepDragX) {
      pianoScene.setOctaveScrollbar(baseOctave);
    } else if (pianoScene.scrollbar) {
      pianoScene.scrollbar.baseOctave = baseOctave;
      pianoScene.scrollbar._syncVisuals();
    }
  };

  const handleKeyDown = (slotIndex, velocity = 0.9) => {
    if (slotIndex < 0 || slotIndex >= TOTAL_KEYS) return;
    const offset = KEY_OFFSET_MIN + slotIndex;
    const midi = offsetToMidi(offset, baseOctave);

    activeSlotMidi.set(slotIndex, midi);
    pianoScene.setKeyPressed(slotIndex, true);
    sitar.noteOn(midi, velocity);
    swaraPopup.show(midi);

    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        { type: 'VSP_NOTE_ON', midi, slotIndex, baseOctave, tonicPitchClass },
        '*'
      );
    }
  };

  const handleKeyUp = (slotIndex) => {
    const midi = activeSlotMidi.get(slotIndex);
    activeSlotMidi.delete(slotIndex);
    pianoScene.setKeyPressed(slotIndex, false);
    if (typeof midi === 'number') {
      sitar.noteOff(midi);
      swaraPopup.release(midi);
    }
  };

  const handleOctaveSet = (targetOctave, options = {}) => {
    const clamped = Math.max(MIN_BASE_OCTAVE, Math.min(MAX_BASE_OCTAVE, targetOctave));
    if (clamped === baseOctave) {
      syncOctaveUI(options);
      return;
    }

    const direction = clamped > baseOctave ? 'next' : 'prev';

    // Keep active scrollbar drag uninterrupted while releasing any held keys cleanly
    if (options.keepDragX) {
      for (const [slotIndex, midi] of activeSlotMidi.entries()) {
        pianoScene.setKeyPressed(slotIndex, false);
        sitar.noteOff(midi);
        swaraPopup.release(midi);
      }
      activeSlotMidi.clear();
    } else {
      input.releaseAllInputs();
      for (const [slotIndex, midi] of activeSlotMidi.entries()) {
        pianoScene.setKeyPressed(slotIndex, false);
        sitar.noteOff(midi);
        swaraPopup.release(midi);
      }
      activeSlotMidi.clear();
    }

    baseOctave = clamped;
    if (!options.keepDragX) {
      pianoScene.pulseOctaveShift(direction);
    }
    syncOctaveUI(options);
  };

  const handleOctaveShift = (direction) => {
    const delta = direction === 'prev' ? -1 : 1;
    const nextOctave = Math.max(MIN_BASE_OCTAVE, Math.min(MAX_BASE_OCTAVE, baseOctave + delta));
    if (nextOctave === baseOctave) {
      pianoScene.pulseOctaveShift(direction);
      return;
    }
    handleOctaveSet(nextOctave);
  };

  const input = new InputController({
    pianoScene,
    onKeyDown: handleKeyDown,
    onKeyUp: handleKeyUp,
    onOctaveShift: handleOctaveShift,
    onOctaveSet: handleOctaveSet,
    onFirstGesture: () => sitar.unlock(),
  });

  tonicSelect.addEventListener('change', (e) => {
    tonicPitchClass = Number(e.target.value) || 0;
    swaraPopup.setTonic(tonicPitchClass);
    e.target.blur();
  });

  syncOctaveUI();

  // Expose lightweight runtime inspection API for testing & diagnostics
  window.__virtualSitarPiano = {
    getState: () => ({
      totalKeys: TOTAL_KEYS,
      baseOctave,
      tonicPitchClass,
      rangeLabel: getRangeLabel(baseOctave),
      activeSwaras: swaraPopup.getActiveSwaras(),
      activeSlots: Array.from(activeSlotMidi.entries()),
    }),
    sitar,
    playMidi: (midi, durationMs = 450, velocity = 0.85) => {
      sitar.unlock();
      sitar.noteOn(midi, velocity);
      setTimeout(() => sitar.noteOff(midi), durationMs);
    },
    playMidiVisual: (midi, durationMs = 450, velocity = 0.85) => {
      sitar.unlock();
      let targetMidi = midi;
      const minMidi = offsetToMidi(KEY_OFFSET_MIN, baseOctave);
      const maxMidi = offsetToMidi(KEY_OFFSET_MIN + TOTAL_KEYS - 1, baseOctave);
      while (targetMidi < minMidi && targetMidi + 12 <= maxMidi) targetMidi += 12;
      while (targetMidi > maxMidi && targetMidi - 12 >= minMidi) targetMidi -= 12;
      const slotIndex = targetMidi - minMidi;
      const inRange = slotIndex >= 0 && slotIndex < TOTAL_KEYS;

      if (inRange) {
        pianoScene.setKeyPressed(slotIndex, true);
        swaraPopup.show(targetMidi);
      }
      sitar.noteOn(targetMidi, velocity);
      setTimeout(() => {
        if (inRange) {
          pianoScene.setKeyPressed(slotIndex, false);
          swaraPopup.release(targetMidi);
        }
        sitar.noteOff(targetMidi);
      }, durationMs);
    },
    pressSlot: handleKeyDown,
    releaseSlot: handleKeyUp,
    shiftOctave: handleOctaveShift,
    setTonic: (pc) => {
      const normalized = ((pc % 12) + 12) % 12;
      tonicPitchClass = normalized;
      tonicSelect.value = String(normalized);
      swaraPopup.setTonic(normalized);
    },
    releaseAll: () => input.releaseAllInputs(),
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
