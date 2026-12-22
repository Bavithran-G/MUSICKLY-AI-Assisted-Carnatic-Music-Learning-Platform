import './FloatingShrutiBox.css'

/**
 * Global floating Shruti Box in a rounded Liquid Glass container
 * at the bottom-right corner, aligned with the FloatingDock.
 * Expands smoothly on hover so all keys are accessible and playable.
 */
export default function FloatingShrutiBox() {
  return (
    <aside
      className="floating-shruti-box"
      aria-label="Floating Shruti Box"
    >
      <iframe
        src="/shruti-box/index.html"
        title="Shruti Box"
        className="shruti-box-iframe"
        allow="autoplay"
      />
    </aside>
  )
}
