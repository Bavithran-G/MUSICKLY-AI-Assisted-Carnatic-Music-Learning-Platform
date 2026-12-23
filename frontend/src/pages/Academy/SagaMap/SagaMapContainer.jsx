import { useEffect, useMemo, useRef, useState } from 'react'
import { Clock, Lock, Play, Sparkles, X } from 'lucide-react'
import { getLesson } from '../../../services/api'
import { LEARNING_STAGES, getStageForModule } from '../worldMapping'
import EpisodeSection from './EpisodeSection'
import './SagaMap.css'

/**
 * Vertically scrollable winding level progression map.
 * Level 1 starts at the bottom; higher levels ascend upward.
 */
export default function SagaMapContainer({
  curriculum,
  completedLessons,
  prereqMap,
  flowById = {},
  isLessonUnlocked,
  onOpenLesson,
  onOpenAssessment,
}) {
  const nodeRefs = useRef({})
  const scrollContainerRef = useRef(null)
  const hasInitScrollRef = useRef(false)
  const [highlightActive, setHighlightActive] = useState(false)

  const [previewState, setPreviewState] = useState(null) // { lessonId, levelNumber, isUnlocked, isCompleted, loading, lesson, error }
  const [lockedNotice, setLockedNotice] = useState(null)

  const sequence = curriculum?.sequence || []
  const modules = curriculum?.modules || []

  const nextLessonId = useMemo(
    () =>
      sequence.find((id) => !completedLessons.includes(id) && isLessonUnlocked(id)) ||
      sequence[0],
    [sequence, completedLessons, isLessonUnlocked]
  )

  // Map every lesson in sequence order to its 1-based level number & episode
  const episodesTopToBottom = useMemo(() => {
    const levelIndexMap = {}
    sequence.forEach((id, idx) => {
      levelIndexMap[id] = idx + 1
    })

    const built = LEARNING_STAGES.map((stage) => {
      const stageModules = modules.filter((m) => stage.moduleIds.includes(m.module_id))
      const rawLessons = stageModules.flatMap((m) => m.lesson_ids || [])
      const lessonItems = rawLessons
        .map((lessonId, idx) => ({
          lessonId,
          levelNumber: levelIndexMap[lessonId] || idx + 1,
          isMilestone: false,
        }))
        .sort((a, b) => a.levelNumber - b.levelNumber)
        .map((item, idx, arr) => ({
          ...item,
          isMilestone: idx === arr.length - 1 && arr.length > 1,
        }))
      return { stage, lessonItems }
    }).filter((ep) => ep.lessonItems.length > 0)

    // Reverse episodes so Episode 1 (Level 1) is at the bottom and Episode 6 is at the top
    return built.reverse()
  }, [modules, sequence])

  // Start internal scroll container at the bottom (Level 1) on initial render
  useEffect(() => {
    if (hasInitScrollRef.current || !episodesTopToBottom.length) return
    const container = scrollContainerRef.current
    if (container) {
      hasInitScrollRef.current = true
      requestAnimationFrame(() => {
        container.scrollTop = container.scrollHeight
      })
    }
  }, [episodesTopToBottom])

  const scrollToActiveLevel = () => {
    const container = scrollContainerRef.current
    const target = nodeRefs.current[nextLessonId]
    if (!container || !target) return
    const cRect = container.getBoundingClientRect()
    const tRect = target.getBoundingClientRect()
    const targetTop =
      container.scrollTop + (tRect.top - cRect.top) - cRect.height / 2 + tRect.height / 2
    container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' })
    setHighlightActive(true)
    setTimeout(() => setHighlightActive(false), 1600)
  }

  const registerNodeRef = (id, el) => {
    if (el) nodeRefs.current[id] = el
  }

  const handleSelectNode = async (lessonId, meta) => {
    if (!meta.isUnlocked) {
      const reqs = prereqMap[lessonId] || []
      setLockedNotice({
        levelNumber: meta.levelNumber,
        requirements: reqs.map((reqId) => {
          const idx = sequence.indexOf(reqId)
          return idx >= 0 ? `Level ${idx + 1}` : 'Previous Level'
        }),
      })
      return
    }

    setLockedNotice(null)
    setPreviewState({
      lessonId,
      levelNumber: meta.levelNumber,
      isCompleted: meta.isCompleted,
      loading: true,
      lesson: null,
      error: null,
    })

    try {
      const lesson = await getLesson(lessonId)
      const flowItem = flowById[lessonId]
      const mergedLesson = {
        ...lesson,
        title: flowItem?.title || lesson.title,
        estimated_duration_minutes:
          flowItem?.estimated_duration_minutes || lesson.estimated_duration_minutes,
        step_number: flowItem?.step,
        is_optional: lessonId === 'LSN-L2-M07-014',
        dataset: flowItem?.dataset || null,
      }
      setPreviewState((prev) =>
        prev && prev.lessonId === lessonId
          ? { ...prev, loading: false, lesson: mergedLesson }
          : prev
      )
    } catch (err) {
      setPreviewState((prev) =>
        prev && prev.lessonId === lessonId
          ? { ...prev, loading: false, error: err.message || 'Unable to load preview' }
          : prev
      )
    }
  }

  if (!sequence.length) {
    return (
      <div className="academy-state-card">
        No curriculum levels available right now.
      </div>
    )
  }

  const nextModule = modules.find((m) => (m.lesson_ids || []).includes(nextLessonId))
  const nextStage = nextModule ? getStageForModule(nextModule.module_id) : LEARNING_STAGES[0]
  const nextLevelNumber = sequence.indexOf(nextLessonId) + 1

  return (
    <div className="saga-map-container">
      {/* Compact Continue Learning Banner */}
      {nextLessonId && (
        <div className="continue-learning-card">
          <div className="continue-info">
            <span className="world-eyebrow">
              CURRENT LEVEL {nextLevelNumber} · EPISODE {nextStage.stageNumber}: {nextStage.title.toUpperCase()}
            </span>
            <h2>{nextModule?.title || nextStage.title}</h2>
            <p>{nextModule?.goal || nextStage.description}</p>
          </div>
          <button
            type="button"
            className="btn-primary continue-btn"
            onClick={scrollToActiveLevel}
          >
            <Sparkles size={16} /> Continue Level {nextLevelNumber}
          </button>
        </div>
      )}

      {/* Locked Requirement Toast */}
      {lockedNotice && (
        <div className="saga-locked-toast" role="status">
          <Lock size={16} />
          <span>
            Level {lockedNotice.levelNumber} is locked. Complete{' '}
            <strong>{lockedNotice.requirements.join(', ') || 'the previous level'}</strong>{' '}
            to unlock it.
          </span>
          <button
            type="button"
            className="saga-close-sm"
            onClick={() => setLockedNotice(null)}
            aria-label="Dismiss"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Independently Scrollable Winding Map (Level 1 at Bottom) */}
      <div
        ref={scrollContainerRef}
        className={`saga-scroll-viewport ${highlightActive ? 'highlight-active' : ''}`}
      >
        <div className="saga-episodes-stack">
          {episodesTopToBottom.map(({ stage, lessonItems }) => (
            <EpisodeSection
              key={stage.stageNumber}
              stage={stage}
              lessonItems={lessonItems}
              completedLessons={completedLessons}
              nextLessonId={nextLessonId}
              isLessonUnlocked={isLessonUnlocked}
              onSelectNode={handleSelectNode}
              onOpenAssessment={onOpenAssessment}
              registerNodeRef={registerNodeRef}
            />
          ))}
        </div>
      </div>

      {/* Lesson Preview Modal */}
      {previewState && (
        <div
          className="saga-modal-backdrop"
          onClick={() => setPreviewState(null)}
        >
          <div
            className="saga-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="saga-modal-close"
              onClick={() => setPreviewState(null)}
              aria-label="Close preview"
            >
              <X size={18} />
            </button>

            <span className="badge">
              Level {previewState.levelNumber} · {previewState.isCompleted ? 'Completed' : '+25 XP'}
            </span>

            {previewState.loading ? (
              <p className="saga-modal-loading">Loading level details...</p>
            ) : previewState.error ? (
              <p className="saga-modal-error">{previewState.error}</p>
            ) : previewState.lesson ? (
              <>
                <h2>{previewState.lesson.title}</h2>
                <p className="saga-modal-sub">{previewState.lesson.module_title}</p>

                {previewState.lesson.estimated_duration_minutes && (
                  <div className="saga-modal-meta">
                    <Clock size={14} />{' '}
                    <span>
                      {previewState.lesson.estimated_duration_minutes} min
                      {previewState.lesson.dataset?.composition_ids?.length > 0
                        ? ` · ${previewState.lesson.dataset.composition_ids.length} practice piece(s)`
                        : ''}
                      {previewState.lesson.dataset?.question_ids?.length > 0
                        ? ` · ${previewState.lesson.dataset.question_ids.length} quiz question(s)`
                        : ''}
                    </span>
                  </div>
                )}

                {previewState.lesson.learning_objectives?.[0] && (
                  <div className="saga-modal-block">
                    <strong>Objective</strong>
                    <p>{previewState.lesson.learning_objectives[0]}</p>
                  </div>
                )}

                {previewState.lesson.concepts?.length > 0 && (
                  <div className="saga-modal-block">
                    <strong>Concepts Covered</strong>
                    <div className="chip-row">
                      {previewState.lesson.concepts.slice(0, 4).map((c, i) => (
                        <span key={i} className="badge">
                          {c.term}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  className="btn-primary saga-modal-cta"
                  onClick={() => {
                    const id = previewState.lessonId
                    setPreviewState(null)
                    onOpenLesson(id)
                  }}
                >
                  <Play size={16} />{' '}
                  {previewState.isCompleted ? 'Revisit Lesson' : 'Start Learning'}
                </button>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}
