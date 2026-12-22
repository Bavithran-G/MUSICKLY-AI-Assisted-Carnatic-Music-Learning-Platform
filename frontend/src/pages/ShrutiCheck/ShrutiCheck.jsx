import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Flame,
  Gauge,
  Mic,
  MicOff,
  Sliders,
  Sparkles,
  User,
} from 'lucide-react'
import { SHRUTI_FREQS } from '../../services/carnaticAudio'
import {
  detectPitchYIN,
  frequencyToCarnaticSwara,
} from '../../services/vocalPitchEngine'
import './ShrutiCheck.css'

const PROFILE_SUGGESTIONS = {
  male_adult: { label: 'Male · Adult', saHz: 138.59, note: 'C#3 (estimate)' },
  male_child: { label: 'Male · Child', saHz: 261.63, note: 'C4 (estimate)' },
  female_adult: { label: 'Female · Adult', saHz: 220.0, note: 'A3 (estimate)' },
  female_child: { label: 'Female · Child', saHz: 293.66, note: 'D4 (estimate)' },
}

const REFERENCE_CHART = Object.entries(SHRUTI_FREQS).map(([name, hz4]) => ({
  name,
  hz3: Number((hz4 / 2).toFixed(2)),
  hz4: Number(hz4.toFixed(2)),
}))

