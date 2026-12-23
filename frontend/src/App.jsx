
import ShrutiCheck from './pages/ShrutiCheck/ShrutiCheck'
import Academy from './pages/Academy/Academy'
import PianoStudio from './pages/PianoStudio/PianoStudio'
import GamesCorner from './pages/Games/GamesCorner'
import SourNoteGame from './pages/Games/SourNoteGame'
import GameFrame from './pages/Games/GameFrame'
import SwaraLokamGame from './pages/Games/SwaraLokam/SwaraLokamGame'
import RagaDetective from './pages/Games/RagaDetective'
import SwaraSprint from './pages/Games/SwaraSprint'
import TalaQuizArena from './pages/Games/TalaQuizArena'
import SettingsPage from './pages/Settings/Settings'
import VocalStudio from './pages/VocalStudio/VocalStudio'
import FloatingDock from './components/FloatingDock/FloatingDock'
import FloatingShrutiBox from './components/FloatingShrutiBox/FloatingShrutiBox'
import LandingPage from './pages/Landing/LandingPage'
import DockTransitionSplash from './components/ui/DockTransitionSplash'
import { ProgressProvider, useProgress } from './context/ProgressContext'
import { NavLink, Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { getApiStatus, fetchCurrentUser, signOutUser } from './services/api'
import {
  Music2,
  LayoutDashboard,
  Piano,
  AudioWaveform,
  BookOpen,
  Mic,
  Gamepad2,
  Settings,
  Sun,
  Moon,
  LogOut,
  Zap,
  Star,
  Flame,
  Award,
  CheckCircle2,
  Trophy,
  Target,
  Play,
} from 'lucide-react'
import './App.css'

const navigation = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Piano Studio', path: '/piano', icon: Piano },
  { name: 'Shruti Check', path: '/shruti', icon: AudioWaveform },
  { name: 'Academy', path: '/academy', icon: BookOpen },
  { name: 'Vocal Studio', path: '/vocal', icon: Mic },
  { name: 'Games', path: '/games', icon: Gamepad2 },
]

