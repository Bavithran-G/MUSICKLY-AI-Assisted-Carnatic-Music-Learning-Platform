/**
 * Sample-based Web Audio Tambura / Shruti Box drone engine.
 *
 * Uses real, CC0-licensed acoustic Tambura recordings (no synthesized tones or
 * piano samples). Features:
 *   - Equal-power dual-voice crossfade looping for click-free, gapless drones.
 *   - Smooth crossfade transitions when switching between the 12 chromatic notes.
 *   - Soft fade-in / fade-out envelopes on play and stop.
 *   - Smooth exponential volume ramping with zero zipper noise.
 *   - Built-in pitch-class auto-detection helper so any sample plays in tune.
 */

import {
  CHROMATIC_NOTES,
  computePlaybackRate,
  getNoteInfo,
  normalizePitchClass,
} from '../theory/notes.js';

export const DEFAULT_SAMPLES = Object.freeze([
  Object.freeze({
    id: 'tanpura-10',
    label: 'Large Acoustic Tanpura (Jawari)',
    url: new URL('../../assets/audio/raw/tanpura_10_cc0.mp3', import.meta.url).href,
    sourceLabel: 'sankalp — Freesound #153262 (CC0)',
    // Automatically detected after decode if null; can be overridden once measured.
    basePitchClass: null,
    baseCentsOffset: 0,
    crossfadeSec: 2.2,
    trimStartSec: 1.0,
    trimEndSec: 1.0,
  }),
]);

/**
 * Finds the sustained active region of an AudioBuffer by scanning short RMS
 * windows so leading/trailing silence is never included in the loop.
 *
 * @param {AudioBuffer} buffer
 * @param {number} [minStartSec=0.4]
 * @param {number} [minEndSec=0.4]
 * @returns {{ startSec: number, endSec: number }}
 */
export function findActiveLoopRegion(buffer, minStartSec = 0.4, minEndSec = 0.4) {
  const sr = buffer.sampleRate;
  const totalSec = buffer.duration;
  const data = buffer.getChannelData(0);
  const windowSize = Math.max(256, Math.floor(sr * 0.1));
  const numWindows = Math.floor(data.length / windowSize);

  if (numWindows < 10 || totalSec < 6) {
    return {
      startSec: Math.min(minStartSec, totalSec * 0.1),
      endSec: Math.max(totalSec - minEndSec, totalSec * 0.9),
    };
  }

  let peakRms = 0;
  const rmsValues = new Float32Array(numWindows);
  for (let w = 0; w < numWindows; w++) {
    let sumSq = 0;
    const offset = w * windowSize;
    for (let i = 0; i < windowSize; i++) {
      const s = data[offset + i];
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / windowSize);
    rmsValues[w] = rms;
    if (rms > peakRms) peakRms = rms;
  }

  const threshold = peakRms * 0.2;
  let firstActive = 0;
  while (firstActive < numWindows - 1 && rmsValues[firstActive] < threshold) {
    firstActive++;
  }
  let lastActive = numWindows - 1;
  while (lastActive > firstActive && rmsValues[lastActive] < threshold) {
    lastActive--;
  }

  const startSec = Math.max(minStartSec, firstActive * 0.1 + 0.25);
  const endSec = Math.min(totalSec - minEndSec, (lastActive + 1) * 0.1 - 0.25);

  if (endSec - startSec < 5) {
    return {
      startSec: Math.min(minStartSec, totalSec * 0.1),
      endSec: Math.max(totalSec - minEndSec, totalSec * 0.9),
    };
  }

  return { startSec, endSec };
}

/**
 * Estimates the fundamental pitch class (0..11) and fine cents offset of a
 * real acoustic Tambura recording using normalized autocorrelation on the
 * sustained center of the buffer.
 *
 * @param {AudioBuffer} buffer
 * @returns {{ frequency: number, pitchClass: number, noteName: string, centsOffset: number, confidence: number }}
 */
