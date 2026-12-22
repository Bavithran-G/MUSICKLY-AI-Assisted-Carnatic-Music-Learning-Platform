
import ShrutiCheck from './pages/ShrutiCheck/ShrutiCheck'
import Academy from './pages/Academy/Academy'
import { NavLink, Routes, Route } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getApiStatus } from './services/api'
import {
  Music2,
  LayoutDashboard,
  Piano,
  AudioWaveform,
  BookOpen,
  Mic,
  Gamepad2,
  Settings,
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

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Music2 size={25} /></div>
          <span>MUSICKLY</span>
        </div>

        <p className="nav-label">MENU</p>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  isActive ? 'nav-link active' : 'nav-link'
                }
                key={item.path}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <Settings size={19} />
          <span>Settings</span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="connection-status">
            <span className={`status-dot ${backendStatus}`} />
            Backend: {backendStatus.toUpperCase()}
          </div>
          <div className="profile">M</div>
        </header>

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/piano" element={<Placeholder title="Piano Studio" />} />
          <Route path="/shruti" element={<ShrutiCheck />} />
          <Route path="/academy" element={<Academy />} />
          <Route path="/vocal" element={<Placeholder title="Vocal Studio" />} />
          <Route path="/games" element={<Placeholder title="Music Games" />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
