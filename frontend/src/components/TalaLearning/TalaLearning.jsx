import { useCallback, useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  Clock,
  Hand,
  Music,
  Play,
  RotateCcw,
  Square,
  Target,
  Volume2,
} from 'lucide-react'
import { BASE_TALAS, KONAKKOL_PATTERNS } from '../../services/talaData'
import { playTalaBeat } from '../../services/carnaticAudio'
import './TalaLearning.css'

export default function TalaLearning() {
  const [selectedTalaId, setSelectedTalaId] = useState('Adi')
  const [bpm, setBpm] = useState(80)
  const [isPlaying, setIsPlaying] = useState(false)
  const [activeBeat, setActiveBeat] = useState(null)

  // Practice & Tap-Along state
  const [tapAccuracies, setTapAccuracies] = useState([])
  const [lastTapAcc, setLastTapAcc] = useState(null)
  const [elapsedSec, setElapsedSec] = useState(0)

  // Konakkol playback
  const [activeKonakkol, setActiveKonakkol] = useState(null)
  const konakkolTimersRef = useRef([])

  const intervalRef = useRef(null)
  const clockRef = useRef(null)
  const beatTimesRef = useRef([])
  const startTimeRef = useRef(null)
  const beatIdxRef = useRef(0)

  const tala = BASE_TALAS.find((t) => t.id === selectedTalaId) || BASE_TALAS[0]

  const stopAll = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    if (clockRef.current) {
      clearInterval(clockRef.current)
      clockRef.current = null
    }
    konakkolTimersRef.current.forEach((t) => clearTimeout(t))
    konakkolTimersRef.current = []
    setIsPlaying(false)
    setActiveBeat(null)
    setActiveKonakkol(null)
  }, [])

  useEffect(() => {
    return () => stopAll()
  }, [stopAll])

  const startCycle = useCallback(
    (targetTala = tala, targetBpm = bpm) => {
      stopAll()
      beatIdxRef.current = 0
      beatTimesRef.current = []
      startTimeRef.current = Date.now()
      setTapAccuracies([])
      setLastTapAcc(null)
      setElapsedSec(0)
      setIsPlaying(true)

      const tick = () => {
        const idx = beatIdxRef.current
        const beat = targetTala.pattern[idx]
        beatTimesRef.current.push(Date.now())
        playTalaBeat(beat.type)
        setActiveBeat(idx)
        beatIdxRef.current = (idx + 1) % targetTala.beats
      }

      tick()
      intervalRef.current = setInterval(tick, 60000 / targetBpm)
      clockRef.current = setInterval(() => {
        if (startTimeRef.current) {
          setElapsedSec(Math.floor((Date.now() - startTimeRef.current) / 1000))
        }
      }, 500)
    },
    [bpm, stopAll, tala]
  )

  const handleSelectTala = (id) => {
    stopAll()
    setSelectedTalaId(id)
    setTapAccuracies([])
    setLastTapAcc(null)
    setElapsedSec(0)
  }

  const handleBpmChange = (nextBpm) => {
    setBpm(nextBpm)
    if (isPlaying) {
      startCycle(tala, nextBpm)
    }
  }

  const handleTapAlong = useCallback(() => {
    if (!isPlaying || beatTimesRef.current.length === 0) return
    const now = Date.now()
    const beatMs = 60000 / bpm
    const lastExpected = beatTimesRef.current[beatTimesRef.current.length - 1]
    const nextExpected = lastExpected + beatMs
    const diff = Math.min(Math.abs(now - lastExpected), Math.abs(now - nextExpected))
    const acc = Math.round(Math.max(0, 100 - (diff / (beatMs / 2)) * 100))
    setLastTapAcc(acc)
    setTapAccuracies((prev) => [...prev, acc])
  }, [bpm, isPlaying])

  const playKonakkolPattern = (pattern) => {
    konakkolTimersRef.current.forEach((t) => clearTimeout(t))
    konakkolTimersRef.current = []
    setActiveKonakkol(pattern.name)
    const stepMs = 60000 / bpm
    pattern.syllables.forEach((_, idx) => {
      const t = setTimeout(() => {
        playTalaBeat(idx === 0 ? 'sam' : 'normal')
      }, idx * stepMs)
      konakkolTimersRef.current.push(t)
    })
    const end = setTimeout(() => setActiveKonakkol(null), pattern.syllables.length * stepMs)
    konakkolTimersRef.current.push(end)
  }

  const avgAccuracy = tapAccuracies.length
    ? Math.round(tapAccuracies.reduce((a, b) => a + b, 0) / tapAccuracies.length)
    : null

  return (
    <div className="tala-learning-container">
      {/* 6 Base Tala Cards */}
      <div className="tala-cards-grid">
        {BASE_TALAS.map((item) => (
          <button
            key={item.id}
            className={`tala-select-card ${selectedTalaId === item.id ? 'active' : ''}`}
            onClick={() => handleSelectTala(item.id)}
          >
            <div className="tala-card-top">
              <strong>{item.name}</strong>
              <span className="badge">{item.beats} Beats</span>
            </div>
            <span className="tala-structure">{item.structure}</span>
          </button>
        ))}
      </div>

      {/* Section 1: Theory */}
      <div className="tala-section-card">
        <div className="tala-section-head">
          <h3>
            <BookOpen size={18} /> Theory — {tala.name} ({tala.nameTamil})
          </h3>
          <span className="badge">{tala.beats} Aksharas ({tala.structure})</span>
        </div>
        <p className="tala-desc">{tala.description}</p>
        <div className="tala-theory-grid">
          <div className="tala-theory-box">
            <strong>Angas</strong>
            <span>{tala.angas}</span>
          </div>
          <div className="tala-theory-box">
            <strong>Kriyas &amp; Hand Gestures</strong>
            <span>{tala.kriyaSummary}</span>
          </div>
        </div>
      </div>

      {/* Section 2 & 3: Audio & Interactive Practice */}
      <div className="tala-section-card">
        <div className="tala-section-head">
          <h3>
            <Target size={18} /> Audio &amp; Interactive Beat Practice
          </h3>
          <div className="tala-controls-row">
            <label className="bpm-control">
              <span>Tempo: <strong>{bpm} BPM</strong></span>
              <input
                type="range"
                min="40"
                max="160"
                value={bpm}
                onChange={(e) => handleBpmChange(Number(e.target.value))}
              />
            </label>
            {isPlaying ? (
              <button className="btn-danger" onClick={stopAll}>
                <Square size={15} /> Stop
              </button>
            ) : (
              <button className="btn-primary" onClick={() => startCycle(tala, bpm)}>
                <Play size={15} /> Play Cycle
              </button>
            )}
            <button className="btn-secondary" onClick={() => startCycle(tala, bpm)}>
              <RotateCcw size={15} /> Replay
            </button>
          </div>
        </div>

        {/* Interactive Beat Indicators (Click any beat to hear it) */}
        <div className="tala-beats-row">
          {tala.pattern.map((beat, idx) => (
            <button
              key={idx}
              className={`beat-circle ${beat.type} ${activeBeat === idx ? 'active' : ''}`}
              onClick={() => {
                playTalaBeat(beat.type)
                setActiveBeat(idx)
              }}
              title={beat.gesture}
            >
              <span className="beat-num">{beat.label}</span>
              <span className="beat-gesture">{beat.gesture}</span>
            </button>
          ))}
        </div>

        <div className="tala-practice-footer">
          <div className="practice-telemetry">
            <span>
              Count:{' '}
              <strong>
                {activeBeat !== null ? `${activeBeat + 1} / ${tala.beats}` : `0 / ${tala.beats}`}
              </strong>
            </span>
            <span>
              <Clock size={14} /> <strong>{elapsedSec}s</strong>
            </span>
            <span>
              Accuracy:{' '}
              <strong>{avgAccuracy !== null ? `${avgAccuracy}%` : '—'}</strong>
              {lastTapAcc !== null && ` (Last: ${lastTapAcc}%)`}
            </span>
          </div>

          <button
            className="btn-primary tap-along-btn"
            disabled={!isPlaying}
            onClick={handleTapAlong}
          >
            <Hand size={16} /> Tap Along to Beat
          </button>
        </div>
      </div>

      {/* Konakkol Patterns */}
      <div className="tala-section-card">
        <div className="tala-section-head">
          <h3>
            <Music size={18} /> Konakkol Patterns
          </h3>
        </div>
        <div className="konakkol-list">
          {KONAKKOL_PATTERNS.map((p) => (
            <div key={p.name} className="konakkol-row">
              <div>
                <strong>{p.name}</strong>
                <span className="konakkol-syllables">{p.syllables.join(' · ')}</span>
              </div>
              <button
                className={`btn-secondary ${activeKonakkol === p.name ? 'al-drone-on' : ''}`}
                onClick={() => playKonakkolPattern(p)}
              >
                <Volume2 size={14} /> Play
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
