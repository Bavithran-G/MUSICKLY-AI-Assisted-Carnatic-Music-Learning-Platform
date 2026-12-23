import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  ChevronLeft,
  Clock,
  Flame,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react'
import { useProgress } from '../../context/ProgressContext'
import { SHRUTI_FREQS, getShruti } from '../../services/carnaticAudio'
import './SwaraSprint.css'

const SHRT_ORDER = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const BEST_KEY = 'musickly_swara_sprint_best_v1'

const DIFFICULTIES = {
  beginner: {
    label: 'Beginner',
    duration: 90,
    xpPerHit: 5,
    pool: [
      { label: 'SA', sthanas: [0] },
      { label: 'RI', sthanas: [2] },
      { label: 'GA', sthanas: [4] },
      { label: 'MA', sthanas: [5] },
      { label: 'PA', sthanas: [7] },
      { label: 'DHA', sthanas: [9] },
      { label: 'NI', sthanas: [11] },
    ],
  },
  intermediate: {
    label: 'Intermediate',
    duration: 75,
    xpPerHit: 8,
    pool: [
      { label: 'SA', sthanas: [0] },
      { label: 'RI1', sthanas: [1] },
      { label: 'RI2', sthanas: [2] },
      { label: 'GA2', sthanas: [3] },
      { label: 'GA3', sthanas: [4] },
      { label: 'MA1', sthanas: [5] },
      { label: 'MA2', sthanas: [6] },
      { label: 'PA', sthanas: [7] },
      { label: 'DHA1', sthanas: [8] },
      { label: 'DHA2', sthanas: [9] },
      { label: 'NI2', sthanas: [10] },
      { label: 'NI3', sthanas: [11] },
    ],
  },
  advanced: {
    label: 'Advanced',
    duration: 60,
    xpPerHit: 12,
    pool: [
      { label: 'SA', sthanas: [0] },
      { label: 'RI1', sthanas: [1] },
      { label: 'RI2 / GA1', sthanas: [2] },
      { label: 'GA2 / RI3', sthanas: [3] },
      { label: 'GA3', sthanas: [4] },
      { label: 'MA1', sthanas: [5] },
      { label: 'MA2', sthanas: [6] },
      { label: 'PA', sthanas: [7] },
      { label: 'DHA1', sthanas: [8] },
      { label: 'DHA2 / NI1', sthanas: [9] },
      { label: 'NI2 / DHA3', sthanas: [10] },
      { label: 'NI3', sthanas: [11] },
    ],
  },
}

function pickRandomSwara(pool, prevLabel) {
  const candidates = pool.filter((s) => s.label !== prevLabel)
  const source = candidates.length > 0 ? candidates : pool
  return source[Math.floor(Math.random() * source.length)]
}

