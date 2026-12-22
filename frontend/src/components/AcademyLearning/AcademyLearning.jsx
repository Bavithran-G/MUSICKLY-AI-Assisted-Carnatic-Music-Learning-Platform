import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  GitCompare,
  Heart,
  Music2,
  Play,
  RotateCcw,
  Search,
  Square,
  Turtle,
  Volume2,
} from 'lucide-react'
import {
  SAPTA_SWARAS,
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
import './AcademyLearning.css'

function parseScale(scaleObj) {
  const str = scaleObj?.modern || scaleObj?.book || ''
  return str.split(/\s+/).filter(Boolean)
}

export function ShrutiToolbar() {
  const [tonic, setTonic] = useState(getShruti())
  const [droneOn, setDroneOn] = useState(isDroneActive())

  useEffect(() => {
    return () => stopSequence()
  }, [])

  const handleTonicChange = (val) => {
    setShruti(val)
    setTonic(val)
    playSwara('S', 0.45)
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

  return (
    <div className="al-toolbar">
      <div className="al-toolbar-left">
        <label className="al-label">
          Shruti (Sa):
          <select
            value={tonic}
            onChange={(e) => handleTonicChange(e.target.value)}
            className="al-select"
          >
            {Object.keys(SHRUTI_FREQS).map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className={`btn-secondary ${droneOn ? 'al-drone-on' : ''}`}
          onClick={toggleDrone}
        >
          <Volume2 size={15} /> {droneOn ? 'Stop Tanpura' : 'Tanpura Drone'}
        </button>
      </div>
      <span className="al-synth-note">
        Synthesized Web Audio reference tones
      </span>
    </div>
  )
}

/* 1. Learn Swaras */
export function LearnSwaras() {
  const [activeIdx, setActiveIdx] = useState(null)
  const [selectedSwara, setSelectedSwara] = useState(SAPTA_SWARAS[0])

  const playAsc = () => {
    const seq = [...SAPTA_SWARAS.map((s) => s.code), 'S^']
    playSequence(seq, {
      stepMs: 460,
      onStep: (i) => setActiveIdx(i < 7 ? i : 0),
      onDone: () => setActiveIdx(null),
    })
  }

  const playDesc = () => {
    const seq = ['S^', ...[...SAPTA_SWARAS].reverse().map((s) => s.code)]
    playSequence(seq, {
      stepMs: 460,
      onStep: (i) => setActiveIdx(i === 0 ? 0 : 7 - i),
      onDone: () => setActiveIdx(null),
    })
  }

  return (
    <div className="al-card">
      <div className="al-card-head">
        <h3>
          <Music2 size={18} /> Sapta Swaras (Seven Notes)
        </h3>
        <div className="al-actions">
          <button type="button" className="btn-primary-sm" onClick={playAsc}>
            <ArrowUpRight size={14} /> Ascending
          </button>
          <button type="button" className="btn-secondary" onClick={playDesc}>
            <ArrowDownRight size={14} /> Descending
          </button>
          <button type="button" className="btn-secondary" onClick={stopSequence}>
            <Square size={14} /> Stop
          </button>
        </div>
      </div>

      <ShrutiToolbar />

      <div className="al-swara-grid">
        {SAPTA_SWARAS.map((swara, idx) => (
          <button
            type="button"
            key={swara.code}
            className={`al-swara-btn ${activeIdx === idx ? 'active' : ''} ${
              selectedSwara.code === swara.code ? 'selected' : ''
            }`}
            onClick={() => {
              setSelectedSwara(swara)
              setActiveIdx(idx)
              playSwara(swara.code, 0.55)
              setTimeout(() => setActiveIdx(null), 500)
            }}
          >
            <span className="al-swara-short">{swara.short}</span>
            <span className="al-swara-name">{swara.name}</span>
          </button>
        ))}
      </div>

      {selectedSwara && (
        <div className="al-info-box">
          <strong>
            {selectedSwara.short} — {selectedSwara.name}
          </strong>
          <p>{selectedSwara.description}</p>
        </div>
      )}
    </div>
  )
}

/* 3 & 4. Learn Arohanam / Learn Avarohanam */
function ScaleSequencePlayer({ title, icon: Icon, swaras = [] }) {
  const [activeIdx, setActiveIdx] = useState(null)
  const [slow, setSlow] = useState(false)

  const handlePlay = () => {
    playSequence(swaras, {
      stepMs: slow ? 780 : 440,
      onStep: (i) => setActiveIdx(i),
      onDone: () => setActiveIdx(null),
    })
  }

  return (
    <div className="al-card">
      <div className="al-card-head">
        <h3>
          <Icon size={18} /> {title}
        </h3>
        <div className="al-actions">
          <button type="button" className="btn-primary-sm" onClick={handlePlay}>
            <Play size={14} /> Play
          </button>
          <button
            type="button"
            className={`btn-secondary ${slow ? 'al-drone-on' : ''}`}
            onClick={() => setSlow((s) => !s)}
          >
            <Turtle size={14} /> {slow ? 'Slow: On' : 'Slow'}
          </button>
          <button type="button" className="btn-secondary" onClick={handlePlay}>
            <RotateCcw size={14} /> Repeat
          </button>
          <button type="button" className="btn-secondary" onClick={stopSequence}>
            <Square size={14} /> Stop
          </button>
        </div>
      </div>

      <div className="al-sequence-row">
        {swaras.map((code, idx) => (
          <button
            type="button"
            key={`${code}-${idx}`}
            className={`al-seq-chip ${activeIdx === idx ? 'active' : ''}`}
            onClick={() => {
              setActiveIdx(idx)
              playSwara(code, 0.5)
              setTimeout(() => setActiveIdx(null), 450)
            }}
          >
            {code.replace('^', '̇')}
          </button>
        ))}
      </div>
    </div>
  )
}

export function LearnArohanam({ raga }) {
  const swaras = useMemo(() => parseScale(raga?.arohanam), [raga])
  if (!swaras.length) return null
  return (
    <ScaleSequencePlayer
      title={`Arohanam (Ascending) — ${raga.name}`}
      icon={ArrowUpRight}
      swaras={swaras}
    />
  )
}

export function LearnAvarohanam({ raga }) {
  const swaras = useMemo(() => parseScale(raga?.avarohanam), [raga])
  if (!swaras.length) return null
  return (
    <ScaleSequencePlayer
      title={`Avarohanam (Descending) — ${raga.name}`}
      icon={ArrowDownRight}
      swaras={swaras}
    />
  )
}

/* 2. Learn Ragas Card */
export function LearnRagas({ raga }) {
  if (!raga) return null
  const aro = parseScale(raga.arohanam)
  const ava = parseScale(raga.avarohanam)

  const playFullRaga = () => {
    playSequence([...aro, ...ava.slice(1)], { stepMs: 420 })
  }

  return (
    <div className="al-card">
      <div className="al-card-head">
        <div>
          <span className="badge">{raga.type || 'Raga'}</span>
          <h3>{raga.name}</h3>
        </div>
        <button type="button" className="btn-primary-sm" onClick={playFullRaga}>
          <Play size={14} /> Listen to Raga
        </button>
      </div>

      <div className="al-scale-lines">
        <div>
          <strong>Arohanam:</strong>{' '}
          <span>{raga.arohanam?.display_modern || raga.arohanam?.modern}</span>
        </div>
        <div>
          <strong>Avarohanam:</strong>{' '}
          <span>{raga.avarohanam?.display_modern || raga.avarohanam?.modern}</span>
        </div>
      </div>

      {raga.notes && <p className="al-raga-notes">{raga.notes}</p>}
    </div>
  )
}

/* 5. Raga Comparison */
export function RagaComparison({ ragas = [] }) {
  const [leftId, setLeftId] = useState(ragas[0]?.id || '')
  const [rightId, setRightId] = useState(ragas[1]?.id || ragas[0]?.id || '')

  const leftRaga = ragas.find((r) => r.id === leftId) || ragas[0]
  const rightRaga = ragas.find((r) => r.id === rightId) || ragas[1] || ragas[0]

  const comparison = useMemo(() => {
    if (!leftRaga || !rightRaga) return { common: [], onlyLeft: [], onlyRight: [] }
    const setA = new Set([...parseScale(leftRaga.arohanam), ...parseScale(leftRaga.avarohanam)])
    const setB = new Set([...parseScale(rightRaga.arohanam), ...parseScale(rightRaga.avarohanam)])
    const common = [...setA].filter((x) => setB.has(x))
    const onlyLeft = [...setA].filter((x) => !setB.has(x))
    const onlyRight = [...setB].filter((x) => !setA.has(x))
    return { common, onlyLeft, onlyRight }
  }, [leftRaga, rightRaga])

  if (!ragas.length) return null

  return (
    <div className="al-card">
      <div className="al-card-head">
        <h3>
          <GitCompare size={18} /> Raga Comparison
        </h3>
      </div>

      <div className="al-compare-selectors">
        <select value={leftId} onChange={(e) => setLeftId(e.target.value)} className="al-select">
          {ragas.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <span>vs</span>
        <select value={rightId} onChange={(e) => setRightId(e.target.value)} className="al-select">
          {ragas.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>

      <div className="al-compare-grid">
        <div className="al-compare-col">
          <div className="al-compare-head">
            <strong>{leftRaga?.name}</strong>
            <button
              type="button"
              className="btn-secondary"
              onClick={() =>
                playSequence([...parseScale(leftRaga.arohanam), ...parseScale(leftRaga.avarohanam).slice(1)], {
                  stepMs: 420,
                })
              }
            >
              <Play size={13} /> Play
            </button>
          </div>
          <p>
            <strong>Aro:</strong> {leftRaga?.arohanam?.display_modern}
          </p>
          <p>
            <strong>Ava:</strong> {leftRaga?.avarohanam?.display_modern}
          </p>
        </div>

        <div className="al-compare-col">
          <div className="al-compare-head">
            <strong>{rightRaga?.name}</strong>
            <button
              type="button"
              className="btn-secondary"
              onClick={() =>
                playSequence([...parseScale(rightRaga.arohanam), ...parseScale(rightRaga.avarohanam).slice(1)], {
                  stepMs: 420,
                })
              }
            >
              <Play size={13} /> Play
            </button>
          </div>
          <p>
            <strong>Aro:</strong> {rightRaga?.arohanam?.display_modern}
          </p>
          <p>
            <strong>Ava:</strong> {rightRaga?.avarohanam?.display_modern}
          </p>
        </div>
      </div>

      <div className="al-diff-summary">
        <div>
          <strong>Common Swaras:</strong> {comparison.common.join(', ') || 'None'}
        </div>
        <div>
          <strong>Unique to {leftRaga?.name}:</strong> {comparison.onlyLeft.join(', ') || 'None'}
        </div>
        <div>
          <strong>Unique to {rightRaga?.name}:</strong> {comparison.onlyRight.join(', ') || 'None'}
        </div>
      </div>
    </div>
  )
}

/* 6. Raga Library */
export function RagaLibrary({ ragas = [] }) {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [selectedRaga, setSelectedRaga] = useState(ragas[0] || null)
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('musickly_fav_ragas_v1') || '[]')
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('musickly_fav_ragas_v1', JSON.stringify(favorites))
  }, [favorites])

  const filtered = useMemo(() => {
    return ragas.filter((r) => {
      const matchesName = r.name.toLowerCase().includes(search.toLowerCase())
      const matchesType = typeFilter === 'all' || r.type === typeFilter
      return matchesName && matchesType
    })
  }, [ragas, search, typeFilter])

  const toggleFav = (id) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  return (
    <div className="al-library">
      <ShrutiToolbar />

      <div className="al-library-controls">
        <div className="al-search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search ragas by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="al-select"
        >
          <option value="all">All Types</option>
          <option value="melakarta">Melakarta</option>
          <option value="janya">Janya</option>
        </select>
      </div>

      <div className="al-library-layout">
        <div className="al-library-list">
          {filtered.map((r) => {
            const isFav = favorites.includes(r.id)
            return (
              <div
                key={r.id}
                className={`al-lib-item ${selectedRaga?.id === r.id ? 'active' : ''}`}
                onClick={() => setSelectedRaga(r)}
              >
                <div>
                  <strong>{r.name}</strong>
                  <span className="al-lib-type">{r.type}</span>
                </div>
                <button
                  type="button"
                  className={`al-fav-btn ${isFav ? 'fav' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleFav(r.id)
                  }}
                  aria-label="Toggle favorite"
                >
                  <Heart size={15} fill={isFav ? 'currentColor' : 'none'} />
                </button>
              </div>
            )
          })}
        </div>

        <div className="al-library-detail">
          {selectedRaga && (
            <>
              <LearnRagas raga={selectedRaga} />
              <LearnArohanam raga={selectedRaga} />
              <LearnAvarohanam raga={selectedRaga} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
