
import { useEffect, useRef, useState } from 'react'
import { Mic, MicOff, AudioWaveform, Activity, Target } from 'lucide-react'
import './ShrutiCheck.css'

const MIN_FREQUENCY = 70
const MAX_FREQUENCY = 500
const TOLERANCE_CENTS = 15

function detectPitch(buffer, sampleRate) {
  const size = buffer.length

  let mean = 0
  for (let i = 0; i < size; i++) mean += buffer[i]
  mean /= size

  let rms = 0
  const signal = new Float32Array(size)

  for (let i = 0; i < size; i++) {
    signal[i] = buffer[i] - mean
    rms += signal[i] * signal[i]
  }

  rms = Math.sqrt(rms / size)

  if (rms < 0.012) return null

  const minLag = Math.floor(sampleRate / MAX_FREQUENCY)
  const maxLag = Math.floor(sampleRate / MIN_FREQUENCY)

  let bestLag = -1
  let bestCorrelation = 0

  for (let lag = minLag; lag <= maxLag; lag++) {
    let correlation = 0
    let energyA = 0
    let energyB = 0

    for (let i = 0; i < size - lag; i++) {
      const a = signal[i]
      const b = signal[i + lag]

      correlation += a * b
      energyA += a * a
      energyB += b * b
    }

    const normalized =
      correlation / Math.sqrt((energyA * energyB) || 1)

    if (normalized > bestCorrelation) {
      bestCorrelation = normalized
      bestLag = lag
    }
  }

  if (bestLag === -1 || bestCorrelation < 0.75) return null

  // Refine the lag for better frequency precision.
  let refinedLag = bestLag

  if (bestLag > minLag && bestLag < maxLag) {
    const correlationAt = (lag) => {
      let sum = 0
      for (let i = 0; i < size - lag; i++) {
        sum += signal[i] * signal[i + lag]
      }
      return sum
    }

    const left = correlationAt(bestLag - 1)
    const center = correlationAt(bestLag)
    const right = correlationAt(bestLag + 1)

    const denominator = left - 2 * center + right

    if (denominator !== 0) {
      refinedLag += 0.5 * (left - right) / denominator
    }
  }

  return {
    frequency: sampleRate / refinedLag,
    confidence: bestCorrelation,
    volume: rms,
  }
}

