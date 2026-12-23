import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  ChevronLeft,
  Clock,
  Heart,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Turtle,
  Volume2,
  XCircle,
} from 'lucide-react'
import { getRagas } from '../../services/api'
import { useProgress } from '../../context/ProgressContext'
import { SHRUTI_FREQS, getShruti } from '../../services/carnaticAudio'
import './SourNoteGame.css'

const PROGRESS_KEY = 'musickly_sour_note_15ragas_v1'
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
const SWARA_NAMES = ['Sa', 'Ri1', 'Ri2', 'Ga2', 'Ga3', 'Ma1', 'Ma2', 'Pa', 'Dha1', 'Dha2', 'Ni2', 'Ni3']

const TIER_CONFIG = {
  beginner: {
    label: 'Beginner',
    timeLimit: 35,
    maxReplays: 3,
    ragaIds: [
      'RAGA-MAYAMALAVAGOWLA',
      'RAGA-MOHANA',
      'RAGA-SUDDHA-SAVERI',
      'RAGA-MALAHARI',
      'RAGA-SANKARABHARANAM',
    ],
  },
  intermediate: {
    label: 'Intermediate',
    timeLimit: 25,
    maxReplays: 2,
    ragaIds: [
      'RAGA-KALYANI',
      'RAGA-SAVERI',
      'RAGA-ARABHI',
      'RAGA-BILAHARI',
      'RAGA-KAMBOJI',
    ],
  },
  advanced: {
    label: 'Advanced',
    timeLimit: 18,
    maxReplays: 1,
    ragaIds: [
      'RAGA-ANANDA-BHAIRAVI',
      'RAGA-SHREE',
      'RAGA-BHAIRAVI',
      'RAGA-HARI-KEDARAGOWLA',
      'RAGA-KAMAS',
    ],
  },
}

const TIER_ORDER = ['beginner', 'intermediate', 'advanced']

function parseArohanam(raga) {
  const str = raga?.arohanam?.modern || raga?.arohanam?.book || ''
  return str
    .split(/\s+/)
    .filter(Boolean)
    .map((code) => ({
      code,
      sthana: STHANA_BY_CODE[code] ?? 0,
    }))
}

/**
 * Deterministically build a sour-note challenge from an authentic dataset raga.
 * Picks an interior note and swaps it with a pitch strictly OUTSIDE the raga's scale.
 */
function buildChallengeForRaga(raga, difficulty) {
  const seq = parseArohanam(raga)
  const inScaleSet = new Set(seq.map((n) => n.sthana % 12))

  // Choose an interior note (never starting/ending Sa)
  const sourIndex = Math.max(1, Math.min(seq.length - 2, Math.floor(seq.length / 2)))
  const expected = seq[sourIndex]

  // Prefer subtle 1-semitone shift for intermediate/advanced, clearer shift for beginner
  const preferredOffsets = difficulty === 'beginner' ? [2, -2, 1, -1, 3] : [1, -1, 2, -2]
  let sourSthana = (expected.sthana + 1) % 12
  for (const delta of preferredOffsets) {
    const candidate = ((expected.sthana + delta) % 12 + 12) % 12
    if (!inScaleSet.has(candidate)) {
      sourSthana = candidate
      break
    }
  }

  const sourCode = SWARA_NAMES[sourSthana]
  const playedSequence = seq.map((n, idx) =>
    idx === sourIndex ? { code: sourCode, sthana: sourSthana, isSour: true } : { ...n, isSour: false }
  )

  return {
    ragaId: raga.id,
    ragaName: raga.name,
    correctSequence: seq,
    playedSequence,
    sourIndex,
    expectedSthana: expected.sthana % 12,
    expectedLabel: SWARA_NAMES[expected.sthana % 12],
    sourSthana,
    sourLabel: sourCode,
    explanation: `In ${raga.name}, "${sourCode}" does not belong in the arohanam here. The correct swara is "${SWARA_NAMES[expected.sthana % 12]}".`,
  }
}

function loadCompletedRagas() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function formatTime(secs) {
  const s = Math.max(0, secs)
  return `00:${String(s).padStart(2, '0')}`
}

