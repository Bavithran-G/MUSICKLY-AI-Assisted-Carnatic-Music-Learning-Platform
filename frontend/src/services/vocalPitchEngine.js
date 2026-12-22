/**
 * Shared YIN Pitch Detection, Carnatic Swara Mapping & Recording Analysis Engine
 * Used by Vocal Studio for both Live Microphone Practice and Complete Recording Analysis.
 */

export const SWARA_LABELS_12 = [
  'S',
  'R1',
  'R2',
  'G2',
  'G3',
  'M1',
  'M2',
  'P',
  'D1',
  'D2',
  'N2',
  'N3',
]

export const SWARA_FULL_NAMES = [
  'Shadjam (Sa)',
  'Shuddha Rishabham (Ri1)',
  'Chatushruti Rishabham (Ri2)',
  'Sādhārana Gāndhāram (Ga2)',
  'Antara Gāndhāram (Ga3)',
  'Shuddha Madhyamam (Ma1)',
  'Prati Madhyamam (Ma2)',
  'Panchamam (Pa)',
  'Shuddha Dhaivatam (Dha1)',
  'Chatushruti Dhaivatam (Dha2)',
  'Kaisiki Nishādam (Ni2)',
  'Kākali Nishādam (Ni3)',
]

/**
 * YIN fundamental-frequency detector with RMS noise gate and parabolic interpolation.
 */
export function detectPitchYIN(
  buffer,
  sampleRate,
  { minFreq = 75, maxFreq = 880, threshold = 0.16, rmsGate = 0.01 } = {}
) {
  const n = buffer.length
  let rms = 0
  for (let i = 0; i < n; i++) rms += buffer[i] * buffer[i]
  rms = Math.sqrt(rms / n)
  if (rms < rmsGate) return null

  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq))
  const maxTau = Math.min(Math.floor(n / 2), Math.floor(sampleRate / minFreq))
  if (maxTau <= minTau) return null

  const diff = new Float32Array(maxTau + 1)
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0
    for (let i = 0; i < maxTau; i++) {
      const d = buffer[i] - buffer[i + tau]
      sum += d * d
    }
    diff[tau] = sum
  }

  const cmndf = new Float32Array(maxTau + 1)
  cmndf[0] = 1
  let runningSum = 0
  for (let tau = 1; tau <= maxTau; tau++) {
    runningSum += diff[tau]
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1
  }

  let tauEstimate = -1
  for (let tau = minTau; tau <= maxTau; tau++) {
    if (cmndf[tau] < threshold) {
      while (tau + 1 <= maxTau && cmndf[tau + 1] < cmndf[tau]) {
        tau++
      }
      tauEstimate = tau
      break
    }
  }

  if (tauEstimate === -1) return null

  let betterTau = tauEstimate
  if (tauEstimate > minTau && tauEstimate < maxTau) {
    const s0 = cmndf[tauEstimate - 1]
    const s1 = cmndf[tauEstimate]
    const s2 = cmndf[tauEstimate + 1]
    const denom = 2 * (2 * s1 - s2 - s0)
    if (denom !== 0) {
      betterTau += (s2 - s0) / denom
    }
  }

  const frequency = sampleRate / betterTau
  if (!Number.isFinite(frequency) || frequency < minFreq || frequency > maxFreq) {
    return null
  }

  const confidence = Math.max(0, Math.min(1, 1 - cmndf[tauEstimate]))
  return { frequency, confidence, volume: rms }
}

/**
 * Convert a frequency in Hz into Carnatic swara, octave, and cents deviation relative to Sa.
 */
export function frequencyToCarnaticSwara(frequency, saFreq = 261.63) {
  if (!frequency || !saFreq) return null
  const semitonesFromSa = 12 * Math.log2(frequency / saFreq)
  const roundedSemitone = Math.round(semitonesFromSa)
  const cents = (semitonesFromSa - roundedSemitone) * 100
  const sthana = ((roundedSemitone % 12) + 12) % 12
  const octave = Math.floor(roundedSemitone / 12)
  const base = SWARA_LABELS_12[sthana]
  const display = octave > 0 ? `${base}̇` : octave < 0 ? `${base}.` : base

  return {
    frequency,
    sthana,
    octave,
    cents,
    label: base,
    display,
    fullName: SWARA_FULL_NAMES[sthana],
  }
}

/**
 * Extract ordered swara sequence from a MUSICKLY dataset composition JSON.
 */
