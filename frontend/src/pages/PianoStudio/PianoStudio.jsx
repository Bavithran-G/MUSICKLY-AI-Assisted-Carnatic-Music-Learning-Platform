import { useEffect, useRef } from 'react'
import './PianoStudio.css'

export default function PianoStudio() {
  const iframeRef = useRef(null)

  const focusPiano = () => {
    const frame = iframeRef.current
    if (!frame) return
    frame.focus()
    try {
      frame.contentWindow?.focus()
      frame.contentWindow?.__virtualSitarPiano?.sitar?.unlock?.()
    } catch {
      // ignore cross-origin restrictions if any
    }
  }

  useEffect(() => {
    const onKeyDown = () => {
      if (document.activeElement !== iframeRef.current) {
        focusPiano()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="page-content piano-studio-page">
      <div className="piano-studio-header">
        <span className="eyebrow">INTERACTIVE 3D INSTRUMENT</span>
        <h1>Piano Studio</h1>
        <p className="piano-studio-subtitle">
          Click, drag, touch, or use your keyboard to play. Select your{' '}
          <strong>Sa</strong> tonic and explore Carnatic swaras.
        </p>
      </div>

      <iframe
        ref={iframeRef}
        onLoad={focusPiano}
        tabIndex={0}
        src="/virtual-sitar-piano/index.html"
        title="3D Virtual Sitar Piano"
        className="piano-iframe"
        allow="autoplay"
      />
    </div>
  )
}
