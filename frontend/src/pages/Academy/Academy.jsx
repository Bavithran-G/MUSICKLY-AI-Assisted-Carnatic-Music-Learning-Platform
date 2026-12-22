import { useEffect, useMemo, useState } from 'react'
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Headphones,
  HelpCircle,
  Lock,
  Mic,
  Music,
  Sparkles,
  AlertTriangle,
} from 'lucide-react'
import {
  getAssessment,
  getComposition,
  getCompositions,
  getCurriculum,
  getLesson,
  getRagas,
  getTalas,
} from '../../services/api'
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
  const [activeTab, setActiveTab] = useState('curriculum') // 'curriculum' | 'lesson' | 'compositions' | 'assessment'
  const [curriculum, setCurriculum] = useState(null)
  const [ragasMap, setRagasMap] = useState({})
  const [talasMap, setTalasMap] = useState({})
  const [compositionsIndex, setCompositionsIndex] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [selectedLevel, setSelectedLevel] = useState(1)
  const [completedLessons, setCompletedLessons] = useState(loadCompletedLessons)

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

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(completedLessons))
  }, [completedLessons])

  useEffect(() => {
    let cancelled = false
    async function init() {
      setLoading(true)
      setError(null)
      try {
        const [curr, compRes, ragasRes, talasRes] = await Promise.all([
          getCurriculum(),
          getCompositions(),
          getRagas(),
          getTalas(),
        ])
        if (cancelled) return
        setCurriculum(curr)
        setCompositionsIndex(compRes.compositions || [])

        const rMap = {}
        ;(ragasRes.ragas || ragasRes || []).forEach((r) => {
          if (r.raga_id) rMap[r.raga_id] = r
        })
        setRagasMap(rMap)

        const tMap = {}
        ;(talasRes.talas || talasRes || []).forEach((t) => {
          if (t.tala_id) tMap[t.tala_id] = t
        })
        setTalasMap(tMap)
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load Carnatic dataset')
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
      if (!map[edge.to]) map[edge.to] = []
      map[edge.to].push(edge.from)
    }
    return map
  }, [curriculum])

  const isLessonUnlocked = (lessonId) => {
    const reqs = prereqMap[lessonId] || []
    return reqs.every((reqId) => completedLessons.includes(reqId))
  }

  const toggleLessonComplete = (lessonId) => {
    setCompletedLessons((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    )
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

  const levelModules = useMemo(() => {
    if (!curriculum?.modules) return []
    return curriculum.modules.filter((m) => m.level === selectedLevel)
  }, [curriculum, selectedLevel])

  const compositionKinds = useMemo(() => {
    const kinds = new Set(compositionsIndex.map((c) => c.kind).filter(Boolean))
    return ['all', ...Array.from(kinds)]
  }, [compositionsIndex])

  const filteredCompositions = useMemo(() => {
    if (selectedKind === 'all') return compositionsIndex
    return compositionsIndex.filter((c) => c.kind === selectedKind)
  }, [compositionsIndex, selectedKind])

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

  return (
    <div className="page-content academy-page">
      <div className="academy-header">
        <div>
          <span className="eyebrow">CARNATIC MUSIC ACADEMY · DATASET v1.0.0-rc1</span>
          <h1>{curriculum?.title || 'MUSICKLY Carnatic Music Course'}</h1>
        </div>
        <div className="academy-tabs">
          <button
            className={activeTab === 'curriculum' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setActiveTab('curriculum')}
          >
            <BookOpen size={16} /> Curriculum
          </button>
          <button
            className={activeTab === 'lesson' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => {
              if (!activeLesson && curriculum?.sequence?.[0]) {
                openLesson(curriculum.sequence[0])
              } else {
                setActiveTab('lesson')
              }
            }}
          >
            <Sparkles size={16} /> Lesson
          </button>
          <button
            className={activeTab === 'compositions' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setActiveTab('compositions')}
          >
            <Music size={16} /> Compositions ({compositionsIndex.length})
          </button>
          <button
            className={activeTab === 'assessment' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => openAssessmentForLevel(selectedLevel)}
          >
            <HelpCircle size={16} /> Assessments
          </button>
        </div>
      </div>

      {/* A & B: Learning Dashboard + Curriculum Explorer */}
      {activeTab === 'curriculum' && (
        <div className="academy-curriculum">
          <div className="level-grid">
            {(curriculum?.levels || []).map((lvl) => {
              const lvlLessons = (curriculum.modules || [])
                .filter((m) => m.level === lvl.level)
                .flatMap((m) => m.lesson_ids || [])
              const doneCount = lvlLessons.filter((id) => completedLessons.includes(id)).length
              const pct = lvlLessons.length ? Math.round((doneCount / lvlLessons.length) * 100) : 0

              return (
                <button
                  key={lvl.level}
                  className={selectedLevel === lvl.level ? 'level-card active' : 'level-card'}
                  onClick={() => setSelectedLevel(lvl.level)}
                >
                  <div className="level-card-top">
                    <span className="level-badge">Level {lvl.level}</span>
                    <span className="level-hours">
                      <Clock size={13} /> {lvl.estimated_hours}h
                    </span>
                  </div>
                  <h3>{lvl.name}</h3>
                  <p>{lvl.lesson_count} lessons</p>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="progress-label">
                    {doneCount}/{lvlLessons.length} completed
                  </span>
                </button>
              )
            })}
          </div>

          <div className="modules-list">
            {levelModules.map((mod) => (
              <div className="module-card" key={mod.module_id}>
                <div className="module-header">
                  <div>
                    <span className="module-id">{mod.module_id}</span>
                    <h2>{mod.title}</h2>
                    {mod.goal && <p className="module-goal">{mod.goal}</p>}
                  </div>
                  <button
                    className="btn-secondary"
                    onClick={() => openAssessmentForLevel(mod.level)}
                  >
                    Module Quiz
                  </button>
                </div>

                <div className="lesson-list">
                  {(mod.lesson_ids || []).map((lessonId) => {
                    const unlocked = isLessonUnlocked(lessonId)
                    const completed = completedLessons.includes(lessonId)
                    return (
                      <div
                        key={lessonId}
                        className={`lesson-row ${unlocked ? '' : 'locked'} ${
                          completed ? 'completed' : ''
                        }`}
                      >
                        <div className="lesson-row-info">
                          {completed ? (
                            <CheckCircle2 size={18} className="icon-done" />
                          ) : unlocked ? (
                            <BookOpen size={18} className="icon-open" />
                          ) : (
                            <Lock size={18} className="icon-locked" />
                          )}
                          <div>
                            <span className="lesson-id-tag">{lessonId}</span>
                            {!unlocked && (
                              <span className="prereq-note">
                                Requires: {(prereqMap[lessonId] || []).join(', ')}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          className="btn-primary-sm"
                          disabled={!unlocked}
                          onClick={() => openLesson(lessonId)}
                        >
                          {completed ? 'Review' : unlocked ? 'Start' : 'Locked'}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* C: Interactive Lesson Experience */}
      {activeTab === 'lesson' && (
        <div className="academy-lesson">
          {lessonLoading ? (
            <div className="academy-state-card">Loading lesson...</div>
          ) : lessonError ? (
            <div className="academy-state-card error">{lessonError}</div>
          ) : activeLesson ? (
            <div className="lesson-container">
              <div className="lesson-top-bar">
                <button className="btn-secondary" onClick={() => setActiveTab('curriculum')}>
                  <ChevronLeft size={16} /> Back to Curriculum
                </button>
                <div className="lesson-meta-badges">
                  <span className="badge">{activeLesson.lesson_id}</span>
                  <span className="badge">
                    <Clock size={13} /> {activeLesson.estimated_duration_minutes} min
                  </span>
                  {activeLesson.verification_status && (
                    <span className={`badge status-${activeLesson.verification_status}`}>
                      {activeLesson.verification_status}
                    </span>
                  )}
                </div>
              </div>

              <h2>{activeLesson.title}</h2>
              <p className="lesson-subtitle">
                Level {activeLesson.level} · {activeLesson.module_title}
              </p>

              {activeLesson.learning_objectives?.length > 0 && (
                <section className="lesson-section">
                  <h3>Learning Objectives</h3>
                  <ul>
                    {activeLesson.learning_objectives.map((obj, idx) => (
                      <li key={idx}>{obj}</li>
                    ))}
                  </ul>
                </section>
              )}

              {activeLesson.theory?.length > 0 && (
                <section className="lesson-section">
                  <h3>Theory</h3>
                  <div className="theory-cards">
                    {activeLesson.theory.map((item, idx) => (
                      <div className="theory-card" key={idx}>
                        <h4>{item.heading}</h4>
                        <p>{item.body}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {activeLesson.practical_exercises?.length > 0 && (
                <section className="lesson-section">
                  <h3>Practical Exercises</h3>
                  <div className="exercise-cards">
                    {activeLesson.practical_exercises.map((ex) => (
                      <div className="exercise-card" key={ex.exercise_id}>
                        <div className="exercise-head">
                          <strong>{ex.title}</strong>
                          <span className="badge">{ex.exercise_id}</span>
                        </div>
                        <p>{ex.instructions}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {activeLesson.composition_ids?.length > 0 && (
                <section className="lesson-section">
                  <h3>Referenced Compositions</h3>
                  <div className="chip-row">
                    {activeLesson.composition_ids.map((cid) => (
                      <button
                        key={cid}
                        className="chip-btn"
                        onClick={() => openComposition(cid)}
                      >
                        <Music size={14} /> {cid}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <div className="lesson-two-col">
                {activeLesson.common_mistakes?.length > 0 && (
                  <section className="lesson-section">
                    <h3>Common Mistakes</h3>
                    <ul>
                      {activeLesson.common_mistakes.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </section>
                )}

                {activeLesson.revision_points?.length > 0 && (
                  <section className="lesson-section">
                    <h3>Revision Points</h3>
                    <ul>
                      {activeLesson.revision_points.map((r, idx) => (
                        <li key={idx}>{r}</li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>

              <div className="lesson-footer-nav">
                <button
                  className="btn-secondary"
                  disabled={!activeLesson.navigation?.previous_lesson_id}
                  onClick={() => openLesson(activeLesson.navigation.previous_lesson_id)}
                >
                  <ChevronLeft size={16} /> Previous
                </button>

                <button
                  className={
                    completedLessons.includes(activeLesson.lesson_id)
                      ? 'btn-completed'
                      : 'btn-primary'
                  }
                  onClick={() => toggleLessonComplete(activeLesson.lesson_id)}
                >
                  <CheckCircle2 size={16} />
                  {completedLessons.includes(activeLesson.lesson_id)
                    ? 'Completed'
                    : 'Mark as Complete'}
                </button>

                <button
                  className="btn-secondary"
                  onClick={() => openAssessmentForLevel(activeLesson.level)}
                >
                  Practice Quiz
                </button>

                <button
                  className="btn-primary"
                  disabled={!activeLesson.navigation?.next_lesson_id}
                  onClick={() => openLesson(activeLesson.navigation.next_lesson_id)}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* D: Composition Practice */}
      {activeTab === 'compositions' && (
        <div className="academy-compositions">
          <div className="comp-sidebar">
            <div className="comp-filter">
              <label>Type</label>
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
                    {ragasMap[c.raga_id]?.name || c.raga_id} · {talasMap[c.tala_id]?.name || c.tala_id}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="comp-viewer">
            {compLoading ? (
              <div className="academy-state-card">Loading composition notation...</div>
            ) : activeComposition ? (
              <div>
                <div className="comp-header">
                  <div>
                    <span className="badge">{activeComposition.composition_id}</span>
                    <h2>{activeComposition.title}</h2>
                    <p>
                      Raga:{' '}
                      <strong>
                        {ragasMap[activeComposition.raga_id]?.name || activeComposition.raga_id}
                      </strong>{' '}
                      · Tala:{' '}
                      <strong>
                        {talasMap[activeComposition.tala_id]?.name || activeComposition.tala_id}
                      </strong>
                    </p>
                  </div>
                  {activeComposition.verification_status && (
                    <span className={`badge status-${activeComposition.verification_status}`}>
                      {activeComposition.verification_status}
                    </span>
                  )}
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
                                            title={
                                              slot.sthana !== null && slot.sthana !== undefined
                                                ? `Sthana ${slot.sthana}, Octave ${slot.octave}`
                                                : 'Karvai / Variable'
                                            }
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
                Select a composition from the left to view swara notation and sahitya.
              </div>
            )}
          </div>
        </div>
      )}

      {/* E: Assessment */}
      {activeTab === 'assessment' && (
        <div className="academy-assessment">
          <div className="assessment-header">
            <div>
              <h2>
                Level {selectedLevel} Assessment
                {assessmentBank?.name ? ` — ${assessmentBank.name}` : ''}
              </h2>
              <p>{assessmentBank?.question_count || 0} questions available</p>
            </div>
            <select
              value={selectedLevel}
              onChange={(e) => openAssessmentForLevel(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5].map((lvl) => (
                <option key={lvl} value={lvl}>
                  Level {lvl}
                </option>
              ))}
            </select>
          </div>

          {assessmentLoading ? (
            <div className="academy-state-card">Loading assessment questions...</div>
          ) : (
            <div className="questions-list">
              {(assessmentBank?.questions || []).slice(0, 25).map((q, idx) => {
                const isListening = q.type === 'listening'
                const isSinging = q.type === 'singing'
                const isRevealed = !!revealedQuestions[q.question_id]

                return (
                  <div className="question-card" key={q.question_id}>
                    <div className="question-top">
                      <span className="badge">
                        Q{idx + 1} · {q.type}
                      </span>
                      <span className="badge">{q.question_id}</span>
                    </div>
                    <p className="question-prompt">{q.prompt}</p>

                    {isListening && (
                      <div className="unavailable-notice">
                        <Headphones size={16} />
                        <span>
                          Listening assessment: audio recording is not yet available in this
                          dataset release.
                        </span>
                      </div>
                    )}

                    {isSinging && (
                      <div className="unavailable-notice">
                        <Mic size={16} />
                        <span>
                          Singing rubric: requires live voice evaluation or teacher review.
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
                        onClick={() =>
                          setRevealedQuestions((prev) => ({
                            ...prev,
                            [q.question_id]: !prev[q.question_id],
                          }))
                        }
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
    </div>
  )
}
