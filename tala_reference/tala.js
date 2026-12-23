/* ═══════════════════════════════════════════════════════════════
   SwaraSadhana — Tala Engine
   Beat tracking, click sounds, tala patterns
   ═══════════════════════════════════════════════════════════════ */

window.TalaEngine = (() => {
  'use strict';

  // ── Tala Definitions ───────────────────────────────────────
  const TALAS = {
    'Adi': {
      name: 'Adi Tala',
      nameTamil: 'ஆதி தாளம்',
      beats: 8,
      pattern: [
        { type: 'sam',    label: '𝟏', description: 'Clap (Sam)'     },
        { type: 'normal', label: '2',  description: 'Finger count'   },
        { type: 'normal', label: '3',  description: 'Finger count'   },
        { type: 'normal', label: '4',  description: 'Finger count'   },
        { type: 'wave',   label: 'ω',  description: 'Wave (Khali)'   },
        { type: 'normal', label: '6',  description: 'Finger count'   },
        { type: 'wave',   label: 'ω',  description: 'Wave (Khali)'   },
        { type: 'normal', label: '8',  description: 'Finger count'   },
      ],
      description: '8-beat tala (4+2+2). Most common in Carnatic music.',
    },
    'Rupaka': {
      name: 'Rupaka Tala',
      nameTamil: 'ரூபக தாளம்',
      beats: 6,
      pattern: [
        { type: 'wave',   label: 'ω',  description: 'Wave (Khali)'  },
        { type: 'normal', label: 'X',  description: 'Clap'          },
        { type: 'sam',    label: '𝟏', description: 'Sam (Clap)'    },
        { type: 'normal', label: '2',  description: 'Finger count'  },
        { type: 'normal', label: '3',  description: 'Finger count'  },
        { type: 'normal', label: '4',  description: 'Finger count'  },
      ],
      description: '6-beat tala (2+4). Common in geethams and kritis.',
    },
    'Misra Chapu': {
      name: 'Misra Chapu',
      nameTamil: 'மிஸ்ர சாபு',
      beats: 7,
      pattern: [
        { type: 'sam',    label: '𝟏', description: 'Sam (Clap)'   },
        { type: 'normal', label: '2',  description: 'Count'         },
        { type: 'normal', label: '3',  description: 'Count'         },
        { type: 'wave',   label: 'ω',  description: 'Wave'          },
        { type: 'normal', label: '5',  description: 'Count'         },
        { type: 'wave',   label: 'ω',  description: 'Wave'          },
        { type: 'normal', label: '7',  description: 'Count'         },
      ],
      description: '7-beat tala (3+2+2). Used in popular kritis and folk music.',
    },
    'Khanda Chapu': {
      name: 'Khanda Chapu',
      nameTamil: 'கண்ட சாபு',
      beats: 5,
      pattern: [
        { type: 'sam',    label: '𝟏', description: 'Sam (Clap)'  },
        { type: 'normal', label: '2',  description: 'Count'        },
        { type: 'wave',   label: 'ω',  description: 'Wave'         },
        { type: 'normal', label: '4',  description: 'Count'        },
        { type: 'normal', label: '5',  description: 'Count'        },
      ],
      description: '5-beat tala (2+3). Energetic and lively.',
    },
    'Dhruva': {
      name: 'Dhruva Tala',
      nameTamil: 'த்ருவ தாளம்',
      beats: 14,
      pattern: Array.from({length: 14}, (_, i) => ({
        type: i === 0 ? 'sam' : [4,5,8,9].includes(i) ? 'wave' : 'normal',
        label: i === 0 ? '𝟏' : [4,5,8,9].includes(i) ? 'ω' : String(i+1),
        description: i === 0 ? 'Sam' : [4,5,8,9].includes(i) ? 'Wave' : 'Count',
      })),
      description: '14-beat tala (4+2+4+4). One of the Sapta Talas.',
    },
    'Eka': {
      name: 'Eka Tala',
      nameTamil: 'ஏக தாளம்',
      beats: 4,
      pattern: [
        { type: 'sam',    label: '𝟏', description: 'Sam (Clap)'  },
        { type: 'normal', label: '2',  description: 'Count'        },
        { type: 'normal', label: '3',  description: 'Count'        },
        { type: 'normal', label: '4',  description: 'Count'        },
      ],
      description: '4-beat tala. Simple and foundational.',
    },
  };

  // ── Engine State ───────────────────────────────────────────
  let currentTala = 'Adi';
  let bpm = 80;
  let currentBeat = 0;
  let isRunning = false;
  let intervalId = null;
  let onBeatCallback = null;

  // Accuracy tracking
  let tapTimes = [];
  let expectedTimes = [];
  let sessionStart = null;
  let sessionAccuracies = [];

  // ── Start / Stop ───────────────────────────────────────────
  function start(talaName, tempo, onBeat) {
    stop();
    currentTala = talaName || 'Adi';
    bpm = tempo || 80;
    currentBeat = 0;
    onBeatCallback = onBeat;
    isRunning = true;
    sessionStart = Date.now();
    tapTimes = [];
    expectedTimes = [];
    sessionAccuracies = [];

    tick(); // immediate first beat
    intervalId = setInterval(tick, 60000 / bpm);
  }

  function stop() {
    isRunning = false;
    if (intervalId) { clearInterval(intervalId); intervalId = null; }
  }

  function tick() {
    if (!isRunning) return;
    const tala = TALAS[currentTala];
    if (!tala) return;

    const beat = tala.pattern[currentBeat];
    const expectedTime = Date.now();
    expectedTimes.push(expectedTime);

    // Play click sound
    AudioEngine.playClick(beat.type);

    if (onBeatCallback) onBeatCallback(currentBeat, beat, tala);

    currentBeat = (currentBeat + 1) % tala.beats;
  }

  // ── Tap Accuracy ───────────────────────────────────────────
  function recordTap() {
    if (!isRunning) return;
    const tapTime = Date.now();
    tapTimes.push(tapTime);

    // Find closest expected beat time
    if (expectedTimes.length === 0) return 0;
    const beatInterval = 60000 / bpm;
    const lastExpected = expectedTimes[expectedTimes.length - 1];
    const diff = Math.abs(tapTime - lastExpected);
    const accuracy = Math.max(0, 100 - (diff / (beatInterval / 2)) * 100);
    sessionAccuracies.push(accuracy);
    return accuracy;
  }

  function getSessionAccuracy() {
    if (sessionAccuracies.length === 0) return 0;
    return Math.round(sessionAccuracies.reduce((a, b) => a + b) / sessionAccuracies.length);
  }

  // ── BPM Control ────────────────────────────────────────────
  function setBPM(newBpm) {
    bpm = Math.max(30, Math.min(240, newBpm));
    if (isRunning) {
      clearInterval(intervalId);
      intervalId = setInterval(tick, 60000 / bpm);
    }
    return bpm;
  }

  function nudgeBPM(delta) { return setBPM(bpm + delta); }

  // ── Helpers ────────────────────────────────────────────────
  function getTalas() { return TALAS; }
  function getTalaList() { return Object.keys(TALAS); }
  function getTala(name) { return TALAS[name] || TALAS['Adi']; }
  function getCurrentBeat() { return currentBeat; }
  function getBPM() { return bpm; }

  return {
    start, stop,
    setBPM, nudgeBPM, getBPM,
    recordTap, getSessionAccuracy,
    getTalas, getTalaList, getTala, getCurrentBeat,
    get isRunning() { return isRunning; },
  };
})();