const TICKS = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50]

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  }
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle)
  const end = polarToCartesian(cx, cy, r, startAngle)
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1'
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`
}

export default function ShrutiCheck() {
  // 'select' | 'auto' | 'manual'
  const [mode, setMode] = useState('select')
  const [voiceGender, setVoiceGender] = useState('male')
  const [ageGroup, setAgeGroup] = useState('adult')
  const [referenceSa, setReferenceSa] = useState(220.0)
  const [manualInput, setManualInput] = useState('220.0')

  // Live microphone & YIN state
  const [isListening, setIsListening] = useState(false)
  const [micError, setMicError] = useState('')
  const [frequency, setFrequency] = useState(null)
  const [detectedSwara, setDetectedSwara] = useState(null)
  const [cents, setCents] = useState(0)
  const [tuningStatus, setTuningStatus] = useState('waiting') // 'waiting' | 'aligned' | 'sharp' | 'flat'

  // Throat warming session
  const [warmSeconds, setWarmSeconds] = useState(0)
  const [warmComplete, setWarmComplete] = useState(false)
  const warmHoldRef = useRef(0)
  const lastTickRef = useRef(null)

  const audioCtxRef = useRef(null)
  const streamRef = useRef(null)
  const rafRef = useRef(null)

  const stopMic = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {})
      audioCtxRef.current = null
    }
    setIsListening(false)
    setFrequency(null)
    setDetectedSwara(null)
    setCents(0)
    setTuningStatus('waiting')
    lastTickRef.current = null
  }, [])

  useEffect(() => {
    return () => stopMic()
  }, [stopMic])

  const updateReferenceSa = (hz) => {
    const clamped = Math.max(65, Math.min(880, Number(hz) || 220))
    const rounded = Number(clamped.toFixed(2))
    setReferenceSa(rounded)
    setManualInput(String(rounded))
  }

  const applyProfileEstimate = (g, a) => {
    setVoiceGender(g)
    setAgeGroup(a)
    const key = `${g}_${a}`
    const est = PROFILE_SUGGESTIONS[key]?.saHz || 220
    updateReferenceSa(est)
  }

  const startMic = async () => {
    setMicError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const AC = window.AudioContext || window.webkitAudioContext
      const ac = new AC()
      const source = ac.createMediaStreamSource(stream)
      const analyser = ac.createAnalyser()
      analyser.fftSize = 2048
      source.connect(analyser)

      streamRef.current = stream
      audioCtxRef.current = ac
      setIsListening(true)
      lastTickRef.current = performance.now()

      const buf = new Float32Array(analyser.fftSize)

      const loop = (now) => {
        analyser.getFloatTimeDomainData(buf)
        const pitch = detectPitchYIN(buf, ac.sampleRate, {
          minFreq: 70,
          maxFreq: 750,
          threshold: 0.15,
          rmsGate: 0.012,
        })

        const dt = lastTickRef.current ? (now - lastTickRef.current) / 1000 : 0
        lastTickRef.current = now

        if (pitch && pitch.confidence >= 0.72) {
          setFrequency(pitch.frequency)
          const mapped = frequencyToCarnaticSwara(pitch.frequency, referenceSa)
          setDetectedSwara(mapped)

          // Cents relative to nearest octave of referenceSa
          const octDiff = 12 * Math.log2(pitch.frequency / referenceSa)
          const nearestOct = Math.round(octDiff / 12) * 12
          const saCents = Math.max(-50, Math.min(50, (octDiff - nearestOct) * 100))
          setCents(saCents)

          if (Math.abs(saCents) <= 12) {
            setTuningStatus('aligned')
            warmHoldRef.current = Math.min(5, warmHoldRef.current + dt)
            setWarmSeconds(Number(warmHoldRef.current.toFixed(1)))
            if (warmHoldRef.current >= 5) setWarmComplete(true)
          } else if (saCents > 12) {
            setTuningStatus('sharp')
          } else {
            setTuningStatus('flat')
          }
        } else {
          setTuningStatus('waiting')
        }

        rafRef.current = requestAnimationFrame(loop)
      }

      rafRef.current = requestAnimationFrame(loop)
    } catch (err) {
      setMicError(err.message || 'Microphone access denied.')
    }
  }

  const calibrateFromVoice = () => {
    if (frequency) {
      updateReferenceSa(frequency)
      warmHoldRef.current = 0
      setWarmSeconds(0)
      setWarmComplete(false)
    }
  }

  // Restart loop closure cleanly when referenceSa changes while listening
  useEffect(() => {
    if (isListening) {
      stopMic()
      startMic()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [referenceSa])

  // Map -50..+50 cents to -120deg..+120deg
  const needleAngle = useMemo(() => {
    const clamped = Math.max(-50, Math.min(50, cents))
    return (clamped / 50) * 120
  }, [cents])

  const nearestSaLabel = useMemo(() => {
    let bestName = 'Custom'
    let bestDiff = Infinity
    for (const row of REFERENCE_CHART) {
      for (const [oct, hz] of [
        ['3', row.hz3],
        ['4', row.hz4],
      ]) {
        const diff = Math.abs(hz - referenceSa)
        if (diff < bestDiff) {
          bestDiff = diff
          bestName = `${row.name}${oct}`
        }
      }
    }
    return bestDiff < 4 ? bestName : `${bestName}~`
  }, [referenceSa])

  // FIRST SCREEN: TWO MODES
  if (mode === 'select') {
    return (
      <div className="page-content shruti-page">
        <div className="shruti-hero">
          <span className="eyebrow">THROAT WARMING &amp; SHRUTI CALIBRATION</span>
          <h1>Shruti Checker</h1>
          <p>
            Establish your comfortable Sa reference and warm up your voice with a
            live motorcycle speedometer tuner.
          </p>
        </div>

        <div className="mode-cards-grid">
          <button
            className="mode-card"
            onClick={() => {
              applyProfileEstimate('male', 'adult')
              setMode('auto')
            }}
          >
            <div className="mode-icon">
              <Sparkles size={28} />
            </div>
            <h2>Automatic Mode</h2>
            <p>
              Select your voice profile and age group for an initial estimate,
              then calibrate live by singing your comfortable Sa.
            </p>
            <span className="btn-primary">Start Automatic Calibration</span>
          </button>

          <button
            className="mode-card"
            onClick={() => {
              updateReferenceSa(220)
              setMode('manual')
            }}
          >
            <div className="mode-icon">
              <Sliders size={28} />
            </div>
            <h2>Manual Mode</h2>
            <p>
              Full frequency shifter (±0.5 Hz / ±1 Hz / ±5 Hz), direct Hz entry,
              and an interactive Carnatic shruti reference chart.
            </p>
            <span className="btn-secondary">Open Manual Tuner</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="page-content shruti-page">
      <div className="shruti-topbar">
        <button
          className="btn-secondary"
          onClick={() => {
            stopMic()
            setMode('select')
          }}
        >
          <ArrowLeft size={15} /> Change Mode
        </button>
        <span className="badge">
          {mode === 'auto' ? 'AUTOMATIC CALIBRATION' : 'MANUAL FREQUENCY CONTROL'}
        </span>
      </div>

      {/* MODE CONTROLS */}
      {mode === 'auto' ? (
        <div className="shruti-control-panel">
          <div className="profile-selectors">
            <div className="selector-group">
              <span>
                <User size={14} /> Voice Profile
              </span>
              <div className="pill-row">
                {['male', 'female'].map((g) => (
                  <button
                    key={g}
                    className={voiceGender === g ? 'tab-btn active' : 'tab-btn'}
                    onClick={() => applyProfileEstimate(g, ageGroup)}
                  >
                    {g.charAt(0).toUpperCase() + g.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="selector-group">
              <span>Age Group</span>
              <div className="pill-row">
                {['child', 'adult'].map((a) => (
                  <button
                    key={a}
                    className={ageGroup === a ? 'tab-btn active' : 'tab-btn'}
                    onClick={() => applyProfileEstimate(voiceGender, a)}
                  >
                    {a.charAt(0).toUpperCase() + a.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="selector-group">
              <span>Vocal Calibration</span>
              <button
                className="btn-primary"
                disabled={!frequency}
                onClick={calibrateFromVoice}
              >
                Lock Singing Pitch as Sa ({frequency ? `${frequency.toFixed(1)} Hz` : 'Sing first'})
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="shruti-control-panel">
          <div className="manual-shifter">
            <div className="shifter-buttons">
              {[-5, -1, -0.5, 0.5, 1, 5].map((delta) => (
                <button
                  key={delta}
                  className="btn-secondary"
                  onClick={() => updateReferenceSa(referenceSa + delta)}
                >
                  {delta > 0 ? `+${delta}` : delta} Hz
                </button>
              ))}
            </div>

            <form
              className="direct-hz-form"
              onSubmit={(e) => {
                e.preventDefault()
                updateReferenceSa(manualInput)
              }}
            >
              <input
                type="number"
                step="0.1"
                min="65"
                max="880"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                aria-label="Reference frequency in Hz"
              />
              <button type="submit" className="btn-primary-sm">
                Set Hz
              </button>
            </form>
          </div>

          <div className="ref-chart-strip">
            {REFERENCE_CHART.map((row) => (
              <div key={row.name} className="ref-chart-col">
                <strong>{row.name}</strong>
                <button
                  className={`ref-btn ${Math.abs(referenceSa - row.hz3) < 0.5 ? 'active' : ''}`}
                  onClick={() => updateReferenceSa(row.hz3)}
                >
                  {row.hz3}
                </button>
                <button
                  className={`ref-btn ${Math.abs(referenceSa - row.hz4) < 0.5 ? 'active' : ''}`}
                  onClick={() => updateReferenceSa(row.hz4)}
                >
                  {row.hz4}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {micError && <div className="academy-state-card error">{micError}</div>}

      {/* MOTORCYCLE SPEEDOMETER DASHBOARD */}
      <div className="speedo-dashboard">
        {/* Prominent Frequency ABOVE the gauge */}
        <div className="speedo-freq-above">
          <span className="freq-label">DETECTED SINGING FREQUENCY</span>
          <div className="freq-big-readout">
            {frequency ? `${frequency.toFixed(1)} Hz` : '---.- Hz'}
          </div>
        </div>

        {/* Circular Motorcycle Speedometer Gauge */}
        <div className="speedo-dial-wrap">
          <svg viewBox="0 0 360 300" className="speedo-svg" role="img" aria-label="Shruti speedometer gauge">
            <defs>
              <radialGradient id="dialBg" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1e2028" />
                <stop offset="85%" stopColor="#0f1015" />
                <stop offset="100%" stopColor="#060709" />
              </radialGradient>
            </defs>

            {/* Outer Chrome/Dark Bezel */}
            <circle cx="180" cy="175" r="142" fill="url(#dialBg)" stroke="#3f3f46" strokeWidth="6" />
            <circle cx="180" cy="175" r="134" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />

            {/* Color Tuning Zones: Red / Yellow / Green / Yellow / Red */}
            <path d={describeArc(180, 175, 114, -120, -72)} fill="none" stroke="#ef4444" strokeWidth="10" strokeLinecap="round" />
            <path d={describeArc(180, 175, 114, -70, -29)} fill="none" stroke="#f59e0b" strokeWidth="10" />
            <path d={describeArc(180, 175, 114, -27, 27)} fill="none" stroke="#22c55e" strokeWidth="12" />
            <path d={describeArc(180, 175, 114, 29, 70)} fill="none" stroke="#f59e0b" strokeWidth="10" />
            <path d={describeArc(180, 175, 114, 72, 120)} fill="none" stroke="#ef4444" strokeWidth="10" strokeLinecap="round" />

            {/* Scale Ticks */}
            {TICKS.map((t) => {
              const ang = (t / 50) * 120
              const outer = polarToCartesian(180, 175, 102, ang)
              const inner = polarToCartesian(180, 175, t % 20 === 0 ? 86 : 93, ang)
              const labelPt = polarToCartesian(180, 175, 72, ang)
              return (
                <g key={t}>
                  <line
                    x1={outer.x}
                    y1={outer.y}
                    x2={inner.x}
                    y2={inner.y}
                    stroke={t === 0 ? '#22c55e' : '#d4d4d8'}
                    strokeWidth={t === 0 ? 3 : 1.5}
                  />
                  {t % 20 === 0 && (
                    <text
                      x={labelPt.x}
                      y={labelPt.y}
                      fill="#a1a1aa"
                      fontSize="11"
                      fontWeight="700"
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      {t > 0 ? `+${t}` : t}
                    </text>
                  )}
                </g>
              )
            })}

            {/* Moving Speedometer Needle */}
            <g
              transform={`rotate(${needleAngle} 180 175)`}
              style={{ transition: 'transform 90ms linear' }}
            >
              <polygon points="176,175 184,175 181,66 179,66" fill="#f97316" />
              <circle cx="180" cy="68" r="4" fill={tuningStatus === 'aligned' ? '#22c55e' : '#fb923c'} />
            </g>

            {/* Central Metallic Pivot */}
            <circle cx="180" cy="175" r="14" fill="#27272a" stroke="#71717a" strokeWidth="3" />
            <circle cx="180" cy="175" r="5" fill="#f97316" />

            {/* Lower Odometer Readout inside Dial */}
            <text x="180" y="232" fill="#e4e4e7" fontSize="14" fontWeight="700" textAnchor="middle">
              {cents > 0 ? `+${Math.round(cents)}` : Math.round(cents)} cents
            </text>
            <text x="180" y="252" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              Ref Sa: {referenceSa} Hz ({nearestSaLabel})
            </text>
          </svg>
        </div>

        {/* Status & Controls */}
        <div className="speedo-telemetry-row">
          <div className="telemetry-box">
            <span>Detected Swara</span>
            <strong>{detectedSwara?.display || '—'}</strong>
          </div>
          <div className={`telemetry-box status-${tuningStatus}`}>
            <span>Tuning Status</span>
            <strong>
              {tuningStatus === 'aligned' && 'ALIGNED'}
              {tuningStatus === 'sharp' && 'SHARP'}
              {tuningStatus === 'flat' && 'FLAT'}
              {tuningStatus === 'waiting' && (isListening ? 'LISTENING' : 'STANDBY')}
            </strong>
          </div>
          <button
            className={isListening ? 'btn-danger speedo-mic-btn' : 'btn-primary speedo-mic-btn'}
            onClick={isListening ? stopMic : startMic}
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            {isListening ? 'Stop Tuner' : 'Start Tuner'}
          </button>
        </div>

        {/* Throat Warming Session */}
        <div className="throat-warm-bar">
          <div className="warm-info">
            <Flame size={18} className={warmComplete ? 'warm-done-icon' : ''} />
            <div>
              <strong>Throat Warming Session (Sing &amp; Hold Sa)</strong>
              <p>
                {warmComplete
                  ? `Warm-up complete! Comfortable Sa established at ${referenceSa} Hz.`
                  : `Hold aligned Sa for 5 seconds: ${warmSeconds}s / 5.0s`}
              </p>
            </div>
          </div>
          {warmComplete ? (
            <span className="badge ok">
              <CheckCircle2 size={14} /> Ready for Vocal Studio
            </span>
          ) : (
            <div className="warm-progress-track">
              <div
                className="warm-progress-fill"
                style={{ width: `${Math.min(100, (warmSeconds / 5) * 100)}%` }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
