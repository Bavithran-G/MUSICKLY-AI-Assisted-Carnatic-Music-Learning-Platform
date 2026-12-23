import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Drum,
  Flame,
  Hand,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react'
import { useProgress } from '../../context/ProgressContext'
import { playTalaBeat } from '../../services/carnaticAudio'
import { BASE_TALAS } from '../../services/talaData'
import TalaDrum from '../../components/TalaDrum/TalaDrum'
import './TalaQuizArena.css'

const BEST_KEY = 'musickly_tala_arena_best_v1'

const DIFFICULTIES = {
  beginner: { label: 'Beginner', count: 5, bpm: 70, toleranceRatio: 0.5 },
  intermediate: { label: 'Intermediate', count: 7, bpm: 90, toleranceRatio: 0.38 },
  advanced: { label: 'Advanced', count: 9, bpm: 110, toleranceRatio: 0.28 },
}

function shuffle(arr) {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildTheoryDeck(count) {
  const questions = []
  for (let i = 0; i < count; i++) {
    const tala = BASE_TALAS[i % BASE_TALAS.length]
    const others = shuffle(BASE_TALAS.filter((t) => t.id !== tala.id)).slice(0, 3)
    const kind = i % 5

    if (kind === 0) {
      questions.push({
        type: 'Identify the Tala',
        prompt: `Which Carnatic Tala has the structure "${tala.structure}" (${tala.angas})?`,
        options: shuffle([tala.name, ...others.map((o) => o.name)]),
        answer: tala.name,
        explanation: `${tala.name} has ${tala.beats} beats arranged as ${tala.structure}.`,
      })
    } else if (kind === 1) {
      const counts = Array.from(new Set([tala.beats, ...others.map((o) => o.beats)]))
      while (counts.length < 4) counts.push(counts.length + 9)
      questions.push({
        type: 'Count the Aksharas',
        prompt: `How many total Aksharas (beats) are in one cycle of ${tala.name}?`,
        options: shuffle(counts.slice(0, 4).map((n) => `${n} Beats`)),
        answer: `${tala.beats} Beats`,
        explanation: `${tala.name} (${tala.structure}) totals ${tala.beats} beats per cycle.`,
      })
    } else if (kind === 2) {
      questions.push({
        type: 'Find the Correct Structure',
        prompt: `Select the correct Anga beat structure for ${tala.name}:`,
        options: shuffle([tala.structure, ...others.map((o) => o.structure)]),
        answer: tala.structure,
        explanation: `${tala.name} follows ${tala.angas} (${tala.structure}).`,
      })
    } else if (kind === 3) {
      const isLaghu = tala.angas.includes('Laghu')
      questions.push({
        type: 'Identify the Anga',
        prompt: `Which Anga family does "${tala.angas}" primarily use?`,
        options: ['Laghu / Dhrutam', 'Chapu (Asymmetric)', 'Anudhrutam Only', 'Tisra Eka Only'],
        answer: isLaghu ? 'Laghu / Dhrutam' : 'Chapu (Asymmetric)',
        explanation: `${tala.name} is built from ${tala.angas}.`,
      })
    } else {
      const isTrue = i % 2 === 0
      const shownBeats = isTrue ? tala.beats : tala.beats + 2
      questions.push({
        type: 'True or False',
        prompt: `True or False: ${tala.name} has ${shownBeats} beats with ${tala.kriyaSummary}.`,
        options: ['True', 'False'],
        answer: isTrue ? 'True' : 'False',
        explanation: `${tala.name} actually has ${tala.beats} beats (${tala.structure}).`,
      })
    }
  }
  return shuffle(questions)
}

function buildPracticalDeck(count) {
  const rounds = []
  for (let i = 0; i < count; i++) {
    const tala = BASE_TALAS[i % BASE_TALAS.length]
    const mode = i % 2 === 0 ? 'follow_tap' : 'identify_rhythm'
    const distractors = shuffle(BASE_TALAS.filter((t) => t.id !== tala.id)).slice(0, 3)
    rounds.push({
      mode,
      tala,
      options: shuffle([tala.name, ...distractors.map((d) => d.name)]),
    })
  }
  return rounds
}

export default function TalaQuizArena() {
  const navigate = useNavigate()
  const { completeQuiz } = useProgress()
  const intervalRef = useRef(null)
  const beatTimesRef = useRef([])
  const beatIdxRef = useRef(0)

  // 'select_mode' | 'playing' | 'results'
  const [screen, setScreen] = useState('select_mode')
  const [gameMode, setGameMode] = useState('theory') // 'theory' | 'practical'
  const [difficulty, setDifficulty] = useState('beginner')

  const [deck, setDeck] = useState([])
  const [idx, setIdx] = useState(0)
  const [pickedOption, setPickedOption] = useState(null)

  // Practical rhythm state
  const [isCyclePlaying, setIsCyclePlaying] = useState(false)
  const [activeBeat, setActiveBeat] = useState(null)
  const [tapScores, setTapScores] = useState([])
  const [lastTapMsg, setLastTapMsg] = useState('')
  const [practicalDone, setPracticalDone] = useState(false)

  // Scoring
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [allTapAccuracies, setAllTapAccuracies] = useState([])
  const [xpNotice, setXpNotice] = useState('')
  const [bestScore, setBestScore] = useState(() => {
    try {
      return Number(localStorage.getItem(BEST_KEY) || 0)
    } catch {
      return 0
    }
  })

  const cfg = DIFFICULTIES[difficulty]
  const currentItem = deck[idx] || null

  const stopCycle = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setIsCyclePlaying(false)
    setActiveBeat(null)
  }, [])

  useEffect(() => {
    return () => stopCycle()
  }, [stopCycle])

  const startMode = (selectedMode, selectedDiff = difficulty) => {
    stopCycle()
    const dCfg = DIFFICULTIES[selectedDiff]
    const built =
      selectedMode === 'theory'
        ? buildTheoryDeck(dCfg.count)
        : buildPracticalDeck(dCfg.count)

    setGameMode(selectedMode)
    setDifficulty(selectedDiff)
    setDeck(built)
    setIdx(0)
    setPickedOption(null)
    setTapScores([])
    setLastTapMsg('')
    setPracticalDone(false)
    setScore(0)
    setCorrectCount(0)
    setWrongCount(0)
    setStreak(0)
    setBestStreak(0)
    setAllTapAccuracies([])
    setXpNotice('')
    setScreen('playing')
  }

  const updateScore = (pts) => {
    setScore((prev) => {
      const next = prev + pts
      if (next > bestScore) {
        setBestScore(next)
        localStorage.setItem(BEST_KEY, String(next))
      }
      return next
    })
  }

  const handleTheoryAnswer = (opt) => {
    if (pickedOption !== null || !currentItem) return
    setPickedOption(opt)
    const isRight = opt === currentItem.answer
    if (isRight) {
      const nextStreak = streak + 1
      updateScore(10 + (nextStreak >= 3 ? 5 : 0))
      setCorrectCount((c) => c + 1)
      setStreak(nextStreak)
      setBestStreak((b) => Math.max(b, nextStreak))
    } else {
      setWrongCount((w) => w + 1)
      setStreak(0)
    }
  }

  const startPracticalCycle = () => {
    if (!currentItem?.tala) return
    stopCycle()
    const tala = currentItem.tala
    beatIdxRef.current = 0
    beatTimesRef.current = []
    setTapScores([])
    setLastTapMsg('')
    setIsCyclePlaying(true)

    const tick = () => {
      const bIdx = beatIdxRef.current
      const beat = tala.pattern[bIdx]
      beatTimesRef.current.push(Date.now())
      playTalaBeat(beat.type)
      setActiveBeat(bIdx)
      beatIdxRef.current = (bIdx + 1) % tala.beats
    }

    tick()
    intervalRef.current = setInterval(tick, 60000 / cfg.bpm)
  }

  const handlePracticalTap = () => {
    if (!isCyclePlaying || beatTimesRef.current.length === 0 || practicalDone) return
    const now = Date.now()
    const beatMs = 60000 / cfg.bpm
    const lastExp = beatTimesRef.current[beatTimesRef.current.length - 1]
    const nextExp = lastExp + beatMs
    const diff = Math.min(Math.abs(now - lastExp), Math.abs(now - nextExp))
    const maxDiff = beatMs * cfg.toleranceRatio
    const acc = Math.round(Math.max(0, 100 - (diff / maxDiff) * 100))

    setTapScores((prev) => {
      const next = [...prev, acc]
      setAllTapAccuracies((all) => [...all, acc])
      if (next.length >= currentItem.tala.beats) {
        stopCycle()
        setPracticalDone(true)
        const avg = Math.round(next.reduce((a, b) => a + b, 0) / next.length)
        if (avg >= 55) {
          const nextStreak = streak + 1
          updateScore(20 + (avg >= 80 ? 10 : 0))
          setCorrectCount((c) => c + 1)
          setStreak(nextStreak)
          setBestStreak((b) => Math.max(b, nextStreak))
          setLastTapMsg(`Cycle complete! Timing accuracy: ${avg}% (+20 pts)`)
        } else {
          setWrongCount((w) => w + 1)
          setStreak(0)
          setLastTapMsg(`Cycle complete. Timing accuracy: ${avg}% (aim for 55%+)`)
        }
      } else {
        setLastTapMsg(acc >= 70 ? `On Beat! (${acc}%)` : `Off Beat (${acc}%)`)
      }
      return next
    })
  }

  const handleIdentifyRhythmAnswer = (opt) => {
    if (pickedOption !== null || !currentItem) return
    stopCycle()
    setPickedOption(opt)
    const isRight = opt === currentItem.tala.name
    if (isRight) {
      const nextStreak = streak + 1
      updateScore(20 + (nextStreak >= 3 ? 5 : 0))
      setCorrectCount((c) => c + 1)
      setStreak(nextStreak)
      setBestStreak((b) => Math.max(b, nextStreak))
    } else {
      setWrongCount((w) => w + 1)
      setStreak(0)
    }
  }

  const handleNext = () => {
    stopCycle()
    if (idx + 1 >= deck.length) {
      setScreen('results')
      if (correctCount > 0) {
        const acc = deck.length > 0 ? Math.round((correctCount / deck.length) * 100) : 0
        completeQuiz({
          quizType: 'tala_quiz_arena',
          quizId: `${mode}:${difficulty}`,
          title: `Tala Quiz Arena (${mode})`,
          score,
          maxScore: Math.max(10, deck.length * 10),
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
    setIdx((i) => i + 1)
    setPickedOption(null)
    setTapScores([])
    setLastTapMsg('')
    setPracticalDone(false)
  }

  const avgPracticalAcc = allTapAccuracies.length
    ? Math.round(allTapAccuracies.reduce((a, b) => a + b, 0) / allTapAccuracies.length)
    : null

  const totalDone = correctCount + wrongCount
  const overallAcc = totalDone > 0 ? Math.round((correctCount / totalDone) * 100) : 100

  return (
    <div className="page-content arena-page">
      <div className="arena-header">
        <div>
          <button className="btn-secondary arena-back" onClick={() => navigate('/games')}>
            <ChevronLeft size={15} /> Games Corner
          </button>
          <span className="eyebrow">UNDERSTAND THE TALA · FEEL THE RHYTHM · MASTER THE BEAT</span>
          <h1>Tala Quiz Arena</h1>
        </div>

        <div className="sour-hud">
          <div className="hud-pill">
            <Zap size={15} /> <span>Score: {score}</span>
          </div>
          <div className="hud-pill">
            <Flame size={15} className="heart-full" /> <span>{streak} Streak</span>
          </div>
          <div className="hud-pill">
            <Trophy size={15} /> <span>Best: {bestScore}</span>
          </div>
        </div>
      </div>

      {/* MODE SELECTION SCREEN */}
      {screen === 'select_mode' && (
        <div className="arena-setup">
          <div className="arena-diff-row">
            {Object.entries(DIFFICULTIES).map(([k, info]) => (
              <button
                key={k}
                className={difficulty === k ? 'tab-btn active' : 'tab-btn'}
                onClick={() => setDifficulty(k)}
              >
                {info.label} ({info.count} Rounds · {info.bpm} BPM)
              </button>
            ))}
          </div>

          <div className="arena-modes-grid">
            <button className="arena-mode-card" onClick={() => startMode('theory', difficulty)}>
              <div className="mode-icon">
                <BookOpen size={28} />
              </div>
              <h2>Theory Challenge</h2>
              <p>
                Identify Talas, count Aksharas, recognize Angas (Laghu &amp; Dhrutam),
                and master Carnatic Tala structures.
              </p>
              <span className="btn-primary">Start Theory Challenge</span>
            </button>

            <button className="arena-mode-card" onClick={() => startMode('practical', difficulty)}>
              <div className="mode-icon">
                <Drum size={28} />
              </div>
              <h2>Practical Challenge</h2>
              <p>
                Follow live Tala cycles, tap along to the beat for timing accuracy,
                and identify Talas purely by rhythm!
              </p>
              <span className="btn-primary">Start Practical Challenge</span>
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE GAMEPLAY */}
      {screen === 'playing' && currentItem && (
        <div className="arena-card">
          <div className="arena-card-top">
            <span className="badge">
              {gameMode === 'theory' ? `THEORY · ${currentItem.type}` : `PRACTICAL · ${currentItem.mode === 'follow_tap' ? 'TAP ALONG' : 'IDENTIFY BY RHYTHM'}`}
            </span>
            <span>
              Round <strong>{idx + 1} / {deck.length}</strong> ({cfg.label} · {cfg.bpm} BPM)
            </span>
          </div>

          {/* THEORY QUESTION */}
          {gameMode === 'theory' && (
            <>
              <h2 className="arena-prompt">{currentItem.prompt}</h2>
              <div className="arena-options-grid">
                {currentItem.options.map((opt) => {
                  const isRight = opt === currentItem.answer
                  const isPicked = opt === pickedOption
                  let cls = ''
                  if (pickedOption !== null) {
                    if (isRight) cls = 'opt-correct'
                    else if (isPicked) cls = 'opt-wrong'
                  }
                  return (
                    <button
                      key={opt}
                      disabled={pickedOption !== null}
                      className={`rd-option-card ${cls}`}
                      onClick={() => handleTheoryAnswer(opt)}
                    >
                      <strong>{opt}</strong>
                    </button>
                  )
                })}
              </div>

              {pickedOption !== null && (
                <div className={`result-banner ${pickedOption === currentItem.answer ? 'ok' : 'err'}`}>
                  <div className="result-title">
                    {pickedOption === currentItem.answer ? (
                      <CheckCircle2 size={20} />
                    ) : (
                      <XCircle size={20} />
                    )}
                    <strong>{currentItem.explanation}</strong>
                  </div>
                  <button className="btn-primary" onClick={handleNext}>
                    <Sparkles size={15} /> {idx + 1 >= deck.length ? 'Finish Arena' : 'Next Question'}
                  </button>
                </div>
              )}
            </>
          )}

          {/* PRACTICAL CHALLENGE */}
          {gameMode === 'practical' && (
            <>
              {currentItem.mode === 'follow_tap' ? (
                <>
                  <h2>
                    Follow {currentItem.tala.name} ({currentItem.tala.structure})
                  </h2>
                  <p className="arena-sub">
                    Start the cycle and tap {currentItem.tala.beats} beats in rhythm!
                  </p>

                  <TalaDrum
                    talaId={currentItem.tala.id}
                    bpm={cfg.bpm}
                    mode="game"
                    hideHeader
                    showTapButton={false}
                  />

                  <div className="tala-beats-row">
                    {currentItem.tala.pattern.map((b, bIdx) => (
                      <div
                        key={bIdx}
                        className={`beat-circle ${b.type} ${activeBeat === bIdx ? 'active' : ''}`}
                      >
                        <span className="beat-num">{b.label}</span>
                        <span className="beat-gesture">{b.gesture}</span>
                      </div>
                    ))}
                  </div>

                  <div className="arena-practical-actions">
                    {!isCyclePlaying ? (
                      <button className="btn-secondary" onClick={startPracticalCycle}>
                        <Play size={15} /> Start Tala Cycle
                      </button>
                    ) : (
                      <button className="btn-danger" onClick={stopCycle}>
                        <Square size={15} /> Stop Cycle
                      </button>
                    )}

                    <button
                      className="btn-primary arena-tap-btn"
                      disabled={!isCyclePlaying || practicalDone}
                      onClick={handlePracticalTap}
                    >
                      <Hand size={18} /> Tap Beat ({tapScores.length}/{currentItem.tala.beats})
                    </button>
                  </div>

                  {lastTapMsg && <div className="arena-tap-msg">{lastTapMsg}</div>}

                  {practicalDone && (
                    <button className="btn-primary" onClick={handleNext}>
                      <Sparkles size={15} /> {idx + 1 >= deck.length ? 'Finish Arena' : 'Next Challenge'}
                    </button>
                  )}
                </>
              ) : (
                <>
                  <h2>Listen to the Rhythm — Which Tala Is Playing?</h2>
                  <div className="arena-practical-actions">
                    {!isCyclePlaying ? (
                      <button className="btn-primary" onClick={startPracticalCycle}>
                        <Play size={15} /> Play Mystery Tala
                      </button>
                    ) : (
                      <button className="btn-danger" onClick={stopCycle}>
                        <Square size={15} /> Stop
                      </button>
                    )}
                  </div>

                  <div className="arena-options-grid">
                    {currentItem.options.map((opt) => {
                      const isRight = opt === currentItem.tala.name
                      const isPicked = opt === pickedOption
                      let cls = ''
                      if (pickedOption !== null) {
                        if (isRight) cls = 'opt-correct'
                        else if (isPicked) cls = 'opt-wrong'
                      }
                      return (
                        <button
                          key={opt}
                          disabled={pickedOption !== null}
                          className={`rd-option-card ${cls}`}
                          onClick={() => handleIdentifyRhythmAnswer(opt)}
                        >
                          <strong>{opt}</strong>
                        </button>
                      )
                    })}
                  </div>

                  {pickedOption !== null && (
                    <div className={`result-banner ${pickedOption === currentItem.tala.name ? 'ok' : 'err'}`}>
                      <div className="result-title">
                        {pickedOption === currentItem.tala.name ? (
                          <CheckCircle2 size={20} />
                        ) : (
                          <XCircle size={20} />
                        )}
                        <strong>
                          That was {currentItem.tala.name} ({currentItem.tala.beats} beats · {currentItem.tala.structure}).
                        </strong>
                      </div>
                      <button className="btn-primary" onClick={handleNext}>
                        <Sparkles size={15} /> {idx + 1 >= deck.length ? 'Finish Arena' : 'Next Challenge'}
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* RESULTS SCREEN */}
      {screen === 'results' && (
        <div className="arena-card arena-results">
          <Trophy size={38} className="icon-open" />
          <h2>Arena Complete!</h2>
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
              <strong>{overallAcc}%</strong>
            </div>
            <div className="metric-box">
              <span>Best Streak</span>
              <strong>{bestStreak}</strong>
            </div>
            {avgPracticalAcc !== null && (
              <div className="metric-box">
                <span>Tap Timing</span>
                <strong>{avgPracticalAcc}%</strong>
              </div>
            )}
          </div>
          {xpNotice && <span className="badge ok">{xpNotice}</span>}
          <div className="sprint-actions">
            <button className="btn-primary" onClick={() => startMode(gameMode, difficulty)}>
              <RotateCcw size={15} /> Play Again
            </button>
            <button className="btn-secondary" onClick={() => setScreen('select_mode')}>
              Change Mode / Difficulty
            </button>
            <button className="btn-secondary" onClick={() => navigate('/games')}>
              Return to Games
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
