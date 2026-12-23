/* ═══════════════════════════════════════════════════════════════
   SwaraSadhana — Audio Engine
   Real-time pitch detection using YIN algorithm + Web Audio API
   ═══════════════════════════════════════════════════════════════ */

window.AudioEngine = (() => {
  'use strict';

  let audioCtx = null;
  let analyser = null;
  let micStream = null;
  let isActive = false;
  let animFrameId = null;
  let onPitchCallback = null;

  // YIN algorithm buffer
  const BUFFER_SIZE = 2048;
  const buffer = new Float32Array(BUFFER_SIZE);

  // ── Init Audio Context ─────────────────────────────────────
  async function init() {
    if (audioCtx) return true;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      return true;
    } catch (e) {
      console.error('AudioContext failed:', e);
      return false;
    }
  }

  // ── Request Microphone ─────────────────────────────────────
  async function startMic(onPitch) {
    if (!await init()) return false;

    // Resume if suspended
    if (audioCtx.state === 'suspended') await audioCtx.resume();

    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        }
      });

      const source = audioCtx.createMediaStreamSource(micStream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = BUFFER_SIZE;
      analyser.smoothingTimeConstant = 0.3;
      source.connect(analyser);

      isActive = true;
      onPitchCallback = onPitch;
      detectPitch();
      return true;
    } catch (e) {
      console.error('Microphone access failed:', e);
      return false;
    }
  }

  // ── Stop Microphone ────────────────────────────────────────
  function stopMic() {
    isActive = false;
    if (animFrameId) { cancelAnimationFrame(animFrameId); animFrameId = null; }
    if (micStream) {
      micStream.getTracks().forEach(t => t.stop());
      micStream = null;
    }
    analyser = null;
  }

  // ── YIN Pitch Detection ────────────────────────────────────
  // Based on: de Cheveigné & Kawahara (2002) "YIN, a fundamental frequency estimator"
  function detectPitch() {
    if (!isActive || !analyser) return;
    analyser.getFloatTimeDomainData(buffer);

    const pitch = yin(buffer, audioCtx.sampleRate);

    if (onPitchCallback) onPitchCallback(pitch);
    animFrameId = requestAnimationFrame(detectPitch);
  }

  function yin(buffer, sampleRate) {
    const halfLen = Math.floor(buffer.length / 2);
    const threshold = 0.15;
    const yinBuffer = new Float32Array(halfLen);

    // Step 1: Autocorrelation (YIN difference function)
    let runningSum = 0;
    yinBuffer[0] = 1;

    for (let tau = 1; tau < halfLen; tau++) {
      yinBuffer[tau] = 0;
      for (let j = 0; j < halfLen; j++) {
        const diff = buffer[j] - buffer[j + tau];
        yinBuffer[tau] += diff * diff;
      }
    }

    // Step 2: Cumulative mean normalized difference
    yinBuffer[0] = 1;
    for (let tau = 1; tau < halfLen; tau++) {
      runningSum += yinBuffer[tau];
      yinBuffer[tau] *= tau / runningSum;
    }

    // Step 3: Absolute threshold — find first minimum below threshold
    let tau = 2;
    while (tau < halfLen) {
      if (yinBuffer[tau] < threshold) {
        while (tau + 1 < halfLen && yinBuffer[tau + 1] < yinBuffer[tau]) {
          tau++;
        }
        // Step 4: Parabolic interpolation for better accuracy
        const betterTau = parabolicInterp(yinBuffer, tau);
        return sampleRate / betterTau;
      }
      tau++;
    }
    return -1; // no pitch found
  }

  function parabolicInterp(array, x) {
    const x0 = x < 1 ? x : x - 1;
    const x2 = x + 1 < array.length ? x + 1 : x;
    if (x0 === x) return (array[x] <= array[x2]) ? x : x2;
    if (x2 === x) return (array[x] <= array[x0]) ? x : x0;
    const s0 = array[x0], s1 = array[x], s2 = array[x2];
    return x + (s2 - s0) / (2 * (2 * s1 - s2 - s0));
  }

  // ── Frequency → Swara Mapping ──────────────────────────────
  function freqToSwara(freq, shruti = 'C') {
    if (freq <= 0) return null;

    const freqMap = window.SWARA_FREQS?.[shruti];
    if (!freqMap) return null;

    // Check multiple octaves
    const octaves = [0.5, 1, 2]; // Mandra, Madhya, Tara

    let closest = null;
    let minCents = Infinity;

    for (const [swaraKey, baseFreq] of Object.entries(freqMap)) {
      for (const oct of octaves) {
        const targetFreq = baseFreq * oct;
        const cents = 1200 * Math.log2(freq / targetFreq);
        const absCents = Math.abs(cents);

        if (absCents < minCents) {
          minCents = absCents;
          closest = {
            swara: swaraKey,
            name: window.SWARA_NAMES?.[swaraKey] || swaraKey,
            freq: targetFreq,
            cents: Math.round(cents),
            accuracy: Math.max(0, 100 - absCents / 50 * 100), // 0–100 score
            octave: oct === 0.5 ? 'mandra' : oct === 1 ? 'madhya' : 'tara',
            inTune: absCents < 20,
            sharp: cents > 20,
            flat: cents < -20,
          };
        }
      }
    }

    return closest;
  }

  // ── Synth Tone Generation ──────────────────────────────────
  function playTone(freq, duration = 0.8, waveType = 'sine') {
    if (!audioCtx) init();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc.type = waveType;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    // Soft envelope
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.4, audioCtx.currentTime + 0.02);
    gainNode.gain.setValueAtTime(0.4, audioCtx.currentTime + duration - 0.1);
    gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + duration);

    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + duration);
  }

  function playSwara(swaraKey, shruti = 'C', duration = 0.8) {
    const freqMap = window.SWARA_FREQS?.[shruti];
    if (!freqMap || !freqMap[swaraKey]) return;
    playTone(freqMap[swaraKey], duration);
  }

  // Play a sequence of swaras
  function playSwaraSequence(swaraKeys, shruti = 'C', bpm = 80) {
    const beatDur = 60 / bpm;
    swaraKeys.forEach((key, i) => {
      setTimeout(() => {
        if (key === 'R') key = 'R2';
        if (key === 'G') key = 'G3';
        if (key === 'M') key = 'M1';
        if (key === 'D') key = 'D2';
        if (key === 'N') key = 'N3';
        const freq = window.SWARA_FREQS?.[shruti]?.[key];
        if (freq) playTone(freq, beatDur * 0.85);
      }, i * beatDur * 1000);
    });
  }

  // Tanpura drone (Sa + Pa)
  let droneOscillators = [];
  function startDrone(shruti = 'C') {
    stopDrone();
    if (!audioCtx) init();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const freqMap = window.SWARA_FREQS?.[shruti];
    if (!freqMap) return;

    const dronePitches = [freqMap.S * 0.5, freqMap.S, freqMap.P, freqMap.S * 2];

    dronePitches.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const panner = audioCtx.createStereoPanner();

      osc.type = idx === 0 ? 'sine' : 'sine';
      osc.frequency.value = freq;
      gain.gain.value = idx === 1 ? 0.2 : idx === 2 ? 0.15 : 0.1;
      panner.pan.value = idx === 0 ? -0.3 : idx === 2 ? 0.3 : 0;

      osc.connect(gain);
      gain.connect(panner);
      panner.connect(audioCtx.destination);
      osc.start();
      droneOscillators.push(osc);
    });
  }

  function stopDrone() {
    droneOscillators.forEach(osc => {
      try { osc.stop(); } catch {}
    });
    droneOscillators = [];
  }

  // Metronome click sound
  function playClick(type = 'normal') {
    if (!audioCtx) init();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.frequency.value = type === 'sam' ? 880 : type === 'wave' ? 440 : 660;
    osc.type = 'square';
    gain.gain.setValueAtTime(type === 'sam' ? 0.5 : 0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.08);
  }

  // ── RMS (Volume) Detection ─────────────────────────────────
  function getRMS() {
    if (!analyser) return 0;
    analyser.getFloatTimeDomainData(buffer);
    let sum = 0;
    for (let i = 0; i < buffer.length; i++) sum += buffer[i] * buffer[i];
    return Math.sqrt(sum / buffer.length);
  }

  // ── Instrument frequency range hints ───────────────────────
  const INSTRUMENT_RANGES = {
    'Voice':    { min: 80,  max: 1200 },
    'Veena':    { min: 120, max: 1500 },
    'Flute':    { min: 250, max: 2500 },
    'Violin':   { min: 190, max: 3000 },
    'Mridangam':{ min: 50,  max: 800  },
  };

  function setInstrument(name) {
    // Could filter pitch detection range based on instrument
    window._instrumentRange = INSTRUMENT_RANGES[name] || INSTRUMENT_RANGES['Voice'];
  }

  return {
    startMic,
    stopMic,
    freqToSwara,
    playTone,
    playSwara,
    playSwaraSequence,
    startDrone,
    stopDrone,
    playClick,
    getRMS,
    setInstrument,
    get isActive() { return isActive; },
    get hasPermission() { return !!micStream; },
  };
})();
