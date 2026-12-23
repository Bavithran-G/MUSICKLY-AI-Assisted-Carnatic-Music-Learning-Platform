/**
 * Standalone Web Audio Sitar Synthesizer.
 *
 * Models authentic plucked sitar characteristics with zero external audio fetches:
 *  - Mizrab (wire plectrum) bright pluck transient
 *  - Slight sharp attack pitch-bend settling naturally to true pitch
 *  - Jawari bridge nonlinearity (asymmetric waveshaper producing metallic harmonic shimmer)
 *  - Dual-course joda/sympathetic string detuned shimmer
 *  - Tumba (gourd) resonant formant filter bank
 *  - Procedural warm concert-hall convolution reverb
 *  - Clean voice tracking for press/hold/release semantics across all 28 keys
 */

import { midiToFrequency } from '../theory/musicTheory.js';

function createJawariCurve(amount = 0.42, samples = 1024) {
  const curve = new Float32Array(samples);
  for (let i = 0; i < samples; i += 1) {
    const x = (i * 2) / (samples - 1) - 1;
    // Asymmetric bridge buzz: positive half stays open, negative clips softly on the curved jawari bridge
    if (x >= 0) {
      curve[i] = Math.tanh(x * (1 + amount * 1.4));
    } else {
      const buzz = x - amount * 0.45 * x * x;
      curve[i] = Math.tanh(buzz * (1 + amount * 2.1)) * 0.92;
    }
  }
  return curve;
}

/**
 * Build a periodic waveform rich in sitar-like upper harmonics with natural rolloff.
 */
function createSitarPeriodicWave(ctx, harmonicCount = 28) {
  const real = new Float32Array(harmonicCount + 1);
  const imag = new Float32Array(harmonicCount + 1);
  real[0] = 0;
  imag[0] = 0;

  for (let h = 1; h <= harmonicCount; h += 1) {
    // Emphasize bright jawari spectrum with gentle odd/even interplay
    const base = 1 / Math.pow(h, 0.72);
    const bridgeEmphasis = h >= 3 && h <= 14 ? 1.25 : 1.0;
    const oddBoost = h % 2 === 1 ? 1.15 : 0.88;
    const dip = h === 7 || h === 13 ? 0.65 : 1.0;
    imag[h] = base * bridgeEmphasis * oddBoost * dip;
    real[h] = (h % 3 === 0 ? 0.14 : -0.06) * base;
  }

  return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
}

/**
 * Generate a warm procedural impulse response for sitar acoustic space.
 */
function createImpulseResponse(ctx, duration = 2.4, decay = 3.2) {
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const t = i / length;
      const env = Math.pow(1 - t, decay);
      const white = Math.random() * 2 - 1;
      // Gentle low-pass smoothing for silky natural tail
      last = last * 0.55 + white * 0.45;
      data[i] = last * env * (i < ctx.sampleRate * 0.015 ? i / (ctx.sampleRate * 0.015) : 1);
    }
  }
  return buffer;
}

