import { useState } from 'react'
import {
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
  Sparkles,
} from 'lucide-react'
import { getWorldForLevel } from './worldMapping'
import {
  LearnArohanam,
  LearnAvarohanam,
  LearnRagas,
  LearnSwaras,
  RagaComparison,
} from '../../components/AcademyLearning/AcademyLearning'

const LOOP_STEPS = [
  { key: 'discover', label: '1. Discover', icon: Compass },
  { key: 'listen', label: '2. Listen', icon: Headphones },
  { key: 'understand', label: '3. Understand', icon: BookOpen },
  { key: 'practice', label: '4. Practice', icon: Mic },
  { key: 'challenge', label: '5. Challenge', icon: HelpCircle },
  { key: 'master', label: '6. Master', icon: Award },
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
}) {
  const [stepIndex, setStepIndex] = useState(0)
  const currentStep = LOOP_STEPS[stepIndex].key
  const world = getWorldForLevel(lesson.level)

  const goNextStep = () => {
    if (stepIndex < LOOP_STEPS.length - 1) setStepIndex(stepIndex + 1)
  }

  const goPrevStep = () => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1)
  }

  return (
    <div className="lesson-loop-container">
      <div className="lesson-top-bar">
        <button className="btn-secondary" onClick={onBackToPath}>
          <ChevronLeft size={16} /> Back to Learning Path
        </button>
        <div className="lesson-meta-badges">
          <span className="badge">
            World {world.worldNumber}: {world.title}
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

      {/* 6-Step Interactive Loop Stepper */}
      <div className="loop-stepper">
        {LOOP_STEPS.map((step, idx) => {
          const Icon = step.icon
          const active = idx === stepIndex
          const done = idx < stepIndex
          return (
            <button
              key={step.key}
              className={`loop-step-btn ${active ? 'active' : ''} ${
                done ? 'done' : ''
              }`}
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
              <Compass size={18} /> Discover What You Will Learn
            </h3>
            {lesson.learning_objectives?.length > 0 && (
              <ul className="objectives-list">
                {lesson.learning_objectives.map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
            )}
            {lesson.concepts?.length > 0 && (
              <div className="concepts-grid">
                {lesson.concepts.map((c, idx) => (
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
              <Headphones size={18} /> Listen &amp; Tune Your Ear
            </h3>
            <p className="stage-lead">
              Explore synthesized Web Audio reference tones below, or use Shruti
              Check in the dock for live voice pitch detection.
            </p>
            <LearnSwaras />
            {ragasList.length > 0 && (
              <>
                <LearnArohanam raga={ragasList[0]} />
                <LearnAvarohanam raga={ragasList[0]} />
              </>
            )}
          </div>
        )}

        {currentStep === 'understand' && (
          <div className="stage-content">
            <h3>
              <BookOpen size={18} /> Understand the Concept
            </h3>
            {lesson.theory?.length > 0 ? (
              <div className="theory-cards">
                {lesson.theory.map((item, idx) => (
                  <div className="theory-card" key={idx}>
                    <h4>{item.heading}</h4>
                    <p>{item.body}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p>Continue to Practice to apply this concept.</p>
            )}
          </div>
        )}

        {currentStep === 'practice' && (
          <div className="stage-content">
            <h3>
              <Mic size={18} /> Practice &amp; Sing
            </h3>
            {lesson.practical_exercises?.length > 0 ? (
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
            ) : (
              <p>Practice the swara patterns slowly with steady shruti.</p>
            )}

            {lesson.composition_ids?.length > 0 && (
              <div className="linked-compositions">
                <h4>Practice Pieces</h4>
                <div className="chip-row">
                  {lesson.composition_ids.map((cid, idx) => (
                    <button
                      key={cid}
                      className="chip-btn"
                      onClick={() => onOpenComposition(cid)}
                    >
                      <Music size={14} /> Open Practice Piece {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep === 'challenge' && (
          <div className="stage-content">
            <h3>
              <HelpCircle size={18} /> Challenge Yourself
            </h3>
            {lesson.common_mistakes?.length > 0 && (
              <div className="mistakes-box">
                <h4>Watch Out For Common Mistakes</h4>
                <ul>
                  {lesson.common_mistakes.map((m, idx) => (
                    <li key={idx}>{m}</li>
                  ))}
                </ul>
              </div>
            )}
            <button
              className="btn-primary"
              onClick={() => onOpenAssessment(lesson.level)}
            >
              <Sparkles size={16} /> Take Level {lesson.level} Quiz
            </button>
          </div>
        )}

        {currentStep === 'master' && (
          <div className="stage-content">
            <h3>
              <Award size={18} /> Master &amp; Complete
            </h3>
            {lesson.revision_points?.length > 0 && (
              <ul className="objectives-list">
                {lesson.revision_points.map((r, idx) => (
                  <li key={idx}>{r}</li>
                ))}
              </ul>
            )}
            <div className="master-reward-box">
              <button
                className={isCompleted ? 'btn-completed' : 'btn-primary'}
                onClick={() => onToggleComplete(lesson.lesson_id)}
              >
                <CheckCircle2 size={16} />
                {isCompleted
                  ? 'Lesson Completed (+25 XP)'
                  : 'Complete Lesson (+25 XP)'}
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