export default function SourNoteGame() {
  const navigate = useNavigate()
  const { completeQuiz } = useProgress()
  const iframeRef = useRef(null)
  const playbackCancelRef = useRef(false)
  const answerLockRef = useRef(false)

  const [ragasMap, setRagasMap] = useState({})
  const [completedRagas, setCompletedRagas] = useState(loadCompletedRagas)
  const [difficulty, setDifficulty] = useState('beginner')
  const [selectedRagaId, setSelectedRagaId] = useState('RAGA-MAYAMALAVAGOWLA')

  // State machine: 'idle' | 'playing_audio' | 'awaiting_answer' | 'won' | 'lost' | 'timeout'
  const [phase, setPhase] = useState('idle')
  const [attemptsLeft, setAttemptsLeft] = useState(3)
  const [timeLeft, setTimeLeft] = useState(TIER_CONFIG.beginner.timeLimit)
  const [replaysLeft, setReplaysLeft] = useState(TIER_CONFIG.beginner.maxReplays)
  const [feedback, setFeedback] = useState(null)
  const [xpNotice, setXpNotice] = useState('')

  const shrutiName = getShruti()
  const tonicPc = useMemo(() => {
    const idx = SHRT_ORDER.indexOf(shrutiName)
    return idx >= 0 ? idx : 0
  }, [shrutiName])

  useEffect(() => {
    getRagas()
      .then((res) => {
        const map = {}
        ;(res.ragas || res || []).forEach((r) => {
          const key = r.id || r.raga_id
          if (key) map[key] = r
        })
        setRagasMap(map)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(completedRagas))
  }, [completedRagas])

  useEffect(() => {
    return () => {
      playbackCancelRef.current = true
    }
  }, [])

  const isTierUnlocked = useCallback(
    (tier) => {
      const idx = TIER_ORDER.indexOf(tier)
      if (idx === 0) return true
      const prevTier = TIER_ORDER[idx - 1]
      return TIER_CONFIG[prevTier].ragaIds.every((id) => completedRagas.includes(id))
    },
    [completedRagas]
  )

  const tierCfg = TIER_CONFIG[difficulty]
  const activeRaga = ragasMap[selectedRagaId] || null
  const challenge = useMemo(
    () => (activeRaga ? buildChallengeForRaga(activeRaga, difficulty) : null),
    [activeRaga, difficulty]
  )

  const handleIframeLoad = () => {
    const api = iframeRef.current?.contentWindow?.__virtualSitarPiano
    if (api?.setTonic) api.setTonic(tonicPc)
  }

  const playMidiNote = useCallback((midi, durationMs = 420) => {
    const api = iframeRef.current?.contentWindow?.__virtualSitarPiano
    if (api?.playMidiVisual) {
      api.playMidiVisual(midi, durationMs, 0.85)
    } else if (api?.playMidi) {
      api.playMidi(midi, durationMs, 0.85)
    } else if (api?.sitar) {
      api.sitar.unlock?.()
      api.sitar.noteOn(midi, 0.85)
      setTimeout(() => api.sitar.noteOff(midi), durationMs)
    }
  }, [])

  const playSequence = useCallback(
    async (seq, { stepMs = 540, startTimerAfter = false } = {}) => {
      playbackCancelRef.current = false
      setPhase('playing_audio')
      const baseMidi = 60 + tonicPc

      for (let i = 0; i < seq.length; i++) {
        if (playbackCancelRef.current) return
        playMidiNote(baseMidi + seq[i].sthana, Math.max(240, stepMs - 100))
        await new Promise((r) => setTimeout(r, stepMs))
      }

      if (!playbackCancelRef.current && startTimerAfter) {
        answerLockRef.current = false
        setPhase('awaiting_answer')
      }
    },
    [playMidiNote, tonicPc]
  )

  const startRound = (targetRagaId = selectedRagaId, targetTier = difficulty) => {
    const raga = ragasMap[targetRagaId]
    if (!raga) return
    playbackCancelRef.current = true
    answerLockRef.current = true
    const cfg = TIER_CONFIG[targetTier]
    const ch = buildChallengeForRaga(raga, targetTier)

    setDifficulty(targetTier)
    setSelectedRagaId(targetRagaId)
    setAttemptsLeft(3)
    setTimeLeft(cfg.timeLimit)
    setReplaysLeft(cfg.maxReplays)
    setFeedback(null)
    setXpNotice('')
    setPhase('playing_audio')

    setTimeout(() => {
      playSequence(ch.playedSequence, { stepMs: 560, startTimerAfter: true })
    }, 180)
  }

  const handleReplay = (slow = false) => {
    if (!challenge || phase !== 'awaiting_answer' || replaysLeft <= 0) return
    setReplaysLeft((r) => r - 1)
    playSequence(challenge.playedSequence, {
      stepMs: slow ? 850 : 540,
      startTimerAfter: true,
    })
  }

  // Countdown starts ONLY while phase === 'awaiting_answer' (after playback completes)
  useEffect(() => {
    if (phase !== 'awaiting_answer') return
    if (timeLeft <= 0) {
      setPhase('timeout')
      setFeedback({
        type: 'err',
        text: `Time's up! The sour note was ${challenge?.sourLabel}.`,
      })
      return
    }
    const id = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(id)
  }, [phase, timeLeft, challenge])

  // Real 3D Piano Key Click Listener
  useEffect(() => {
    const onMessage = (event) => {
      const data = event.data
      if (!data || data.type !== 'VSP_NOTE_ON') return
      if (phase !== 'awaiting_answer' || !challenge || answerLockRef.current) return

      // Short debounce against accidental double-triggers
      answerLockRef.current = true
      setTimeout(() => {
        answerLockRef.current = false
      }, 280)

      const playedSthana = ((data.midi - tonicPc) % 12 + 12) % 12
      const playedLabel = SWARA_NAMES[playedSthana]

      if (playedSthana === challenge.sourSthana) {
        setPhase('won')
        setFeedback({
          type: 'ok',
          text: `Correct! You caught the sour note "${challenge.sourLabel}" on the piano!`,
        })

        if (!completedRagas.includes(challenge.ragaId)) {
          setCompletedRagas((prev) => [...prev, challenge.ragaId])
        }
        const acc = attemptsLeft === 3 ? 100 : attemptsLeft === 2 ? 75 : 60
        completeQuiz({
          quizType: 'sour_note',
          quizId: challenge.ragaId,
          title: `Sour Note (${activeRaga?.name || challenge.ragaId})`,
          score: attemptsLeft * 10,
          maxScore: 30,
          accuracy: acc,
          repeatableDaily: false,
        })
          .then((res) => {
            if (res?.earned_xp > 0) setXpNotice(`+${res.earned_xp} XP earned!`)
          })
          .catch(() => {})

        setTimeout(() => {
          playSequence(challenge.correctSequence, { stepMs: 460, startTimerAfter: false })
        }, 300)
      } else {
        setAttemptsLeft((prev) => {
          const next = prev - 1
          if (next <= 0) {
            setPhase('lost')
            setFeedback({
              type: 'err',
              text: `Out of attempts! You clicked ${playedLabel}. The sour note was ${challenge.sourLabel}.`,
            })
          } else {
            setFeedback({
              type: 'warn',
              text: `"${playedLabel}" is not the sour note. ${next} ${next === 1 ? 'attempt' : 'attempts'} left.`,
            })
          }
          return next
        })
      }
    }

    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [phase, challenge, tonicPc, completedRagas, playSequence])

  const totalCompleted = completedRagas.length
  const tierDoneCount = tierCfg.ragaIds.filter((id) => completedRagas.includes(id)).length
  const isLowTime = phase === 'awaiting_answer' && timeLeft <= 7

  const nextRagaId = useMemo(() => {
    const idx = tierCfg.ragaIds.indexOf(selectedRagaId)
    if (idx >= 0 && idx + 1 < tierCfg.ragaIds.length) {
      return tierCfg.ragaIds[idx + 1]
    }
    return null
  }, [tierCfg, selectedRagaId])

  return (
    <div className="page-content sour-game-page">
      <div className="sour-game-header">
        <div>
          <button
            className="btn-secondary sour-back-btn"
            onClick={() => navigate('/games')}
          >
            <ChevronLeft size={15} /> Games Corner
          </button>
          <span className="eyebrow">
            EAR TRAINING · 15 DATASET RAGAS · SA = {shrutiName} ({Math.round(SHRUTI_FREQS[shrutiName] || 261.63)} Hz)
          </span>
          <h1>Sour Note Detection</h1>
        </div>

        <div className="sour-hud">
          <div className={`hud-pill timer ${isLowTime ? 'low-time' : ''}`}>
            <Clock size={16} />
            <span>{formatTime(timeLeft)}</span>
          </div>

          <div className="hud-pill chances" aria-label={`${attemptsLeft} attempts left`}>
            {[0, 1, 2].map((i) => (
              <Heart
                key={i}
                size={16}
                className={i < attemptsLeft ? 'heart-full' : 'heart-empty'}
                fill={i < attemptsLeft ? 'currentColor' : 'none'}
              />
            ))}
          </div>

          <div className="hud-pill progress-count">
            <Trophy size={16} />
            <span>{totalCompleted} / 15 Ragas</span>
          </div>
        </div>
      </div>

      {/* 3 Difficulty Tiers (5 Ragas Each) */}
      <div className="sour-controls-bar">
        <div className="difficulty-pills">
          {TIER_ORDER.map((tier) => {
            const unlocked = isTierUnlocked(tier)
            const doneCount = TIER_CONFIG[tier].ragaIds.filter((id) =>
              completedRagas.includes(id)
            ).length
            return (
              <button
                key={tier}
                disabled={!unlocked}
                className={`tab-btn ${difficulty === tier ? 'active' : ''}`}
                onClick={() => {
                  playbackCancelRef.current = true
                  setDifficulty(tier)
                  const first = TIER_CONFIG[tier].ragaIds[0]
                  setSelectedRagaId(first)
                  setPhase('idle')
                  setTimeLeft(TIER_CONFIG[tier].timeLimit)
                  setReplaysLeft(TIER_CONFIG[tier].maxReplays)
                  setAttemptsLeft(3)
                  setFeedback(null)
                }}
              >
                {!unlocked && <Lock size={14} />}
                <span>
                  {TIER_CONFIG[tier].label} ({doneCount}/5)
                </span>
              </button>
            )
          })}
        </div>

        <div className="level-pills">
          {tierCfg.ragaIds.map((rId) => {
            const r = ragasMap[rId]
            const done = completedRagas.includes(rId)
            return (
              <button
                key={rId}
                className={`level-chip ${selectedRagaId === rId ? 'active' : ''} ${
                  done ? 'done' : ''
                }`}
                onClick={() => {
                  playbackCancelRef.current = true
                  setSelectedRagaId(rId)
                  setPhase('idle')
                  setTimeLeft(tierCfg.timeLimit)
                  setReplaysLeft(tierCfg.maxReplays)
                  setAttemptsLeft(3)
                  setFeedback(null)
                }}
              >
                {done && <CheckCircle2 size={13} />}
                <span>{r?.name?.split(' ')[0] || 'Raga'}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Round Status & Playback Card (NO numbered answer boxes) */}
      <div className="sour-card">
        <div className="sour-card-top">
          <div>
            <span className="badge">
              {tierCfg.label.toUpperCase()} ({tierDoneCount}/5) · RAGA:{' '}
              {activeRaga?.name || 'Loading...'}
            </span>
            <h2 className="sour-status-heading">
              {phase === 'idle' && 'Ready to Listen?'}
              {phase === 'playing_audio' && 'PLAYING — Listen Carefully...'}
              {phase === 'awaiting_answer' && 'LISTEN NOW — Click the Sour Key on the Piano!'}
              {phase === 'won' && 'Round Complete!'}
              {phase === 'lost' && 'Round Failed — Out of Attempts'}
              {phase === 'timeout' && 'Round Failed — Time Expired'}
            </h2>
          </div>

          <div className="playback-actions">
            {phase === 'idle' && (
              <button
                className="btn-primary"
                disabled={!activeRaga}
                onClick={() => startRound(selectedRagaId, difficulty)}
              >
                <Play size={15} /> Start Round
              </button>
            )}
            {phase === 'awaiting_answer' && (
              <>
                <button
                  className="btn-primary"
                  disabled={replaysLeft <= 0}
                  onClick={() => handleReplay(false)}
                >
                  <Volume2 size={15} /> Replay ({replaysLeft})
                </button>
                <button
                  className="btn-secondary"
                  disabled={replaysLeft <= 0}
                  onClick={() => handleReplay(true)}
                >
                  <Turtle size={15} /> Slow
                </button>
              </>
            )}
            {(phase === 'won' || phase === 'lost' || phase === 'timeout') && (
              <button
                className="btn-secondary"
                onClick={() => startRound(selectedRagaId, difficulty)}
              >
                <RotateCcw size={15} /> Play Again
              </button>
            )}
          </div>
        </div>

        <p className="sour-prompt">
          {phase === 'idle' &&
            `The arohanam of ${activeRaga?.name || 'this raga'} will play with ONE incorrect note. After playback finishes, the timer starts — click the sour key directly on the 3D piano below.`}
          {phase === 'playing_audio' &&
            'Timer starts automatically when the sequence finishes playing.'}
          {phase === 'awaiting_answer' &&
            'Press the exact 3D piano key below that sounded wrong!'}
          {(phase === 'won' || phase === 'lost' || phase === 'timeout') &&
            challenge?.explanation}
        </p>

        {feedback && (
          <div className={`result-banner ${feedback.type}`}>
            <div className="result-title">
              {feedback.type === 'ok' ? (
                <CheckCircle2 size={20} />
              ) : (
                <XCircle size={20} />
              )}
              <strong>{feedback.text}</strong>
            </div>
            {xpNotice && <span className="xp-bonus-line">{xpNotice}</span>}
            {phase === 'won' && nextRagaId && (
              <button
                className="btn-primary"
                onClick={() => startRound(nextRagaId, difficulty)}
              >
                <Sparkles size={15} /> Next Raga: {ragasMap[nextRagaId]?.name}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Exact Same 3D Virtual Sitar Piano — Main Interaction Element */}
      <div className="sour-piano-embed">
        <iframe
          ref={iframeRef}
          onLoad={handleIframeLoad}
          src="/virtual-sitar-piano/index.html"
          title="3D Virtual Sitar Piano"
          className="sour-piano-iframe"
          allow="autoplay"
        />
      </div>
    </div>
  )
}
