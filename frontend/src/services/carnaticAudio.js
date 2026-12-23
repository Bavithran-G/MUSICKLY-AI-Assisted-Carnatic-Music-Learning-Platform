/**
 * Shared Web Audio Carnatic Synthesis Engine for MUSICKLY Academy.
 * Extracted from Swara Lokam's audio engine with singleton AudioContext,
 * selectable tonic, just-intonation ratios, sequence playback, and Tanpura drone.
 * Note: Produces synthesized Web Audio reference tones (not recorded teacher audio).
 */

export const SHRUTI_FREQS = Object.freeze({
  C: 261.63,
  'C#': 277.18,
  D: 293.66,
  'D#': 311.13,
  E: 329.63,
  F: 349.23,
  'F#': 369.99,
  G: 392.0,
  'G#': 415.3,
  A: 440.0,
  'A#': 466.16,
  B: 493.88,
})

export const SWARA_RATIOS = Object.freeze({
  S: 1.0,
  R1: 16 / 15,
  R2: 9 / 8,
  R3: 6 / 5,
  G1: 9 / 8,
  G2: 6 / 5,
  G3: 5 / 4,
  M1: 4 / 3,
  M2: 45 / 32,
  P: 3 / 2,
  D1: 8 / 5,
  D2: 5 / 3,
  D3: 9 / 5,
  N1: 5 / 3,
  N2: 9 / 5,
  N3: 15 / 8,
  'S^': 2.0,
  'Ṡ': 2.0,
})

export const SAPTA_SWARAS = [
  { code: 'S', name: 'Shadjam', short: 'Sa', ratio: 1.0, description: 'The foundational tonic note (Adhara Shadjam).' },
  { code: 'R2', name: 'Rishabham', short: 'Ri', ratio: 9 / 8, description: 'Second swara, adds brightness and movement.' },
  { code: 'G3', name: 'Gāndhāram', short: 'Ga', ratio: 5 / 4, description: 'Third swara, defines major/minor mood.' },
  { code: 'M1', name: 'Madhyamam', short: 'Ma', ratio: 4 / 3, description: 'Fourth swara, creates melodic tension and lift.' },
  { code: 'P', name: 'Panchamam', short: 'Pa', ratio: 3 / 2, description: 'Fifth swara, fixed consonant anchor alongside Sa.' },
  { code: 'D2', name: 'Dhaivatam', short: 'Dha', ratio: 5 / 3, description: 'Sixth swara, leads upward toward Nishādam.' },
  { code: 'N3', name: 'Nishādam', short: 'Ni', ratio: 15 / 8, description: 'Seventh swara, resolves naturally to Tāra Shadjam.' },
]

let ctx = null
let masterGain = null
let droneTimer = null
let droneActive = false
let seqTimers = []
let currentShruti = 'C'

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    masterGain = ctx.createGain()
    masterGain.gain.value = 0.7
    masterGain.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
  return ctx
}

export function setShruti(shruti) {
  if (SHRUTI_FREQS[shruti]) {
    currentShruti = shruti
  }
}

export function getShruti() {
  return currentShruti
}

export function getSwaraFrequency(code) {
  const clean = String(code || 'S').trim()
  const tonic = SHRUTI_FREQS[currentShruti] || SHRUTI_FREQS.C
  const ratio = SWARA_RATIOS[clean] || 1.0
  return tonic * ratio
}

export function playSwara(code, duration = 0.5, { vibrato = true } = {}) {
  const ac = ensureContext()
  if (!ac || !masterGain) return

  const now = ac.currentTime
  const freq = getSwaraFrequency(code)

  const osc = ac.createOscillator()
  const subOsc = ac.createOscillator()
  const gain = ac.createGain()

  osc.type = 'triangle'
  subOsc.type = 'sine'
  osc.frequency.setValueAtTime(freq, now)
  subOsc.frequency.setValueAtTime(freq * 2, now)

  if (vibrato) {
    const lfo = ac.createOscillator()
    const lfoGain = ac.createGain()
    lfo.frequency.value = 5.2
    lfoGain.gain.value = freq * 0.006
    lfo.connect(lfoGain)
    lfoGain.connect(osc.frequency)
    lfo.start(now + 0.08)
    lfo.stop(now + duration)
  }

  const subGain = ac.createGain()
  subGain.gain.value = 0.14

  gain.gain.setValueAtTime(0.001, now)
  gain.gain.exponentialRampToValueAtTime(0.45, now + 0.04)
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

  osc.connect(gain)
  subOsc.connect(subGain)
  subGain.connect(gain)
  gain.connect(masterGain)

  osc.start(now)
  subOsc.start(now)
  osc.stop(now + duration + 0.02)
  subOsc.stop(now + duration + 0.02)
}

export function stopSequence() {
  seqTimers.forEach((id) => clearTimeout(id))
  seqTimers = []
}

export function playSequence(swaras = [], { stepMs = 480, onStep, onDone } = {}) {
  stopSequence()
  if (!swaras.length) return

  swaras.forEach((code, idx) => {
    const t = setTimeout(() => {
      if (onStep) onStep(idx, code)
      playSwara(code, (stepMs / 1000) * 0.9)
    }, idx * stepMs)
    seqTimers.push(t)
  })

  const endTimer = setTimeout(() => {
    if (onDone) onDone()
  }, swaras.length * stepMs)
  seqTimers.push(endTimer)
}

export function startDrone() {
  if (droneActive) return
  const ac = ensureContext()
  if (!ac) return
  droneActive = true

  const pattern = ['P', 'S^', 'S^', 'S']
  let idx = 0
  const tick = () => {
    if (!droneActive) return
    playSwara(pattern[idx % pattern.length], 0.95, { vibrato: false })
    idx += 1
  }
  tick()
  droneTimer = setInterval(tick, 900)
}

export function stopDrone() {
  droneActive = false
  if (droneTimer) {
    clearInterval(droneTimer)
    droneTimer = null
  }
}

export function isDroneActive() {
  return droneActive
}

/**
 * Play a single Tala beat click using the shared singleton AudioContext.
 * Reuses MUSICKLY's existing audio engine without overlapping or duplicating contexts.
 */
export function playTalaBeat(type = 'normal') {
  const ac = ensureContext()
  if (!ac || !masterGain) return

  const now = ac.currentTime
  const osc = ac.createOscillator()
  const gain = ac.createGain()

  osc.type = type === 'sam' ? 'triangle' : 'sine'
  osc.frequency.setValueAtTime(
    type === 'sam' ? 880 : type === 'wave' ? 440 : 660,
    now
  )

  gain.gain.setValueAtTime(type === 'sam' ? 0.45 : 0.25, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085)

  osc.connect(gain)
  gain.connect(masterGain)

  osc.start(now)
  osc.stop(now + 0.09)
}
