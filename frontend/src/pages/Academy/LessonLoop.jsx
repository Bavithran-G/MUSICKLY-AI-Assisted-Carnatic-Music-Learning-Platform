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
  Compass,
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
  { key: 'discover', label: '1. Discover', icon: Compass },
  { key: 'listen', label: '2. Listen', icon: Headphones },
  { key: 'understand', label: '3. Understand', icon: BookOpen },
  { key: 'practice', label: '4. Practice', icon: Mic },
  { key: 'master', label: '5. Master & Reward', icon: Award },
]

export default function LessonLoop({
  lesson,
  ragasList = [],
  isCompleted,
  onToggleComplete,
  onBackToPath,
  onOpenLesson,
  onOpenComposition,
  onOpenAssessment,
  onOpenAcademyTab,
}) {
  const navigate = useNavigate()
  const [stepIndex, setStepIndex] = useState(0)
  const [showFullTheory, setShowFullTheory] = useState(false)
  const currentStep = LOOP_STEPS[stepIndex].key
  const stage = getStageForModule(lesson.module_id)

  const titleLower = `${lesson.title} ${lesson.module_title}`.toLowerCase()
  const isTalaLesson = titleLower.includes('tala') || titleLower.includes('rhythm') || titleLower.includes('chapu')
  const isRagaLesson = titleLower.includes('raga') || titleLower.includes('melakarta') || titleLower.includes('gamaka')

  const goNextStep = () => {
    if (stepIndex < LOOP_STEPS.length - 1) setStepIndex(stepIndex + 1)
  }

  const goPrevStep = () => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1)
  }

  const theoryItems = lesson.theory || []
  const visibleTheory = showFullTheory ? theoryItems : theoryItems.slice(0, 2)

  return (
    <div className="lesson-loop-container">
      <div className="lesson-top-bar">
        <button className="btn-secondary" onClick={onBackToPath}>
          <ChevronLeft size={16} /> Back to Learning Path
        </button>
        <div className="lesson-meta-badges">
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

      {/* Step Content */}
      <div className="loop-stage-card">
        {currentStep === 'discover' && (
          <div className="stage-content">
            <h3>
              <Compass size={18} /> Discover
            </h3>
            {lesson.learning_objectives?.length > 0 && (
              <ul className="objectives-list">
                {lesson.learning_objectives.slice(0, 3).map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
            )}
            {lesson.concepts?.length > 0 && (
              <div className="concepts-grid">
                {lesson.concepts.slice(0, 4).map((c, idx) => (
                  <div className="concept-card" key={idx}>
                    <strong>{c.term}</strong>
                    <p>{c.definition}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {currentStep === 'listen' && (
          <div className="stage-content">
            <h3>
              <Headphones size={18} /> Listen &amp; Recognize
            </h3>
            <LearnSwaras />
            {isRagaLesson && ragasList.length > 0 && (
              <>
                <LearnArohanam raga={ragasList[0]} />
                <LearnAvarohanam raga={ragasList[0]} />
              </>
            )}
            {isTalaLesson && (
              <button
                className="btn-primary"
                onClick={() => onOpenAcademyTab && onOpenAcademyTab('tala')}
              >
                Open Interactive Tala Lab →
              </button>
            )}
          </div>
        )}

        {currentStep === 'understand' && (
          <div className="stage-content">
            <h3>
              <BookOpen size={18} /> Understand Key Points
            </h3>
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
              <p>Move to Practice to apply this concept with your voice or piano.</p>
            )}
          </div>
        )}

        {currentStep === 'practice' && (
          <div className="stage-content">
            <h3>
              <Mic size={18} /> Practice With Music Buddy Tools
            </h3>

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
              {isTalaLesson && (
                <button
                  className="chip-btn"
                  onClick={() => onOpenAcademyTab && onOpenAcademyTab('tala')}
                >
                  Open Tala Lab
                </button>
              )}
              {isRagaLesson && (
                <button
                  className="chip-btn"
                  onClick={() => onOpenAcademyTab && onOpenAcademyTab('library')}
                >
                  Open Raga Lab
                </button>
              )}
            </div>

            {lesson.practical_exercises?.length > 0 && (
              <div className="exercise-cards">
                {lesson.practical_exercises.map((ex, idx) => (
                  <div className="exercise-card" key={idx}>
                    <strong>
                      Exercise {idx + 1}: {ex.title}
                    </strong>
                    <p>{ex.instructions}</p>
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
                      <Music size={14} /> Practice Piece {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep === 'master' && (
          <div className="stage-content">
            <h3>
              <Award size={18} /> Master &amp; Earn Reward
            </h3>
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
                onClick={() => onOpenAssessment(lesson.level)}
              >
                <HelpCircle size={15} /> Take Stage Challenge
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
