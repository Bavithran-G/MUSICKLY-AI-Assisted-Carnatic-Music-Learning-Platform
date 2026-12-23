import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Flame,
  Mic,
  MicOff,
  Music,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  AlertTriangle,
} from 'lucide-react'
import {
  getComposition,
  getCompositions,
  getRagas,
  getTalas,
} from '../../services/api'
import { useProgress } from '../../context/ProgressContext'
import VoiceStudioMicWidget from '../../components/VoiceStudioMic/VoiceStudioMicWidget'
import {
  SHRUTI_FREQS,
  getShruti,
  isDroneActive,
  playSequence,
  playSwara,
  setShruti,
  startDrone,
  stopDrone,
  stopSequence,
} from '../../services/carnaticAudio'
import {
  analyzeRecordedAudio,
  detectPitchYIN,
  extractExpectedSwaras,
  frequencyToCarnaticSwara,
} from '../../services/vocalPitchEngine'
import TalaLearning from '../../components/TalaLearning/TalaLearning'
import {
  LearnSwaras,
  RagaComparison,
  RagaLibrary,
} from '../../components/AcademyLearning/AcademyLearning'
import './VocalStudio.css'

const VOCAL_STORAGE_KEY = 'musickly_vocal_practice_v1'

function loadVocalHistory() {
  try {
    const raw = localStorage.getItem(VOCAL_STORAGE_KEY)
    return raw
      ? JSON.parse(raw)
      : { sessions: [], scoresById: {}, totalSeconds: 0, streak: 0, lastDate: null }
  } catch {
    return { sessions: [], scoresById: {}, totalSeconds: 0, streak: 0, lastDate: null }
  }
}

