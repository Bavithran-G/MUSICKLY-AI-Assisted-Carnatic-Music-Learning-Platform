import { useEffect, useRef } from 'react'
import { VoiceStudioMic } from './VoiceStudioMic'
import './VoiceStudioMic.css'

export default function VoiceStudioMicWidget({
  onStateChange,
  onError,
  onRecordingReady,
  onBeforeStart,
}) {
  const hostRef = useRef(null)
  const callbacksRef = useRef({
    onStateChange,
    onError,
    onRecordingReady,
    onBeforeStart,
  })

  useEffect(() => {
    callbacksRef.current = {
      onStateChange,
      onError,
      onRecordingReady,
      onBeforeStart,
    }
  })

  useEffect(() => {
    const el = hostRef.current
    if (!el) return

    const instance = new VoiceStudioMic(el, {
      onStateChange: (info) => callbacksRef.current.onStateChange?.(info),
      onError: (msg) => callbacksRef.current.onError?.(msg),
      onRecordingReady: (payload) => callbacksRef.current.onRecordingReady?.(payload),
      onBeforeStart: () => callbacksRef.current.onBeforeStart?.(),
    })

    return () => {
      instance.dispose()
    }
  }, [])

  return <div ref={hostRef} className="voice-mic-host" />
}