function Dashboard({ authUser }) {
  const { progress, loading } = useProgress()
  const levelInfo = progress.level_info || {
    level: 1,
    name: 'Musical Beginner',
    min_xp: 0,
    next_level: { level: 2, name: 'Swara Explorer', min_xp: 100 },
    xp_into_level: 0,
    xp_for_next_level: 100,
    progress_pct: 0,
  }
  const achievements = progress.achievements || []
  const unlockedCount = achievements.filter((a) => a.unlocked).length
  const dailyQuests = progress.daily_quests || []

  const recentActivity = [
    ...(progress.practice_history || []).map((p, idx) => ({
      id: `p-${idx}-${p.created_at}`,
      kind: (p.activity_type || 'practice').toUpperCase(),
      title: p.title,
      accuracy: Math.round(p.accuracy || 0),
      xp: p.xp_earned || 0,
      stars: null,
      createdAt: p.created_at || '',
    })),
    ...(progress.quiz_history || []).map((q, idx) => ({
      id: `q-${idx}-${q.created_at}`,
      kind: 'GAME',
      title: q.title,
      accuracy: Math.round(q.accuracy || 0),
      xp: q.xp_earned || 0,
      stars: q.stars || 0,
      createdAt: q.created_at || '',
    })),
  ]
    .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1))
    .slice(0, 8)

  const displayName = authUser?.email ? authUser.email.split('@')[0] : 'Musician'
  const userInitial = authUser?.email ? authUser.email.charAt(0).toUpperCase() : 'M'
  const xpToNext = levelInfo.next_level
    ? Math.max(0, levelInfo.next_level.min_xp - (progress.total_xp || 0))
    : 0

  return (
    <div className="page-content user-dashboard">
      {/* User Profile & EXP Hero Card */}
      <section className="dash-profile-hero" aria-label="User Profile and Experience">
        <div className="dash-profile-identity">
          <div className="dash-avatar-lg">{userInitial}</div>
          <div className="dash-identity-text">
            <span className="eyebrow">MUSICKLY PLAYER PROFILE</span>
            <h1>{displayName}</h1>
            <p className="dash-email">{authUser?.email || 'Authenticated Learner'}</p>
          </div>
        </div>

        <div className="dash-exp-box">
          <div className="dash-exp-top">
            <span className="dash-level-pill">
              <Trophy size={14} /> Lv. {levelInfo.level} · {levelInfo.name}
            </span>
            <span className="dash-xp-total">
              <Zap size={15} /> {progress.total_xp || 0} XP
            </span>
          </div>
          <div className="dash-prog-bar-track dash-prog-bar-lg">
            <div
              className="dash-prog-bar-fill"
              style={{ width: `${levelInfo.progress_pct || 0}%` }}
            />
          </div>
          <div className="dash-exp-sub">
            <span>
              {levelInfo.next_level
                ? `${xpToNext} XP needed for Lv. ${levelInfo.next_level.level} (${levelInfo.next_level.name})`
                : 'Maximum Musical Rank Achieved'}
            </span>
            <span>{levelInfo.progress_pct || 0}%</span>
          </div>
        </div>

        <div className="dash-quick-actions">
          <NavLink to="/academy" className="dash-action-btn primary">
            <Play size={15} /> Continue Academy
          </NavLink>
          <NavLink to="/vocal" className="dash-action-btn">
            <Mic size={15} /> Vocal Studio
          </NavLink>
          <NavLink to="/games" className="dash-action-btn">
            <Gamepad2 size={15} /> Play Games
          </NavLink>
        </div>
      </section>

      {/* 4 Core KPI Cards */}
      <section className="dash-kpi-grid" aria-label="Progress Summary">
        <div className="dash-kpi-card">
          <div className="dash-kpi-icon">
            <Star size={20} />
          </div>
          <div className="dash-kpi-body">
            <span className="dash-kpi-label">Earned Stars</span>
            <strong className="dash-kpi-value">{progress.total_stars || 0}</strong>
            <span className="dash-kpi-sub">
              {progress.completed_lessons_count || 0} lessons · {progress.completed_courses_count || 0} courses
            </span>
          </div>
        </div>

        <div className="dash-kpi-card">
          <div className="dash-kpi-icon">
            <Flame size={20} />
          </div>
          <div className="dash-kpi-body">
            <span className="dash-kpi-label">Learning Streak</span>
            <strong className="dash-kpi-value">{progress.current_streak || 0} Days</strong>
            <span className="dash-kpi-sub">
              Best streak: {progress.longest_streak || 0} days
            </span>
          </div>
        </div>

        <div className="dash-kpi-card">
          <div className="dash-kpi-icon">
            <Target size={20} />
          </div>
          <div className="dash-kpi-body">
            <span className="dash-kpi-label">Avg. Accuracy</span>
            <strong className="dash-kpi-value">{progress.average_accuracy || 0}%</strong>
            <span className="dash-kpi-sub">
              {(progress.practice_count || 0) + (progress.quiz_count || 0)} verified sessions
            </span>
          </div>
        </div>

        <div className="dash-kpi-card">
          <div className="dash-kpi-icon">
            <Award size={20} />
          </div>
          <div className="dash-kpi-body">
            <span className="dash-kpi-label">Achievements</span>
            <strong className="dash-kpi-value">
              {unlockedCount} / {achievements.length || 7}
            </strong>
            <span className="dash-kpi-sub">
              {unlockedCount === 0 ? 'Complete a lesson to unlock' : 'Badges unlocked'}
            </span>
          </div>
        </div>
      </section>

      {/* Two-Column Details: Quests & Achievements + Recent Activity */}
      <section className="dash-details-grid">
        <div className="dash-panel">
          <div className="dash-panel-head">
            <h2>Daily Quests & Badges</h2>
            <span className="dash-panel-tag">
              {dailyQuests.filter((q) => q.completed).length}/{dailyQuests.length} Today
            </span>
          </div>

          <div className="dash-quests-list">
            {dailyQuests.map((q) => (
              <div key={q.id} className={`dash-quest-item ${q.completed ? 'done' : ''}`}>
                <CheckCircle2 size={16} />
                <span className="dash-quest-title">{q.title}</span>
                <span className="dash-quest-xp">+{q.xp} XP</span>
              </div>
            ))}
          </div>

          <h3 className="dash-subhead">Achievements</h3>
          <div className="dash-badges-grid">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={`dash-badge-card ${ach.unlocked ? 'unlocked' : 'locked'}`}
                title={ach.description}
              >
                <Award size={16} />
                <div>
                  <strong>{ach.title}</strong>
                  <span>{ach.description}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-panel">
          <div className="dash-panel-head">
            <h2>Recent Practice & Game XP</h2>
            <span className="dash-panel-tag">
              {loading ? 'Syncing...' : `${recentActivity.length} Recent`}
            </span>
          </div>

          {recentActivity.length === 0 ? (
            <div className="dash-empty-activity">
              <Music2 size={28} />
              <strong>No activity recorded yet</strong>
              <p>
                Complete an Academy lesson, practice in Vocal or Piano Studio, or play a
                Carnatic game to start earning XP and stars.
              </p>
            </div>
          ) : (
            <div className="dash-activity-list">
              {recentActivity.map((item) => (
                <div key={item.id} className="dash-activity-row">
                  <span className="dash-activity-kind">{item.kind}</span>
                  <div className="dash-activity-info">
                    <strong>{item.title}</strong>
                    <span>
                      Accuracy: {item.accuracy}%
                      {item.stars !== null ? ` · ${item.stars}★` : ''}
                    </span>
                  </div>
                  <span className="dash-activity-xp">
                    {item.xp > 0 ? `+${item.xp} XP` : 'Logged'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

function Placeholder({ title }) {
  return (
    <div className="page-content">
      <span className="eyebrow">MUSICKLY WORKSPACE</span>
      <h1>{title}</h1>
      <p>This module is under development. Stay tuned!</p>
    </div>
  )
}

function App() {
  const [backendStatus, setBackendStatus] = useState('connecting')
  const [theme, setTheme] = useState(() => localStorage.getItem('musickly_theme') || 'light')
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('musickly_auth_token') || '')
  const [authUser, setAuthUser] = useState(() => {
    try {
      const saved = localStorage.getItem('musickly_auth_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [authChecked, setAuthChecked] = useState(() => !localStorage.getItem('musickly_auth_token'))
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (!authToken) {
      setAuthChecked(true)
      return
    }
    let cancelled = false
    fetchCurrentUser(authToken)
      .then((data) => {
        if (cancelled) return
        setAuthUser(data.user)
        localStorage.setItem('musickly_auth_user', JSON.stringify(data.user))
        setAuthChecked(true)
      })
      .catch(() => {
        if (cancelled) return
        localStorage.removeItem('musickly_auth_token')
        localStorage.removeItem('musickly_auth_user')
        setAuthToken('')
        setAuthUser(null)
        setAuthChecked(true)
      })
    return () => {
      cancelled = true
    }
  }, [authToken])

  const handleAuthSuccess = ({ token, user }) => {
    localStorage.setItem('musickly_auth_token', token)
    localStorage.setItem('musickly_auth_user', JSON.stringify(user))
    setAuthToken(token)
    setAuthUser(user)
    setAuthChecked(true)
    navigate('/')
  }

  const handleSignOut = async () => {
    const tokenToRevoke = authToken
    localStorage.removeItem('musickly_auth_token')
    localStorage.removeItem('musickly_auth_user')
    setAuthToken('')
    setAuthUser(null)
    if (tokenToRevoke) {
      await signOutUser(tokenToRevoke).catch(() => {})
    }
    navigate('/')
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('musickly_theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'))

  const currentSection =
    navigation.find((n) => n.path === location.pathname)?.name ||
    (location.pathname.startsWith('/games')
      ? 'Games'
      : location.pathname === '/settings'
        ? 'Settings'
        : 'MUSICKLY')

  const [dockSplash, setDockSplash] = useState(null)
  const [dockSplashExiting, setDockSplashExiting] = useState(false)
  const dockTimersRef = useRef([])

  const clearDockTimers = () => {
    dockTimersRef.current.forEach((id) => clearTimeout(id))
    dockTimersRef.current = []
  }

  const finishDockSplash = () => {
    clearDockTimers()
    if (dockSplash?.path) {
      navigate(dockSplash.path)
    }
    setDockSplashExiting(true)
    const cleanupId = setTimeout(() => {
      setDockSplash(null)
      setDockSplashExiting(false)
      window.__musicklyDockTransitioning = false
      window.dispatchEvent(new Event('musickly:dock-transition-end'))
    }, 650)
    dockTimersRef.current = [cleanupId]
  }

  const handleSplashSettled = () => {
    clearDockTimers()
    // Wait 1 second after all stickers touch the ground, then fade out smoothly
    const fadeId = setTimeout(() => {
      setDockSplashExiting(true)
    }, 1000)

    const endId = setTimeout(() => {
      setDockSplash(null)
      setDockSplashExiting(false)
      window.__musicklyDockTransitioning = false
      window.dispatchEvent(new Event('musickly:dock-transition-end'))
    }, 1650)

    dockTimersRef.current = [fadeId, endId]
  }

  const handleDockClick = (target) => {
    clearDockTimers()
    window.__musicklyDockTransitioning = true
    setDockSplashExiting(false)
    setDockSplash(target)

    // Pre-mount the destination page underneath while covered by the splash
    const navId = setTimeout(() => {
      navigate(target.path)
    }, 450)

    // Fallback safety in case browser throttles rAF (e.g. tab hidden)
    const fallbackId = setTimeout(() => {
      setDockSplashExiting(true)
      const endId = setTimeout(() => {
        setDockSplash(null)
        setDockSplashExiting(false)
        window.__musicklyDockTransitioning = false
        window.dispatchEvent(new Event('musickly:dock-transition-end'))
      }, 650)
      dockTimersRef.current.push(endId)
    }, 7000)

    dockTimersRef.current = [navId, fallbackId]
  }

  useEffect(() => {
    return () => {
      clearDockTimers()
      window.__musicklyDockTransitioning = false
    }
  }, [])

  const dockItems = [
    ...navigation.map((item, idx) => ({
      id: item.path,
      label: item.name,
      icon: item.icon,
      href: item.path,
      isActive: location.pathname === item.path,
      dividerBefore: idx === 1 || idx === 4,
      onClick: () =>
        handleDockClick({ path: item.path, label: item.name, icon: item.icon }),
    })),
    {
      id: '/settings',
      label: 'Settings',
      icon: Settings,
      href: '/settings',
      isActive: location.pathname === '/settings',
      dividerBefore: true,
      onClick: () =>
        handleDockClick({ path: '/settings', label: 'Settings', icon: Settings }),
    },
  ]

  useEffect(() => {
    getApiStatus()
      .then((data) => {
        console.log('Backend response:', data)
        setBackendStatus(data.status)
      })
      .catch((error) => {
        console.error('Backend connection failed:', error)
        setBackendStatus('offline')
      })
  }, [])

  if (!authChecked) {
    return null
  }

  if (!authToken) {
    return <LandingPage onAuthSuccess={handleAuthSuccess} />
  }

  const userInitial = authUser?.email ? authUser.email.charAt(0).toUpperCase() : 'M'

  return (
    <ProgressProvider authToken={authToken}>
      <div className="app-layout">
      <main className="main-area">
        <header className="mac-menubar">
          <div className="mac-menubar-left">
            <span className="mac-brand-pill">
              <Music2 size={16} /> MUSICKLY
            </span>
            <span className="mac-section-indicator">{currentSection}</span>
          </div>

          <div className="mac-menubar-right">
            <div className="connection-status">
              <span className={`status-dot ${backendStatus}`} />
              {backendStatus.toUpperCase()}
            </div>
            <button
              type="button"
              className="mac-icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle appearance"
            >
              {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
            <button
              type="button"
              className="mac-icon-btn"
              onClick={handleSignOut}
              aria-label="Sign out"
              title={authUser?.email ? `Sign out (${authUser.email})` : 'Sign out'}
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
            <div className="profile" title={authUser?.email || 'Musickly User'}>{userInitial}</div>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<Dashboard authUser={authUser} />} />
          <Route path="/piano" element={<PianoStudio />} />
          <Route path="/shruti" element={<ShrutiCheck />} />
          <Route path="/academy" element={<Academy />} />
          <Route path="/vocal" element={<VocalStudio />} />
          <Route path="/games" element={<GamesCorner />} />
          <Route path="/games/sour-note" element={<SourNoteGame />} />
          <Route
            path="/games/shruti-zip"
            element={
              <GameFrame title="Shruti Zip" src="/games/shruti-zip/index.html" />
            }
          />
          <Route
            path="/games/swara-lokam"
            element={<SwaraLokamGame />}
          />
          <Route
            path="/games/raga-detective"
            element={<RagaDetective />}
          />
          <Route
            path="/games/swara-sprint"
            element={<SwaraSprint />}
          />
          <Route
            path="/games/tala-quiz-arena"
            element={<TalaQuizArena />}
          />
          <Route
            path="/settings"
            element={<SettingsPage theme={theme} onToggleTheme={toggleTheme} />}
          />
        </Routes>
      </main>

      <FloatingDock items={dockItems} />
      <FloatingShrutiBox />
      <DockTransitionSplash
        target={dockSplash}
        exiting={dockSplashExiting}
        onSettled={handleSplashSettled}
        onSkip={finishDockSplash}
      />
    </div>
    </ProgressProvider>
  )
}

export default App