function ShrutiCheck() {
  const [referenceSa, setReferenceSa] = useState(240)
  const [frequency, setFrequency] = useState(null)
  const [deviation, setDeviation] = useState(0)
  const [status, setStatus] = useState('waiting')
  const [isListening, setIsListening] = useState(false)
  const [stableSeconds, setStableSeconds] = useState(0)
  const [error, setError] = useState('')
  const [volume, setVolume] = useState(0)

  const audioRef = useRef(null)
  const streamRef = useRef(null)
  const animationRef = useRef(null)
  const stableStartRef = useRef(null)
  const stableFramesRef = useRef(0)

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }

      if (audioRef.current) {
        audioRef.current.close()
      }
    }
  }, [])

  function stopListening() {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
      animationRef.current = null
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }

    if (audioRef.current) {
      audioRef.current.close()
      audioRef.current = null
    }

    setIsListening(false)
    setStatus('waiting')
    setFrequency(null)
    setDeviation(0)
    setVolume(0)
    setStableSeconds(0)
    stableStartRef.current = null
    stableFramesRef.current = 0
  }

  async function startListening() {
    try {
      setError('')

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Microphone access requires localhost or HTTPS.')
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      })

      streamRef.current = stream

      const audioContext = new AudioContext()
      audioRef.current = audioContext

      if (audioContext.state === 'suspended') {
        await audioContext.resume()
      }

      const source = audioContext.createMediaStreamSource(stream)
      const analyser = audioContext.createAnalyser()

      analyser.fftSize = 4096
      analyser.smoothingTimeConstant = 0

      source.connect(analyser)

      const buffer = new Float32Array(analyser.fftSize)

      setIsListening(true)

      function analyse() {
        analyser.getFloatTimeDomainData(buffer)

        const result = detectPitch(buffer, audioContext.sampleRate)

        if (result) {
          const cents = 1200 * Math.log2(result.frequency / referenceSa)

          setFrequency(result.frequency)
          setDeviation(cents)
          setVolume(result.volume)

          if (Math.abs(cents) <= TOLERANCE_CENTS) {
            setStatus('correct')

            if (!stableStartRef.current) {
              stableStartRef.current = performance.now()
            }

            stableFramesRef.current += 1

            if (stableFramesRef.current > 15) {
              setStableSeconds(
                Math.floor(
                  (performance.now() - stableStartRef.current) / 1000
                )
              )
            }
          } else {
            stableStartRef.current = null
            stableFramesRef.current = 0
            setStableSeconds(0)
            setStatus(cents < 0 ? 'flat' : 'sharp')
          }
        } else {
          setFrequency(null)
          setDeviation(0)
          setVolume(0)
          setStatus('waiting')
          stableStartRef.current = null
          stableFramesRef.current = 0
          setStableSeconds(0)
        }

        animationRef.current = requestAnimationFrame(analyse)
      }

      analyse()
    } catch (err) {
      console.error('Microphone error:', err)
      setError(err.message || 'Unable to access microphone.')
      stopListening()
    }
  }

  const meterPosition = Math.max(-50, Math.min(50, deviation))
  const pointerPosition = 50 + meterPosition

  const statusText = {
    waiting: 'Listening for your voice...',
    flat: 'FLAT – Raise your pitch',
    correct: 'PERFECT – You found your Sa!',
    sharp: 'SHARP – Lower your pitch',
  }

  return (
    <div className="page-content shruti-page">
      <div className="shruti-heading">
        <div>
          <span className="eyebrow">VOICE TRAINING • PITCH ANALYSIS</span>
          <h1>Shruti Check</h1>
          <p>
            Find your Sa, tune your voice and prepare for your daily practice.
          </p>
        </div>

        <div className="shruti-heading-icon">
          <AudioWaveform size={30} />
        </div>
      </div>

      <div className="shruti-layout">
        <section className="shruti-main-card">
          <div className="card-heading">
            <div>
              <span className="card-eyebrow">LIVE PITCH DETECTOR</span>
              <h2>Sing your Sa</h2>
            </div>
            <span className={`live-indicator ${isListening ? 'active' : ''}`}>
              <span />
              {isListening ? 'LIVE' : 'STANDBY'}
            </span>
          </div>

          <div className={`pitch-display ${status}`}>
            <div className="pitch-note">
              {frequency ? 'SA' : '--'}
            </div>

            <div className="pitch-frequency">
              {frequency ? `${frequency.toFixed(2)} Hz` : '--- Hz'}
            </div>

            <div className="pitch-message">
              {statusText[status]}
            </div>
          </div>

          <div className="meter-section">
            <div className="meter-labels">
              <span>FLAT</span>
              <span>IN TUNE</span>
              <span>SHARP</span>
            </div>

            <div className="pitch-meter">
              <div className="meter-zone flat-zone" />
              <div className="meter-zone correct-zone" />
              <div className="meter-zone sharp-zone" />

              <div
                className="meter-pointer"
                style={{ left: `${pointerPosition}%` }}
              >
                <div />
              </div>
            </div>

            <div className="meter-scale">
              <span>-50¢</span>
              <span>-25¢</span>
              <span>0¢</span>
              <span>+25¢</span>
              <span>+50¢</span>
            </div>
          </div>

          <div className="pitch-stats">
            <div>
              <span>Pitch deviation</span>
              <strong>
                {frequency
                  ? `${deviation > 0 ? '+' : ''}${deviation.toFixed(1)} cents`
                  : '--'}
              </strong>
            </div>

            <div>
              <span>Voice stability</span>
              <strong>{stableSeconds}s</strong>
            </div>

            <div>
              <span>Signal level</span>
              <strong>{Math.min(100, Math.round(volume * 1000))}%</strong>
            </div>
          </div>

          {error && <div className="shruti-error">{error}</div>}

          <button
            className={`mic-button ${isListening ? 'stop' : ''}`}
            onClick={isListening ? stopListening : startListening}
          >
            {isListening ? <MicOff size={19} /> : <Mic size={19} />}
            {isListening ? 'Stop Listening' : 'Start Microphone'}
          </button>

          <p className="mic-instruction">
            {isListening
              ? 'Hold a steady Sa and watch the pitch meter.'
              : 'Allow microphone access and sing a comfortable sustained Sa.'}
          </p>
        </section>

        <aside className="shruti-side">
          <section className="reference-card">
            <div className="side-card-icon">
              <Target size={22} />
            </div>

            <h3>Your Reference Sa</h3>
            <p>Choose the frequency you want to match.</p>

            <label htmlFor="sa-frequency">Reference frequency (Hz)</label>

            <input
              id="sa-frequency"
              type="number"
              min="70"
              max="500"
              step="0.1"
              value={referenceSa}
              disabled={isListening}
              onChange={(event) => {
                const value = Number(event.target.value)
                if (value >= 70 && value <= 500) setReferenceSa(value)
              }}
            />

            <input
              type="range"
              min="100"
              max="400"
              step="0.1"
              value={Math.min(400, Math.max(100, referenceSa))}
              disabled={isListening}
              onChange={(event) => setReferenceSa(Number(event.target.value))}
            />

            <div className="reference-hint">
              Your reference is {referenceSa.toFixed(1)} Hz
            </div>
          </section>

          <section className="instructions-card">
            <div className="side-card-icon">
              <Activity size={22} />
            </div>

            <h3>How to use</h3>

            <ol>
              <li>Set your preferred Sa frequency.</li>
              <li>Click Start Microphone.</li>
              <li>Sing a long, steady 'Saaa'.</li>
              <li>Adjust your voice using the meter.</li>
              <li>Try to stay in the green zone.</li>
            </ol>
          </section>

          <div className="shruti-tip">
            <strong>💡 Practice tip</strong>
            <p>
              Sit comfortably, relax your throat and avoid forcing your voice
              to reach a particular pitch.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default ShrutiCheck
