import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  ChevronLeft,
  Clock,
  Flame,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react'
import { getRagas } from '../../services/api'
import { useProgress } from '../../context/ProgressContext'
import { SHRUTI_FREQS, getShruti } from '../../services/carnaticAudio'
import './RagaDetective.css'

const BEST_SCORE_KEY = 'musickly_raga_detective_best_v1'
const SHRT_ORDER = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const STHANA_BY_CODE = {
  S: 0,
  R1: 1,
  R2: 2,
  G1: 2,
  R3: 3,
  G2: 3,
  G3: 4,
  M1: 5,
  M2: 6,
  P: 7,
  D1: 8,
  D2: 9,
  N1: 9,
  D3: 10,
  N2: 10,
  N3: 11,
  'S^': 12,
  'Ṡ': 12,
}

const DIFFICULTIES = {
  beginner: { label: 'Beginner', questions: 5, timeLimit: 20, maxReplays: 3 },
  explorer: { label: 'Explorer', questions: 8, timeLimit: 15, maxReplays: 2 },
  intermediate: { label: 'Intermediate', questions: 10, timeLimit: 12, maxReplays: 2 },
  advanced: { label: 'Advanced', questions: 12, timeLimit: 10, maxReplays: 1 },
  master: { label: 'Master', questions: 15, timeLimit: 8, maxReplays: 1 },
}

function parseScale(str) {
  return String(str || '')
    .split(/\s+/)
    .filter(Boolean)
    .map((c) => STHANA_BY_CODE[c])
    .filter((v) => typeof v === 'number')
}