export function detectFundamentalPitch(buffer) {
  const sr = buffer.sampleRate;
  const ch0 = buffer.getChannelData(0);
  const ch1 = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : null;

  // Analyze a 1.5-second slice near the center of the recording (downsampled 4x for speed).
  const downsample = 4;
  const effSr = sr / downsample;
  const sliceLen = Math.min(ch0.length, Math.floor(sr * 2.0));
  const startOffset = Math.max(0, Math.floor((ch0.length - sliceLen) * 0.5));
  const n = Math.floor(sliceLen / downsample);
  const mono = new Float32Array(n);

  let mean = 0;
  for (let i = 0; i < n; i++) {
    const idx = startOffset + i * downsample;
    const sample = ch1 ? 0.5 * (ch0[idx] + ch1[idx]) : ch0[idx];
    mono[i] = sample;
    mean += sample;
  }
  mean /= n;
  for (let i = 0; i < n; i++) mono[i] -= mean;

  // Search fundamental range appropriate for Tambura drones: 65 Hz (C2) to 280 Hz (C#4).
  const minLag = Math.max(8, Math.floor(effSr / 280));
  const maxLag = Math.min(Math.floor(n * 0.45), Math.floor(effSr / 65));

  const corr = new Float32Array(maxLag + 1);
  let zeroLag = 0;
  const evalLen = Math.min(n - maxLag, 8192);
  for (let i = 0; i < evalLen; i++) {
    zeroLag += mono[i] * mono[i];
  }
  if (zeroLag < 1e-8) {
    return { frequency: 130.8128, pitchClass: 0, noteName: 'C', centsOffset: 0, confidence: 0 };
  }

  let bestLag = minLag;
  let bestVal = -Infinity;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let sum = 0;
    for (let i = 0; i < evalLen; i++) {
      sum += mono[i] * mono[i + lag];
    }
    const norm = sum / zeroLag;
    corr[lag] = norm;
    if (norm > bestVal) {
      bestVal = norm;
      bestLag = lag;
    }
  }

  // Parabolic interpolation around bestLag for sub-sample frequency precision.
  const prev = corr[bestLag - 1] ?? bestVal;
  const next = corr[bestLag + 1] ?? bestVal;
  const denom = prev - 2 * bestVal + next;
  const refinedLag = Math.abs(denom) > 1e-9
    ? bestLag + 0.5 * (prev - next) / denom
    : bestLag;

  const frequency = effSr / refinedLag;
  const midiFloat = 69 + 12 * Math.log2(frequency / 440);
  const nearestMidi = Math.round(midiFloat);
  const centsOffset = Math.round((midiFloat - nearestMidi) * 100);
  const pitchClass = normalizePitchClass(nearestMidi);
  const noteName = CHROMATIC_NOTES[pitchClass].name;

  return {
    frequency,
    pitchClass,
    noteName,
    centsOffset,
    confidence: Math.max(0, Math.min(1, bestVal)),
  };
}

/**
 * Generates an equal-power fade curve for click-free crossfades.
 * @param {'in'|'out'} direction
 * @param {number} [points=128]
 * @returns {Float32Array}
 */
function createEqualPowerCurve(direction, points = 128) {
  const curve = new Float32Array(points);
  for (let i = 0; i < points; i++) {
    const t = i / (points - 1);
    curve[i] = direction === 'in'
      ? Math.sin(t * Math.PI * 0.5)
      : Math.cos(t * Math.PI * 0.5);
  }
  return curve;
}

const FADE_IN_CURVE = createEqualPowerCurve('in');
const FADE_OUT_CURVE = createEqualPowerCurve('out');

/**
 * Represents one continuously crossfade-looping acoustic Tambura drone voice
 * tuned to a single chromatic tonic.
 */
class DroneLayer {
  /**
   * @param {AudioContext} ctx
   * @param {AudioNode} destination
   * @param {object} params
   * @param {AudioBuffer} params.buffer
   * @param {number} params.playbackRate
   * @param {number} params.startSec
   * @param {number} params.endSec
   * @param {number} params.crossfadeSec
   */
  constructor(ctx, destination, { buffer, playbackRate, startSec, endSec, crossfadeSec }) {
    this.ctx = ctx;
    this.buffer = buffer;
    this.playbackRate = playbackRate;
    this.startSec = startSec;
    this.endSec = endSec;
    this.crossfadeSec = Math.max(0.35, crossfadeSec);

    this.busGain = ctx.createGain();
    this.busGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.busGain.connect(destination);

    this.activeSources = new Set();
    this.timerId = null;
    this.disposed = false;
  }

