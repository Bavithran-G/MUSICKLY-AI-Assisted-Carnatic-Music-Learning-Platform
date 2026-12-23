import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Flame,
  Headphones,
  HelpCircle,
  Map,
  Mic,
  Music,
  Sparkles,
  Star,
  Target,
  Zap,
} from 'lucide-react'
import {
  completeLessonReward,
  getAssessment,
  getComposition,
  getCompositions,
  getCurriculum,
  getGamificationState,
  getLesson,
  getRagas,
  getTalas,
  recordChallengeReward,
} from '../../services/api'
import SagaMapContainer from './SagaMap/SagaMapContainer'
import LessonLoop from './LessonLoop'
import { getStageForModule } from './worldMapping'
import {
  LearnSwaras,
  RagaComparison,
  RagaLibrary,
} from '../../components/AcademyLearning/AcademyLearning'
import TalaLearning from '../../components/TalaLearning/TalaLearning'
import './Academy.css'

const STORAGE_KEY = 'musickly_completed_lessons_v1'

function loadCompletedLessons() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export default function Academy() {
  const [activeTab, setActiveTab] = useState('path') // 'path' | 'lesson' | 'compositions' | 'assessment'
  const [curriculum, setCurriculum] = useState(null)
  const [ragasMap, setRagasMap] = useState({})
  const [talasMap, setTalasMap] = useState({})
  const [compositionsIndex, setCompositionsIndex] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [selectedLevel, setSelectedLevel] = useState(1)
  const [gamification, setGamification] = useState({
    total_xp: 0,
    level_info: { level: 1, name: 'Musical Beginner', min_xp: 0, next_level: { name: 'Swara Explorer', min_xp: 100 } },
    current_streak: 0,
    completed_lessons: {},
    achievements: [],
    daily_quests: [],
  })
  const [xpToast, setXpToast] = useState(null)

  // Lesson state
  const [activeLesson, setActiveLesson] = useState(null)
  const [lessonLoading, setLessonLoading] = useState(false)
  const [lessonError, setLessonError] = useState(null)

  // Composition state
  const [selectedKind, setSelectedKind] = useState('all')
  const [activeComposition, setActiveComposition] = useState(null)
  const [compLoading, setCompLoading] = useState(false)
  const [activeSlotKey, setActiveSlotKey] = useState(null)

  // Assessment state
  const [assessmentBank, setAssessmentBank] = useState(null)
  const [assessmentLoading, setAssessmentLoading] = useState(false)
  const [answers, setAnswers] = useState({})
  const [revealedQuestions, setRevealedQuestions] = useState({})

  const completedLessons = useMemo(
    () => Object.keys(gamification.completed_lessons || {}),
    [gamification]
  )

  useEffect(() => {
    let cancelled = false
    async function init() {
      setLoading(true)
      setError(null)
      try {
        const [curr, compRes, ragasRes, talasRes, gamState] = await Promise.all([
          getCurriculum(),
          getCompositions(),
          getRagas(),
          getTalas(),
          getGamificationState(),
        ])
        if (cancelled) return
        setCurriculum(curr)
        setCompositionsIndex(compRes.compositions || [])
        setGamification(gamState)

        const rMap = {}
        ;(ragasRes.ragas || ragasRes || []).forEach((r) => {
          const key = r.id || r.raga_id
          if (key) rMap[key] = r
        })
        setRagasMap(rMap)

        const tMap = {}
        ;(talasRes.talas || talasRes || []).forEach((t) => {
          if (t.tala_id) tMap[t.tala_id] = t
        })
        setTalasMap(tMap)
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load Carnatic Academy')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    init()
    return () => {
      cancelled = true
    }
  }, [])

  const prereqMap = useMemo(() => {
    const map = {}
    if (!curriculum?.prerequisite_edges) return map
    for (const edge of curriculum.prerequisite_edges) {
      const fromId = Array.isArray(edge) ? edge[0] : edge?.from
      const toId = Array.isArray(edge) ? edge[1] : edge?.to
      if (!fromId || !toId) continue
      if (!map[toId]) map[toId] = []
      map[toId].push(fromId)
    }
    return map
  }, [curriculum])

  const isLessonUnlocked = (lessonId) => {
    const reqs = prereqMap[lessonId] || []
    return reqs.every((reqId) => completedLessons.includes(reqId))
  }

  const showToast = (msg) => {
    setXpToast(msg)
    setTimeout(() => setXpToast(null), 3500)
  }

  const toggleLessonComplete = async (lessonId) => {
    try {
      const updated = await completeLessonReward(lessonId, 3)
      setGamification(updated)
      if (updated.earned_xp > 0) {
        showToast(`+${updated.earned_xp} XP earned!`)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const openLesson = async (lessonId) => {
    setActiveTab('lesson')
    setLessonLoading(true)
    setLessonError(null)
    try {
      const data = await getLesson(lessonId)
      setActiveLesson(data)
    } catch (err) {
      setLessonError(err.message || 'Unable to load lesson')
    } finally {
      setLessonLoading(false)
    }
  }

  const openComposition = async (compositionId) => {
    setActiveTab('compositions')
    setCompLoading(true)
    setActiveSlotKey(null)
    try {
      const data = await getComposition(compositionId)
      setActiveComposition(data)
    } catch (err) {
      console.error(err)
    } finally {
      setCompLoading(false)
    }
  }

  const openAssessmentForLevel = async (level) => {
    setSelectedLevel(level)
    setActiveTab('assessment')
    setAssessmentLoading(true)
    setAnswers({})
    setRevealedQuestions({})
    try {
      const data = await getAssessment(level)
      setAssessmentBank(data)
    } catch (err) {
      console.error(err)
    } finally {
      setAssessmentLoading(false)
    }
  }

  const compositionKinds = useMemo(() => {
    const kinds = new Set(compositionsIndex.map((c) => c.kind).filter(Boolean))
    return ['all', ...Array.from(kinds)]
  }, [compositionsIndex])

  const filteredCompositions = useMemo(() => {
    if (selectedKind === 'all') return compositionsIndex
    return compositionsIndex.filter((c) => c.kind === selectedKind)
  }, [compositionsIndex, selectedKind])

  const xp = gamification.total_xp || 0
  const stars = Object.values(gamification.completed_lessons || {}).reduce(
    (sum, s) => sum + s,
    0
  )
  const levelInfo = gamification.level_info || { level: 1, name: 'Musical Beginner' }

  if (loading) {
    return (
      <div className="page-content academy-page">
        <div className="academy-state-card">Loading MUSICKLY Carnatic Academy...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page-content academy-page">
        <div className="academy-state-card error">
          <AlertTriangle size={22} />
          <div>
            <h3>Unable to load Academy</h3>
            <p>{error}</p>
          </div>
        </div>
      </div>
    )
  }

  const totalLessons = curriculum?.sequence?.length || 0
  const completionPct = totalLessons
    ? Math.round((completedLessons.length / totalLessons) * 100)
    : 0
  const nextSeqId =
    (curriculum?.sequence || []).find(
      (id) => !completedLessons.includes(id) && isLessonUnlocked(id)
    ) || curriculum?.sequence?.[0]
  const activeMod = (curriculum?.modules || []).find((m) =>
    (m.lesson_ids || []).includes(nextSeqId)
  )
  const activeEpisode = activeMod ? getStageForModule(activeMod.module_id) : null

  return (
    <div className="page-content academy-page">
      {xpToast && <div className="xp-toast">{xpToast}</div>}

      <div className="academy-header">
        <div>
          <span className="eyebrow">
            CARNATIC MUSIC ADVENTURE{activeEpisode ? ` · EPISODE ${activeEpisode.stageNumber}: ${activeEpisode.title.toUpperCase()}` : ''}
          </span>
          <h1>MUSICKLY Academy</h1>
          <div className="academy-overall-bar">
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${completionPct}%` }} />
            </div>
            <span>{completionPct}% Complete ({completedLessons.length}/{totalLessons})</span>
          </div>
        </div>

        <div className="gamification-bar">
          <div className="stat-pill level">
            <Award size={16} />{' '}
            <span>
              Lv. {levelInfo.level} · {levelInfo.name}
            </span>
          </div>
          <div className="stat-pill xp">
            <Zap size={16} /> <span>{xp} XP</span>
          </div>
          <div className="stat-pill stars">
            <Star size={16} /> <span>{stars} Stars</span>
          </div>
          <div className="stat-pill streak">
            <Flame size={16} /> <span>{gamification.current_streak || 0} Day Streak</span>
          </div>
        </div>
      </div>

      <div className="academy-tabs">
        <button
          className={activeTab === 'path' || activeTab === 'lesson' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveTab('path')}
        >
          <Map size={16} /> Learning Path
        </button>
        <button
          className={activeTab === 'compositions' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveTab('compositions')}
        >
          <Music size={16} /> Practice ({compositionsIndex.length})
        </button>
        <button
          className={activeTab === 'library' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveTab('library')}
        >
          <Sparkles size={16} /> Raga Lab
        </button>
        <button
          className={activeTab === 'tala' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveTab('tala')}
        >
          <Music size={16} /> Tala Lab
        </button>
        <button
          className={activeTab === 'rewards' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveTab('rewards')}
        >
          <Target size={16} /> Achievements
        </button>
      </div>

      {activeTab === 'path' && (
        <SagaMapContainer
          curriculum={curriculum}
          completedLessons={completedLessons}
          prereqMap={prereqMap}
          isLessonUnlocked={isLessonUnlocked}
          onOpenLesson={openLesson}
          onOpenAssessment={openAssessmentForLevel}
        />
      )}

      {activeTab === 'lesson' && (
        <div className="academy-lesson">
          {lessonLoading ? (
            <div className="academy-state-card">Loading lesson...</div>
          ) : lessonError ? (
            <div className="academy-state-card error">{lessonError}</div>
          ) : activeLesson ? (
            <LessonLoop
              lesson={activeLesson}
              ragasList={Object.values(ragasMap)}
              isCompleted={completedLessons.includes(activeLesson.lesson_id)}
              onToggleComplete={toggleLessonComplete}
              onBackToPath={() => setActiveTab('path')}
              onOpenLesson={openLesson}
              onOpenComposition={openComposition}
              onOpenAssessment={openAssessmentForLevel}
              onOpenAcademyTab={setActiveTab}
            />
          ) : null}
        </div>
      )}

      {activeTab === 'compositions' && (
        <div className="academy-compositions">
          <div className="comp-sidebar">
            <div className="comp-filter">
              <label>Category</label>
              <select
                value={selectedKind}
                onChange={(e) => setSelectedKind(e.target.value)}
              >
                {compositionKinds.map((k) => (
                  <option key={k} value={k}>
                    {k.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div className="comp-list">
              {filteredCompositions.map((c) => (
                <button
                  key={c.id}
                  className={
                    activeComposition?.composition_id === c.id ? 'comp-item active' : 'comp-item'
                  }
                  onClick={() => openComposition(c.id)}
                >
                  <span className="comp-title">{c.title}</span>
                  <span className="comp-meta">
                    {ragasMap[c.raga_id]?.name || 'Raga'} · {talasMap[c.tala_id]?.name || 'Tala'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="comp-viewer">
            {compLoading ? (
              <div className="academy-state-card">Loading notation...</div>
            ) : activeComposition ? (
              <div>
                <div className="comp-header">
                  <div>
                    <h2>{activeComposition.title}</h2>
                    <p>
                      Raga:{' '}
                      <strong>
                        {ragasMap[activeComposition.raga_id]?.name || 'Traditional'}
                      </strong>{' '}
                      · Tala:{' '}
                      <strong>
                        {talasMap[activeComposition.tala_id]?.name || 'Traditional'}
                      </strong>
                    </p>
                  </div>
                </div>

                <div className="notation-sections">
                  {(activeComposition.sections || []).map((sec, sIdx) => (
                    <div className="notation-section" key={sIdx}>
                      <h3>{sec.name || `Section ${sIdx + 1}`}</h3>
                      {(sec.avartanams || []).map((av, aIdx) => (
                        <div className="avartanam-row" key={aIdx}>
                          <span className="av-num">#{aIdx + 1}</span>
                          <div className="av-content">
                            <div className="slots-line">
                              {(av.segments || []).map((seg, segIdx) => (
                                <div className="segment-group" key={segIdx}>
                                  {(seg.aksharas || []).map((ak, akIdx) => (
                                    <div className="akshara-group" key={akIdx}>
                                      {(ak.slots || []).map((slot, slIdx) => {
                                        const key = `${sIdx}-${aIdx}-${segIdx}-${akIdx}-${slIdx}`
                                        const isSelected = activeSlotKey === key
                                        return (
                                          <button
                                            key={key}
                                            className={`swara-slot ${isSelected ? 'selected' : ''}`}
                                            onClick={() => setActiveSlotKey(key)}
                                          >
                                            <span className="swara-char">
                                              {slot.display || slot.swara || ','}
                                            </span>
                                            {slot.syllable && (
                                              <span className="sahitya-char">{slot.syllable}</span>
                                            )}
                                          </button>
                                        )
                                      })}
                                    </div>
                                  ))}
                                </div>
                              ))}
                            </div>
                            {av.sahitya_line && (
                              <div className="sahitya-line">{av.sahitya_line}</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="academy-state-card">
                Select a practice piece from the left to view swara notation and sahitya.
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'assessment' && (
        <div className="academy-assessment">
          <div className="assessment-header">
            <div>
              <h2>
                World {selectedLevel} Challenge
                {assessmentBank?.name ? ` — ${assessmentBank.name}` : ''}
              </h2>
              <p>{assessmentBank?.question_count || 0} challenges available</p>
            </div>
            <select
              value={selectedLevel}
              onChange={(e) => openAssessmentForLevel(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5].map((lvl) => (
                <option key={lvl} value={lvl}>
                  World {lvl}
                </option>
              ))}
            </select>
          </div>

          {assessmentLoading ? (
            <div className="academy-state-card">Loading challenges...</div>
          ) : (
            <div className="questions-list">
              {(assessmentBank?.questions || []).slice(0, 25).map((q, idx) => {
                const isListening = q.type === 'listening'
                const isSinging = q.type === 'singing'
                const isRevealed = !!revealedQuestions[q.question_id]

                return (
                  <div className="question-card" key={q.question_id}>
                    <div className="question-top">
                      <span className="badge">Challenge {idx + 1}</span>
                    </div>
                    <p className="question-prompt">{q.prompt}</p>

                    {isListening && (
                      <div className="unavailable-notice">
                        <Headphones size={16} />
                        <span>
                          Listening challenge: audio recording is not yet available in this
                          release.
                        </span>
                      </div>
                    )}

                    {isSinging && (
                      <div className="unavailable-notice">
                        <Mic size={16} />
                        <span>
                          Singing challenge: practice with Shruti Check or a teacher.
                        </span>
                      </div>
                    )}

                    {q.options?.length > 0 && (
                      <div className="options-list">
                        {q.options.map((opt, oIdx) => (
                          <label key={oIdx} className="option-item">
                            <input
                              type="radio"
                              name={q.question_id}
                              checked={answers[q.question_id] === opt}
                              onChange={() =>
                                setAnswers((prev) => ({ ...prev, [q.question_id]: opt }))
                              }
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    )}

                    <div className="question-actions">
                      <button
                        className="btn-secondary"
                        onClick={async () => {
                          setRevealedQuestions((prev) => ({
                            ...prev,
                            [q.question_id]: !prev[q.question_id],
                          }))
                          if (!revealedQuestions[q.question_id]) {
                            try {
                              const updated = await recordChallengeReward()
                              setGamification(updated)
                              if (updated.earned_xp > 0) {
                                showToast(`+${updated.earned_xp} XP Daily Quest!`)
                              }
                            } catch {
                              // ignore
                            }
                          }
                        }}
                      >
                        {isRevealed ? 'Hide Answer' : 'Check Answer'}
                      </button>
                    </div>

                    {isRevealed && (
                      <div className="answer-box">
                        {q.answer !== undefined && (
                          <p>
                            <strong>Answer:</strong>{' '}
                            {Array.isArray(q.answer) ? q.answer.join(' → ') : String(q.answer)}
                          </p>
                        )}
                        {q.explanation && <p className="explanation">{q.explanation}</p>}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'rewards' && (
        <div className="rewards-section">
          <div className="rewards-card">
            <h3>
              <Target size={18} /> Daily Musical Quests
            </h3>
            <div className="quests-list">
              {(gamification.daily_quests || []).map((q) => (
                <div
                  key={q.id}
                  className={`quest-row ${q.completed ? 'completed' : ''}`}
                >
                  <div className="quest-info">
                    <CheckCircle2
                      size={18}
                      className={q.completed ? 'icon-done' : 'icon-locked'}
                    />
                    <span>{q.title}</span>
                  </div>
                  <span className="badge">+{q.xp} XP</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rewards-card">
            <h3>
              <Award size={18} /> Collectible Achievements
            </h3>
            <div className="badges-grid">
              {(gamification.achievements || []).map((a) => (
                <div
                  key={a.id}
                  className={`badge-card ${a.unlocked ? 'unlocked' : 'locked'}`}
                >
                  <div className="badge-icon">
                    <Award size={22} />
                  </div>
                  <div>
                    <span className="badge-cat">{a.category}</span>
                    <h4>{a.title}</h4>
                    <p>{a.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'library' && (
        <div className="academy-library-tab">
          <LearnSwaras />
          <RagaLibrary ragas={Object.values(ragasMap)} />
          <RagaComparison ragas={Object.values(ragasMap)} />
        </div>
      )}

      {activeTab === 'tala' && <TalaLearning />}
    </div>
  )
}
