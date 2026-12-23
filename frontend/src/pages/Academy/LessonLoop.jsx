import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AudioWaveform,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Headphones,
  HelpCircle,
  Mic,
  Music,
  Piano,
  Sparkles,
} from 'lucide-react'
import { getStageForModule } from './worldMapping'
import {
  LearnArohanam,
  LearnAvarohanam,
  LearnSwaras,
} from '../../components/AcademyLearning/AcademyLearning'

const LOOP_STEPS = [
  { key: 'listen', label: '1. Hear & Hook', icon: Headphones },
  { key: 'imitate', label: '2. Imitate & Feel', icon: Sparkles },
  { key: 'understand', label: '3. Understand', icon: BookOpen },
  { key: 'practice', label: '4. Practice', icon: Mic },
  { key: 'master', label: '5. Quick Check & Reward', icon: Award },
]

export default function LessonLoop({
  lesson,
  ragasList = [],
  compositionsMap = {},
  isCompleted,
  onToggleComplete,
  onBackToPath,
  onOpenLesson,
  onOpenComposition,
  onOpenAssessment,
}) {
  const navigate = useNavigate()
  const [stepIndex, setStepIndex] = useState(0)
  const [showFullTheory, setShowFullTheory] = useState(false)
  const [showAllConcepts, setShowAllConcepts] = useState(false)
  const [recallRevealed, setRecallRevealed] = useState(false)
  const currentStep = LOOP_STEPS[stepIndex].key
  const stage = getStageForModule(lesson.module_id)

  const titleLower = `${lesson.title} ${lesson.module_title}`.toLowerCase()
  const isTalaLesson = titleLower.includes('tala') || titleLower.includes('rhythm') || titleLower.includes('chapu')
  const isRagaLesson =
    titleLower.includes('raga') ||
    titleLower.includes('melakarta') ||
    titleLower.includes('gamaka') ||
    titleLower.includes('māyāmālavagowla') ||
    titleLower.includes('mayamalavagowla')
  const lessonRagaId = lesson.dataset?.raga_ids?.[0]
  const activeRaga =
    ragasList.find((r) => (r.raga_id || r.id) === lessonRagaId) ||
    ragasList.find((r) => (r.raga_id || r.id) === 'RAGA-MAYAMALAVAGOWLA') ||
    null
  const lessonQuestionIds = lesson.assessment?.question_ids || lesson.dataset?.question_ids || []

  const renderInstructions = (instructions) => {
    if (Array.isArray(instructions)) {
      return (
        <ol className="objectives-list">
          {instructions.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      )
    }
    return <p>{instructions}</p>
  }

  const goNextStep = () => {
    if (stepIndex < LOOP_STEPS.length - 1) setStepIndex(stepIndex + 1)
  }

  const goPrevStep = () => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1)
  }

  const theoryItems = lesson.theory || []
  const visibleTheory = showFullTheory ? theoryItems : theoryItems.slice(0, 2)
  const conceptsList = lesson.concepts || []
  const visibleConcepts = showAllConcepts ? conceptsList : conceptsList.slice(0, 2)
  const recallConcept = conceptsList[0] || null

  return (
    <div className="lesson-loop-container">
      <div className="lesson-top-bar">
        <button className="btn-secondary" onClick={onBackToPath}>
          <ChevronLeft size={16} /> Back to Learning Path
        </button>
        <div className="lesson-meta-badges">
          {lesson.step_number && (
            <span className="badge">Step {lesson.step_number} / 49</span>
          )}
          {lesson.is_optional && <span className="badge">Optional</span>}
          <span className="badge">
            Stage {stage.stageNumber}: {stage.title}
          </span>
          <span className="badge">
            <Clock size={13} /> {lesson.estimated_duration_minutes} min
          </span>
        </div>
      </div>

      <div className="lesson-hero">
        <h2>{lesson.title}</h2>
        <p className="lesson-subtitle">{lesson.module_title}</p>
      </div>

      {/* Interactive Loop Stepper */}
      <div className="loop-stepper">
        {LOOP_STEPS.map((step, idx) => {
          const Icon = step.icon
          const active = idx === stepIndex
          const done = idx < stepIndex
          return (
            <button
              key={step.key}
              className={`loop-step-btn ${active ? 'active' : ''} ${done ? 'done' : ''}`}
              onClick={() => setStepIndex(idx)}
            >
              <Icon size={15} />
              <span>{step.label}</span>
            </button>
          )
        })}
      </div>

      {/* Step Content (Psychology-ordered: Sound -> Imitate -> Understand -> Practice -> Recall & Reward) */}
      <div className="loop-stage-card">
        {currentStep === 'listen' && (
          <div className="stage-content">
            <h3>
              <Headphones size={18} /> Hear &amp; Anchor Your Ear First
            </h3>
            {lesson.teacher_says && (
              <div className="theory-card">
                <h4>Teacher Says</h4>
                <p>{lesson.teacher_says}</p>
              </div>
            )}
            {lesson.learning_objectives?.length > 0 && (
              <ul className="objectives-list">
                <li>
                  <strong>Today&apos;s Goal:</strong> {lesson.learning_objectives[0]}
                </li>
              </ul>
            )}
            <LearnSwaras />
            {isRagaLesson && activeRaga && (
              <>
                <LearnArohanam raga={activeRaga} />
                <LearnAvarohanam raga={activeRaga} />
              </>
            )}
            {isTalaLesson && (
              <button
                className="btn-primary"
                onClick={() => navigate('/vocal')}
              >
                Open Tala Lab in Vocal Studio →
              </button>
            )}
          </div>
        )}

        {currentStep === 'imitate' && (
          <div className="stage-content">
            <h3>
              <Sparkles size={18} /> Imitate &amp; Feel (Low-Stakes Echo)
            </h3>
            <p>
              Before reading rules, hum or tap along with what you just heard. No grading—just
              build comfort with the sound and pulse.
            </p>
            <div className="chip-row">
              <button className="chip-btn" onClick={() => navigate('/shruti')}>
                <AudioWaveform size={14} /> Tune with Shruti Box
              </button>
              <button className="chip-btn" onClick={() => navigate('/piano')}>
                <Piano size={14} /> Echo on Piano Studio
              </button>
              <button className="chip-btn" onClick={() => navigate('/vocal')}>
                <Mic size={14} /> Try in Vocal Studio
              </button>
            </div>
            {lesson.practical_exercises?.length > 0 && (
              <div className="exercise-cards">
                <div className="exercise-card">
                  <strong>Warm-Up: {lesson.practical_exercises[0].title}</strong>
                  {renderInstructions(lesson.practical_exercises[0].instructions)}
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep === 'understand' && (
          <div className="stage-content">
            <h3>
              <BookOpen size={18} /> Understand What You Heard
            </h3>
            {visibleConcepts.length > 0 && (
              <>
                <div className="concepts-grid">
                  {visibleConcepts.map((c, idx) => (
                    <div className="concept-card" key={idx}>
                      <strong>{c.term}</strong>
                      <p>{c.definition}</p>
                    </div>
                  ))}
                </div>
                {conceptsList.length > 2 && (
                  <button
                    className="btn-secondary"
                    onClick={() => setShowAllConcepts((s) => !s)}
                  >
                    {showAllConcepts
                      ? 'Show Fewer Concepts'
                      : `Show ${conceptsList.length - 2} More Concepts`}
                  </button>
                )}
              </>
            )}

            {visibleTheory.length > 0 ? (
              <>
                <div className="theory-cards">
                  {visibleTheory.map((item, idx) => (
                    <div className="theory-card" key={idx}>
                      <h4>{item.heading}</h4>
                      <p>{item.body}</p>
                    </div>
                  ))}
                </div>
                {theoryItems.length > 2 && (
                  <button
                    className="btn-secondary"
                    onClick={() => setShowFullTheory((s) => !s)}
                  >
                    {showFullTheory
                      ? 'Show Concise Summary'
                      : `Read ${theoryItems.length - 2} More Details`}
                  </button>
                )}
              </>
            ) : (
              visibleConcepts.length === 0 && (
                <p>Move to Practice to apply this concept with your voice or piano.</p>
              )
            )}
          </div>
        )}

        {currentStep === 'practice' && (
          <div className="stage-content">
            <h3>
              <Mic size={18} /> Guided Practice
            </h3>
            {lesson.practice_today && (
              <div className="exercise-card">
                <strong>Today&apos;s Practice</strong>
                <p>{lesson.practice_today}</p>
              </div>
            )}

            <div className="chip-row">
              <button className="chip-btn" onClick={() => navigate('/vocal')}>
                <Mic size={14} /> Open Vocal Studio
              </button>
              <button className="chip-btn" onClick={() => navigate('/shruti')}>
                <AudioWaveform size={14} /> Open Shruti Checker
              </button>
              <button className="chip-btn" onClick={() => navigate('/piano')}>
                <Piano size={14} /> Open Piano Studio
              </button>
            </div>

            {lesson.practical_exercises?.length > 0 && (
              <div className="exercise-cards">
                {lesson.practical_exercises.map((ex, idx) => (
                  <div className="exercise-card" key={idx}>
                    <strong>
                      Exercise {idx + 1}: {ex.title}
                    </strong>
                    {renderInstructions(ex.instructions)}
                  </div>
                ))}
              </div>
            )}

            {lesson.composition_ids?.length > 0 && (
              <div className="linked-compositions">
                <h4>Linked Practice Pieces</h4>
                <div className="chip-row">
                  {lesson.composition_ids.map((cid, idx) => (
                    <button
                      key={cid}
                      className="chip-btn"
                      onClick={() => onOpenComposition(cid)}
                    >
                      <Music size={14} />{' '}
                      {compositionsMap[cid]?.title || `Practice Piece ${idx + 1}`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {lesson.common_mistakes?.length > 0 && (
              <div className="theory-card">
                <h4>Common Mistakes to Avoid</h4>
                <ul className="objectives-list">
                  {lesson.common_mistakes.map((m, idx) => (
                    <li key={idx}>{m}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {currentStep === 'master' && (
          <div className="stage-content">
            <h3>
              <Award size={18} /> Quick Recall &amp; Reward
            </h3>
            {recallConcept && (
              <div className="theory-card">
                <h4>Quick Recall Check: What is &ldquo;{recallConcept.term}&rdquo;?</h4>
                {recallRevealed ? (
                  <p>{recallConcept.definition}</p>
                ) : (
                  <p>Try recalling it in your own words first, then reveal to verify.</p>
                )}
                <button
                  className="btn-secondary"
                  onClick={() => setRecallRevealed((r) => !r)}
                >
                  {recallRevealed ? 'Hide Answer' : 'Reveal Answer'}
                </button>
              </div>
            )}
            {lesson.revision_points?.length > 0 && (
              <ul className="objectives-list">
                {lesson.revision_points.map((r, idx) => (
                  <li key={idx}>{r}</li>
                ))}
              </ul>
            )}
            <div className="chip-row">
              <button
                className="btn-secondary"
                onClick={() =>
                  onOpenAssessment(
                    lesson.level,
                    lessonQuestionIds.length > 0 ? lessonQuestionIds : null,
                    lessonQuestionIds.length > 0 ? lesson.title : null
                  )
                }
              >
                <HelpCircle size={15} />{' '}
                {lessonQuestionIds.length > 0
                  ? `Take Lesson Quiz (${lessonQuestionIds.length})`
                  : 'Take Stage Challenge'}
              </button>
              <button
                className={isCompleted ? 'btn-completed' : 'btn-primary'}
                onClick={() => onToggleComplete(lesson.lesson_id)}
              >
                <CheckCircle2 size={16} />
                {isCompleted
                  ? 'Lesson Mastered (+25 XP)'
                  : 'Complete & Earn +25 XP'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Step & Lesson Navigation */}
      <div className="lesson-footer-nav">
        <button
          className="btn-secondary"
          disabled={stepIndex === 0}
          onClick={goPrevStep}
        >
          <ChevronLeft size={16} /> Previous Step
        </button>

        {stepIndex < LOOP_STEPS.length - 1 ? (
          <button className="btn-primary" onClick={goNextStep}>
            Next Step <ChevronRight size={16} />
          </button>
        ) : (
          <button
            className="btn-primary"
            disabled={!lesson.navigation?.next_lesson_id}
            onClick={() => {
              setStepIndex(0)
              setShowFullTheory(false)
              setShowAllConcepts(false)
              setRecallRevealed(false)
              onOpenLesson(lesson.navigation.next_lesson_id)
            }}
          >
            Next Lesson <ChevronRight size={16} />
          </button>
        )}
      </div>
    </div>
  )
}
