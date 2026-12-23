import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Drum,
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
  LearnSwaras,
  RagaComparison,
  RagaLibrary,
} from '../../components/AcademyLearning/AcademyLearning'
import TalaLearning from '../../components/TalaLearning/TalaLearning'
import {
  getComposition,
  getCompositions,
  getRagas,
  getTalas,
  recordChallengeReward,
} from '../../services/api'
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
  const [compositions, setCompositions] = useState([])
  const [ragasMap, setRagasMap] = useState({})
  const [talasMap, setTalasMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeModule, setActiveModule] = useState(null) // null (hub) | 'raga_lab' | 'tala_lab' | 'sarali_varisai'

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

  const handleAnalyzeRecording = async () => {
    if (!recordedBlob || !activeSequence.length) return
    setIsAnalyzing(true)
    setXpBanner('')
    try {
      const AC = window.AudioContext || window.webkitAudioContext
      const ac = new AC()
      const arrayBuf = await recordedBlob.arrayBuffer()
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
        recordChallengeReward()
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

  const VOCAL_MODULES = [
    {
      id: 'raga_lab',
      title: 'Raga Lab',
      badge: 'Swaras & Ragas',
      description:
        'Learn Sapta Swaras, explore the Carnatic Raga library, and compare Arohanam & Avarohanam scales.',
      cta: 'Open Lab',
      icon: Sparkles,
    },
    {
      id: 'tala_lab',
      title: 'Tala Lab',
      badge: 'Rhythm Cycles',
      description:
        'Practice Adi, Rupaka, Misra Chapu, and Konakkol patterns with interactive beat visualization.',
      cta: 'Open Lab',
      icon: Drum,
    },
    {
      id: 'sarali_varisai',
      title: 'Sarali Varisai',
      badge: 'Vocal Practice',
      description:
        'Learn and sing Sarali Varisai with live microphone pitch verification and recording analysis.',
      cta: 'Practice Now',
      icon: Mic,
    },
  ]

  if (activeModule === null) {
    return (
      <div className="page-content vocal-hub-page">
        <div className="vocal-hub-header">
          <span className="eyebrow">CARNATIC VOCAL &amp; LABS</span>
          <h1>Vocal Studio</h1>
          <p>
            Explore ragas, master tala rhythm cycles, and learn Sarali Varisai
            through interactive Carnatic modules.
          </p>
        </div>

        <div className="vocal-hub-grid">
          {VOCAL_MODULES.map((mod) => {
            const Icon = mod.icon
            return (
              <div className="vocal-hub-card" key={mod.id}>
                <div className="vocal-hub-top">
                  <div className="vocal-hub-icon">
                    <Icon size={28} />
                  </div>
                  <span className="badge">{mod.badge}</span>
                </div>

                <h2>{mod.title}</h2>
                <p>{mod.description}</p>

                <button
                  type="button"
                  className="btn-primary vocal-hub-btn"
                  onClick={() => setActiveModule(mod.id)}
                >
                  <Play size={16} /> {mod.cta}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const activeModuleMeta = VOCAL_MODULES.find((m) => m.id === activeModule)

  return (
    <div className="page-content vocal-page">
      <div className="vocal-header">
        <div className="vocal-header-left">
          <button
            type="button"
            className="btn-secondary vocal-back-btn"
            onClick={() => setActiveModule(null)}
          >
            <ArrowLeft size={16} /> Back to Vocal Studio
          </button>
          <div>
            <span className="eyebrow">VOCAL STUDIO · {activeModuleMeta?.badge?.toUpperCase()}</span>
            <h1>{activeModuleMeta?.title || 'Vocal Studio'}</h1>
          </div>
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

      {activeModule === 'raga_lab' && (
        <div className="vocal-module-panel">
          <LearnSwaras />
          <RagaLibrary ragas={Object.values(ragasMap)} />
          <RagaComparison ragas={Object.values(ragasMap)} />
        </div>
      )}

      {activeModule === 'tala_lab' && (
        <div className="vocal-module-panel">
          <TalaLearning />
        </div>
      )}

      {activeModule === 'sarali_varisai' && (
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
                        activeSequence.slice(0, 16).map((s) => s.modern || s.swara),
                        { stepMs: 460 }
                      )
                    }
                  >
                    <Play size={15} /> Reference
                  </button>
                </div>
              </div>

              {/* Expected Swara Sequence */}
              <div className="vocal-swaras-strip">
                {activeSequence.slice(0, 32).map((s, idx) => (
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

          {/* Dual Workflow: Live Mic & Complete Recording Analysis */}
          <div className="vocal-two-col">
            {/* 1. Live Microphone Practice */}
            <div className="vocal-card">
              <div className="vocal-card-head">
                <h3>
                  <Activity size={18} /> Live Singing Verification
                </h3>
                <button
                  className={isLiveMic ? 'btn-danger' : 'btn-primary'}
                  onClick={isLiveMic ? stopLiveMic : startLiveMic}
                >
                  {isLiveMic ? <MicOff size={16} /> : <Mic size={16} />}
                  {isLiveMic ? 'Stop Mic' : 'Start Live Mic'}
                </button>
              </div>

              <div className="live-meter-grid">
                <div className="meter-box">
                  <span className="meter-label">Expected</span>
                  <strong className="meter-val">{expectedNote?.display || '—'}</strong>
                </div>
                <div className="meter-box">
                  <span className="meter-label">Detected</span>
                  <strong className="meter-val">{detected?.display || '—'}</strong>
                </div>
                <div className="meter-box">
                  <span className="meter-label">Deviation</span>
                  <strong className="meter-val">
                    {detected ? `${detected.cents > 0 ? '+' : ''}${Math.round(detected.cents)}¢` : '—'}
                  </strong>
                </div>
              </div>

              <div className={`live-status-pill ${liveStatus}`}>
                {liveStatus === 'waiting' && 'Sing into your microphone...'}
                {liveStatus === 'correct' && 'In Tune! Great pitch stability.'}
                {liveStatus === 'sharp' && 'Slightly Sharp — relax pitch down.'}
                {liveStatus === 'flat' && 'Slightly Flat — lift pitch up.'}
                {liveStatus === 'wrong' && `Detected ${detected?.display} instead of ${expectedNote?.display}.`}
              </div>

              <div className="live-step-nav">
                <button
                  className="btn-secondary"
                  disabled={targetIdx === 0}
                  onClick={() => setTargetIdx((i) => Math.max(0, i - 1))}
                >
                  Prev Swara
                </button>
                <button
                  className="btn-secondary"
                  disabled={targetIdx >= activeSequence.length - 1}
                  onClick={() => setTargetIdx((i) => Math.min(activeSequence.length - 1, i + 1))}
                >
                  Next Swara
                </button>
              </div>
            </div>

            {/* 2. Complete Recording Analysis */}
            <div className="vocal-card">
              <div className="vocal-card-head">
                <h3>
                  <BarChart3 size={18} /> Complete Recording Analysis
                </h3>
                <div className="vocal-actions">
                  <button
                    className={isRecording ? 'btn-danger' : 'btn-primary'}
                    onClick={isRecording ? stopRecording : startRecording}
                  >
                    {isRecording ? <Square size={15} /> : <Mic size={15} />}
                    {isRecording ? 'Stop Recording' : 'Record Exercise'}
                  </button>
                </div>
              </div>

              {recordedUrl && (
                <div className="recorded-playback">
                  <audio controls src={recordedUrl} className="vocal-audio-el" />
                  <button
                    className="btn-primary"
                    disabled={isAnalyzing}
                    onClick={handleAnalyzeRecording}
                  >
                    {isAnalyzing ? 'Analysing...' : 'Analyse Recording'}
                  </button>
                </div>
              )}

              {!recordedUrl && !isRecording && (
                <p className="vocal-hint">
                  Record the full exercise, replay it, and submit for YIN note-by-note alignment.
                </p>
              )}
              {isRecording && <div className="recording-pulse">Recording in progress...</div>}
            </div>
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

              {/* Aligned Sequence */}
              <div className="aligned-row">
                {report.aligned.slice(0, 32).map((item, idx) => (
                  <div key={idx} className={`aligned-chip ${item.status}`}>
                    <span>{item.expected?.display || item.detected?.label || '?'}</span>
                    {item.timestamp !== null && (
                      <small>{item.timestamp.toFixed(1)}s</small>
                    )}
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
