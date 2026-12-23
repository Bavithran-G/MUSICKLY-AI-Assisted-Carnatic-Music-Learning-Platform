import { Check, Lock, Play, Sparkles, Star, Trophy } from 'lucide-react'
import { LEARNING_STAGES, getStageForModule } from './worldMapping'

export default function LearningPath({
  curriculum,
  completedLessons,
  isLessonUnlocked,
  onOpenLesson,
  onOpenAssessment,
}) {
  const sequence = curriculum?.sequence || []
  const modules = curriculum?.modules || []
  const nextLessonId =
    sequence.find((id) => !completedLessons.includes(id) && isLessonUnlocked(id)) ||
    sequence[0]

  const nextModule = modules.find((m) => (m.lesson_ids || []).includes(nextLessonId))
  const nextStage = nextModule ? getStageForModule(nextModule.module_id) : LEARNING_STAGES[0]

  return (
    <div className="worlds-container">
      {/* Prominent Continue Learning Card */}
      {nextLessonId && (
        <div className="continue-learning-card">
          <div className="continue-info">
            <span className="world-eyebrow">
              CONTINUE LEARNING · STAGE {nextStage.stageNumber} ({nextStage.classification.toUpperCase()})
            </span>
            <h2>{nextModule?.title || nextStage.title}</h2>
            <p>{nextModule?.goal || nextStage.description}</p>
          </div>
          <button
            className="btn-primary continue-btn"
            onClick={() => onOpenLesson(nextLessonId)}
          >
            <Sparkles size={16} /> Continue Lesson
          </button>
        </div>
      )}

      {/* 6 Progressive Learning Stages */}
      {LEARNING_STAGES.map((stage) => {
        const stageModules = modules.filter((m) => stage.moduleIds.includes(m.module_id))
        const stageLessons = stageModules.flatMap((m) => m.lesson_ids || [])
        const completedCount = stageLessons.filter((id) =>
          completedLessons.includes(id)
        ).length
        const pct = stageLessons.length
          ? Math.round((completedCount / stageLessons.length) * 100)
          : 0
        const hasUnlocked = stageLessons.some((id) => isLessonUnlocked(id))

        return (
          <section
            className={`world-section ${!hasUnlocked && stageLessons.length > 0 ? 'stage-locked' : ''}`}
            key={stage.stageNumber}
          >
            <div
              className="world-banner"
              style={{ borderLeftColor: stage.accent }}
            >
              <div className="world-banner-info">
                <span className="world-eyebrow">
                  STAGE {stage.stageNumber} · {stage.classification.toUpperCase()} · +{stage.xpReward} XP
                </span>
                <h2>{stage.title}</h2>
                <p>{stage.description}</p>
              </div>
              <div className="world-banner-stats">
                <div className="world-progress-pill">
                  <Star size={15} />
                  <span>
                    {completedCount} / {stageLessons.length} Lessons ({pct}%)
                  </span>
                </div>
                <button
                  className="btn-secondary"
                  onClick={() => onOpenAssessment(stage.levelForQuiz)}
                >
                  <Trophy size={15} /> Stage Challenge
                </button>
              </div>
            </div>

            <div className="world-modules-path">
              {stageModules.map((mod, modIdx) => {
                const modLessons = mod.lesson_ids || []
                return (
                  <div className="module-path-block" key={mod.module_id}>
                    <div className="module-path-header">
                      <span className="module-step-pill">
                        Unit {modIdx + 1}
                      </span>
                      <h3>{mod.title}</h3>
                    </div>

                    <div className="zigzag-path">
                      {modLessons.map((lessonId, idx) => {
                        const completed = completedLessons.includes(lessonId)
                        const unlocked = isLessonUnlocked(lessonId)
                        const isCurrent = lessonId === nextLessonId
                        const offsetClass =
                          idx % 4 === 1
                            ? 'offset-right'
                            : idx % 4 === 3
                              ? 'offset-left'
                              : 'offset-center'

                        return (
                          <div
                            className={`path-node-wrapper ${offsetClass}`}
                            key={lessonId}
                          >
                            {idx > 0 && <div className="path-connector" />}
                            <button
                              className={`path-node ${
                                completed
                                  ? 'node-completed'
                                  : isCurrent
                                    ? 'node-current'
                                    : unlocked
                                      ? 'node-unlocked'
                                      : 'node-locked'
                              }`}
                              disabled={!unlocked}
                              onClick={() => onOpenLesson(lessonId)}
                              aria-label={`Lesson ${idx + 1}`}
                            >
                              {completed ? (
                                <Check size={24} />
                              ) : unlocked ? (
                                <Play size={22} />
                              ) : (
                                <Lock size={20} />
                              )}
                            </button>
                            <span className="node-label">
                              {completed
                                ? `Activity ${idx + 1} · Done`
                                : isCurrent
                                  ? `Activity ${idx + 1} · Up Next`
                                  : unlocked
                                    ? `Activity ${idx + 1}`
                                    : 'Locked'}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
