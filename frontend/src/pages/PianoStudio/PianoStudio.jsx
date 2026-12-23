import { useEffect, useRef } from 'react'
import { useProgress } from '../../context/ProgressContext'
import './PianoStudio.css'

export default function PianoStudio() {
  const iframeRef = useRef(null)
  const noteCountRef = useRef(0)
  const sessionStartRef = useRef(Date.now())
  const recordedSessionRef = useRef(false)
  const { completePractice } = useProgress()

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
    const onMessage = (event) => {
      if (event.data?.type === 'piano_note_played' || event.data?.type === 'noteOn') {
        noteCountRef.current += 1
        if (noteCountRef.current >= 8 && !recordedSessionRef.current) {
          recordedSessionRef.current = true
          const durationSeconds = Math.max(1, Math.round((Date.now() - sessionStartRef.current) / 1000))
          completePractice({
            activityType: 'piano',
            activityId: 'virtual_sitar_piano',
            title: '3D Virtual Sitar Piano Practice',
            accuracy: 100,
            durationSeconds,
          }).catch(() => {})
        }
      }
    }
    const onKeyDown = () => {
      if (document.activeElement !== iframeRef.current) {
        focusPiano()
      }
    }
    window.addEventListener('message', onMessage)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('message', onMessage)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [completePractice])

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
