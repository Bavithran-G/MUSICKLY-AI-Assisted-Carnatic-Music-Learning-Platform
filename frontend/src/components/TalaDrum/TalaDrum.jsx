import { useCallback, useEffect, useRef, useState } from 'react'
import { Hand, Play, RotateCcw, Square } from 'lucide-react'
import { playTalaBeat } from '../../services/carnaticAudio'
import { BASE_TALAS } from '../../services/talaData'
import './TalaDrum.css'

/**
 * Universal Drum-to-Tala Component for MUSICKLY.
 * Single source of truth for Tala cycle playback, drum animation, beat indicators,
 * and tap-along timing evaluation across Academy, Vocal Studio, and Games.
 */
export default function TalaDrum({
  talaId = 'Adi',
  bpm: controlledBpm,
  onBpmChange,
  mode = 'learn', // 'learn' | 'practice' | 'game'
  hideHeader = false,
  hideBeats = false,
  showTapButton = true,
  tapLabel = 'Tap Drum',
  onTapAccuracy,
  onBeatTick,
}) {
  const tala = BASE_TALAS.find((t) => t.id === talaId) || BASE_TALAS[0]
  const [internalBpm, setInternalBpm] = useState(controlledBpm || 80)
  const bpm = controlledBpm ?? internalBpm

  const [isPlaying, setIsPlaying] = useState(false)
  const [activeBeat, setActiveBeat] = useState(null)
  const [drumPulse, setDrumPulse] = useState(false)
  const [lastTapAcc, setLastTapAcc] = useState(null)

  const intervalRef = useRef(null)
  const beatIdxRef = useRef(0)
  const beatTimesRef = useRef([])

  const stopCycle = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setIsPlaying(false)
    setActiveBeat(null)
  }, [])

  useEffect(() => {
    return () => stopCycle()
  }, [stopCycle])

  // Stop cleanly when switching Tala
  useEffect(() => {
    stopCycle()
    setLastTapAcc(null)
  }, [talaId, stopCycle])

  const triggerDrumVisual = (type = 'normal') => {
    playTalaBeat(type)
    setDrumPulse(true)
    setTimeout(() => setDrumPulse(false), 130)
  }

  const startCycle = useCallback(
    (targetBpm = bpm) => {
      stopCycle()
      beatIdxRef.current = 0
      beatTimesRef.current = []
      setLastTapAcc(null)
      setIsPlaying(true)

      const tick = () => {
        const idx = beatIdxRef.current
        const beat = tala.pattern[idx]
        beatTimesRef.current.push(Date.now())
        triggerDrumVisual(beat.type)
        setActiveBeat(idx)
        if (onBeatTick) onBeatTick(idx, beat, tala)
        beatIdxRef.current = (idx + 1) % tala.beats
      }

      tick()
      intervalRef.current = setInterval(tick, 60000 / targetBpm)
    },
    [bpm, onBeatTick, stopCycle, tala]
  )

  const handleTempoChange = (next) => {
    if (onBpmChange) onBpmChange(next)
    else setInternalBpm(next)
    if (isPlaying) startCycle(next)
  }

  const handleDrumTap = () => {
    triggerDrumVisual('sam')
    if (!isPlaying || beatTimesRef.current.length === 0) return

    const now = Date.now()
    const beatMs = 60000 / bpm
    const lastExp = beatTimesRef.current[beatTimesRef.current.length - 1]
    const nextExp = lastExp + beatMs
    const diff = Math.min(Math.abs(now - lastExp), Math.abs(now - nextExp))
    const acc = Math.round(Math.max(0, 100 - (diff / (beatMs / 2)) * 100))
    setLastTapAcc(acc)
    if (onTapAccuracy) onTapAccuracy(acc)
  }

  return (
    <div className={`tala-drum-widget mode-${mode}`}>
      {!hideHeader && (
        <div className="td-header">
          <div>
            <strong>{tala.name}</strong>
            <span className="td-sub">
              {tala.beats} Beats ({tala.structure})
            </span>
          </div>
          <div className="td-controls">
            <label className="td-bpm">
              <span>{bpm} BPM</span>
              <input
                type="range"
                min="40"
                max="160"
                value={bpm}
                onChange={(e) => handleTempoChange(Number(e.target.value))}
              />
            </label>
            {isPlaying ? (
              <button type="button" className="btn-danger" onClick={stopCycle}>
                <Square size={14} /> Stop
              </button>
            ) : (
              <button type="button" className="btn-primary" onClick={() => startCycle(bpm)}>
                <Play size={14} /> Play
              </button>
            )}
            <button type="button" className="btn-secondary" onClick={() => startCycle(bpm)}>
              <RotateCcw size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Interactive Physical Drum Pad */}
      <div className="td-stage">
        <button
          type="button"
          className={`td-drum-pad ${drumPulse ? 'pulse' : ''}`}
          onClick={handleDrumTap}
          aria-label="Tap Tala Drum"
        >
          <div className="td-drum-outer-rim">
            <div className="td-drum-inner-head">
              <div className="td-drum-syahi">
                <span>
                  {activeBeat !== null ? `${activeBeat + 1}/${tala.beats}` : 'TAP'}
                </span>
              </div>
            </div>
          </div>
        </button>

        {showTapButton && (
          <button
            type="button"
            className="btn-primary td-tap-btn"
            onClick={handleDrumTap}
          >
            <Hand size={16} /> {tapLabel}
            {lastTapAcc !== null && ` (${lastTapAcc}%)`}
          </button>
        )}
      </div>

      {/* Synchronized Beat Indicators */}
      {!hideBeats && (
        <div className="td-beats-row">
          {tala.pattern.map((beat, idx) => (
            <button
              type="button"
              key={idx}
              className={`beat-circle ${beat.type} ${activeBeat === idx ? 'active' : ''}`}
              onClick={() => {
                triggerDrumVisual(beat.type)
                setActiveBeat(idx)
              }}
              title={beat.gesture}
            >
              <span className="beat-num">{beat.label}</span>
              <span className="beat-gesture">{beat.gesture}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