export class SitarEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.reverbNode = null;
    this.reverbGain = null;
    this.dryGain = null;
    this.sitarWave = null;
    this.jawariCurve = null;
    this.noiseBuffer = null;
    this.activeVoices = new Map(); // midi -> Array<voice>
    this.maxPolyphony = 24;
    this.voiceOrder = [];
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }

    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Master output bus with gentle dynamics limiter to keep chords lush & clip-free
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -18;
    this.compressor.knee.value = 20;
    this.compressor.ratio.value = 6;
    this.compressor.attack.value = 0.003;
    this.compressor.release.value = 0.14;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.58;

    // Tumba gourd body resonant bus
    this.dryGain = ctx.createGain();
    this.dryGain.gain.value = 0.84;

    this.reverbNode = ctx.createConvolver();
    this.reverbNode.buffer = createImpulseResponse(ctx, 2.35, 3.0);

    this.reverbGain = ctx.createGain();
    this.reverbGain.gain.value = 0.28;

    const reverbFilter = ctx.createBiquadFilter();
    reverbFilter.type = 'lowpass';
    reverbFilter.frequency.value = 4200;

    this.dryGain.connect(this.compressor);
    this.reverbNode.connect(reverbFilter);
    reverbFilter.connect(this.reverbGain);
    this.reverbGain.connect(this.compressor);

    this.compressor.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);

    // Precompute shared sitar synthesis assets
    this.sitarWave = createSitarPeriodicWave(ctx, 20);
    this.jawariCurve = createJawariCurve(0.14, 1024);

    // Short bright pluck noise buffer (mizrab wire scrape)
    const noiseLen = Math.floor(ctx.sampleRate * 0.08);
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i += 1) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.012));
      nd[i] = (Math.random() * 2 - 1) * env;
    }
    this.noiseBuffer = noiseBuf;

    return ctx;
  }

  /**
   * Unlock AudioContext on first user gesture.
   */
  unlock() {
    this.ensureContext();
  }

  /**
   * Trigger a sitar pluck for the given MIDI note.
   * Returns a voice token or null if audio is unavailable.
   */
  noteOn(midi, velocity = 0.88) {
    const ctx = this.ensureContext();
    if (!ctx) return null;

    const now = ctx.currentTime;
    const freq = midiToFrequency(midi);
    const vel = Math.max(0.25, Math.min(1.0, velocity));

    // Trim oldest voice if polyphony cap reached
    if (this.voiceOrder.length >= this.maxPolyphony) {
      const oldest = this.voiceOrder.shift();
      this._forceStopVoice(oldest, now);
    }

    // Per-voice output envelope
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.32 * vel, now + 0.0045);

    // Natural long shimmering sitar decay (lower strings sustain longer)
    const decayTime = Math.max(1.8, Math.min(5.2, 4.8 - (midi - 36) * 0.042));
    env.gain.exponentialRampToValueAtTime(0.095 * vel, now + 0.24);
    env.gain.exponentialRampToValueAtTime(0.0008, now + decayTime);

    // Jawari curved-bridge waveshaper for signature metallic buzz
    const shaper = ctx.createWaveShaper();
    shaper.curve = this.jawariCurve;
    shaper.oversample = '2x';

    // Dynamic spectral sweep mimicking string energy sliding off the jawari bridge
    // Keep high octaves (up to C#8 ~4435 Hz) bright and resonant without cutting below fundamental
    const nyquistSafeMax = ctx.sampleRate * 0.44;
    const bridgeFilter = ctx.createBiquadFilter();
    bridgeFilter.type = 'lowpass';
    const peakCutoff = Math.min(nyquistSafeMax, Math.max(2200, freq * 14));
    const settleCutoff = Math.min(nyquistSafeMax * 0.88, Math.max(900, freq * 4.2));
    bridgeFilter.frequency.setValueAtTime(peakCutoff, now);
    bridgeFilter.frequency.exponentialRampToValueAtTime(Math.max(freq * 2.2, peakCutoff * 0.58), now + 0.16);
    bridgeFilter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, settleCutoff), now + decayTime * 0.85);
    bridgeFilter.Q.value = 1.1;

    // Gentle Tumba gourd body warmth without resonant clipping
    const bodyLow = ctx.createBiquadFilter();
    bodyLow.type = 'peaking';
    bodyLow.frequency.value = 210;
    bodyLow.Q.value = 1.2;
    bodyLow.gain.value = 1.5;

    const bodyMid = ctx.createBiquadFilter();
    bodyMid.type = 'peaking';
    bodyMid.frequency.value = 920;
    bodyMid.Q.value = 1.4;
    bodyMid.gain.value = 1.8;

    const bodyHigh = ctx.createBiquadFilter();
    bodyHigh.type = 'peaking';
    bodyHigh.frequency.value = 2350;
    bodyHigh.Q.value = 1.4;
    bodyHigh.gain.value = 1.2;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = Math.min(180, freq * 0.65);

    // Main playing string oscillator (baj-tar)
    const oscMain = ctx.createOscillator();
    oscMain.setPeriodicWave(this.sitarWave);
    // Subtle plucked string tension bend settling down cleanly to exact pitch
    oscMain.frequency.setValueAtTime(freq * 1.0085, now);
    oscMain.frequency.exponentialRampToValueAtTime(freq, now + 0.036);

    // Secondary slightly detuned drone/sympathetic course for clean shimmer
    const oscSymp = ctx.createOscillator();
    oscSymp.type = 'triangle';
    oscSymp.frequency.setValueAtTime(freq * 1.0022, now);
    oscSymp.frequency.exponentialRampToValueAtTime(freq * 1.0015, now + 0.055);
    const sympGain = ctx.createGain();
    sympGain.gain.setValueAtTime(0.0001, now);
    sympGain.gain.linearRampToValueAtTime(0.07, now + 0.018);
    sympGain.gain.exponentialRampToValueAtTime(0.0008, now + decayTime * 0.92);

    // Taraf sympathetic octave ring (delicate high shimmer)
    const oscTaraf = ctx.createOscillator();
    oscTaraf.type = 'triangle';
    oscTaraf.frequency.setValueAtTime(freq * 2, now);
    const tarafGain = ctx.createGain();
    tarafGain.gain.setValueAtTime(0.0001, now);
    tarafGain.gain.linearRampToValueAtTime(0.065 * vel, now + 0.032);
    tarafGain.gain.exponentialRampToValueAtTime(0.0006, now + decayTime * 1.05);

    // Subtle metallic mizrab plectrum pluck transient
    const pluckSrc = ctx.createBufferSource();
    pluckSrc.buffer = this.noiseBuffer;
    const pluckFilter = ctx.createBiquadFilter();
    pluckFilter.type = 'bandpass';
    pluckFilter.frequency.value = Math.min(6200, Math.max(1200, freq * 6));
    pluckFilter.Q.value = 1.6;
    const pluckGain = ctx.createGain();
    pluckGain.gain.setValueAtTime(0.09 * vel, now);
    pluckGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    const preShaper = ctx.createGain();
    preShaper.gain.value = 0.45;

    // Wire up signal chain
    oscMain.connect(preShaper);
    oscSymp.connect(sympGain);
    sympGain.connect(preShaper);
    preShaper.connect(shaper);
    oscTaraf.connect(tarafGain);
    tarafGain.connect(bridgeFilter);

    pluckSrc.connect(pluckFilter);
    pluckFilter.connect(pluckGain);
    pluckGain.connect(bridgeFilter);

    shaper.connect(bridgeFilter);
    bridgeFilter.connect(highpass);
    highpass.connect(bodyLow);
    bodyLow.connect(bodyMid);
    bodyMid.connect(bodyHigh);
    bodyHigh.connect(env);

    env.connect(this.dryGain);
    env.connect(this.reverbNode);

    const stopAt = now + decayTime + 0.2;
    oscMain.start(now);
    oscSymp.start(now);
    oscTaraf.start(now);
    pluckSrc.start(now);

    oscMain.stop(stopAt);
    oscSymp.stop(stopAt);
    oscTaraf.stop(stopAt);

    const voice = {
      midi,
      env,
      oscs: [oscMain, oscSymp, oscTaraf],
      stopped: false,
      cleanupTimer: null,
    };

    voice.cleanupTimer = window.setTimeout(() => {
      this._removeVoice(voice);
    }, (decayTime + 0.35) * 1000);

    if (!this.activeVoices.has(midi)) {
      this.activeVoices.set(midi, []);
    }
    this.activeVoices.get(midi).push(voice);
    this.voiceOrder.push(voice);

    return voice;
  }

  /**
   * Release a held key softly while preserving natural sitar resonance tail.
   */
  noteOff(midi) {
    const voices = this.activeVoices.get(midi);
    if (!voices || voices.length === 0 || !this.ctx) return;

    const now = this.ctx.currentTime;
    const voice = voices.shift();
    if (voices.length === 0) {
      this.activeVoices.delete(midi);
    }

    if (voice && !voice.stopped) {
      const releaseTail = 0.68; // Gentle sitar sympathetic ring-out on release
      try {
        // Hold exact real-time gain then decay smoothly with setTargetAtTime (prevents clicks/jumps)
        if (typeof voice.env.gain.cancelAndHoldAtTime === 'function') {
          voice.env.gain.cancelAndHoldAtTime(now);
        } else {
          voice.env.gain.cancelScheduledValues(now);
          voice.env.gain.setValueAtTime(Math.max(0.0008, voice.env.gain.value), now);
        }
        voice.env.gain.setTargetAtTime(0.0004, now, releaseTail / 4.2);
        for (const osc of voice.oscs) {
          osc.stop(now + releaseTail + 0.08);
        }
      } catch {
        // Ignore already-stopped nodes
      }
      window.clearTimeout(voice.cleanupTimer);
      voice.cleanupTimer = window.setTimeout(() => {
        this._removeVoice(voice);
      }, (releaseTail + 0.16) * 1000);
    }
  }

  /**
   * Smoothly silence all ringing notes (e.g., when shifting octaves while holding keys).
   */
  releaseAll() {
    for (const midi of Array.from(this.activeVoices.keys())) {
      while (this.activeVoices.has(midi)) {
        this.noteOff(midi);
      }
    }
  }

  _forceStopVoice(voice, now) {
    if (!voice || voice.stopped) return;
    try {
      if (typeof voice.env.gain.cancelAndHoldAtTime === 'function') {
        voice.env.gain.cancelAndHoldAtTime(now);
      } else {
        voice.env.gain.cancelScheduledValues(now);
        voice.env.gain.setValueAtTime(Math.max(0.0008, voice.env.gain.value), now);
      }
      voice.env.gain.setTargetAtTime(0.0001, now, 0.01);
      for (const osc of voice.oscs) {
        osc.stop(now + 0.06);
      }
    } catch {
      // Ignore already-stopped nodes
    }
    this._removeVoice(voice);
  }

  _removeVoice(voice) {
    if (!voice || voice.stopped) return;
    voice.stopped = true;
    window.clearTimeout(voice.cleanupTimer);

    const list = this.activeVoices.get(voice.midi);
    if (list) {
      const idx = list.indexOf(voice);
      if (idx !== -1) list.splice(idx, 1);
      if (list.length === 0) this.activeVoices.delete(voice.midi);
    }
    const orderIdx = this.voiceOrder.indexOf(voice);
    if (orderIdx !== -1) this.voiceOrder.splice(orderIdx, 1);
  }
}
