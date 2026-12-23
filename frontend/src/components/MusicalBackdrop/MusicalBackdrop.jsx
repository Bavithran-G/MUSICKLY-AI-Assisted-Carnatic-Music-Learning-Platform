import { useEffect, useRef } from 'react'
import './MusicalBackdrop.css'

const OBJECTS = [
  { id: 'treble1', kind: 'symbol', text: '𝄞', top: '8%', left: '6%', size: 68, fx: 0.23, fy: 0.31, fr: 0.19, phase: 0.2 },
  { id: 'note1', kind: 'symbol', text: '♫', top: '12%', left: '84%', size: 54, fx: 0.29, fy: 0.21, fr: 0.24, phase: 1.7 },
  { id: 'swara_sa', kind: 'symbol', text: 'ஸ', top: '14%', left: '46%', size: 46, fx: 0.18, fy: 0.26, fr: 0.16, phase: 0.8 },
  { id: 'staff1', kind: 'staff', top: '22%', left: '22%', size: 96, fx: 0.17, fy: 0.29, fr: 0.14, phase: 3.8 },
  { id: 'note_q', kind: 'symbol', text: '♩', top: '26%', left: '72%', size: 50, fx: 0.24, fy: 0.19, fr: 0.21, phase: 2.1 },
  { id: 'swara_ri', kind: 'symbol', text: 'ரி', top: '32%', left: '91%', size: 44, fx: 0.21, fy: 0.34, fr: 0.18, phase: 5.2 },
  { id: 'piano1', kind: 'piano', top: '42%', left: '4%', size: 66, fx: 0.19, fy: 0.27, fr: 0.15, phase: 3.1 },
  { id: 'swara_ga', kind: 'symbol', text: 'க', top: '44%', left: '34%', size: 42, fx: 0.26, fy: 0.22, fr: 0.2, phase: 1.4 },
  { id: 'treble2', kind: 'symbol', text: '𝄞', top: '48%', left: '62%', size: 60, fx: 0.2, fy: 0.28, fr: 0.17, phase: 4.9 },
  { id: 'wave1', kind: 'wave', top: '54%', left: '80%', size: 64, fx: 0.27, fy: 0.22, fr: 0.16, phase: 0.9 },
  { id: 'note_six', kind: 'symbol', text: '♬', top: '58%', left: '18%', size: 52, fx: 0.22, fy: 0.3, fr: 0.23, phase: 2.9 },
  { id: 'swara_pa', kind: 'symbol', text: 'ப', top: '62%', left: '48%', size: 46, fx: 0.25, fy: 0.2, fr: 0.18, phase: 3.5 },
  { id: 'bass1', kind: 'symbol', text: '𝄢', top: '68%', left: '88%', size: 58, fx: 0.25, fy: 0.18, fr: 0.22, phase: 4.4 },
  { id: 'note2', kind: 'symbol', text: '♪', top: '76%', left: '11%', size: 50, fx: 0.31, fy: 0.26, fr: 0.27, phase: 2.3 },
  { id: 'staff2', kind: 'staff', top: '78%', left: '68%', size: 88, fx: 0.16, fy: 0.24, fr: 0.13, phase: 1.1 },
  { id: 'piano2', kind: 'piano', top: '82%', left: '38%', size: 62, fx: 0.21, fy: 0.19, fr: 0.16, phase: 5.6 },
  { id: 'swara_ni', kind: 'symbol', text: 'நி', top: '86%', left: '84%', size: 44, fx: 0.28, fy: 0.23, fr: 0.2, phase: 0.5 },
  { id: 'wave2', kind: 'wave', top: '28%', left: '10%', size: 56, fx: 0.24, fy: 0.25, fr: 0.17, phase: 4.1 },
]

/**
 * Clean white immersive background with independently floating 3D crimson/ruby
 * musical objects (no circular/card backgrounds, no mouse tracking).
 */
export default function MusicalBackdrop() {
  const itemRefs = useRef([])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let rafId = null
    const start = performance.now()

    const tick = (now) => {
      const t = (now - start) * 0.001
      OBJECTS.forEach((obj, i) => {
        const el = itemRefs.current[i]
        if (!el) return
        const x = Math.sin(t * obj.fx + obj.phase) * 24 + Math.cos(t * 0.11 + i) * 10
        const y = Math.cos(t * obj.fy + obj.phase * 1.3) * 20 + Math.sin(t * 0.09 + i) * 8
        const rx = Math.sin(t * obj.fr + obj.phase) * 14
        const ry = Math.cos(t * (obj.fr * 0.85) + obj.phase) * 18
        const rz = Math.sin(t * 0.13 + obj.phase) * 8

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg)`
      })
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div className="musical-backdrop" aria-hidden="true">
      {OBJECTS.map((obj, idx) => (
        <div
          key={obj.id}
          ref={(el) => {
            itemRefs.current[idx] = el
          }}
          className={`mb-obj mb-${obj.kind}`}
          style={{ top: obj.top, left: obj.left, '--mb-size': `${obj.size}px` }}
        >
          {obj.kind === 'symbol' && <span className="mb-ruby-glyph">{obj.text}</span>}
          {obj.kind === 'piano' && (
            <div className="mb-ruby-piano">
              <span />
              <span />
              <span />
              <span />
              <i className="k1" />
              <i className="k2" />
            </div>
          )}
          {obj.kind === 'wave' && (
            <div className="mb-ruby-waves">
              <span />
              <span />
              <span />
              <span />
            </div>
          )}
          {obj.kind === 'staff' && (
            <div className="mb-ruby-staff">
              <span />
              <span />
              <span />
              <span />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
