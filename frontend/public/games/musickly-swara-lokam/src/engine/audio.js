/* ============================================================
   Web Audio Carnatic Synthesis Engine
   - Consistent Tonic (Shruti Sa selector: C to G)
   - Just-intonation swarasthanas + gentle gamaka-inspired vibrato option
   - Optional Tanpura Shruti Drone (Pa – Sa – Sa – Sa)
   - Mridangam-inspired percussion synthesis (Ta, Dhi, Tom, Nam, Rest)
   - Supports swapping in teacher-approved recorded audio URLs via
     SL.AUDIO_REGISTRY[ragaId] or custom uploaded URLs from Admin
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  const SHURTI_FREQS = Object.freeze({
    'C':  261.63,
    'C#': 277.18,
    'D':  293.66,
    'D#': 311.13,
    'E':  329.63,
    'F':  349.23,
    'G':  392.00
  });

  let ctx = null;
  let masterGain = null;
  let droneTimer = null;
  let droneActive = false;
  let seqTimers = [];
  let activeAudioEl = null;

  const settings = {
    shruti: 'C',
    volume: 0.72,
    muted: false,
    sfx: true,
    slowMode: false,
    gamakaHint: true
  };

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = settings.muted ? 0 : settings.volume;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function updateMasterGain() {
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(settings.muted ? 0 : settings.volume, ctx.currentTime, 0.04);
    }
  }

  function getTonic() {
    return SHURTI_FREQS[settings.shruti] || SHURTI_FREQS.C;
  }

  function getSwaraFreq(code) {
    const meta = SL.SWARA_META[code];
    if (!meta) return getTonic();
    return getTonic() * meta.ratio;
  }

  function stopSequence() {
    seqTimers.forEach((t) => clearTimeout(t));
    seqTimers = [];
    if (activeAudioEl) {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
      activeAudioEl = null;
    }
  }

  /**
   * Warm veena/flute-inspired swara tone with soft harmonics & optional subtle pitch curve
   */
  function playSwara(code, duration = 0.52, options = {}) {
    if (settings.muted) return;
    const ac = ensureContext();
    if (!ac) return;

    const now = ac.currentTime;
    const freq = getSwaraFreq(code);
    const vol = options.gain || 0.36;

    // Harmonic blend for warm Indian string/flute timbre
    const osc1 = ac.createOscillator();
    const osc2 = ac.createOscillator();
    const filter = ac.createBiquadFilter();
    const env = ac.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    // Subtle expressive inflection when gamakaHint is enabled
    if (settings.gamakaHint && options.expressive && code !== 'S' && code !== 'P' && code !== 'S2') {
      const lfo = ac.createOscillator();
      const lfoGain = ac.createGain();
      lfo.frequency.setValueAtTime(5.2, now);
      lfoGain.gain.setValueAtTime(freq * 0.011, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);
      lfo.start(now + 0.08);
      lfo.stop(now + duration);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1950, now);
    filter.frequency.exponentialRampToValueAtTime(750, now + duration);

    const osc2Gain = ac.createGain();
    osc2Gain.gain.value = 0.16;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vol, now + 0.035);
    env.gain.exponentialRampToValueAtTime(vol * 0.55, now + duration * 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.04);
    osc2.stop(now + duration + 0.04);
  }

  /**
   * Play a sequence of swara codes with highlight callback
   */
  function playSequence(codes, opts = {}) {
    stopSequence();
    if (!codes || !codes.length) return;
    const baseStep = opts.stepMs || 460;
    const stepMs = settings.slowMode ? Math.round(baseStep * 1.48) : baseStep;
    const noteDur = (stepMs / 1000) * 0.92;

    codes.forEach((code, idx) => {
      const id = setTimeout(() => {
        if (code && code !== '_') {
          playSwara(code, noteDur, { expressive: !!opts.expressive });
        }
        if (typeof opts.onStep === 'function') opts.onStep(idx, code);
      }, idx * stepMs);
      seqTimers.push(id);
    });

    if (typeof opts.onComplete === 'function') {
      const endId = setTimeout(opts.onComplete, codes.length * stepMs + 80);
      seqTimers.push(endId);
    }
  }

  /**
   * Play a raga's verified audio URL if available, else its synthesized Arohanam+Avarohanam
   */
  function playRaga(raga, mode = 'both', onStep = null, onComplete = null) {
    stopSequence();
    if (!raga) return { source: 'none' };

    const customUrl = (SL.AUDIO_REGISTRY && SL.AUDIO_REGISTRY[raga.id]) || null;
    if (customUrl && mode === 'both') {
      try {
        activeAudioEl = new Audio(customUrl);
        activeAudioEl.volume = settings.muted ? 0 : settings.volume;
        activeAudioEl.playbackRate = settings.slowMode ? 0.72 : 1;
        activeAudioEl.onended = () => { if (onComplete) onComplete(); };
        activeAudioEl.play().catch(() => {
          playRagaSynth(raga, mode, onStep, onComplete);
        });
        return { source: 'verified-recording', url: customUrl };
      } catch (e) {
        // Fallback to synth
      }
    }
    return playRagaSynth(raga, mode, onStep, onComplete);
  }

  function playRagaSynth(raga, mode, onStep, onComplete) {
    let notes = [];
    if (mode === 'arohanam') notes = [...raga.arohanam];
    else if (mode === 'avarohanam') notes = [...raga.avarohanam];
    else notes = [...raga.arohanam, ...raga.avarohanam.slice(1)];
    playSequence(notes, { stepMs: 410, expressive: true, onStep, onComplete });
    return { source: 'synthesized' };
  }

  /**
   * Tanpura Shruti Drone (Pa – Sa – Sa – Sa_low)
   */
  function pluckTanpuraString(freq, dur = 3.1, gainVal = 0.085) {
    if (settings.muted || !droneActive) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const oscH = ac.createOscillator();
    const filter = ac.createBiquadFilter();
    const env = ac.createGain();
    osc.type = 'sawtooth';
    oscH.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    oscH.frequency.setValueAtTime(freq * 2, now);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * 2.2, now);
    filter.Q.value = 1.6;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainVal, now + 0.25);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    oscH.connect(filter);
    filter.connect(env);
    env.connect(masterGain);

    osc.start(now);
    oscH.start(now);
    osc.stop(now + dur + 0.05);
    oscH.stop(now + dur + 0.05);
  }

  function startDrone() {
    if (droneActive) return;
    ensureContext();
    droneActive = true;
    const pattern = [0.75, 1.0, 1.0, 0.5]; // Low Pa, Sa, Sa, Low Sa
    let idx = 0;
    const tick = () => {
      if (!droneActive) return;
      pluckTanpuraString(getTonic() * pattern[idx % 4]);
      idx++;
      droneTimer = setTimeout(tick, 1150);
    };
    tick();
  }

  function stopDrone() {
    droneActive = false;
    if (droneTimer) clearTimeout(droneTimer);
    droneTimer = null;
  }

  function toggleDrone() {
    if (droneActive) stopDrone();
    else startDrone();
    return droneActive;
  }

  /**
   * Mridangam-inspired Rhythm Percussion
   * Syllables: 'TA' (accent), 'DHI' (mid), 'TOM' (bass), 'NAM' (bright), 'REST' (silence)
   */
  function playBeat(syllable = 'TA') {
    if (settings.muted || syllable === 'REST' || syllable === '-') return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const env = ac.createGain();

    if (syllable === 'TOM' || syllable === 'THOM') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.22);
      env.gain.setValueAtTime(0.48, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    } else if (syllable === 'TA' || syllable === 'THA') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.09);
      env.gain.setValueAtTime(0.42, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    } else if (syllable === 'NAM') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(560, now);
      osc.frequency.exponentialRampToValueAtTime(380, now + 0.14);
      env.gain.setValueAtTime(0.32, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    } else {
      // DHI
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.14);
      env.gain.setValueAtTime(0.36, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    }

    osc.connect(env);
    env.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  function playRhythmPattern(pattern, opts = {}) {
    stopSequence();
    const baseStep = opts.stepMs || 520;
    const stepMs = settings.slowMode ? Math.round(baseStep * 1.42) : baseStep;

    pattern.forEach((syl, idx) => {
      const id = setTimeout(() => {
        playBeat(syl);
        if (typeof opts.onStep === 'function') opts.onStep(idx, syl);
      }, idx * stepMs);
      seqTimers.push(id);
    });
    if (typeof opts.onComplete === 'function') {
      seqTimers.push(setTimeout(opts.onComplete, pattern.length * stepMs + 80));
    }
  }

  /**
   * UI Sound Effects
   */
  function playSfx(kind) {
    if (settings.muted || !settings.sfx) return;
    if (kind === 'correct') {
      playSequence(['S', 'G3', 'P', 'S2'], { stepMs: 95 });
    } else if (kind === 'wrong') {
      playSequence(['G3', 'R1'], { stepMs: 140 });
    } else if (kind === 'click') {
      playSwara('P', 0.08, { gain: 0.14 });
    } else if (kind === 'unlock') {
      playSequence(['S', 'R2', 'G3', 'P', 'N3', 'S2'], { stepMs: 105 });
    } else if (kind === 'victory') {
      playSequence(['S', 'G3', 'P', 'D2', 'S2'], { stepMs: 150 });
    }
  }

  function configure(partial) {
    Object.assign(settings, partial || {});
    updateMasterGain();
  }

  function getSettings() {
    return { ...settings, droneActive };
  }

  SL.audio = {
    SHURTI_FREQS,
    ensureContext,
    playSwara,
    playSequence,
    playRaga,
    playBeat,
    playRhythmPattern,
    playSfx,
    stopSequence,
    startDrone,
    stopDrone,
    toggleDrone,
    configure,
    getSettings,
    isDroneActive: () => droneActive
  };
})(window.SwaraLokam);
