import { Check, Lock, Play, Star, Trophy } from 'lucide-react'
import { MUSICAL_WORLDS } from './worldMapping'

export default function LearningPath({
  curriculum,
  completedLessons,
  isLessonUnlocked,
  onOpenLesson,
  onOpenAssessment,
}) {
  const sequence = curriculum?.sequence || []
  const nextLessonId = sequence.find(
    (id) => !completedLessons.includes(id) && isLessonUnlocked(id)
  )

  return (
    <div className="worlds-container">
      {MUSICAL_WORLDS.map((world) => {
        const levelModules = (curriculum?.modules || []).filter(
          (m) => m.level === world.level
        )
        const levelLessons = levelModules.flatMap((m) => m.lesson_ids || [])
        const completedCount = levelLessons.filter((id) =>
          completedLessons.includes(id)
        ).length
        const pct = levelLessons.length
          ? Math.round((completedCount / levelLessons.length) * 100)
          : 0

        return (
          <section className="world-section" key={world.worldNumber}>
            <div
              className="world-banner"
              style={{ borderLeftColor: world.accent }}
            >
              <div className="world-banner-info">
                <span className="world-eyebrow">
                  WORLD {world.worldNumber} · {world.difficulty.toUpperCase()}
                </span>
                <h2>
                  {world.title} — {world.subtitle}
                </h2>
                <p>{world.description}</p>
              </div>
              <div className="world-banner-stats">
                <div className="world-progress-pill">
                  <Star size={15} />
                  <span>
                    {completedCount} / {levelLessons.length} Lessons ({pct}%)
                  </span>
                </div>
                <button
                  className="btn-secondary"
                  onClick={() => onOpenAssessment(world.level)}
                >
                  <Trophy size={15} /> World Challenge
                </button>
              </div>
            </div>

            <div className="world-modules-path">
              {levelModules.map((mod, modIdx) => {
                const modLessons = mod.lesson_ids || []
                return (
                  <div className="module-path-block" key={mod.module_id}>
                    <div className="module-path-header">
                      <span className="module-step-pill">
                        Stage {modIdx + 1}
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
                                ? `Lesson ${idx + 1} · Done`
                                : isCurrent
                                  ? `Lesson ${idx + 1} · Start`
                                  : unlocked
                                    ? `Lesson ${idx + 1}`
                                    : `Locked`}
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