  /**
   * Begins seamless dual-voice crossfade looping and smoothly fades in.
   * @param {number} [fadeInSec=0.45]
   */
  start(fadeInSec = 0.45) {
    if (this.disposed) return;
    const now = this.ctx.currentTime;

    this.busGain.gain.cancelScheduledValues(now);
    this.busGain.gain.setValueAtTime(0.0001, now);
    this.busGain.gain.setValueCurveAtTime(FADE_IN_CURVE, now, Math.max(0.05, fadeInSec));

    this._scheduleLoopCycle(now);
  }

  /**
   * Smoothly fades out this drone layer and cleans up all scheduled audio nodes.
   * @param {number} [fadeOutSec=0.5]
   */
  stop(fadeOutSec = 0.5) {
    if (this.disposed) return;
    this.disposed = true;

    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }

    const now = this.ctx.currentTime;
    const currentGain = Math.max(0.0001, this.busGain.gain.value);

    this.busGain.gain.cancelScheduledValues(now);
    this.busGain.gain.setValueAtTime(currentGain, now);
    this.busGain.gain.linearRampToValueAtTime(0.0001, now + fadeOutSec);

    const sources = Array.from(this.activeSources);
    this.activeSources.clear();

    setTimeout(() => {
      for (const src of sources) {
        try {
          src.stop();
        } catch {
          // Source may have already finished naturally.
        }
        try {
          src.disconnect();
        } catch {
          // Ignore disconnect errors.
        }
      }
      try {
        this.busGain.disconnect();
      } catch {
        // Ignore disconnect errors.
      }
    }, Math.ceil((fadeOutSec + 0.12) * 1000));
  }

  /**
   * Spawns one acoustic grain covering [startSec, endSec] and schedules the
   * next overlapping grain `crossfadeSec` before this one ends.
   * @param {number} startAtCtxTime
   * @param {boolean} [isContinuation=false]
   */
  _scheduleLoopCycle(startAtCtxTime, isContinuation = false) {
    if (this.disposed) return;

    const bufferDurationSec = this.endSec - this.startSec;
    const realDurationSec = bufferDurationSec / this.playbackRate;
    const xf = Math.min(this.crossfadeSec, realDurationSec * 0.35);
    const stepSec = Math.max(0.25, realDurationSec - xf);

    const src = this.ctx.createBufferSource();
    src.buffer = this.buffer;
    src.playbackRate.setValueAtTime(this.playbackRate, startAtCtxTime);

    const grainGain = this.ctx.createGain();
    if (isContinuation) {
      grainGain.gain.setValueAtTime(0.0001, startAtCtxTime);
      grainGain.gain.setValueCurveAtTime(FADE_IN_CURVE, startAtCtxTime, xf);
    } else {
      grainGain.gain.setValueAtTime(1.0, startAtCtxTime);
    }

    const fadeOutStart = startAtCtxTime + stepSec;
    grainGain.gain.setValueAtTime(1.0, Math.max(startAtCtxTime + (isContinuation ? xf : 0), fadeOutStart - 0.001));
    grainGain.gain.setValueCurveAtTime(FADE_OUT_CURVE, fadeOutStart, xf);

    src.connect(grainGain);
    grainGain.connect(this.busGain);
    this.activeSources.add(src);

    src.onended = () => {
      this.activeSources.delete(src);
      try {
        src.disconnect();
        grainGain.disconnect();
      } catch {
        // Ignore cleanup errors.
      }
    };

    src.start(startAtCtxTime, this.startSec, bufferDurationSec + 0.05);

    const nextCtxTime = startAtCtxTime + stepSec;
    // Wake up slightly early so the next grain is always scheduled sample-accurately.
    const delayMs = Math.max(20, (nextCtxTime - this.ctx.currentTime - 0.25) * 1000);
    this.timerId = setTimeout(() => {
      this._scheduleLoopCycle(nextCtxTime, true);
    }, delayMs);
  }
}