export default function SwaraSprint() {
  const navigate = useNavigate()
  const { completeQuiz } = useProgress()
  const iframeRef = useRef(null)
  const lockRef = useRef(false)
  const questionStartRef = useRef(Date.now())

  const [difficulty, setDifficulty] = useState('beginner')
  const [phase, setPhase] = useState('ready') // 'ready' | 'playing' | 'results'
  const [timeLeft, setTimeLeft] = useState(DIFFICULTIES.beginner.duration)
  const [targetSwara, setTargetSwara] = useState(DIFFICULTIES.beginner.pool[0])

  // Stats
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [feedbackState, setFeedbackState] = useState(null) // 'correct' | 'wrong' | null
  const [xpNotice, setXpNotice] = useState('')
  const [bestScore, setBestScore] = useState(() => {
    try {
      return Number(localStorage.getItem(BEST_KEY) || 0)
    } catch {
      return 0
    }
  })

  const shrutiName = getShruti()
  const tonicPc = useMemo(() => {
    const idx = SHRT_ORDER.indexOf(shrutiName)
    return idx >= 0 ? idx : 0
  }, [shrutiName])

  const cfg = DIFFICULTIES[difficulty]

  const handleIframeLoad = () => {
    const api = iframeRef.current?.contentWindow?.__virtualSitarPiano
    if (api?.setTonic) api.setTonic(tonicPc)
  }

  const startSprint = useCallback(
    (diffKey = difficulty) => {
      const nextCfg = DIFFICULTIES[diffKey]
      setDifficulty(diffKey)
      setPhase('playing')
      setTimeLeft(nextCfg.duration)
      setScore(0)
      setCorrectCount(0)
      setWrongCount(0)
      setStreak(0)
      setBestStreak(0)
      setFeedbackState(null)
      setXpNotice('')
      setTargetSwara(pickRandomSwara(nextCfg.pool, null))
      questionStartRef.current = Date.now()
      lockRef.current = false
    },
    [difficulty]
  )

  // Countdown timer
  useEffect(() => {
    if (phase !== 'playing') return
    if (timeLeft <= 0) {
      setPhase('results')
      if (correctCount > 0) {
        const totalTries = correctCount + wrongCount
        const acc = totalTries > 0 ? Math.round((correctCount / totalTries) * 100) : 0
        completeQuiz({
          quizType: 'swara_sprint',
          quizId: difficulty,
          title: `Swara Sprint (${cfg.label})`,
          score,
          maxScore: Math.max(10, totalTries * 10),
          accuracy: acc,
          repeatableDaily: true,
        })
          .then((res) => {
            if (res?.earned_xp > 0) setXpNotice(`+${res.earned_xp} XP saved!`)
          })
          .catch(() => {})
      }
      return
    }
    const id = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(id)
  }, [phase, timeLeft, correctCount])

  // Listen for real 3D Piano key presses
  useEffect(() => {
    const onMessage = (event) => {
      const data = event.data
      if (!data || data.type !== 'VSP_NOTE_ON') return
      if (phase !== 'playing' || lockRef.current) return

      lockRef.current = true
      setTimeout(() => {
        lockRef.current = false
      }, 200)

      const playedSthana = ((data.midi - tonicPc) % 12 + 12) % 12
      const isHit = targetSwara.sthanas.includes(playedSthana)

      if (isHit) {
        const elapsedMs = Date.now() - questionStartRef.current
        const speedBonus = elapsedMs < 1800 ? 5 : 0
        const nextStreak = streak + 1
        const streakBonus = nextStreak >= 3 ? 5 : 0
        const points = 10 + speedBonus + streakBonus

        setScore((prev) => {
          const next = prev + points
          if (next > bestScore) {
            setBestScore(next)
            localStorage.setItem(BEST_KEY, String(next))
          }
          return next
        })
        setCorrectCount((c) => c + 1)
        setStreak(nextStreak)
        setBestStreak((b) => Math.max(b, nextStreak))
        setFeedbackState('correct')

        setTimeout(() => {
          setFeedbackState(null)
          setTargetSwara((prev) => pickRandomSwara(cfg.pool, prev.label))
          questionStartRef.current = Date.now()
        }, 220)
      } else {
        setWrongCount((w) => w + 1)
        setStreak(0)
        setFeedbackState('wrong')
        setTimeout(() => setFeedbackState(null), 260)
      }
    }

    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [phase, tonicPc, targetSwara, streak, bestScore, cfg.pool])

  const totalAttempts = correctCount + wrongCount
  const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 100
  const rating =
    accuracy >= 90 && correctCount >= 10
      ? 'Vidwan Speed!'
      : accuracy >= 75
        ? 'Sharp Ear'
        : 'Keep Practising'

  return (
    <div className="page-content sprint-page">
      <div className="sprint-header">
        <div>
          <button className="btn-secondary sprint-back" onClick={() => navigate('/games')}>
            <ChevronLeft size={15} /> Exit to Games
          </button>
          <span className="eyebrow">
            SWARA SPRINT · {cfg.label.toUpperCase()} · SA = {shrutiName} ({Math.round(SHRUTI_FREQS[shrutiName] || 261.63)} Hz)
          </span>
          <h1>Swara Sprint</h1>
        </div>

        <div className="sour-hud">
          <div className={`hud-pill timer ${phase === 'playing' && timeLeft <= 10 ? 'low-time' : ''}`}>
            <Clock size={16} /> <span>{timeLeft}s</span>
          </div>
          <div className="hud-pill">
            <Zap size={16} /> <span>Score: {score}</span>
          </div>
          <div className="hud-pill">
            <Flame size={16} className="heart-full" /> <span>{streak} Streak</span>
          </div>
        </div>
      </div>

      {/* Difficulty Selector */}
      <div className="sprint-diff-row">
        {Object.entries(DIFFICULTIES).map(([key, info]) => (
          <button
            key={key}
            className={difficulty === key ? 'tab-btn active' : 'tab-btn'}
            onClick={() => {
              setDifficulty(key)
              setPhase('ready')
              setTimeLeft(info.duration)
              setTargetSwara(info.pool[0])
              setFeedbackState(null)
            }}
          >
            {info.label} ({info.duration}s)
          </button>
        ))}
      </div>

      {/* Ready Screen */}
      {phase === 'ready' && (
        <div className="sprint-card">
          <h2>See the Swara. Hit the Key. Beat the Clock!</h2>
          <p>
            A Carnatic swara will appear below. Press its matching key directly on
            the 3D Virtual Sitar Piano as fast as you can!
          </p>
          <button className="btn-primary" onClick={() => startSprint(difficulty)}>
            <Play size={16} /> Play {cfg.label} ({cfg.duration}s)
          </button>
        </div>
      )}

      {/* Active Arcade Swara Display */}
      {phase === 'playing' && (
        <div className={`sprint-stage-card ${feedbackState || ''}`}>
          <div className="sprint-mini-stats">
            <span className="ok-text">
              <CheckCircle2 size={14} /> {correctCount} Correct
            </span>
            <span className="err-text">
              <XCircle size={14} /> {wrongCount} Wrong
            </span>
          </div>
          <div className="sprint-swara-display" aria-live="polite">
            {targetSwara.label}
          </div>
          <span className="sprint-hint">Play this swara on the 3D piano below</span>
        </div>
      )}

      {/* Results Screen */}
      {phase === 'results' && (
        <div className="sprint-card">
          <Trophy size={36} className="icon-open" />
          <h2>Time&apos;s Up — {rating}</h2>
          <div className="sprint-results-grid">
            <div className="metric-box">
              <span>Final Score</span>
              <strong>{score}</strong>
            </div>
            <div className="metric-box">
              <span>Correct / Wrong</span>
              <strong>{correctCount} / {wrongCount}</strong>
            </div>
            <div className="metric-box">
              <span>Accuracy</span>
              <strong>{accuracy}%</strong>
            </div>
            <div className="metric-box">
              <span>Best Streak</span>
              <strong>{bestStreak}</strong>
            </div>
          </div>
          {xpNotice && <span className="badge ok">{xpNotice}</span>}
          <div className="sprint-actions">
            <button className="btn-primary" onClick={() => startSprint(difficulty)}>
              <RotateCcw size={15} /> Play Again
            </button>
            <button className="btn-secondary" onClick={() => setPhase('ready')}>
              Change Difficulty
            </button>
            <button className="btn-secondary" onClick={() => navigate('/games')}>
              Return to Games
            </button>
          </div>
        </div>
      )}

      {/* Exact Existing 3D Virtual Sitar Piano */}
      <div className="sprint-piano-wrap">
        <iframe
          ref={iframeRef}
          onLoad={handleIframeLoad}
          src="/virtual-sitar-piano/index.html"
          title="3D Virtual Sitar Piano"
          className="sprint-piano-iframe"
          allow="autoplay"
        />
      </div>
    </div>
  )
}
