import { useEffect, useRef, useState } from 'react'
import {
  CheckCircle2,
  Flame,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Turtle,
  XCircle,
  Zap,
} from 'lucide-react'
import { getRagas } from '../../services/api'
import './SourNoteGame.css'

const SWARA_NAMES = ['Sa', 'Ri1', 'Ri2', 'Ga2', 'Ga3', 'Ma1', 'Ma2', 'Pa', 'Dha1', 'Dha2', 'Ni2', 'Ni3']

// Deterministic Carnatic sequences with 1 sour note per challenge
const CHALLENGES_BY_DIFFICULTY = {
  beginner: [
    {
      raga: 'Māyāmālavagowla',
      correct: [
        { label: 'Sa', sthana: 0 },
        { label: 'Ri1', sthana: 1 },
        { label: 'Ga3', sthana: 4 },
        { label: 'Ma1', sthana: 5 },
        { label: 'Pa', sthana: 7 },
      ],
      sourIndex: 4,
      sourNote: { label: 'Dha1', sthana: 8 },
      explanation: 'In the ascending phrase Sa Ri Ga Ma Pa, the 5th note is Pa (7 semitones), not Dha1 (8 semitones).',
    },
    {
      raga: 'Mōhana',
      correct: [
        { label: 'Sa', sthana: 0 },
        { label: 'Ri2', sthana: 2 },
        { label: 'Ga3', sthana: 4 },
        { label: 'Pa', sthana: 7 },
        { label: 'Dha2', sthana: 9 },
      ],
      sourIndex: 2,
      sourNote: { label: 'Ma1', sthana: 5 },
      explanation: 'Mōhana raga omits Ma completely. The 3rd swara should be Ga3, not Ma1.',
    },
  ],
  intermediate: [
    {
      raga: 'Kalyāni',
      correct: [
        { label: 'Sa', sthana: 0 },
        { label: 'Ri2', sthana: 2 },
        { label: 'Ga3', sthana: 4 },
        { label: 'Ma2', sthana: 6 },
        { label: 'Pa', sthana: 7 },
      ],
      sourIndex: 3,
      sourNote: { label: 'Ma1', sthana: 5 },
      explanation: 'Kalyāni uses Prati Madhyamam (Ma2), not Shuddha Madhyamam (Ma1).',
    },
    {
      raga: 'Shankarābharanam',
      correct: [
        { label: 'Pa', sthana: 7 },
        { label: 'Dha2', sthana: 9 },
        { label: 'Ni3', sthana: 11 },
        { label: 'Sȧ', sthana: 12 },
      ],
      sourIndex: 2,
      sourNote: { label: 'Ni2', sthana: 10 },
      explanation: 'Shankarābharanam uses Kākali Nishādam (Ni3), not Kaisiki Nishādam (Ni2).',
    },
  ],
  advanced: [
    {
      raga: 'Kharaharapriya',
      correct: [
        { label: 'Sa', sthana: 0 },
        { label: 'Ri2', sthana: 2 },
        { label: 'Ga2', sthana: 3 },
        { label: 'Ma1', sthana: 5 },
        { label: 'Pa', sthana: 7 },
        { label: 'Dha2', sthana: 9 },
      ],
      sourIndex: 2,
      sourNote: { label: 'Ga3', sthana: 4 },
      explanation: 'Kharaharapriya uses Sādhārana Gāndhāram (Ga2), not Antara Gāndhāram (Ga3).',
    },
    {
      raga: 'Tōdi',
      correct: [
        { label: 'Sa', sthana: 0 },
        { label: 'Ri1', sthana: 1 },
        { label: 'Ga2', sthana: 3 },
        { label: 'Ma1', sthana: 5 },
        { label: 'Pa', sthana: 7 },
        { label: 'Dha1', sthana: 8 },
      ],
      sourIndex: 5,
      sourNote: { label: 'Dha2', sthana: 9 },
      explanation: 'Tōdi uses Shuddha Dhaivatam (Dha1), not Chatushruti Dhaivatam (Dha2).',
    },
  ],
}

