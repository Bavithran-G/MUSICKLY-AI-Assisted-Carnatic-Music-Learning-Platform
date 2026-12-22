import { useState } from 'react'
import { Accessibility, Moon, Palette, Sun, User, Volume2 } from 'lucide-react'
import { SHRUTI_FREQS, getShruti, setShruti } from '../../services/carnaticAudio'
import './Settings.css'

const CATEGORIES = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'audio', label: 'Audio & Shruti', icon: Volume2 },
  { id: 'accessibility', label: 'Accessibility', icon: Accessibility },
  { id: 'account', label: 'Account', icon: User },
]

export default function Settings({ theme, onToggleTheme }) {
  const [activeCat, setActiveCat] = useState('appearance')
  const [defaultShruti, setDefaultShruti] = useState(getShruti())
  const [reducedMotion, setReducedMotion] = useState(
    () => localStorage.getItem('musickly_reduced_motion') === 'true'
  )

  const handleShrutiChange = (val) => {
    setShruti(val)
    setDefaultShruti(val)
  }

  const handleReducedMotion = () => {
    const next = !reducedMotion
    setReducedMotion(next)
    localStorage.setItem('musickly_reduced_motion', String(next))
  }

  return (
    <div className="page-content mac-settings-page">
      <div className="mac-settings-window">
        <aside className="mac-settings-sidebar">
          <h2>System Settings</h2>
          <nav className="mac-settings-nav">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon
              return (
                <button
                  key={cat.id}
                  className={`mac-settings-cat ${activeCat === cat.id ? 'active' : ''}`}
                  onClick={() => setActiveCat(cat.id)}
                >
                  <Icon size={17} />
                  <span>{cat.label}</span>
                </button>
              )
            })}
          </nav>
        </aside>

        <section className="mac-settings-panel">
          {activeCat === 'appearance' && (
            <div className="settings-group">
              <h3>Appearance</h3>
              <p className="settings-desc">
                Choose between Light and Dark macOS-inspired Liquid Glass appearance.
              </p>
              <div className="segmented-control">
                <button
                  className={theme === 'light' ? 'seg-btn active' : 'seg-btn'}
                  onClick={() => theme !== 'light' && onToggleTheme()}
                >
                  <Sun size={15} /> Light
                </button>
                <button
                  className={theme === 'dark' ? 'seg-btn active' : 'seg-btn'}
                  onClick={() => theme !== 'dark' && onToggleTheme()}
                >
                  <Moon size={15} /> Dark
                </button>
              </div>
            </div>
          )}

          {activeCat === 'audio' && (
            <div className="settings-group">
              <h3>Audio &amp; Shruti</h3>
              <p className="settings-desc">
                Set your default Sa (tonic) reference for Academy and Games.
              </p>
              <div className="setting-row">
                <span>Default Shruti (Sa)</span>
                <select
                  value={defaultShruti}
                  onChange={(e) => handleShrutiChange(e.target.value)}
                  className="al-select"
                >
                  {Object.keys(SHRUTI_FREQS).map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {activeCat === 'accessibility' && (
            <div className="settings-group">
              <h3>Accessibility</h3>
              <p className="settings-desc">
                Control motion and visual comfort preferences.
              </p>
              <div className="setting-row">
                <span>Reduce Motion</span>
                <button
                  className={`mac-toggle ${reducedMotion ? 'on' : ''}`}
                  onClick={handleReducedMotion}
                  aria-pressed={reducedMotion}
                >
                  <span className="mac-toggle-knob" />
                </button>
              </div>
            </div>
          )}

          {activeCat === 'account' && (
            <div className="settings-group">
              <h3>Account</h3>
              <p className="settings-desc">
                MUSICKLY Local Learner Profile (progress synced with backend SQLite).
              </p>
              <div className="setting-row">
                <span>Profile</span>
                <strong>MUSICKLY Learner</strong>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
