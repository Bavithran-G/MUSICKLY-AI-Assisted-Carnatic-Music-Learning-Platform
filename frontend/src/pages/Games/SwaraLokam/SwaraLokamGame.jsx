import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  ChevronLeft,
  DoorOpen,
  Flame,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Unlock,
  Volume2,
  Zap,
} from 'lucide-react'
import { playSequence, playSwara, stopSequence } from '../../../services/carnaticAudio'
import { SWARA_LOKAM_WORLDS } from './ragaWorldsData'
import './SwaraLokamGame.css'

const STORAGE_KEY = 'musickly_swara_lokam_v2'

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : { completed: [], xp: 0, streak: 0 }
  } catch {
    return { completed: [], xp: 0, streak: 0 }
  }
}

function shuffleArray(arr) {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export default function SwaraLokamGame() {
  const navigate = useNavigate()
  const [progress, setProgress] = useState(loadProgress)
  const [view, setView] = useState('map') // 'map' | 'world' | 'door'
  const [selectedWorldNum, setSelectedWorldNum] = useState(1)
  const [selectedRagaIdx, setSelectedRagaIdx] = useState(0)

  // Door & Puzzle State
  const [started, setStarted] = useState(false)
  const [aroUnlocked, setAroUnlocked] = useState(false)
  const [avaUnlocked, setAvaUnlocked] = useState(false)
  const [activePhase, setActivePhase] = useState('aro') // 'aro' | 'ava' | 'open'
  const [availableTiles, setAvailableTiles] = useState([])
  const [answerTiles, setAnswerTiles] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [playingIdx, setPlayingIdx] = useState(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  }, [progress])

  useEffect(() => {
    return () => stopSequence()
  }, [])

  const isWorldCompleted = (world) =>
    world.ragas.every((r) => progress.completed.includes(r.challengeId))

  const isWorldUnlocked = (worldNum) => {
    if (worldNum === 1) return true
    const prevWorld = SWARA_LOKAM_WORLDS.find((w) => w.worldNumber === worldNum - 1)
    return prevWorld ? isWorldCompleted(prevWorld) : false
  }

  const isRagaUnlocked = (world, rIdx) => {
    if (!isWorldUnlocked(world.worldNumber)) return false
    if (rIdx === 0) return true
    return progress.completed.includes(world.ragas[rIdx - 1].challengeId)
  }

  const currentWorld =
    SWARA_LOKAM_WORLDS.find((w) => w.worldNumber === selectedWorldNum) || SWARA_LOKAM_WORLDS[0]
  const currentRaga = currentWorld.ragas[selectedRagaIdx] || currentWorld.ragas[0]

  const initPuzzle = (seq) => {
    const tagged = seq.map((code, idx) => ({ uid: `${code}-${idx}-${Math.random()}`, code }))
    setAvailableTiles(shuffleArray(tagged))
    setAnswerTiles([])
    setFeedback(null)
  }

  const openRagaDoor = (worldNum, rIdx) => {
    setSelectedWorldNum(worldNum)
    setSelectedRagaIdx(rIdx)
    setStarted(false)
    setAroUnlocked(false)
    setAvaUnlocked(false)
    setActivePhase('aro')
    setFeedback(null)
    setView('door')
  }

  const startChallenge = () => {
    setStarted(true)
    setActivePhase('aro')
    initPuzzle(currentRaga.aro)
  }

  const moveToAnswer = (tile) => {
    playSwara(tile.code, 0.35)
    setAvailableTiles((prev) => prev.filter((t) => t.uid !== tile.uid))
    setAnswerTiles((prev) => [...prev, tile])
    setFeedback(null)
  }

  const moveToAvailable = (tile) => {
    setAnswerTiles((prev) => prev.filter((t) => t.uid !== tile.uid))
    setAvailableTiles((prev) => [...prev, tile])
    setFeedback(null)
  }

  const handleCheckAnswer = () => {
    const expected = activePhase === 'aro' ? currentRaga.aro : currentRaga.ava
    const userSeq = answerTiles.map((t) => t.code)
    const isMatch =
      userSeq.length === expected.length && userSeq.every((c, i) => c === expected[i])

    if (!isMatch) {
      setFeedback({ type: 'err', text: 'Not quite! Listen to the scale and check the swara order.' })
      return
    }

    if (activePhase === 'aro') {
      setAroUnlocked(true)
      setFeedback({ type: 'ok', text: 'Arohanam Lock Opened! Now arrange the Avarohanam.' })
      setTimeout(() => {
        setActivePhase('ava')
        initPuzzle(currentRaga.ava)
      }, 900)
    } else {
      setAvaUnlocked(true)
      setActivePhase('open')
      setFeedback({ type: 'ok', text: `Door Unlocked! You mastered ${currentRaga.name}!` })

      if (!progress.completed.includes(currentRaga.challengeId)) {
        setProgress((prev) => ({
          completed: [...prev.completed, currentRaga.challengeId],
          xp: prev.xp + 30,
          streak: prev.streak + 1,
        }))
      }
    }
  }

  const playScalePreview = (seq) => {
    playSequence(seq, {
      stepMs: 420,
      onStep: (i) => setPlayingIdx(i),
      onDone: () => setPlayingIdx(null),
    })
  }

  return (
    <div className="page-content sl-page">
      <div className="sl-topbar">
        <button className="btn-secondary" onClick={() => navigate('/games')}>
          <ChevronLeft size={16} /> Games Corner
        </button>
        <div className="gamification-bar">
          <div className="stat-pill xp">
            <Zap size={15} /> <span>{progress.xp} XP</span>
          </div>
          <div className="stat-pill streak">
            <Flame size={15} /> <span>{progress.streak} Streak</span>
          </div>
          <div className="stat-pill stars">
            <Trophy size={15} /> <span>{progress.completed.length} / 49 Ragas</span>
          </div>
        </div>
      </div>

      {/* WORLD MAP VIEW */}
      {view === 'map' && (
        <div className="sl-map-view">
          <div className="sl-hero">
            <span className="eyebrow">KNOW THE RAGA · ARRANGE THE SWARAS · UNLOCK THE WORLD</span>
            <h1>Swara Lokam</h1>
            <p>Unlock all 7 magical doors in each world to advance across 7 Carnatic realms.</p>
          </div>

          <div className="sl-worlds-grid">
            {SWARA_LOKAM_WORLDS.map((w) => {
              const unlocked = isWorldUnlocked(w.worldNumber)
              const completed = isWorldCompleted(w)
              const doneCount = w.ragas.filter((r) =>
                progress.completed.includes(r.challengeId)
              ).length
              const pct = Math.round((doneCount / 7) * 100)

              return (
                <button
                  key={w.worldNumber}
                  disabled={!unlocked}
                  className={`sl-world-card ${completed ? 'completed' : ''} ${
                    !unlocked ? 'locked' : ''
                  }`}
                  onClick={() => {
                    setSelectedWorldNum(w.worldNumber)
                    setView('world')
                  }}
                >
                  <div className="sl-world-top">
                    <span className="badge">World {w.worldNumber}</span>
                    {completed ? (
                      <CheckCircle2 size={20} className="icon-done" />
                    ) : unlocked ? (
                      <Unlock size={20} className="icon-open" />
                    ) : (
                      <Lock size={20} className="icon-locked" />
                    )}
                  </div>
                  <h3>{w.name}</h3>
                  <p>{w.theme}</p>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="progress-label">{doneCount} / 7 Doors Opened</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* WORLD RAGA SELECTION VIEW */}
      {view === 'world' && (
        <div className="sl-world-view">
          <button className="btn-secondary" onClick={() => setView('map')}>
            <ChevronLeft size={16} /> All 7 Worlds
          </button>

          <div className="sl-world-header">
            <h2>
              World {currentWorld.worldNumber}: {currentWorld.name}
            </h2>
            <p>{currentWorld.theme} — Complete all 7 raga doors in order.</p>
          </div>

          <div className="sl-ragas-grid">
            {currentWorld.ragas.map((r, idx) => {
              const unlocked = isRagaUnlocked(currentWorld, idx)
              const done = progress.completed.includes(r.challengeId)
              return (
                <button
                  key={r.challengeId}
                  disabled={!unlocked}
                  className={`sl-raga-door-card ${done ? 'done' : ''} ${!unlocked ? 'locked' : ''}`}
                  onClick={() => openRagaDoor(currentWorld.worldNumber, idx)}
                >
                  <span className="badge">Door {idx + 1}</span>
                  <strong>{r.name}</strong>
                  {done ? (
                    <span className="door-status ok">Unlocked</span>
                  ) : unlocked ? (
                    <span className="door-status open">Enter</span>
                  ) : (
                    <span className="door-status locked">Locked</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* MAGICAL TWO-LOCK DOOR & PUZZLE VIEW */}
      {view === 'door' && (
        <div className="sl-door-view">
          <button className="btn-secondary" onClick={() => setView('world')}>
            <ChevronLeft size={16} /> Back to {currentWorld.name}
          </button>

          <div className={`sl-magical-door ${activePhase === 'open' ? 'door-opened' : ''}`}>
            <div className="sl-door-meta">
              <span className="badge">
                World {currentWorld.worldNumber} · Door {selectedRagaIdx + 1}
              </span>
              <h2>{currentRaga.name}</h2>
            </div>

            <div className="sl-locks-row">
              <div className={`sl-lock-badge ${aroUnlocked ? 'unlocked' : ''}`}>
                {aroUnlocked ? <Unlock size={18} /> : <Lock size={18} />}
                <span>Arohanam Lock</span>
              </div>
              <div className="sl-door-icon">
                <DoorOpen size={42} />
              </div>
              <div className={`sl-lock-badge ${avaUnlocked ? 'unlocked' : ''}`}>
                {avaUnlocked ? <Unlock size={18} /> : <Lock size={18} />}
                <span>Avarohanam Lock</span>
              </div>
            </div>

            {!started && (
              <button className="btn-primary sl-start-btn" onClick={startChallenge}>
                <Sparkles size={16} /> Start Challenge
              </button>
            )}
          </div>

          {started && activePhase !== 'open' && (
            <div className="sl-puzzle-card">
              <div className="sl-puzzle-head">
                <h3>
                  {activePhase === 'aro'
                    ? `Arrange Arohanam (Ascending) — ${currentRaga.name}`
                    : `Arrange Avarohanam (Descending) — ${currentRaga.name}`}
                </h3>
                <button
                  className="btn-secondary"
                  onClick={() =>
                    playScalePreview(activePhase === 'aro' ? currentRaga.aro : currentRaga.ava)
                  }
                >
                  <Volume2 size={15} /> Listen Reference
                </button>
              </div>

              <div className="sl-drop-zone">
                <span className="zone-label">Your Sequence (tap tiles to remove):</span>
                <div className="sl-tiles-row">
                  {answerTiles.map((tile, i) => (
                    <button
                      key={tile.uid}
                      className={`sl-tile answer ${playingIdx === i ? 'playing' : ''}`}
                      onClick={() => moveToAvailable(tile)}
                    >
                      {tile.code.replace('^', '̇')}
                    </button>
                  ))}
                  {answerTiles.length === 0 && (
                    <span className="zone-placeholder">Tap swara tiles below in order...</span>
                  )}
                </div>
              </div>

              <div className="sl-pool-zone">
                <span className="zone-label">Available Swara Tiles:</span>
                <div className="sl-tiles-row">
                  {availableTiles.map((tile) => (
                    <button
                      key={tile.uid}
                      className="sl-tile pool"
                      onClick={() => moveToAnswer(tile)}
                    >
                      {tile.code.replace('^', '̇')}
                    </button>
                  ))}
                </div>
              </div>

              {feedback && (
                <div className={`sl-feedback ${feedback.type}`}>{feedback.text}</div>
              )}

              <div className="sl-puzzle-actions">
                <button
                  className="btn-secondary"
                  onClick={() =>
                    initPuzzle(activePhase === 'aro' ? currentRaga.aro : currentRaga.ava)
                  }
                >
                  <RotateCcw size={15} /> Reset
                </button>
                <button className="btn-primary" onClick={handleCheckAnswer}>
                  <Play size={15} /> Check Answer
                </button>
              </div>
            </div>
          )}

          {activePhase === 'open' && (
            <div className="sl-success-card">
              <h3>{currentRaga.name} Door Opened! (+30 XP)</h3>
              <p>Both Arohanam and Avarohanam locks are unlocked.</p>
              {selectedRagaIdx < 6 ? (
                <button
                  className="btn-primary"
                  onClick={() => openRagaDoor(currentWorld.worldNumber, selectedRagaIdx + 1)}
                >
                  Next Raga Door →
                </button>
              ) : (
                <button className="btn-primary" onClick={() => setView('map')}>
                  World Complete! Return to World Map →
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