export function extractExpectedSwaras(composition) {
  const swaras = []
  if (!composition?.sections) return swaras

  for (const sec of composition.sections) {
    for (const av of sec.avartanams || []) {
      for (const seg of av.segments || []) {
        for (const ak of seg.aksharas || []) {
          for (const slot of ak.slots || []) {
            if (slot.type === 'swara' && slot.sthana !== null && slot.sthana !== undefined) {
              swaras.push({
                index: swaras.length,
                swara: slot.swara,
                modern: slot.modern || slot.swara,
                display: slot.display || slot.swara,
                sthana: slot.sthana % 12,
                octave: slot.octave ?? 0,
                syllable: slot.syllable || null,
              })
            }
          }
        }
      }
    }
  }
  return swaras
}

/**
 * Segment a recorded AudioBuffer, detect notes via YIN, and align against expected swaras.
 */
export function analyzeRecordedAudio(
  audioBuffer,
  expectedSwaras,
  saFreq = 261.63,
  toleranceCents = 35
) {
  const channel = audioBuffer.getChannelData(0)
  const sampleRate = audioBuffer.sampleRate
  const duration = audioBuffer.duration

  // Build 100-bar waveform amplitude summary
  const barCount = 100
  const samplesPerBar = Math.max(1, Math.floor(channel.length / barCount))
  const waveform = []
  for (let b = 0; b < barCount; b++) {
    let peak = 0
    const start = b * samplesPerBar
    const end = Math.min(channel.length, start + samplesPerBar)
    for (let i = start; i < end; i++) {
      const v = Math.abs(channel[i])
      if (v > peak) peak = v
    }
    waveform.push(peak)
  }

  // Frame-by-frame YIN pitch extraction (2048-sample window, 1024-sample hop)
  const winSize = 2048
  const hopSize = 1024
  const frames = []
  for (let start = 0; start + winSize <= channel.length; start += hopSize) {
    const slice = channel.subarray(start, start + winSize)
    const pitch = detectPitchYIN(slice, sampleRate)
    if (pitch && pitch.confidence >= 0.65) {
      const mapped = frequencyToCarnaticSwara(pitch.frequency, saFreq)
      if (mapped) {
        frames.push({
          time: start / sampleRate,
          sthana: mapped.sthana,
          octave: mapped.octave,
          label: mapped.display,
          cents: mapped.cents,
        })
      }
    }
  }

  // Group consecutive frames of the same sthana into stable note segments (>= 2 frames)
  const detectedNotes = []
  let cur = null
  for (const f of frames) {
    if (cur && cur.sthana === f.sthana && f.time - cur.endTime < 0.14) {
      cur.endTime = f.time
      cur.centsList.push(f.cents)
    } else {
      if (cur && cur.centsList.length >= 2) {
        detectedNotes.push(finalizeSegment(cur))
      }
      cur = {
        sthana: f.sthana,
        octave: f.octave,
        label: f.label,
        startTime: f.time,
        endTime: f.time,
        centsList: [f.cents],
      }
    }
  }
  if (cur && cur.centsList.length >= 2) {
    detectedNotes.push(finalizeSegment(cur))
  }

  // Sequence alignment (DP) between expectedSwaras and detectedNotes
  const m = expectedSwaras.length
  const n = detectedNotes.length
  const dp = Array.from({ length: m + 1 }, () => new Int32Array(n + 1))

  for (let i = 0; i <= m; i++) dp[i][0] = -i
  for (let j = 0; j <= n; j++) dp[0][j] = -j

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const matchScore = expectedSwaras[i - 1].sthana === detectedNotes[j - 1].sthana ? 2 : -1
      dp[i][j] = Math.max(
        dp[i - 1][j - 1] + matchScore,
        dp[i - 1][j] - 1,
        dp[i][j - 1] - 1
      )
    }
  }

  // Backtrack alignment
  const aligned = []
  let i = m
  let j = n
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const matchScore = expectedSwaras[i - 1].sthana === detectedNotes[j - 1].sthana ? 2 : -1
      if (dp[i][j] === dp[i - 1][j - 1] + matchScore) {
        const exp = expectedSwaras[i - 1]
        const det = detectedNotes[j - 1]
        const sameSthana = exp.sthana === det.sthana
        const inTune = sameSthana && Math.abs(det.avgCents) <= toleranceCents
        aligned.push({
          expected: exp,
          detected: det,
          status: sameSthana ? (inTune ? 'correct' : 'pitch_off') : 'incorrect',
          timestamp: det.startTime,
        })
        i--
        j--
        continue
      }
    }
    if (i > 0 && dp[i][j] === dp[i - 1][j] - 1) {
      aligned.push({
        expected: expectedSwaras[i - 1],
        detected: null,
        status: 'missed',
        timestamp: null,
      })
      i--
    } else {
      aligned.push({
        expected: null,
        detected: detectedNotes[j - 1],
        status: 'extra',
        timestamp: detectedNotes[j - 1].startTime,
      })
      j--
    }
  }
  aligned.reverse()

  const correctCount = aligned.filter((a) => a.status === 'correct').length
  const pitchOffCount = aligned.filter((a) => a.status === 'pitch_off').length
  const incorrectCount = aligned.filter((a) => a.status === 'incorrect').length
  const missedCount = aligned.filter((a) => a.status === 'missed').length
  const extraCount = aligned.filter((a) => a.status === 'extra').length

  const noteAccuracy = m > 0 ? Math.round(((correctCount + pitchOffCount) / m) * 100) : 0
  const pitchAccuracy = m > 0 ? Math.round((correctCount / m) * 100) : 0

  const matchedCents = aligned
    .filter((a) => a.detected && (a.status === 'correct' || a.status === 'pitch_off'))
    .map((a) => Math.abs(a.detected.avgCents))
  const avgDeviationCents = matchedCents.length
    ? Math.round(matchedCents.reduce((s, c) => s + c, 0) / matchedCents.length)
    : 0

  const stabilityList = detectedNotes.map((d) => d.stabilityCents)
  const pitchStabilityCents = stabilityList.length
    ? Math.round(stabilityList.reduce((s, c) => s + c, 0) / stabilityList.length)
    : 0

  // Timing consistency: compare note durations against median duration
  const durations = detectedNotes.map((d) => Math.max(0.05, d.endTime - d.startTime))
  let timingAccuracy = 0
  if (durations.length > 1) {
    const sorted = [...durations].sort((a, b) => a - b)
    const median = sorted[Math.floor(sorted.length / 2)]
    const withinTiming = durations.filter((d) => Math.abs(d - median) <= median * 0.45).length
    timingAccuracy = Math.round((withinTiming / durations.length) * 100)
  } else if (durations.length === 1) {
    timingAccuracy = 100
  }

  const overallScore = Math.round(noteAccuracy * 0.45 + pitchAccuracy * 0.35 + timingAccuracy * 0.2)

  const suggestions = []
  if (missedCount > 0) {
    suggestions.push(`You missed ${missedCount} expected swara(s). Sing slower with the Tanpura drone.`)
  }
  if (incorrectCount > 0) {
    suggestions.push(`${incorrectCount} swara(s) were off-scale. Use "Practise Mistakes Again" to isolate them.`)
  }
  if (pitchOffCount > 0 || avgDeviationCents > 25) {
    suggestions.push(`Average pitch deviation was ${avgDeviationCents} cents. Aim within ±${toleranceCents} cents of Sa.`)
  }
  if (timingAccuracy < 75 && detectedNotes.length > 2) {
    suggestions.push('Keep steady kāla (tempo) across each akshara.')
  }
  if (suggestions.length === 0 && detectedNotes.length > 0) {
    suggestions.push('Excellent pitch stability and swara accuracy! Try increasing tempo or moving to the next varisai.')
  }

  return {
    duration,
    waveform,
    detectedNotes,
    aligned,
    overallScore,
    noteAccuracy,
    pitchAccuracy,
    timingAccuracy,
    correctCount: correctCount + pitchOffCount,
    inTuneCount: correctCount,
    incorrectCount,
    missedCount,
    extraCount,
    avgDeviationCents,
    pitchStabilityCents,
    suggestions,
  }
}

function finalizeSegment(seg) {
  const sum = seg.centsList.reduce((a, b) => a + b, 0)
  const avg = sum / seg.centsList.length
  const variance =
    seg.centsList.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / seg.centsList.length
  return {
    sthana: seg.sthana,
    octave: seg.octave,
    label: seg.label,
    startTime: seg.startTime,
    endTime: seg.endTime,
    avgCents: Math.round(avg),
    stabilityCents: Math.round(Math.sqrt(variance)),
  }
}
