import { useEffect, useMemo, useRef, useState } from 'react'
import { Clock, Lock, Play, Sparkles, X } from 'lucide-react'
import { getLesson } from '../../../services/api'
import { LEARNING_STAGES } from '../worldMapping'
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
  isLessonUnlocked,
  onOpenLesson,
  onOpenAssessment,
  continueSignal = 0,
}) {
  const nodeRefs = useRef({})
  const hasInitScrollRef = useRef(false)
  const animFrameRef = useRef(null)
  const [highlightActive, setHighlightActive] = useState(false)
  const [dockReady, setDockReady] = useState(() => !window.__musicklyDockTransitioning)

  useEffect(() => {
    if (dockReady) return
    const onDone = () => setDockReady(true)
    window.addEventListener('musickly:dock-transition-end', onDone)
    return () => window.removeEventListener('musickly:dock-transition-end', onDone)
  }, [dockReady])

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
      const lessonItems = rawLessons.map((lessonId, idx) => ({
        lessonId,
        levelNumber: levelIndexMap[lessonId] || idx + 1,
        isMilestone: idx === rawLessons.length - 1 && rawLessons.length > 1,
      }))
      return { stage, lessonItems }
    }).filter((ep) => ep.lessonItems.length > 0)

    // Reverse episodes so Episode 1 (Level 1) is at the bottom and Episode 6 is at the top
    return built.reverse()
  }, [modules, sequence])

  // Medium-fast automatic scroll from top down to the user's current progress after entering Academy
  useEffect(() => {
    if (!dockReady || hasInitScrollRef.current || !episodesTopToBottom.length) return
    hasInitScrollRef.current = true

    const cancelAnimation = () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
        animFrameRef.current = null
      }
      window.removeEventListener('wheel', cancelAnimation)
      window.removeEventListener('touchstart', cancelAnimation)
      window.removeEventListener('keydown', cancelAnimation)
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    window.scrollTo({ top: 0, behavior: 'instant' })

    const startTimeout = setTimeout(() => {
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      )
      const targetNode = nextLessonId ? nodeRefs.current[nextLessonId] : null
      let targetTop = maxScroll
      if (targetNode) {
        const rect = targetNode.getBoundingClientRect()
        const centeredTop =
          rect.top + window.scrollY - window.innerHeight / 2 + rect.height / 2
        targetTop = Math.max(0, Math.min(maxScroll, Math.round(centeredTop)))
      }

      if (prefersReducedMotion || targetTop === 0) {
        window.scrollTo({ top: targetTop, behavior: 'instant' })
        if (targetNode) {
          setHighlightActive(true)
          setTimeout(() => setHighlightActive(false), 1400)
        }
        return
      }

      window.addEventListener('wheel', cancelAnimation, { passive: true })
      window.addEventListener('touchstart', cancelAnimation, { passive: true })
      window.addEventListener('keydown', cancelAnimation, { passive: true })

      const durationMs = 750
      let startTime = null

      const step = (timestamp) => {
        if (startTime === null) startTime = timestamp
        const elapsed = timestamp - startTime
        const t = Math.min(1, elapsed / durationMs)
        // Cubic ease-in-out
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
        window.scrollTo(0, Math.round(targetTop * eased))
        if (t < 1) {
          animFrameRef.current = requestAnimationFrame(step)
        } else {
          cancelAnimation()
          if (targetNode) {
            setHighlightActive(true)
            setTimeout(() => setHighlightActive(false), 1400)
          }
        }
      }

      animFrameRef.current = requestAnimationFrame(step)
    }, 60)

    return () => {
      clearTimeout(startTimeout)
      cancelAnimation()
    }
  }, [dockReady, episodesTopToBottom, nextLessonId])

  // Smoothly scroll to current active level when Continue is clicked
  useEffect(() => {
    if (!continueSignal) return
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
      animFrameRef.current = null
    }
    const target = nodeRefs.current[nextLessonId]
    if (!target) return
    target.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setHighlightActive(true)
    const t = setTimeout(() => setHighlightActive(false), 1600)
    return () => clearTimeout(t)
  }, [continueSignal, nextLessonId])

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
      setPreviewState((prev) =>
        prev && prev.lessonId === lessonId
          ? { ...prev, loading: false, lesson }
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

  return (
    <div className={`saga-map-container ${highlightActive ? 'highlight-active' : ''}`}>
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

      {/* Winding Map Directly on Page (Level 1 at Bottom) */}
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
                    <span>{previewState.lesson.estimated_duration_minutes} min</span>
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
