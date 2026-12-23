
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
import { ProgressProvider, useProgress } from './context/ProgressContext'
import { NavLink, Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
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

function Dashboard() {
  const { progress } = useProgress()
  const levelInfo = progress.level_info || { level: 1, name: 'Musical Beginner', progress_pct: 0 }
  const unlockedCount = (progress.achievements || []).filter((a) => a.unlocked).length

  return (
    <div className="page-content">
      <div className="welcome">
        <span className="eyebrow">YOUR MUSICAL JOURNEY STARTS HERE</span>
        <h1>Feel the Music.<br />Master Every Swara.</h1>
        <p>
          Discover Carnatic music, improve your pitch,
          and grow one swara at a time.
        </p>
      </div>

      <section className="dashboard-progress-strip" aria-label="Your Learning Progress">
        <div className="dash-prog-level">
          <span className="dash-prog-badge">
            Lv. {levelInfo.level} · {levelInfo.name}
          </span>
          <div className="dash-prog-bar-wrap">
            <div className="dash-prog-bar-track">
              <div
                className="dash-prog-bar-fill"
                style={{ width: `${levelInfo.progress_pct || 0}%` }}
              />
            </div>
            <span className="dash-prog-next">
              {levelInfo.next_level
                ? `${progress.total_xp} / ${levelInfo.next_level.min_xp} XP to ${levelInfo.next_level.name}`
                : `${progress.total_xp} XP · Max Level`}
            </span>
          </div>
        </div>

        <div className="dash-prog-metrics">
          <div className="dash-metric">
            <Zap size={15} />
            <span>
              <strong>{progress.total_xp}</strong> XP
            </span>
          </div>
          <div className="dash-metric">
            <Star size={15} />
            <span>
              <strong>{progress.total_stars || 0}</strong> Stars
            </span>
          </div>
          <div className="dash-metric">
            <BookOpen size={15} />
            <span>
              <strong>{progress.completed_lessons_count || 0}</strong> Lessons
            </span>
          </div>
          <div className="dash-metric">
            <Flame size={15} />
            <span>
              <strong>{progress.current_streak || 0}</strong>d Streak
            </span>
          </div>
          <div className="dash-metric">
            <Award size={15} />
            <span>
              <strong>{unlockedCount}</strong> Badges
            </span>
          </div>
        </div>
      </section>

      <h2 className="section-title">Explore MUSICKLY</h2>

      <div className="feature-grid">
        {navigation.slice(1).map((item) => {
          const Icon = item.icon

          return (
            <NavLink to={item.path} className="feature-card" key={item.path}>
              <div className="feature-icon">
                <Icon size={25} />
              </div>
              <h3>{item.name}</h3>
              <p>Explore your musical journey</p>
            </NavLink>
          )
        })}
      </div>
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

  const dockItems = [
    ...navigation.map((item, idx) => ({
      id: item.path,
      label: item.name,
      icon: item.icon,
      href: item.path,
      isActive: location.pathname === item.path,
      dividerBefore: idx === 1 || idx === 4,
      onClick: () => navigate(item.path),
    })),
    {
      id: '/settings',
      label: 'Settings',
      icon: Settings,
      href: '/settings',
      isActive: location.pathname === '/settings',
      dividerBefore: true,
      onClick: () => navigate('/settings'),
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
          <Route path="/" element={<Dashboard />} />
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
    </div>
    </ProgressProvider>
  )
}

export default App
