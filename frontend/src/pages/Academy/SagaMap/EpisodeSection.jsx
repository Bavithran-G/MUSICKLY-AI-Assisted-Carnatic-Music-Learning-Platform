import { useMemo, useRef } from 'react'
import { Music, Star, Trophy } from 'lucide-react'
import LevelNode from './LevelNode'
import PathConnectorSVG from './PathConnectorSVG'

// Horizontal percentage offsets forming a smooth S-curve wave
const WAVE_OFFSETS = [0, 18, 26, 18, 0, -18, -26, -18]

/**
 * Themed musical episode/chapter containing its level nodes in bottom-to-top
 * progression order connected by PathConnectorSVG.
 */
export default function EpisodeSection({
  stage,
  lessonItems,
  completedLessons,
  nextLessonId,
  isLessonUnlocked,
  onSelectNode,
  onOpenAssessment,
  registerNodeRef,
}) {
  const pathRef = useRef(null)
  const localRefs = useRef({})

  const handleRegister = (id, el) => {
    localRefs.current[id] = el
    registerNodeRef(id, el)
  }

  // Bottom-to-top: Level 1 of the episode sits at the bottom, highest sits at the top
  const orderedTopToBottom = useMemo(() => [...lessonItems].reverse(), [lessonItems])
  const orderedIdsBottomToTop = useMemo(
    () => lessonItems.map((item) => item.lessonId),
    [lessonItems]
  )

  const completedCount = lessonItems.filter((item) =>
    completedLessons.includes(item.lessonId)
  ).length
  const pct = lessonItems.length ? Math.round((completedCount / lessonItems.length) * 100) : 0
  const hasUnlocked = lessonItems.some((item) => isLessonUnlocked(item.lessonId))

  return (
    <section
      className={`saga-episode ${!hasUnlocked && lessonItems.length > 0 ? 'episode-locked' : ''}`}
      style={{ '--ep-accent': stage.accent }}
    >
      <header className="saga-episode-header">
        <div className="saga-episode-title">
          <span className="saga-episode-badge">
            <Music size={13} /> Episode {stage.stageNumber} · {stage.classification}
          </span>
          <h2>{stage.title}</h2>
          <p>{stage.description}</p>
        </div>

        <div className="saga-episode-meta">
          <div className="saga-ep-progress-pill">
            <Star size={14} />
            <span>
              {completedCount} / {lessonItems.length} ({pct}%)
            </span>
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onOpenAssessment(stage.levelForQuiz)}
          >
            <Trophy size={14} /> Stage Challenge
          </button>
        </div>
      </header>

      <div className="saga-episode-path" ref={pathRef}>
        <PathConnectorSVG
          containerRef={pathRef}
          nodeRefs={localRefs}
          orderedIds={orderedIdsBottomToTop}
          completedLessons={completedLessons}
          nextLessonId={nextLessonId}
        />

        <div className="saga-nodes-column">
          {orderedTopToBottom.map((item) => {
            const offset = WAVE_OFFSETS[(item.levelNumber - 1) % WAVE_OFFSETS.length]
            return (
              <LevelNode
                key={item.lessonId}
                lessonId={item.lessonId}
                levelNumber={item.levelNumber}
                isCompleted={completedLessons.includes(item.lessonId)}
                isCurrent={item.lessonId === nextLessonId}
                isUnlocked={isLessonUnlocked(item.lessonId)}
                isBonus={item.isMilestone}
                horizontalOffsetPct={offset}
                onSelect={onSelectNode}
                registerRef={handleRegister}
              />
            )
          })}
        </div>
      </div>
    </section>
  )
}