export default function SourNoteGame() {
  const iframeRef = useRef(null)
  const [difficulty, setDifficulty] = useState('beginner')
  const [challengeIdx, setChallengeIdx] = useState(0)
  const [ragasCount, setRagasCount] = useState(0)

  const [selectedIndex, setSelectedIndex] = useState(null)
  const [phase, setPhase] = useState('find_sour') // 'find_sour' | 'fix_note' | 'result'
  const [isCorrect, setIsCorrect] = useState(null)
  const [playingIdx, setPlayingIdx] = useState(null)

  const [score, setScore] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [streak, setStreak] = useState(0)
  const [xp, setXp] = useState(0)

  useEffect(() => {
    getRagas()
      .then((res) => setRagasCount((res.ragas || res || []).length))
      .catch(() => {})
  }, [])

  const list = CHALLENGES_BY_DIFFICULTY[difficulty]
  const challenge = list[challengeIdx % list.length]

  const displayedSequence = challenge.correct.map((note, idx) =>
    idx === challenge.sourIndex ? challenge.sourNote : note
  )

  const playMidiNote = (midi, durationMs = 450) => {
    const api = iframeRef.current?.contentWindow?.__virtualSitarPiano
    if (api?.sitar) {
      api.sitar.noteOn(midi, 0.85)
      setTimeout(() => api.sitar.noteOff(midi), durationMs)
    }
  }

  const playSequence = async (seq, stepMs = 520) => {
    for (let i = 0; i < seq.length; i++) {
      setPlayingIdx(i)
      playMidiNote(60 + seq[i].sthana, stepMs - 80)
      await new Promise((r) => setTimeout(r, stepMs))
    }
    setPlayingIdx(null)
  }

  const handleSelectNote = (idx) => {
    if (phase !== 'find_sour') return
    setSelectedIndex(idx)
    if (idx === challenge.sourIndex) {
      setPhase('fix_note')
    } else {
      setAttempts((a) => a + 1)
      setStreak(0)
    }
  }

  const handleSubmitCorrection = (chosenSthana) => {
    const expected = challenge.correct[challenge.sourIndex]
    const ok = chosenSthana === expected.sthana
    setAttempts((a) => a + 1)
    setIsCorrect(ok)
    setPhase('result')
    if (ok) {
      setScore((s) => s + 1)
      setStreak((st) => st + 1)
      setXp((x) => x + 15)
      playSequence(challenge.correct, 450)
    } else {
      setStreak(0)
    }
  }

  const handleNext = () => {
    setChallengeIdx((i) => i + 1)
    setSelectedIndex(null)
    setPhase('find_sour')
    setIsCorrect(null)
  }

  const accuracy = attempts > 0 ? Math.round((score / attempts) * 100) : 100
  const stars = accuracy >= 85 ? 3 : accuracy >= 60 ? 2 : 1

  return (
    <div className="page-content sour-game-page">
      <div className="sour-game-header">
        <div>
          <span className="eyebrow">
            EAR TRAINING · {ragasCount || 15} DATASET RAGAS
          </span>
          <h1>Sour Note Detection</h1>
        </div>

        <div className="gamification-bar">
          <div className="stat-pill xp">
            <Zap size={15} /> <span>{xp} XP</span>
          </div>
          <div className="stat-pill stars">
            <Star size={15} /> <span>{stars} Stars ({accuracy}%)</span>
          </div>
          <div className="stat-pill streak">
            <Flame size={15} /> <span>{streak} Streak</span>
          </div>
        </div>
      </div>

      <div className="sour-controls-bar">
        <div className="difficulty-pills">
          {['beginner', 'intermediate', 'advanced'].map((lvl) => (
            <button
              key={lvl}
              className={difficulty === lvl ? 'tab-btn active' : 'tab-btn'}
              onClick={() => {
                setDifficulty(lvl)
                setChallengeIdx(0)
                setSelectedIndex(null)
                setPhase('find_sour')
                setIsCorrect(null)
              }}
            >
              {lvl.charAt(0).toUpperCase() + lvl.slice(1)}
            </button>
          ))}
        </div>

        <div className="playback-actions">
          <button
            className="btn-primary"
            onClick={() => playSequence(displayedSequence, 520)}
          >
            <Play size={15} /> Replay
          </button>
          <button
            className="btn-secondary"
            onClick={() => playSequence(displayedSequence, 850)}
          >
            <Turtle size={15} /> Listen Slowly
          </button>
        </div>
      </div>

      <div className="sour-card">
        <div className="sour-card-top">
          <span className="badge">Raga: {challenge.raga}</span>
          <span className="sour-instruction">
            {phase === 'find_sour' && 'Step 1: Click the sour (incorrect) swara in this phrase.'}
            {phase === 'fix_note' && 'Step 2: Great catch! Now pick the correct swara below.'}
            {phase === 'result' && (isCorrect ? 'Correct! Playing the true phrase.' : 'Not quite — review the explanation below.')}
          </span>
        </div>

        <div className="sequence-row">
          {displayedSequence.map((note, idx) => {
            const isSelected = selectedIndex === idx
            const isPlaying = playingIdx === idx
            const isWrongPick = isSelected && idx !== challenge.sourIndex
            return (
              <button
                key={idx}
                className={`seq-pill ${isPlaying ? 'playing' : ''} ${
                  isSelected ? 'selected' : ''
                } ${isWrongPick ? 'wrong-pick' : ''}`}
                onClick={() => handleSelectNote(idx)}
              >
                {note.label}
              </button>
            )
          })}
        </div>

        {phase === 'fix_note' && (
          <div className="correction-box">
            <p>Select the expected swara for position {challenge.sourIndex + 1}:</p>
            <div className="correction-options">
              {[
                challenge.correct[challenge.sourIndex],
                challenge.sourNote,
                { label: SWARA_NAMES[(challenge.correct[challenge.sourIndex].sthana + 2) % 12], sthana: (challenge.correct[challenge.sourIndex].sthana + 2) % 12 },
              ]
                .sort((a, b) => a.sthana - b.sthana)
                .map((opt) => (
                  <button
                    key={opt.label}
                    className="btn-secondary"
                    onClick={() => handleSubmitCorrection(opt.sthana)}
                  >
                    {opt.label}
                  </button>
                ))}
            </div>
          </div>
        )}

        {phase === 'result' && (
          <div className={`result-banner ${isCorrect ? 'ok' : 'err'}`}>
            <div className="result-title">
              {isCorrect ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
              <strong>
                {isCorrect
                  ? `Spot on! +15 XP — Expected ${challenge.correct[challenge.sourIndex].label}`
                  : `Expected ${challenge.correct[challenge.sourIndex].label} instead of ${challenge.sourNote.label}`}
              </strong>
            </div>
            <p>{challenge.explanation}</p>
            <button className="btn-primary" onClick={handleNext}>
              <Sparkles size={15} /> Next Challenge
            </button>
          </div>
        )}
      </div>

      {/* Embedded Existing 3D Virtual Sitar Piano */}
      <div className="sour-piano-embed">
        <iframe
          ref={iframeRef}
          src="/virtual-sitar-piano/index.html"
          title="3D Virtual Sitar Piano"
          className="sour-piano-iframe"
          allow="autoplay"
        />
      </div>
    </div>
  )
}
