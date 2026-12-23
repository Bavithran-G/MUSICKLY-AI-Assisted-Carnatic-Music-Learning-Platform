import { useState } from 'react'
import './FloatingShrutiBox.css'

/**
 * Vintage 3D CSS-geometry Shruthi Box resting on a flat Quadrant II dock (bottom-right).
 * Hovering smoothly reveals the independent floating Shruti Box panel using GPU-only
 * transform/opacity transitions (no width/height layout animation, zero quadrant shadow).
 */
export default function FloatingShrutiBox() {
  const [touchOpen, setTouchOpen] = useState(false)

  return (
    <aside
      className={`q2-shruti-wrapper ${touchOpen ? 'is-open' : ''}`}
      aria-label="Vintage Shruthi Box Dock"
      onMouseLeave={() => setTouchOpen(false)}
    >
      {/* Flat Quadrant II Quarter-Circle (zero shadow/glow) */}
      <div
        className="q2-quadrant"
        onClick={() => setTouchOpen((o) => !o)}
        role="button"
        tabIndex={0}
        aria-label="Open Shruthi Box"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') setTouchOpen((o) => !o)
        }}
      >
        {/* True 3D Polygonal Shruthi Box Model */}
        <div className="sb3d-scene" aria-hidden="true">
          <div className="sb3d-box">
            {/* Top Face + 3D Carrying Handle */}
            <div className="sb3d-face sb3d-top">
              <div className="sb3d-handle-bracket left" />
              <div className="sb3d-handle-arch" />
              <div className="sb3d-handle-bracket right" />
            </div>

            {/* Front Face: Brass Trim, 4 Screws, Speaker Grille, Nameplate */}
            <div className="sb3d-face sb3d-front">
              <div className="sb3d-brass-frame">
                <span className="sb3d-screw tl" />
                <span className="sb3d-screw tr" />
                <span className="sb3d-screw bl" />
                <span className="sb3d-screw br" />
                <div className="sb3d-grille" />
                <div className="sb3d-nameplate">Shruthi Box</div>
              </div>
            </div>

            {/* Left & Right Beveled Mahogany Sides */}
            <div className="sb3d-face sb3d-left" />
            <div className="sb3d-face sb3d-right" />
            <div className="sb3d-face sb3d-back" />
          </div>
          <div className="sb3d-instrument-shadow" />
        </div>
      </div>

      {/* Independent Floating Functional Panel (28px clearance from bottom & right) */}
      <div className="q2-floating-panel">
        <iframe
          src="/shruti-box/index.html"
          title="Shruthi Box"
          className="q2-shruti-iframe"
          scrolling="no"
          allow="autoplay"
        />
      </div>
    </aside>
  )
}
