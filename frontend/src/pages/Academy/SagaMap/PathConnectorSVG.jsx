import { useEffect, useState } from 'react'

/**
 * Draws smooth cubic-Bezier S-curve SVG trails connecting LevelNodes
 * in progression order (bottom-to-top) and stays synchronized on resize.
 * Decorative only (pointer-events: none).
 */
export default function PathConnectorSVG({ containerRef, nodeRefs, orderedIds, completedLessons, nextLessonId }) {
  const [segments, setSegments] = useState([])
  const [size, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const compute = () => {
      const container = containerRef.current
      if (!container) return
      const cRect = container.getBoundingClientRect()
      setSize({ width: cRect.width, height: cRect.height })

      const points = orderedIds
        .map((id) => {
          const el = nodeRefs.current[id]
          if (!el) return null
          const r = el.getBoundingClientRect()
          return {
            id,
            x: r.left - cRect.left + r.width / 2,
            y: r.top - cRect.top + r.height / 2,
          }
        })
        .filter(Boolean)

      const nextSegs = []
      for (let i = 0; i < points.length - 1; i++) {
        const from = points[i]
        const to = points[i + 1]
        const dy = to.y - from.y
        const cp1x = from.x
        const cp1y = from.y + dy * 0.5
        const cp2x = to.x
        const cp2y = from.y + dy * 0.5
        const d = `M ${from.x.toFixed(1)} ${from.y.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${to.x.toFixed(1)} ${to.y.toFixed(1)}`

        const isCompleted = completedLessons.includes(from.id) && completedLessons.includes(to.id)
        const isActive = to.id === nextLessonId || from.id === nextLessonId
        const state = isCompleted ? 'completed' : isActive ? 'active' : 'upcoming'

        nextSegs.push({ key: `${from.id}-${to.id}`, d, state })
      }
      setSegments(nextSegs)
    }

    const raf = requestAnimationFrame(compute)
    const ro = new ResizeObserver(() => requestAnimationFrame(compute))
    if (containerRef.current) ro.observe(containerRef.current)
    window.addEventListener('resize', compute)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('resize', compute)
    }
  }, [containerRef, nodeRefs, orderedIds, completedLessons, nextLessonId])

  if (!size.width || !size.height) return null

  return (
    <svg
      className="saga-path-svg"
      width={size.width}
      height={size.height}
      viewBox={`0 0 ${size.width} ${size.height}`}
      aria-hidden="true"
    >
      {segments.map((seg) => (
        <path
          key={seg.key}
          d={seg.d}
          className={`saga-trail saga-trail-${seg.state}`}
        />
      ))}
    </svg>
  )
}
