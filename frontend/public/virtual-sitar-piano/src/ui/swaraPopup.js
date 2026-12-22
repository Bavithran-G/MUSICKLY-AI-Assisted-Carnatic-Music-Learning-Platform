/**
 * Plain, clean Carnatic Swara Popup.
 *
 * Behavior:
 *  - Appears instantaneously when a key is pressed (opacity -> 1, transition: none).
 *  - Remains steadily visible while the key is held down.
 *  - Smoothly fades into the pure dark background upon release.
 *  - Handles simultaneous key presses by showing all active swaras ordered by pitch.
 *  - Strictly plain typography: no boxes, panels, borders, glow, or decorative effects.
 */

import { formatSwaraHTML, getSwaraForMidi } from '../theory/carnaticSwara.js';

const FADE_DURATION_MS = 860;

export class SwaraPopup {
  constructor(containerEl, initialTonic = 0) {
    this.container = containerEl;
    this.tonicPitchClass = initialTonic;
    // midi -> { el, midi, active, fadeTimer }
    this.entries = new Map();
  }

  setTonic(tonicPitchClass) {
    this.tonicPitchClass = tonicPitchClass;
    // Immediately refresh displayed labels for any currently held or fading swaras
    for (const entry of this.entries.values()) {
      const swara = getSwaraForMidi(entry.midi, this.tonicPitchClass);
      entry.el.innerHTML = formatSwaraHTML(swara);
      entry.el.dataset.swara = swara.label;
    }
  }

  show(midi) {
    const swara = getSwaraForMidi(midi, this.tonicPitchClass);
    let entry = this.entries.get(midi);

    if (entry) {
      window.clearTimeout(entry.fadeTimer);
      entry.fadeTimer = null;
      entry.active = true;
      entry.el.innerHTML = formatSwaraHTML(swara);
      entry.el.dataset.swara = swara.label;
      // Snap back instantly to full visibility
      entry.el.classList.add('is-active');
      return swara;
    }

    const el = document.createElement('span');
    el.className = 'swara-item is-active';
    el.innerHTML = formatSwaraHTML(swara);
    el.dataset.midi = String(midi);
    el.dataset.swara = swara.label;

    entry = { el, midi, active: true, fadeTimer: null };
    this.entries.set(midi, entry);
    this._insertSorted(el, midi);

    return swara;
  }

  release(midi) {
    const entry = this.entries.get(midi);
    if (!entry) return;

    entry.active = false;
    // Commit current opacity=1 paint before removing .is-active so even very fast taps fade smoothly
    window.requestAnimationFrame(() => {
      if (entry.active) return;
      void entry.el.offsetWidth;
      entry.el.classList.remove('is-active');
    });

    window.clearTimeout(entry.fadeTimer);
    entry.fadeTimer = window.setTimeout(() => {
      if (entry.active) return;
      if (entry.el.parentNode === this.container) {
        this.container.removeChild(entry.el);
      }
      this.entries.delete(midi);
    }, FADE_DURATION_MS);
  }

  releaseAll() {
    for (const midi of Array.from(this.entries.keys())) {
      this.release(midi);
    }
  }

  getActiveSwaras() {
    return Array.from(this.entries.values())
      .filter((e) => e.active)
      .sort((a, b) => a.midi - b.midi)
      .map((e) => ({
        midi: e.midi,
        label: e.el.dataset.swara,
      }));
  }

  _insertSorted(el, midi) {
    const children = Array.from(this.container.children);
    for (const child of children) {
      const childMidi = Number(child.dataset.midi);
      if (midi < childMidi) {
        this.container.insertBefore(el, child);
        return;
      }
    }
    this.container.appendChild(el);
  }
}
