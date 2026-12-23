import { useEffect, useMemo, useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  AudioWaveform,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Flame,
  Gamepad2,
  Mic,
  Music2,
  Piano,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react'
import { getCurriculum, getGamificationState, getRagas } from '../../services/api'
import './Dashboard.css'

const STUDIOS = [
  {
    name: 'Academy',
    path: '/academy',
    icon: BookOpen,
    tag: 'Structured Path',
    description: 'Master Sarali Varisai, Alankaras, Geethams & Varnams step by step.',
    accent: 'orange',
  },
  {
    name: 'Vocal Studio',
    path: '/vocal',
    icon: Mic,
    tag: 'AI Pitch Coach',
    description: 'Sing along with real-time swara tracking and accuracy scoring.',
    accent: 'purple',
  },
  {
    name: 'Shruti Check',
    path: '/shruti',
    icon: AudioWaveform,
    tag: 'Tuning & Drone',
    description: 'Calibrate your base pitch and check swara stability against Shruti.',
    accent: 'teal',
  },
  {
    name: 'Piano Studio',
    path: '/piano',
    icon: Piano,
    tag: 'Interactive Keys',
    description: 'Explore Carnatic swaras mapped onto a responsive keyboard.',
    accent: 'blue',
  },
  {
    name: 'Games Corner',
    path: '/games',
    icon: Gamepad2,
    tag: '5 Mini-Games',
    description: 'Train your ear with Raga Detective, Swara Sprint & Tala Quiz Arena.',
    accent: 'rose',
  },
]

const FALLBACK_RAGA = {
  id: 'mohanam',
  name: 'Mohanam',
  melakartha: '28th Harikambhoji Janya',
  arohanam: 'S R2 G3 P D2 S',
  avarohanam: 'S D2 P G3 R2 S',
  mood: 'Serene, auspicious & uplifting',
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

function loadVocalMinutes() {
  try {
    const raw = localStorage.getItem('musickly_vocal_practice_v1')
    if (!raw) return 0
    const parsed = JSON.parse(raw)
    return Math.round((parsed.totalSeconds || 0) / 60)
  } catch {
    return 0
  }
}

export default function Dashboard({ backendStatus = 'connecting' }) {
  const [gamification, setGamification] = useState(null)
  const [curriculum, setCurriculum] = useState(null)
  const [ragas, setRagas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true

    async function loadDashboardData() {
      setLoading(true)
      setError(null)
      try {
        const [gamRes, curRes, ragasRes] = await Promise.allSettled([
          getGamificationState(),
          getCurriculum(),
          getRagas(),
        ])

        if (!active) return

        if (gamRes.status === 'fulfilled') {
          setGamification(gamRes.value)
        }
        if (curRes.status === 'fulfilled') {
          setCurriculum(curRes.value)
        }
        if (ragasRes.status === 'fulfilled' && Array.isArray(ragasRes.value)) {
          setRagas(ragasRes.value)
        }
        if (gamRes.status === 'rejected' && curRes.status === 'rejected') {
          setError('Backend offline — showing local practice overview.')
        }
      } catch {
        if (active) setError('Unable to reach MUSICKLY backend.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboardData()
    return () => {
      active = false
    }
  }, [])

  const completedLessons = useMemo(
    () => gamification?.completed_lessons || {},
    [gamification]
  )
  const completedCount = Object.keys(completedLessons).length
  const totalStars = useMemo(
    () =>
      Object.values(completedLessons).reduce(
        (sum, entry) => sum + (typeof entry === 'number' ? entry : entry?.stars || 0),
        0
      ),
    [completedLessons]
  )

  const totalLessons = useMemo(() => {
    if (!curriculum?.levels?.length) return 109
    return curriculum.levels.reduce((sum, lvl) => sum + (lvl.lesson_count || 0), 0)
  }, [curriculum])

  const xp = gamification?.total_xp ?? 0
  const levelInfo = useMemo(
    () =>
      gamification?.level_info || {
        level: 1,
        name: 'Musical Beginner',
        min_xp: 0,
        next_level: { level: 2, name: 'Swara Explorer', min_xp: 100 },
      },
    [gamification]
  )

  const nextLevel = levelInfo.next_level
  const xpProgressPct = useMemo(() => {
    if (!nextLevel) return 100
    const span = Math.max(1, nextLevel.min_xp - levelInfo.min_xp)
    const gained = Math.max(0, xp - levelInfo.min_xp)
    return Math.min(100, Math.round((gained / span) * 100))
  }, [xp, levelInfo, nextLevel])

  const achievements = gamification?.achievements || []
  const unlockedAchievements = achievements.filter((a) => a.unlocked)
  const dailyQuests = gamification?.daily_quests || []
  const completedQuestsCount = dailyQuests.filter((q) => q.completed).length
  const vocalMinutes = useMemo(() => loadVocalMinutes(), [])

  const spotlightRaga = useMemo(() => {
    if (!ragas.length) return FALLBACK_RAGA
    const dayIndex = new Date().getDate() % ragas.length
    const r = ragas[dayIndex]
    return {
      id: r.id || r.raga_id || 'raga',
      name: r.name || 'Mohanam',
      melakartha: r.melakartha || (r.melakartha_number ? `Melakartha #${r.melakartha_number}` : 'Carnatic Raga'),
      arohanam: Array.isArray(r.arohanam) ? r.arohanam.join(' ') : r.arohanam || 'S R2 G3 P D2 S',
      avarohanam: Array.isArray(r.avarohanam) ? r.avarohanam.join(' ') : r.avarohanam || 'S D2 P G3 R2 S',
      mood: r.mood || r.emotion || 'Expressive classical raga',
    }
  }, [ragas])

  return (
    <div className="page-content dashboard-page">
      {/* Hero Banner */}
      <section className="dash-hero glass-panel">
        <div className="dash-hero-copy">
          <div className="dash-hero-badges">
            <span className="dash-eyebrow">
              <Sparkles size={13} /> {getGreeting()}, Vidyarthi
            </span>
            <span className="dash-level-pill">
              Level {levelInfo.level} · {levelInfo.name}
            </span>
          </div>

          <h1 className="dash-title">
            Feel the Music. <span>Master Every Swara.</span>
          </h1>
          <p className="dash-subtitle">
            Your Carnatic music studio is ready — track your daily riyaz, refine your shruti,
            and progress through structured lessons from Sarali Varisai to Varnams.
          </p>

          <div className="dash-hero-actions">
            <NavLink to="/academy" className="dash-btn dash-btn-primary">
              <BookOpen size={17} />
              Continue Learning
              <ChevronRight size={16} />
            </NavLink>
            <NavLink to="/vocal" className="dash-btn dash-btn-secondary">
              <Mic size={17} />
              Open Vocal Studio
            </NavLink>
            <NavLink to="/shruti" className="dash-btn dash-btn-ghost">
              <AudioWaveform size={17} />
              Shruti Check
            </NavLink>
          </div>
        </div>

        <div className="dash-hero-spotlight">
          <div className="spotlight-header">
            <span className="spotlight-tag">
              <Music2 size={13} /> Raga Spotlight
            </span>
            <span className={`spotlight-status ${backendStatus}`}>
              {backendStatus === 'online' ? 'Synced' : 'Local'}
            </span>
          </div>
          <h3 className="spotlight-name">{spotlightRaga.name}</h3>
          <p className="spotlight-meta">{spotlightRaga.melakartha}</p>
          <div className="spotlight-scales">
            <div>
              <span className="scale-label">Arohanam</span>
              <code>{spotlightRaga.arohanam}</code>
            </div>
            <div>
              <span className="scale-label">Avarohanam</span>
              <code>{spotlightRaga.avarohanam}</code>
            </div>
          </div>
          <p className="spotlight-mood">{spotlightRaga.mood}</p>
        </div>
      </section>

      {error && (
        <div className="dash-notice" role="status">
          {error}
        </div>
      )}

      {/* KPI Stats Row */}
      <section className="dash-stats-grid" aria-label="Learning progress summary">
        <div className="dash-stat-card glass-panel">
          <div className="stat-top">
            <span className="stat-label">Experience</span>
            <span className="stat-icon stat-icon-orange">
              <Zap size={18} />
            </span>
          </div>
          <div className="stat-value">{loading ? '—' : `${xp} XP`}</div>
          <div className="stat-progress-track" aria-hidden="true">
            <div className="stat-progress-fill" style={{ width: `${xpProgressPct}%` }} />
          </div>
          <div className="stat-foot">
            {nextLevel
              ? `${Math.max(0, nextLevel.min_xp - xp)} XP to ${nextLevel.name}`
              : 'Max level reached!'}
          </div>
        </div>

        <div className="dash-stat-card glass-panel">
          <div className="stat-top">
            <span className="stat-label">Practice Streak</span>
            <span className="stat-icon stat-icon-amber">
              <Flame size={18} />
            </span>
          </div>
          <div className="stat-value">
            {loading ? '—' : `${gamification?.current_streak ?? 0} days`}
          </div>
          <div className="stat-foot">
            Best streak: {gamification?.longest_streak ?? 0} days
            {vocalMinutes > 0 ? ` · ${vocalMinutes}m vocal` : ''}
          </div>
        </div>

        <div className="dash-stat-card glass-panel">
          <div className="stat-top">
            <span className="stat-label">Lessons Mastered</span>
            <span className="stat-icon stat-icon-purple">
              <Star size={18} />
            </span>
          </div>
          <div className="stat-value">
            {loading ? '—' : `${completedCount} / ${totalLessons}`}
          </div>
          <div className="stat-foot">
            {totalStars} {totalStars === 1 ? 'star' : 'stars'} earned across modules
          </div>
        </div>

        <div className="dash-stat-card glass-panel">
          <div className="stat-top">
            <span className="stat-label">Achievements</span>
            <span className="stat-icon stat-icon-teal">
              <Trophy size={18} />
            </span>
          </div>
          <div className="stat-value">
            {loading ? '—' : `${unlockedAchievements.length} / ${achievements.length || 7}`}
          </div>
          <div className="stat-foot">
            {dailyQuests.length
              ? `${completedQuestsCount}/${dailyQuests.length} daily quests done`
              : 'Complete lessons to unlock badges'}
          </div>
        </div>
      </section>

      {/* Main Two-Column Content */}
      <div className="dash-main-grid">
        {/* Left Column: Studios + Curriculum */}
        <div className="dash-col-primary">
          <section className="dash-section">
            <div className="dash-section-header">
              <div>
                <h2>Practice Studios</h2>
                <p>Jump straight into an interactive Carnatic workspace</p>
              </div>
            </div>

            <div className="dash-studios-grid">
              {STUDIOS.map((studio) => {
                const Icon = studio.icon
                return (
                  <NavLink
                    to={studio.path}
                    key={studio.path}
                    className={`dash-studio-card glass-panel accent-${studio.accent}`}
                  >
                    <div className="studio-card-top">
                      <div className="studio-icon-box">
                        <Icon size={22} />
                      </div>
                      <span className="studio-tag">{studio.tag}</span>
                    </div>
                    <h3>{studio.name}</h3>
                    <p>{studio.description}</p>
                    <span className="studio-cta">
                      Launch <ChevronRight size={15} />
                    </span>
                  </NavLink>
                )
              })}
            </div>
          </section>

          <section className="dash-section">
            <div className="dash-section-header">
              <div>
                <h2>Curriculum Roadmap</h2>
                <p>
                  {curriculum?.title || 'MUSICKLY Carnatic Music Course'} · {totalLessons} lessons
                </p>
              </div>
              <NavLink to="/academy" className="dash-link">
                View Academy <ChevronRight size={15} />
              </NavLink>
            </div>

            <div className="dash-roadmap glass-panel">
              {(curriculum?.levels || []).map((lvl) => (
                <NavLink to="/academy" key={lvl.level} className="roadmap-row">
                  <div className="roadmap-badge">L{lvl.level}</div>
                  <div className="roadmap-info">
                    <div className="roadmap-title-row">
                      <strong>{lvl.name}</strong>
                      <span className="roadmap-meta">
                        <Clock size={13} /> {lvl.estimated_hours}h · {lvl.lesson_count} lessons
                      </span>
                    </div>
                    <div className="roadmap-modules">
                      {(lvl.module_ids || []).join(' · ')}
                    </div>
                  </div>
                  <ChevronRight size={16} className="roadmap-arrow" />
                </NavLink>
              ))}
              {!curriculum?.levels?.length && (
                <div className="roadmap-empty">
                  {loading ? 'Loading curriculum levels...' : 'Open Academy to browse all 5 learning levels.'}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Daily Quests + Achievements */}
        <aside className="dash-col-secondary">
          <section className="dash-section">
            <div className="dash-section-header">
              <div>
                <h2>Daily Quests</h2>
                <p>Earn bonus XP every day</p>
              </div>
            </div>

            <div className="dash-card glass-panel">
              {dailyQuests.length ? (
                <ul className="quest-list">
                  {dailyQuests.map((quest) => (
                    <li
                      key={quest.id}
                      className={`quest-item ${quest.completed ? 'completed' : ''}`}
                    >
                      <span className="quest-check">
                        {quest.completed ? (
                          <CheckCircle2 size={18} />
                        ) : (
                          <Circle size={18} />
                        )}
                      </span>
                      <div className="quest-body">
                        <span className="quest-title">{quest.title}</span>
                        <span className="quest-xp">+{quest.xp} XP</span>
                      </div>
                      {!quest.completed && (
                        <NavLink
                          to={quest.id === 'daily_challenge' ? '/games' : '/academy'}
                          className="quest-go"
                        >
                          Go
                        </NavLink>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="dash-empty-text">
                  {loading ? 'Loading daily quests...' : 'Complete a lesson or game to start today’s quests.'}
                </p>
              )}
            </div>
          </section>

          <section className="dash-section">
            <div className="dash-section-header">
              <div>
                <h2>Achievements</h2>
                <p>Milestones along your musical path</p>
              </div>
            </div>

            <div className="dash-card glass-panel">
              {achievements.length ? (
                <ul className="achievement-list">
                  {achievements.slice(0, 5).map((ach) => (
                    <li
                      key={ach.id}
                      className={`achievement-item ${ach.unlocked ? 'unlocked' : 'locked'}`}
                    >
                      <div className="achievement-icon">
                        <Award size={17} />
                      </div>
                      <div className="achievement-body">
                        <div className="achievement-title-row">
                          <strong>{ach.title}</strong>
                          <span className="achievement-cat">{ach.category}</span>
                        </div>
                        <p>{ach.description}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="dash-empty-text">
                  {loading ? 'Loading achievements...' : 'No achievements data yet.'}
                </p>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
