/**
 * Reusable standalone Shruti Box / Tambura UI component.
 *
 * Mounts cleanly into any DOM container without interfering with the existing
 * Virtual Sitar Piano or other components.
 *
 * Usage:
 *   import { ShrutiBox } from './src/ui/shrutiBoxComponent.js';
 *   const shruti = new ShrutiBox(document.getElementById('shruti-container'), {
 *     initialNote: 'C',
 *     initialVolume: 0.75,
 *     onTonicChange: (pitchClass, noteName) => { ... },
 *   });
 */

import { CHROMATIC_NOTES, getNoteInfo } from '../theory/notes.js';
import { ShrutiBoxEngine } from '../audio/shrutiBoxEngine.js';

const PLAY_ICON_SVG = `<svg class="sbx-play-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5l9.5 5.5L4 13.5z"/></svg>`;
const STOP_ICON_SVG = `<svg class="sbx-play-icon" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="3" width="10" height="10" rx="1.8"/></svg>`;
const VOLUME_ICON_SVG = `<svg class="sbx-volume-icon" viewBox="0 0 24 24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;

export class ShrutiBox {
  /**
   * @param {HTMLElement} container
   * @param {object} [options]
   * @param {number|string} [options.initialNote='C']
   * @param {number} [options.initialVolume=0.75]
   * @param {boolean} [options.showSampleSelector=true]
   * @param {ShrutiBoxEngine} [options.engine]   Optional injected engine for testing/reuse
   * @param {(pitchClass: number, noteName: string) => void} [options.onTonicChange]
   * @param {(isPlaying: boolean) => void} [options.onPlayStateChange]
   */
  constructor(container, options = {}) {
    if (!container) {
      throw new Error('ShrutiBox requires a valid DOM container element.');
    }

    this.container = container;
    this.options = options;
    this.showSampleSelector = options.showSampleSelector ?? false;
    this.engine = options.engine || new ShrutiBoxEngine({
      initialNote: options.initialNote ?? 'C',
      initialVolume: options.initialVolume ?? 0.75,
    });
    this._ownsEngine = !options.engine;

    this._lastTonic = null;
    this._lastPlaying = null;
    this._noteButtons = new Map();

    this._render();
    this._bindEvents();
    this._unsubscribe = this.engine.onChange((state) => this._syncUI(state));
  }

  _render() {
    this.root = document.createElement('section');
    this.root.className = 'sbx-root';
    this.root.setAttribute('aria-label', 'Shruti Box / Tambura Drone Instrument');

    const noteButtonsHtml = CHROMATIC_NOTES.map((note) => {
      const sharpClass = note.isSharp ? ' is-sharp' : '';
      return `
        <button
          type="button"
          class="sbx-note-btn${sharpClass}"
          data-note="${note.index}"
          aria-pressed="false"
          aria-label="Play ${note.name} Tambura drone"
        >
          <span class="sbx-note-name">${note.name}</span>
        </button>
      `;
    }).join('');

    const footerHtml = this.showSampleSelector && this.engine.samples.length > 1
      ? `
      <footer class="sbx-footer">
        <label class="sbx-sample-wrap">
          <span>Sample</span>
          <select class="sbx-sample-select" data-role="sample-select" aria-label="Select acoustic Tambura sample"></select>
        </label>
      </footer>
      `
      : '';

    this.root.innerHTML = `
      <header class="sbx-header">
        <div class="sbx-title-group">
          <h2 class="sbx-title">Shruti Box</h2>
          <p class="sbx-subtitle">Acoustic Tambura Drone</p>
        </div>
        <div class="sbx-status-badge" data-role="status-badge" aria-live="polite">
          <span class="sbx-status-dot" aria-hidden="true"></span>
          <span data-role="status-text">Ready</span>
        </div>
      </header>

      <div class="sbx-notes-section">
        <div class="sbx-notes-label">
          <span>Select Tonic (Sa)</span>
          <span>12 Notes</span>
        </div>
        <div class="sbx-notes-grid" role="group" aria-label="Tonic note selector">
          ${noteButtonsHtml}
        </div>
      </div>

      <div class="sbx-controls">
        <button type="button" class="sbx-play-btn" data-role="play-btn" aria-pressed="false">
          <span data-role="play-icon">${PLAY_ICON_SVG}</span>
          <span data-role="play-label">Play Drone</span>
        </button>

        <div class="sbx-volume-group">
          ${VOLUME_ICON_SVG}
          <input
            type="range"
            class="sbx-volume-slider"
            data-role="volume-slider"
            min="0"
            max="1"
            step="0.01"
            value="0.75"
            aria-label="Drone volume"
          />
          <span class="sbx-volume-value" data-role="volume-value">75%</span>
        </div>
      </div>

      ${footerHtml}

      <div class="sbx-error-banner" data-role="error-banner" hidden role="alert"></div>
    `;

    this.container.innerHTML = '';
    this.container.appendChild(this.root);

    this.statusTextEl = this.root.querySelector('[data-role="status-text"]');
    this.playBtn = this.root.querySelector('[data-role="play-btn"]');
    this.playIconEl = this.root.querySelector('[data-role="play-icon"]');
    this.playLabelEl = this.root.querySelector('[data-role="play-label"]');
    this.volumeSlider = this.root.querySelector('[data-role="volume-slider"]');
    this.volumeValueEl = this.root.querySelector('[data-role="volume-value"]');
    this.sampleSelect = this.root.querySelector('[data-role="sample-select"]');
    this.sourceCreditEl = this.root.querySelector('[data-role="source-credit"]');
    this.errorBanner = this.root.querySelector('[data-role="error-banner"]');

    for (const btn of this.root.querySelectorAll('.sbx-note-btn')) {
      const idx = Number(btn.dataset.note);
      this._noteButtons.set(idx, btn);
    }

    if (this.sampleSelect) {
      this.sampleSelect.innerHTML = this.engine.samples
        .map((s) => `<option value="${s.id}">${s.label}</option>`)
        .join('');
    }
  }

  _bindEvents() {
    this._onNoteClick = (e) => {
      const btn = e.currentTarget;
      const noteIdx = Number(btn.dataset.note);
      this.engine.setNote(noteIdx, { autoPlay: true });
    };

    for (const btn of this._noteButtons.values()) {
      btn.addEventListener('click', this._onNoteClick);
    }

    this._onPlayClick = () => {
      this.engine.toggle();
    };
    this.playBtn.addEventListener('click', this._onPlayClick);

    this._onVolumeInput = (e) => {
      this.engine.setVolume(Number(e.target.value));
    };
    this.volumeSlider.addEventListener('input', this._onVolumeInput);

    if (this.sampleSelect) {
      this._onSampleChange = (e) => {
        this.engine.setSample(e.target.value);
      };
      this.sampleSelect.addEventListener('change', this._onSampleChange);
    }
  }

  _syncUI(state) {
    this.root.classList.toggle('is-playing', state.isPlaying);
    this.root.classList.toggle('is-loading', state.status === 'loading');
    this.root.classList.toggle('is-error', state.status === 'error');

    // Status text
    if (state.status === 'loading') {
      this.statusTextEl.textContent = 'Loading sample…';
    } else if (state.status === 'error') {
      this.statusTextEl.textContent = 'Audio error';
    } else if (state.isPlaying) {
      this.statusTextEl.textContent = `Playing ${state.noteName}`;
    } else {
      this.statusTextEl.textContent = 'Ready';
    }

    // Note button active state (strictly single selection)
    for (const [idx, btn] of this._noteButtons.entries()) {
      const selected = idx === state.selectedNote;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    }

    // Play / Stop control
    this.playBtn.setAttribute('aria-pressed', state.isPlaying ? 'true' : 'false');
    this.playIconEl.innerHTML = state.isPlaying ? STOP_ICON_SVG : PLAY_ICON_SVG;
    this.playLabelEl.textContent = state.isPlaying ? 'Stop Drone' : 'Play Drone';

    // Volume slider + percentage fill
    const pct = Math.round(state.volume * 100);
    this.volumeSlider.value = String(state.volume);
    this.volumeSlider.style.setProperty('--sbx-vol-pct', `${pct}%`);
    this.volumeValueEl.textContent = `${pct}%`;

    // Sample selector & CC0 credit
    if (this.sampleSelect && this.sampleSelect.value !== state.sampleId) {
      this.sampleSelect.value = state.sampleId;
    }
    const currentSample = state.samples.find((s) => s.id === state.sampleId);
    if (currentSample && this.sourceCreditEl) {
      this.sourceCreditEl.textContent = currentSample.sourceLabel;
    }

    // Error banner
    if (state.status === 'error' && state.errorMessage) {
      this.errorBanner.textContent = state.errorMessage;
      this.errorBanner.hidden = false;
    } else {
      this.errorBanner.hidden = true;
    }

    // External integration callbacks
    if (this._lastTonic !== state.selectedNote) {
      this._lastTonic = state.selectedNote;
      if (typeof this.options.onTonicChange === 'function') {
        this.options.onTonicChange(state.selectedNote, state.noteName);
      }
    }

    if (this._lastPlaying !== state.isPlaying) {
      this._lastPlaying = state.isPlaying;
      if (typeof this.options.onPlayStateChange === 'function') {
        this.options.onPlayStateChange(state.isPlaying);
      }
    }
  }

  /** Programmatic API for host apps & independent testing */
  selectNote(note, options = { autoPlay: false }) {
    return this.engine.setNote(note, options);
  }

  play(note) {
    return this.engine.start(note);
  }

  stop() {
    this.engine.stop();
  }

  setVolume(value) {
    this.engine.setVolume(value);
  }

  getState() {
    return this.engine.getState();
  }

  destroy() {
    if (this._unsubscribe) this._unsubscribe();
    for (const btn of this._noteButtons.values()) {
      btn.removeEventListener('click', this._onNoteClick);
    }
    this.playBtn.removeEventListener('click', this._onPlayClick);
    this.volumeSlider.removeEventListener('input', this._onVolumeInput);
    if (this.sampleSelect) {
      this.sampleSelect.removeEventListener('change', this._onSampleChange);
    }
    if (this._ownsEngine) {
      this.engine.destroy();
    }
    this.root.remove();
  }
}

/**
 * Convenience factory function for quick mounting.
 */
export function createShrutiBox(container, options = {}) {
  return new ShrutiBox(container, options);
}
