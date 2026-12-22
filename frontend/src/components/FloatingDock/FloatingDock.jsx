import { useEffect, useRef, useState } from 'react'
import './FloatingDock.css'

const BASE_SIZE = 60
const MAX_SCALE = 1.65
const MAX_DISTANCE = 140
const MAX_PULL_PX = 4
const MAX_TILT_DEG = 3.5
const LERP_FACTOR = 0.22

function cosineFalloff(distance) {
  if (distance >= MAX_DISTANCE) return 0
  return 0.5 * (1 + Math.cos((Math.PI * distance) / MAX_DISTANCE))
}

/**
 * macOS-style floating bottom Dock with continuous cursor-tracking
 * magnification, magnetic tilt, and floating tooltip label.
 */
export default function FloatingDock({ items = [] }) {
  const navRef = useRef(null)
  const itemRefs = useRef([])
  const mouseXRef = useRef(null)
  const physicsRef = useRef(
    items.map(() => ({ size: BASE_SIZE, x: 0, rot: 0 }))
  )
  const rafRef = useRef(null)

  const [hoveredId, setHoveredId] = useState(null)
  const [tooltipPos, setTooltipPos] = useState({ left: 0, bottom: 72 })
  const [reducedMotion, setReducedMotion] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobileMq = window.matchMedia('(max-width: 639px), (pointer: coarse)')
    const update = () => {
      setReducedMotion(motionMq.matches)
      setIsMobile(mobileMq.matches)
    }
    update()
    motionMq.addEventListener('change', update)
    mobileMq.addEventListener('change', update)
    return () => {
      motionMq.removeEventListener('change', update)
      mobileMq.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    physicsRef.current = items.map(
      (_, i) => physicsRef.current[i] || { size: BASE_SIZE, x: 0, rot: 0 }
    )
  }, [items])

  useEffect(() => {
    if (reducedMotion || isMobile) return

    let running = true
    const tick = () => {
      if (!running) return
      const mouseX = mouseXRef.current

      items.forEach((item, idx) => {
        const el = itemRefs.current[idx]
        if (!el) return

        let targetSize = BASE_SIZE
        let targetX = 0
        let targetRot = 0

        if (mouseX !== null) {
          const rect = el.getBoundingClientRect()
          const centerX = rect.left + rect.width / 2
          const signedOffset = mouseX - centerX
          const dist = Math.abs(signedOffset)
          const falloff = cosineFalloff(dist)

          targetSize = BASE_SIZE * (1 + (MAX_SCALE - 1) * falloff)
          const norm = Math.max(-1, Math.min(1, signedOffset / MAX_DISTANCE))
          targetX = norm * MAX_PULL_PX * falloff
          targetRot = norm * MAX_TILT_DEG * falloff
        }

        const curr = physicsRef.current[idx]
        curr.size += (targetSize - curr.size) * LERP_FACTOR
        curr.x += (targetX - curr.x) * LERP_FACTOR
        curr.rot += (targetRot - curr.rot) * LERP_FACTOR

        el.style.width = `${curr.size.toFixed(2)}px`
        el.style.height = `${curr.size.toFixed(2)}px`
        el.style.transform = `translateX(${curr.x.toFixed(2)}px) rotate(${curr.rot.toFixed(2)}deg)`

        if (item.id === hoveredId && navRef.current) {
          const navRect = navRef.current.getBoundingClientRect()
          const elRect = el.getBoundingClientRect()
          setTooltipPos({
            left: elRect.left - navRect.left + elRect.width / 2,
            bottom: navRect.bottom - elRect.top + 12,
          })
        }
      })

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      running = false
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [items, hoveredId, reducedMotion, isMobile])

  const handleMouseMove = (e) => {
    if (reducedMotion || isMobile) return
    mouseXRef.current = e.clientX
  }

  const handleMouseLeave = () => {
    mouseXRef.current = null
    setHoveredId(null)
  }

  const hoveredItem = items.find((i) => i.id === hoveredId)

  return (
    <nav
      ref={navRef}
      className="floating-dock"
      aria-label="Quick navigation dock"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {hoveredItem && !isMobile && (
        <div
          className="dock-tooltip"
          role="tooltip"
          style={{
            left: `${tooltipPos.left}px`,
            bottom: `${tooltipPos.bottom}px`,
          }}
        >
          {hoveredItem.label}
        </div>
      )}

      {items.map((item, idx) => {
        const Icon = item.icon
        const commonProps = {
          ref: (el) => {
            itemRefs.current[idx] = el
          },
          className: `dock-item ${item.isActive ? 'active' : ''}`,
          'aria-label': item.label,
          'aria-current': item.isActive ? 'page' : undefined,
          onMouseEnter: () => setHoveredId(item.id),
          onFocus: () => setHoveredId(item.id),
          onBlur: () => setHoveredId(null),
          onClick: item.onClick,
        }

        return (
          <div className="dock-slot" key={item.id}>
            {item.dividerBefore && <div className="dock-divider" aria-hidden="true" />}
            <div className="dock-item-wrapper">
              {item.href && !item.onClick ? (
                <a href={item.href} {...commonProps}>
                  {Icon && <Icon size={26} />}
                </a>
              ) : (
                <button type="button" {...commonProps}>
                  {Icon && <Icon size={26} />}
                </button>
              )}
              {item.isActive && <span className="dock-active-dot" aria-hidden="true" />}
            </div>
          </div>
        )
      })}
    </nav>
  )
}