export class ShrutiBoxEngine {
  /**
   * @param {object} [options]
   * @param {Array<object>} [options.samples=DEFAULT_SAMPLES]
   * @param {string} [options.defaultSampleId]
   * @param {number|string} [options.initialNote=0]  0..11 or note name ('C'..'B')
   * @param {number} [options.initialVolume=0.75]    0..1
   * @param {number} [options.switchCrossfadeSec=0.55]
   * @param {number} [options.fadeInSec=0.45]
   * @param {number} [options.fadeOutSec=0.55]
   */
  constructor(options = {}) {
    this.samples = options.samples || DEFAULT_SAMPLES;
    this.currentSampleId = options.defaultSampleId || this.samples[0]?.id || null;
    this.selectedNote = normalizePitchClass(getNoteInfo(options.initialNote ?? 0).index);
    this.volume = Math.max(0, Math.min(1, options.initialVolume ?? 0.75));
    this.switchCrossfadeSec = options.switchCrossfadeSec ?? 0.55;
    this.fadeInSec = options.fadeInSec ?? 0.45;
    this.fadeOutSec = options.fadeOutSec ?? 0.55;

    this.ctx = null;
    this.masterGain = null;
    this.activeLayer = null;
    this.isPlaying = false;
    this.status = 'idle'; // 'idle' | 'loading' | 'ready' | 'error'
    this.errorMessage = null;

    /** @type {Map<string, { buffer: AudioBuffer, loop: { startSec: number, endSec: number }, detected: object, config: object }>} */
    this.sampleCache = new Map();
    /** @type {Map<string, Promise<object>>} */
    this.loadingPromises = new Map();
    /** @type {Set<Function>} */
    this.listeners = new Set();
    this._playToken = 0;
  }