export default function VocalStudio() {
  const { completePractice } = useProgress()
  const [compositions, setCompositions] = useState([])
  const [ragasMap, setRagasMap] = useState({})
  const [talasMap, setTalasMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Active Studio Section: 'practice' | 'raga_lab' | 'tala_lab'
  const [studioView, setStudioView] = useState('practice')

  // Library filters
  const [kindFilter, setKindFilter] = useState('sarali_varisai')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'pending' | 'completed'

  // Active Exercise
  const [activeComp, setActiveComp] = useState(null)
  const [expectedSwaras, setExpectedSwaras] = useState([])
  const [mistakeSubset, setMistakeSubset] = useState(null)
  const [targetIdx, setTargetIdx] = useState(0)

  // Shruti & Drone & Gamaka tolerance
  const [shruti, setShrutiState] = useState(getShruti())
  const [droneOn, setDroneOn] = useState(isDroneActive())
  const [gamakaMode, setGamakaMode] = useState(false)

  // Live Mic state
  const [isLiveMic, setIsLiveMic] = useState(false)
  const [micError, setMicError] = useState('')
  const [detected, setDetected] = useState(null)
  const [liveStatus, setLiveStatus] = useState('waiting') // 'waiting' | 'correct' | 'sharp' | 'flat' | 'wrong'
  const audioCtxRef = useRef(null)
  const streamRef = useRef(null)
  const rafRef = useRef(null)
  const liveStartRef = useRef(null)

  // Recording Analysis state
  const [isRecording, setIsRecording] = useState(false)
  const [recordedBlob, setRecordedBlob] = useState(null)
  const [recordedUrl, setRecordedUrl] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [report, setReport] = useState(null)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const recordStartRef = useRef(null)

  // Persistence
  const [history, setHistory] = useState(loadVocalHistory)
  const [xpBanner, setXpBanner] = useState('')

  useEffect(() => {
    localStorage.setItem(VOCAL_STORAGE_KEY, JSON.stringify(history))
  }, [history])

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const [compRes, ragasRes, talasRes] = await Promise.all([
          getCompositions(),
          getRagas(),
          getTalas(),
        ])
        if (cancelled) return
        const list = compRes.compositions || []
        setCompositions(list)

        const rMap = {}
        ;(ragasRes.ragas || ragasRes || []).forEach((r) => {
          const k = r.id || r.raga_id
          if (k) rMap[k] = r
        })
        setRagasMap(rMap)

        const tMap = {}
        ;(talasRes.talas || talasRes || []).forEach((t) => {
          const k = t.id || t.tala_id
          if (k) tMap[k] = t
        })
        setTalasMap(tMap)

        if (list.length > 0) {
          const first = list.find((c) => c.kind === 'sarali_varisai') || list[0]
          selectExercise(first.id)
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'Unable to load Vocal Studio library')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
      stopSequence()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Cleanup mic/recorder on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop())
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {})
    }
  }, [])

  const selectExercise = async (compId) => {
    try {
      const data = await getComposition(compId)
      setActiveComp(data)
      setExpectedSwaras(extractExpectedSwaras(data))
      setMistakeSubset(null)
      setTargetIdx(0)
      setReport(null)
      setRecordedBlob(null)
      setRecordedUrl('')
      setXpBanner('')
    } catch (err) {
      setError(err.message || 'Failed to load exercise')
    }
  }

  const activeSequence = mistakeSubset || expectedSwaras
  const expectedNote = activeSequence[targetIdx] || null
  const saFreq = SHRUTI_FREQS[shruti] || 261.63
  const toleranceCents = gamakaMode ? 45 : 28

  const handleShrutiChange = (val) => {
    setShruti(val)
    setShrutiState(val)
    playSwara('S', 0.4)
  }

  const toggleDrone = () => {
    if (droneOn) {
      stopDrone()
      setDroneOn(false)
    } else {
      startDrone()
      setDroneOn(true)
    }
  }

  // LIVE MICROPHONE PRACTICE
  const stopLiveMic = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {})
      audioCtxRef.current = null
    }
    if (liveStartRef.current) {
      const elapsed = Math.round((Date.now() - liveStartRef.current) / 1000)
      if (elapsed > 2) {
        setHistory((prev) => ({ ...prev, totalSeconds: prev.totalSeconds + elapsed }))
      }
      liveStartRef.current = null
    }
    setIsLiveMic(false)
    setDetected(null)
    setLiveStatus('waiting')
  }, [])

  const startLiveMic = async () => {
    setMicError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const AC = window.AudioContext || window.webkitAudioContext
      const ac = new AC()
      const source = ac.createMediaStreamSource(stream)
      const analyser = ac.createAnalyser()
      analyser.fftSize = 2048
      source.connect(analyser)

      streamRef.current = stream
      audioCtxRef.current = ac
      liveStartRef.current = Date.now()
      setIsLiveMic(true)

      const buffer = new Float32Array(analyser.fftSize)

      const loop = () => {
        analyser.getFloatTimeDomainData(buffer)
        const pitch = detectPitchYIN(buffer, ac.sampleRate)
        if (pitch && pitch.confidence >= 0.72) {
          const mapped = frequencyToCarnaticSwara(pitch.frequency, saFreq)
          setDetected(mapped)
          if (expectedNote && mapped) {
            if (mapped.sthana === expectedNote.sthana) {
              if (Math.abs(mapped.cents) <= toleranceCents) {
                setLiveStatus('correct')
              } else if (mapped.cents > 0) {
                setLiveStatus('sharp')
              } else {
                setLiveStatus('flat')
              }
            } else {
              setLiveStatus('wrong')
            }
          }
        } else {
          setLiveStatus('waiting')
        }
        rafRef.current = requestAnimationFrame(loop)
      }
      rafRef.current = requestAnimationFrame(loop)
    } catch (err) {
      setMicError(err.message || 'Microphone permission denied.')
    }
  }

  // COMPLETE RECORDING ANALYSIS
  const startRecording = async () => {
    if (isLiveMic) stopLiveMic()
    setMicError('')
    setReport(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      chunksRef.current = []
      const mr = new MediaRecorder(stream)
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' })
        setRecordedBlob(blob)
        setRecordedUrl(URL.createObjectURL(blob))
        stream.getTracks().forEach((t) => t.stop())
        streamRef.current = null
      }
      mediaRecorderRef.current = mr
      recordStartRef.current = Date.now()
      mr.start()
      setIsRecording(true)
    } catch (err) {
      setMicError(err.message || 'Unable to start recording.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    setIsRecording(false)
  }

  const analyzeRecordingBlob = async (blobToAnalyze) => {
    const targetBlob = blobToAnalyze || recordedBlob
    if (!targetBlob || !activeSequence.length) return
    setIsAnalyzing(true)
    setXpBanner('')
    try {
      const AC = window.AudioContext || window.webkitAudioContext
      const ac = new AC()
      const arrayBuf = await targetBlob.arrayBuffer()
      const audioBuf = await ac.decodeAudioData(arrayBuf)
      await ac.close()

      const result = analyzeRecordedAudio(audioBuf, activeSequence, saFreq, toleranceCents)
      setReport(result)

      // Persist genuine practice session
      const today = new Date().toISOString().slice(0, 10)
      const durationSec = Math.max(1, Math.round(result.duration))
      const compId = activeComp?.id || activeComp?.composition_id

      setHistory((prev) => {
        const prevScore = prev.scoresById[compId] || 0
        const nextStreak =
          prev.lastDate === today
            ? prev.streak || 1
            : (prev.streak || 0) + 1
        return {
          sessions: [
            {
              id: Date.now(),
              compId,
              title: activeComp?.title || 'Exercise',
              score: result.overallScore,
              timestamp: new Date().toISOString(),
            },
            ...prev.sessions.slice(0, 19),
          ],
          scoresById: {
            ...prev.scoresById,
            [compId]: Math.max(prevScore, result.overallScore),
          },
          totalSeconds: prev.totalSeconds + durationSec,
          streak: nextStreak,
          lastDate: today,
        }
      })

      if (result.overallScore >= 60) {
        completePractice({
          activityType: 'vocal',
          activityId: compId,
          title: activeComp?.title || compId,
          accuracy: result.overallScore,
          durationSeconds: durationSec,
        })
          .then((res) => {
            if (res?.earned_xp > 0) setXpBanner(`Verified practice! +${res.earned_xp} XP earned`)
          })
          .catch(() => {})
      }
    } catch (err) {
      setMicError(err.message || 'Could not decode recording for analysis.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handlePracticeMistakes = () => {
    if (!report) return
    const problematic = report.aligned
      .filter((a) => a.expected && a.status !== 'correct')
      .map((a) => a.expected)
    if (problematic.length > 0) {
      setMistakeSubset(problematic)
      setTargetIdx(0)
      setReport(null)
    }
  }

  const categories = useMemo(() => {
    const s = new Set(compositions.map((c) => c.kind).filter(Boolean))
    return ['all', ...Array.from(s)]
  }, [compositions])

  const filteredLibrary = useMemo(() => {
    return compositions.filter((c) => {
      if (kindFilter !== 'all' && c.kind !== kindFilter) return false
      const score = history.scoresById[c.id]
      if (statusFilter === 'completed' && !(score >= 60)) return false
      if (statusFilter === 'pending' && score >= 60) return false
      return true
    })
  }, [compositions, kindFilter, statusFilter, history.scoresById])

  const recommended = useMemo(() => {
    return compositions
      .filter((c) => (history.scoresById[c.id] || 0) < 80)
      .slice(0, 3)
  }, [compositions, history.scoresById])

  if (loading) {
    return <div className="page-content vocal-page">Loading Vocal Studio...</div>
  }

  if (error) {
    return (
      <div className="page-content vocal-page">
        <div className="academy-state-card error">
          <AlertTriangle size={20} /> <span>{error}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="page-content vocal-page">
      <div className="vocal-header">
        <div>
          <span className="eyebrow">LIVE VERIFICATION &amp; RECORDING ANALYSIS</span>
          <h1>Vocal Studio</h1>
        </div>
        <div className="gamification-bar">
          <div className="stat-pill streak">
            <Flame size={15} /> <span>{history.streak || 0} Day Streak</span>
          </div>
          <div className="stat-pill xp">
            <Clock size={15} /> <span>{Math.round((history.totalSeconds || 0) / 60)} min Practised</span>
          </div>
          <div className="stat-pill stars">
            <Award size={15} />{' '}
            <span>{Object.values(history.scoresById).filter((s) => s >= 60).length} Verified</span>
          </div>
        </div>
      </div>

      {/* Studio Section Tabs: Practice, Raga Lab, Tala Lab */}
      <div className="vocal-studio-tabs">
        <button
          type="button"
          className={studioView === 'practice' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setStudioView('practice')}
        >
          <Music size={16} /> Practice ({compositions.length})
        </button>
        <button
          type="button"
          className={studioView === 'raga_lab' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setStudioView('raga_lab')}
        >
          <Sparkles size={16} /> Raga Lab
        </button>
        <button
          type="button"
          className={studioView === 'tala_lab' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setStudioView('tala_lab')}
        >
          <Music size={16} /> Tala Lab
        </button>
      </div>

      {studioView === 'raga_lab' && (
        <div className="vocal-lab-panel">
          <LearnSwaras />
          <RagaLibrary ragas={Object.values(ragasMap)} />
          <RagaComparison ragas={Object.values(ragasMap)} />
        </div>
      )}

      {studioView === 'tala_lab' && <TalaLearning />}

      {studioView === 'practice' && (
      <>
      {/* Daily Practice Recommendations */}
      {recommended.length > 0 && (
        <div className="vocal-daily-bar">
          <strong>Daily Practice Picks:</strong>
          <div className="chip-row">
            {recommended.map((c) => (
              <button key={c.id} className="chip-btn" onClick={() => selectExercise(c.id)}>
                <Music size={13} /> {c.title}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="vocal-layout">
        {/* Practice Library Sidebar */}
        <aside className="vocal-library">
          <h3>Practice Library</h3>
          <div className="vocal-filters">
            <select value={kindFilter} onChange={(e) => setKindFilter(e.target.value)} className="al-select">
              {categories.map((k) => (
                <option key={k} value={k}>
                  {k === 'all' ? 'All Categories' : k.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="al-select">
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Verified (≥60%)</option>
            </select>
          </div>

          <div className="vocal-lib-list">
            {filteredLibrary.map((c) => {
              const best = history.scoresById[c.id]
              const isActive = (activeComp?.id || activeComp?.composition_id) === c.id
              return (
                <button
                  key={c.id}
                  className={`vocal-lib-item ${isActive ? 'active' : ''}`}
                  onClick={() => selectExercise(c.id)}
                >
                  <div>
                    <strong>{c.title}</strong>
                    <span className="vocal-lib-meta">
                      {ragasMap[c.raga_id]?.name || c.raga_id} · {talasMap[c.tala_id]?.name || c.tala_id}
                    </span>
                  </div>
                  {best !== undefined && (
                    <span className={`badge ${best >= 60 ? 'ok' : ''}`}>{best}%</span>
                  )}
                </button>
              )
            })}
          </div>
        </aside>

        {/* Main Singing & Analysis Workspace */}
        <section className="vocal-workspace">
          {activeComp && (
            <div className="vocal-card">
              <div className="vocal-card-head">
                <div>
                  <h2>
                    {activeComp.title}
                    {mistakeSubset && ' (Mistake Drill)'}
                  </h2>
                  <p className="vocal-meta-line">
                    Raga: <strong>{ragasMap[activeComp.raga_id]?.name || activeComp.raga_id}</strong> · Tala:{' '}
                    <strong>{talasMap[activeComp.tala_id]?.name || activeComp.tala_id}</strong>
                  </p>
                </div>

                <div className="vocal-audio-controls">
                  <select
                    value={shruti}
                    onChange={(e) => handleShrutiChange(e.target.value)}
                    className="al-select"
                    aria-label="Select Sa tonic"
                  >
                    {Object.keys(SHRUTI_FREQS).map((k) => (
                      <option key={k} value={k}>
                        Sa = {k} ({Math.round(SHRUTI_FREQS[k])} Hz)
                      </option>
                    ))}
                  </select>
                  <button
                    className={`btn-secondary ${droneOn ? 'al-drone-on' : ''}`}
                    onClick={toggleDrone}
                  >
                    <Volume2 size={15} /> {droneOn ? 'Stop Drone' : 'Tanpura'}
                  </button>
                  <button
                    className={`btn-secondary ${gamakaMode ? 'al-drone-on' : ''}`}
                    onClick={() => setGamakaMode((g) => !g)}
                  >
                    Gamaka: {gamakaMode ? '±45¢' : '±28¢'}
                  </button>
                  <button
                    className="btn-secondary"
                    onClick={() =>
                      playSequence(
                        activeSequence.map((s) => s.modern || s.swara),
                        { stepMs: 460 }
                      )
                    }
                  >
                    <Play size={15} /> Reference
                  </button>
                </div>
              </div>

              {/* Complete Expected Swara Sequence (all sections & avartanams) */}
              {!mistakeSubset && activeComp.sections?.length > 0 ? (
                <div className="vocal-sections-list">
                  {(() => {
                    let runningIdx = 0
                    return activeComp.sections.map((sec, sIdx) => (
                      <div key={sec.section_index ?? sIdx} className="vocal-section-block">
                        {(sec.name || activeComp.sections.length > 1) && (
                          <div className="vocal-section-title">
                            {sec.name || `Section ${sec.section_index ?? sIdx + 1}`}
                          </div>
                        )}
                        {(sec.avartanams || []).map((av, aIdx) => {
                          const avSwaras = []
                          for (const seg of av.segments || []) {
                            for (const ak of seg.aksharas || []) {
                              for (const slot of ak.slots || []) {
                                if (
                                  slot.type === 'swara' &&
                                  slot.sthana !== null &&
                                  slot.sthana !== undefined
                                ) {
                                  const idx = runningIdx++
                                  avSwaras.push({
                                    idx,
                                    display: slot.display || slot.swara,
                                    playCode: slot.modern || slot.swara,
                                  })
                                }
                              }
                            }
                          }
                          return (
                            <div key={av.avartanam_index ?? aIdx} className="vocal-avartanam-row">
                              <span className="vocal-av-num">{av.avartanam_index ?? aIdx + 1}</span>
                              <div className="vocal-av-content">
                                <div className="vocal-swaras-strip">
                                  {avSwaras.length > 0 ? (
                                    avSwaras.map((sw) => (
                                      <button
                                        key={sw.idx}
                                        className={`vocal-swara-chip ${sw.idx === targetIdx ? 'target' : ''}`}
                                        onClick={() => {
                                          setTargetIdx(sw.idx)
                                          playSwara(sw.playCode, 0.45)
                                        }}
                                      >
                                        {sw.display}
                                      </button>
                                    ))
                                  ) : (
                                    <span className="vocal-raw-line">{av.display || av.notation_line}</span>
                                  )}
                                </div>
                                {av.sahitya_line && (
                                  <div className="vocal-sahitya-line">{av.sahitya_line}</div>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    ))
                  })()}
                </div>
              ) : (
                <div className="vocal-swaras-strip">
                  {activeSequence.map((s, idx) => (
                    <button
                      key={idx}
                      className={`vocal-swara-chip ${idx === targetIdx ? 'target' : ''}`}
                      onClick={() => {
                        setTargetIdx(idx)
                        playSwara(s.modern || s.swara, 0.45)
                      }}
                    >
                      {s.display}
                    </button>
                  ))}
                </div>
              )}
              {mistakeSubset && (
                <button className="btn-secondary" onClick={() => setMistakeSubset(null)}>
                  <RotateCcw size={14} /> Return to Full Exercise
                </button>
              )}
            </div>
          )}

          {micError && (
            <div className="academy-state-card error">
              <AlertTriangle size={18} /> <span>{micError}</span>
            </div>
          )}

          {/* Studio Microphone Recording & Auto-Analysis */}
          <div className="vocal-card vocal-recorder-card">
            {isRecording && (
              <div className="vocal-recorder-status-row">
                <span className="recording-live-pill">
                  <span className="recording-live-dot" /> Recording Live
                </span>
              </div>
            )}

            <div className="vocal-mic-stage-wrap">
              <VoiceStudioMicWidget
                onBeforeStart={() => {
                  if (isLiveMic) stopLiveMic()
                  setMicError('')
                  setReport(null)
                  setXpBanner('')
                }}
                onStateChange={({ state }) => {
                  setIsRecording(state === 'recording')
                }}
                onError={(msg) => {
                  setIsRecording(false)
                  setMicError(msg)
                }}
                onRecordingReady={({ url, blob }) => {
                  setRecordedBlob(blob)
                  setRecordedUrl(url)
                  analyzeRecordingBlob(blob)
                }}
              />
              <p className="vocal-mic-instruction">
                {isRecording
                  ? 'Sing the full exercise now — click the microphone again to stop & generate your report.'
                  : isAnalyzing
                    ? 'Analysing your vocal recording...'
                    : 'Click the studio microphone to start recording. Click again to stop and generate your report.'}
              </p>
            </div>

            {recordedUrl && !isRecording && (
              <div className="recorded-playback">
                <audio controls src={recordedUrl} className="vocal-audio-el" />
              </div>
            )}
          </div>

          {/* Performance Report */}
          {report && (
            <div className="vocal-card report-card">
              <div className="vocal-card-head">
                <h3>Performance Report</h3>
                {xpBanner && <span className="badge ok">{xpBanner}</span>}
              </div>

              <div className="report-metrics-grid">
                <div className="metric-box">
                  <span>Overall</span>
                  <strong>{report.overallScore}%</strong>
                </div>
                <div className="metric-box">
                  <span>Note Accuracy</span>
                  <strong>{report.noteAccuracy}%</strong>
                </div>
                <div className="metric-box">
                  <span>Pitch Accuracy</span>
                  <strong>{report.pitchAccuracy}%</strong>
                </div>
                <div className="metric-box">
                  <span>Timing</span>
                  <strong>{report.timingAccuracy}%</strong>
                </div>
                <div className="metric-box">
                  <span>Correct / Incorrect / Missed</span>
                  <strong>
                    {report.correctCount} / {report.incorrectCount} / {report.missedCount}
                  </strong>
                </div>
              </div>

              {/* Waveform */}
              <div className="waveform-box" aria-label="Recording waveform">
                {report.waveform.map((v, idx) => (
                  <div
                    key={idx}
                    className="wave-bar"
                    style={{ height: `${Math.max(8, Math.min(100, Math.round(v * 280)))}%` }}
                  />
                ))}
              </div>

              {/* Aligned Sequence: Expected vs Detected Swaras & Deviations */}
              <div className="aligned-row">
                {report.aligned.map((item, idx) => (
                  <div key={idx} className={`aligned-chip ${item.status}`}>
                    <span>
                      {item.expected?.display || item.detected?.label || '?'}
                      {item.detected && item.expected && item.detected.label !== item.expected.display
                        ? ` → ${item.detected.label}`
                        : ''}
                    </span>
                    <small>
                      {item.detected
                        ? `${item.detected.avgCents >= 0 ? '+' : ''}${item.detected.avgCents}¢`
                        : 'missed'}
                      {item.timestamp !== null ? ` · ${item.timestamp.toFixed(1)}s` : ''}
                    </small>
                  </div>
                ))}
              </div>

              <ul className="suggestions-list">
                {report.suggestions.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>

              {(report.incorrectCount > 0 || report.missedCount > 0) && (
                <button className="btn-primary" onClick={handlePracticeMistakes}>
                  <RotateCcw size={15} /> Practise Mistakes Again
                </button>
              )}
            </div>
          )}

          {/* Recent Practice History */}
          {history.sessions.length > 0 && (
            <div className="vocal-card">
              <h3>Recent Practice History</h3>
              <div className="history-list">
                {history.sessions.slice(0, 5).map((s) => (
                  <div key={s.id} className="history-row">
                    <span>
                      <CheckCircle2 size={14} /> {s.title}
                    </span>
                    <strong>{s.score}%</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
      </>
      )}
    </div>
  )
}