function shuffle(arr) {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/**
 * Build a musically valid phrase from a raga's authentic Arohanam and Avarohanam.
 */
function buildPhraseForRaga(raga, qIndex, diffKey) {
  const aro = parseScale(raga.arohanam?.modern || raga.arohanam?.book)
  const ava = parseScale(raga.avarohanam?.modern || raga.avarohanam?.book)
  if (aro.length < 4 || ava.length < 4) return null

  const variant = qIndex % 3
  if (diffKey === 'beginner') {
    return variant === 0
      ? aro.slice(0, Math.min(6, aro.length))
      : variant === 1
        ? ava.slice(0, Math.min(6, ava.length))
        : [...aro.slice(0, 4), ...ava.slice(-3)]
  }
  if (variant === 0) return [...aro, ...ava.slice(1, 4)]
  if (variant === 1) return [...ava.slice(0, 5), ...aro.slice(1, 5)]
  return [...aro.slice(1), ...ava.slice(1)]
}

export default function RagaDetective() {
  const navigate = useNavigate()
  const { completeQuiz } = useProgress()
  const iframeRef = useRef(null)
  const cancelPlaybackRef = useRef(false)

  const [ragas, setRagas] = useState([])
  const [difficulty, setDifficulty] = useState('beginner')
  const [bestScore, setBestScore] = useState(() => {
    try {
      return Number(localStorage.getItem(BEST_SCORE_KEY) || 0)
    } catch {
      return 0
    }
  })

  // Round state: 'idle' | 'playing_audio' | 'awaiting_answer' | 'feedback' | 'summary'
  const [phase, setPhase] = useState('idle')
  const [qIndex, setQIndex] = useState(0)
  const [questionPool, setQuestionPool] = useState([])
  const [selectedOptionId, setSelectedOptionId] = useState(null)
  const [timeLeft, setTimeLeft] = useState(DIFFICULTIES.beginner.timeLimit)
  const [replaysLeft, setReplaysLeft] = useState(DIFFICULTIES.beginner.maxReplays)

  // Score & Streak
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [streak, setStreak] = useState(0)
  const [xpNotice, setXpNotice] = useState('')

  const shrutiName = getShruti()
  const tonicPc = useMemo(() => {
    const idx = SHRT_ORDER.indexOf(shrutiName)
    return idx >= 0 ? idx : 0
  }, [shrutiName])

  useEffect(() => {
    getRagas()
      .then((res) => {
        const list = (res.ragas || res || []).filter(
          (r) => parseScale(r.arohanam?.modern).length >= 4 && parseScale(r.avarohanam?.modern).length >= 4
        )
        setRagas(list)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    return () => {
      cancelPlaybackRef.current = true
    }
  }, [])

  const cfg = DIFFICULTIES[difficulty]
  const currentQ = questionPool[qIndex] || null

  const handleIframeLoad = () => {
    const api = iframeRef.current?.contentWindow?.__virtualSitarPiano
    if (api?.setTonic) api.setTonic(tonicPc)
  }

  const playMidiVisual = useCallback((midi, durationMs = 420) => {
    const api = iframeRef.current?.contentWindow?.__virtualSitarPiano
    if (api?.playMidiVisual) {
      api.playMidiVisual(midi, durationMs, 0.85)
    } else if (api?.playMidi) {
      api.playMidi(midi, durationMs, 0.85)
    }
  }, [])

  const playPhrase = useCallback(
    async (sthanas, startTimerAfter = true) => {
      cancelPlaybackRef.current = false
      setPhase('playing_audio')
      const baseMidi = 60 + tonicPc
      const stepMs = 460
      for (let i = 0; i < sthanas.length; i++) {
        if (cancelPlaybackRef.current) return
        playMidiVisual(baseMidi + sthanas[i], stepMs - 80)
        await new Promise((r) => setTimeout(r, stepMs))
      }
      if (!cancelPlaybackRef.current && startTimerAfter) {
        setPhase('awaiting_answer')
      }
    },
    [playMidiVisual, tonicPc]
  )

  const buildDeck = (diffKey) => {
    const diffCfg = DIFFICULTIES[diffKey]
    const validRagas = ragas.filter((r) => buildPhraseForRaga(r, 0, diffKey) !== null)
    if (validRagas.length < 4) return []

    const deck = []
    for (let i = 0; i < diffCfg.questions; i++) {
      const target = validRagas[i % validRagas.length]
      const phrase = buildPhraseForRaga(target, i, diffKey)
      const distractors = shuffle(validRagas.filter((r) => r.id !== target.id)).slice(0, 3)
      const options = shuffle([target, ...distractors])
      deck.push({ target, phrase, options })
    }
    return shuffle(deck)
  }

  const startGame = (diffKey = difficulty) => {
    cancelPlaybackRef.current = true
    const deck = buildDeck(diffKey)
    if (!deck.length) return
    const diffCfg = DIFFICULTIES[diffKey]

    setDifficulty(diffKey)
    setQuestionPool(deck)
    setQIndex(0)
    setScore(0)
    setCorrectCount(0)
    setStreak(0)
    setSelectedOptionId(null)
    setTimeLeft(diffCfg.timeLimit)
    setReplaysLeft(diffCfg.maxReplays)
    setXpNotice('')

    setTimeout(() => playPhrase(deck[0].phrase, true), 160)
  }

  const handleReplay = () => {
    if (phase !== 'awaiting_answer' || replaysLeft <= 0 || !currentQ) return
    setReplaysLeft((r) => r - 1)
    playPhrase(currentQ.phrase, true)
  }

  // Countdown timer runs only while awaiting_answer
  useEffect(() => {
    if (phase !== 'awaiting_answer') return
    if (timeLeft <= 0) {
      setStreak(0)
      setPhase('feedback')
      return
    }
    const t = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(t)
  }, [phase, timeLeft])

  const handleSelectOption = (opt) => {
    if (phase !== 'awaiting_answer' || !currentQ) return
    cancelPlaybackRef.current = true
    setSelectedOptionId(opt.id)
    setPhase('feedback')

    const isRight = opt.id === currentQ.target.id
    if (isRight) {
      const speedBonus = Math.max(0, timeLeft * 2)
      const streakBonus = streak * 5
      const gained = 20 + speedBonus + streakBonus
      setScore((prev) => {
        const next = prev + gained
        if (next > bestScore) {
          setBestScore(next)
          localStorage.setItem(BEST_SCORE_KEY, String(next))
        }
        return next
      })
      setCorrectCount((c) => c + 1)
      setStreak((s) => s + 1)
    } else {
      setStreak(0)
    }
  }

  const handleNextQuestion = () => {
    cancelPlaybackRef.current = true
    if (qIndex + 1 >= questionPool.length) {
      setPhase('summary')
      if (correctCount > 0) {
        const acc = Math.round((correctCount / questionPool.length) * 100)
        completeQuiz({
          quizType: 'raga_detective',
          quizId: difficulty,
          title: `Raga Detective (${cfg.label})`,
          score,
          maxScore: questionPool.length * 10,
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
    const nextIdx = qIndex + 1
    setQIndex(nextIdx)
    setSelectedOptionId(null)
    setTimeLeft(cfg.timeLimit)
    setReplaysLeft(cfg.maxReplays)
    setTimeout(() => playPhrase(questionPool[nextIdx].phrase, true), 150)
  }

  const progressPct = questionPool.length
    ? Math.round(((qIndex + (phase === 'summary' ? 1 : 0)) / questionPool.length) * 100)
    : 0

  return (
    <div className="page-content rd-page">
      <div className="rd-header">
        <div>
          <button className="btn-secondary rd-back" onClick={() => navigate('/games')}>
            <ChevronLeft size={15} /> Games Corner
          </button>
          <span className="eyebrow">
            PIANO RAGA IDENTIFICATION · SA = {shrutiName} ({Math.round(SHRUTI_FREQS[shrutiName] || 261.63)} Hz)
          </span>
          <h1>Raga Detective</h1>
        </div>

        <div className="sour-hud">
          <div className={`hud-pill timer ${phase === 'awaiting_answer' && timeLeft <= 5 ? 'low-time' : ''}`}>
            <Clock size={16} /> <span>00:{String(timeLeft).padStart(2, '0')}</span>
          </div>
          <div className="hud-pill">
            <Flame size={16} className="heart-full" /> <span>{streak} Streak</span>
          </div>
          <div className="hud-pill">
            <Trophy size={16} /> <span>Score: {score} (Best: {bestScore})</span>
          </div>
        </div>
      </div>

      {/* 5 Difficulty Levels */}
      <div className="rd-diff-bar">
        {Object.entries(DIFFICULTIES).map(([key, info]) => (
          <button
            key={key}
            className={difficulty === key ? 'tab-btn active' : 'tab-btn'}
            onClick={() => startGame(key)}
            disabled={ragas.length < 4}
          >
            {info.label} ({info.questions}Q · {info.timeLimit}s)
          </button>
        ))}
      </div>

      {/* Progress & Status */}
      {phase !== 'idle' && phase !== 'summary' && (
        <div className="rd-status-strip">
          <span>
            Question <strong>{qIndex + 1} / {questionPool.length}</strong>
          </span>
          <div className="progress-track rd-progress">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="badge">
            {phase === 'playing_audio' && 'Playing on Piano...'}
            {phase === 'awaiting_answer' && 'Identify the Raga!'}
            {phase === 'feedback' && 'Review'}
          </span>
          {phase === 'awaiting_answer' && (
            <button
              className="btn-secondary"
              disabled={replaysLeft <= 0}
              onClick={handleReplay}
            >
              <Volume2 size={14} /> Replay ({replaysLeft})
            </button>
          )}
        </div>
      )}

      {phase === 'idle' && (
        <div className="rd-start-card">
          <h2>Listen to the Piano. Name the Raga.</h2>
          <p>
            Our 3D Virtual Sitar Piano will play a melodic phrase from one of the{' '}
            {ragas.length} ragas in your MUSICKLY Raga Library. Watch the keys,
            listen carefully, and choose the matching raga below.
          </p>
          <button
            className="btn-primary"
            disabled={ragas.length < 4}
            onClick={() => startGame(difficulty)}
          >
            <Play size={16} /> Start {cfg.label} Case
          </button>
        </div>
      )}

      {phase === 'summary' && (
        <div className="rd-start-card">
          <Trophy size={36} className="icon-open" />
          <h2>Case Closed — {cfg.label} Complete!</h2>
          <p>
            Accuracy: <strong>{Math.round((correctCount / questionPool.length) * 100)}%</strong> ({correctCount}/{questionPool.length}) · Score: <strong>{score}</strong>
          </p>
          {xpNotice && <span className="badge ok">{xpNotice}</span>}
          <button className="btn-primary" onClick={() => startGame(difficulty)}>
            <RotateCcw size={16} /> Play Again
          </button>
        </div>
      )}

      {/* Existing 3D Virtual Sitar Piano */}
      <div className="rd-piano-wrap">
        <iframe
          ref={iframeRef}
          onLoad={handleIframeLoad}
          src="/virtual-sitar-piano/index.html"
          title="3D Virtual Sitar Piano"
          className="rd-piano-iframe"
          allow="autoplay"
        />
      </div>

      {/* 4 Raga Options Directly BELOW the Piano */}
      {(phase === 'playing_audio' || phase === 'awaiting_answer' || phase === 'feedback') && currentQ && (
        <div className="rd-options-section">
          <div className="rd-options-grid">
            {currentQ.options.map((opt) => {
              const isCorrectOpt = opt.id === currentQ.target.id
              const isPicked = opt.id === selectedOptionId
              let stateClass = ''
              if (phase === 'feedback') {
                if (isCorrectOpt) stateClass = 'opt-correct'
                else if (isPicked) stateClass = 'opt-wrong'
              }

              return (
                <button
                  key={opt.id}
                  disabled={phase !== 'awaiting_answer'}
                  className={`rd-option-card ${stateClass}`}
                  onClick={() => handleSelectOption(opt)}
                >
                  <span className="rd-opt-type">{opt.type || 'Raga'}</span>
                  <strong>{opt.name}</strong>
                </button>
              )
            })}
          </div>

          {phase === 'feedback' && (
            <div className={`result-banner ${selectedOptionId === currentQ.target.id ? 'ok' : 'err'}`}>
              <div className="result-title">
                {selectedOptionId === currentQ.target.id ? (
                  <CheckCircle2 size={20} />
                ) : (
                  <XCircle size={20} />
                )}
                <strong>
                  {selectedOptionId === currentQ.target.id
                    ? `Correct! That was ${currentQ.target.name}.`
                    : `The raga was ${currentQ.target.name}.`}
                </strong>
              </div>
              <p>
                <strong>Arohanam:</strong> {currentQ.target.arohanam?.display_modern} ·{' '}
                <strong>Avarohanam:</strong> {currentQ.target.avarohanam?.display_modern}
              </p>
              {currentQ.target.notes && <p>{currentQ.target.notes}</p>}
              <button className="btn-primary" onClick={handleNextQuestion}>
                <Sparkles size={15} />{' '}
                {qIndex + 1 >= questionPool.length ? 'Finish Round' : 'Next Question'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