  /**
   * Ensures AudioContext and master gain node exist and are unlocked.
   * @returns {Promise<AudioContext>}
   */
  async _ensureAudioContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        throw new Error('Web Audio API is not supported in this browser.');
      }
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Loads, decodes, analyzes pitch, and finds the optimal loop window for the
   * requested sample ID. Results are cached for instant replay.
   *
   * @param {string} [sampleId=this.currentSampleId]
   * @returns {Promise<object>}
   */
  async loadSample(sampleId = this.currentSampleId) {
    const config = this.samples.find((s) => s.id === sampleId) || this.samples[0];
    if (!config) {
      throw new Error('No Tambura audio samples configured.');
    }

    if (this.sampleCache.has(config.id)) {
      this.status = 'ready';
      this.errorMessage = null;
      return this.sampleCache.get(config.id);
    }

    if (this.loadingPromises.has(config.id)) {
      return this.loadingPromises.get(config.id);
    }

    this.status = 'loading';
    this.errorMessage = null;
    this._emit();

    const promise = (async () => {
      try {
        const ctx = await this._ensureAudioContext();
        const response = await fetch(config.url);
        if (!response.ok) {
          throw new Error(`Failed to load Tambura sample (${response.status}): ${config.url}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        const buffer = await ctx.decodeAudioData(arrayBuffer);
        const loop = findActiveLoopRegion(buffer, config.trimStartSec ?? 0.5, config.trimEndSec ?? 0.5);
        const detected = detectFundamentalPitch(buffer);

        const entry = { buffer, loop, detected, config };
        this.sampleCache.set(config.id, entry);
        this.status = 'ready';
        this.errorMessage = null;
        this._emit();
        return entry;
      } catch (err) {
        this.status = 'error';
        this.errorMessage = err?.message || 'Unable to load Tambura sample.';
        this._emit();
        throw err;
      } finally {
        this.loadingPromises.delete(config.id);
      }
    })();

    this.loadingPromises.set(config.id, promise);
    return promise;
  }

  /**
   * Starts (or switches to) the drone for the given note.
   * @param {number|string} [note=this.selectedNote]
   */
  async start(note = this.selectedNote) {
    const token = ++this._playToken;
    this.selectedNote = getNoteInfo(note).index;
    this.isPlaying = true;
    this._emit();

    try {
      const entry = await this.loadSample(this.currentSampleId);
      if (token !== this._playToken || !this.isPlaying) return;

      const ctx = await this._ensureAudioContext();
      if (token !== this._playToken || !this.isPlaying) return;

      const basePitchClass = entry.config.basePitchClass ?? entry.detected.pitchClass;
      const baseCentsOffset = entry.config.baseCentsOffset ?? entry.detected.centsOffset;
      const playbackRate = computePlaybackRate(this.selectedNote, basePitchClass, baseCentsOffset);

      const previousLayer = this.activeLayer;
      const nextLayer = new DroneLayer(ctx, this.masterGain, {
        buffer: entry.buffer,
        playbackRate,
        startSec: entry.loop.startSec,
        endSec: entry.loop.endSec,
        crossfadeSec: entry.config.crossfadeSec ?? 2.0,
      });

      this.activeLayer = nextLayer;

      if (previousLayer) {
        previousLayer.stop(this.switchCrossfadeSec);
        nextLayer.start(this.switchCrossfadeSec);
      } else {
        nextLayer.start(this.fadeInSec);
      }

      this._emit();
    } catch (err) {
      if (token === this._playToken) {
        this.isPlaying = false;
        this.status = 'error';
        this.errorMessage = err?.message || 'Audio playback failed.';
        this._emit();
      }
    }
  }

  /**
   * Smoothly stops the currently playing drone.
   */
  stop() {
    this._playToken++;
    this.isPlaying = false;
    if (this.activeLayer) {
      const layer = this.activeLayer;
      this.activeLayer = null;
      layer.stop(this.fadeOutSec);
    }
    this._emit();
  }

  /**
   * Toggles playback on/off.
   * @returns {Promise<void>|void}
   */
  toggle() {
    if (this.isPlaying) {
      this.stop();
      return;
    }
    return this.start(this.selectedNote);
  }

  /**
   * Selects a tonic note (0..11 or 'C'..'B'). If playing, smoothly switches
   * the drone to the newly selected tonic; if stopped, immediately starts it
   * when `autoPlay` is true (default true so clicking a note plays its drone).
   *
   * @param {number|string} note
   * @param {object} [options]
   * @param {boolean} [options.autoPlay=true]
   */
  async setNote(note, { autoPlay = true } = {}) {
    const info = getNoteInfo(note);
    const sameNote = info.index === this.selectedNote;
    this.selectedNote = info.index;

    if (autoPlay) {
      if (sameNote && this.isPlaying) {
        return;
      }
      await this.start(info.index);
      return;
    }

    this._emit();
  }

  /**
   * Smoothly updates the master output volume [0..1].
   * @param {number} value
   */
  setVolume(value) {
    const clamped = Math.max(0, Math.min(1, Number(value)));
    if (Number.isNaN(clamped)) return;
    this.volume = clamped;

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.volume, now, 0.03);
    }

    this._emit();
  }

  /**
   * Switches between available CC0 acoustic Tambura samples.
   * @param {string} sampleId
   */
  async setSample(sampleId) {
    const exists = this.samples.some((s) => s.id === sampleId);
    if (!exists || sampleId === this.currentSampleId) return;
    this.currentSampleId = sampleId;
    if (this.isPlaying) {
      await this.start(this.selectedNote);
    } else {
      this._emit();
    }
  }

  /**
   * Subscribes to engine state updates.
   * @param {(state: object) => void} listener
   * @returns {() => void} unsubscribe function
   */
  onChange(listener) {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  /**
   * Returns a snapshot of current engine state for UI binding and testing.
   */
  getState() {
    const noteInfo = getNoteInfo(this.selectedNote);
    const cached = this.sampleCache.get(this.currentSampleId);
    const basePitchClass = cached
      ? (cached.config.basePitchClass ?? cached.detected.pitchClass)
      : null;
    const baseCentsOffset = cached
      ? (cached.config.baseCentsOffset ?? cached.detected.centsOffset)
      : 0;

    return {
      isPlaying: this.isPlaying,
      selectedNote: noteInfo.index,
      noteName: noteInfo.name,
      kattai: noteInfo.kattai,
      volume: this.volume,
      sampleId: this.currentSampleId,
      samples: this.samples.map((s) => ({
        id: s.id,
        label: s.label,
        sourceLabel: s.sourceLabel,
      })),
      status: this.status,
      errorMessage: this.errorMessage,
      detectedBasePitch: cached ? cached.detected : null,
      loopRegion: cached ? cached.loop : null,
      playbackRate: cached
        ? computePlaybackRate(this.selectedNote, basePitchClass, baseCentsOffset)
        : null,
    };
  }

  /**
   * Stops playback, releases all audio nodes, and closes the AudioContext.
   */
  async destroy() {
    this.stop();
    this.listeners.clear();
    if (this.ctx) {
      try {
        await this.ctx.close();
      } catch {
        // Ignore close errors.
      }
      this.ctx = null;
      this.masterGain = null;
    }
  }

  _emit() {
    const snapshot = this.getState();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }
}
