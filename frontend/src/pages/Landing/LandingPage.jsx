import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, Loader2, Music2 } from 'lucide-react'
import { signInUser, signUpUser } from '../../services/api'
import { StickerPile } from '../../components/ui/sticker-pile'
import './LandingPage.css'

const FLOATING_GLYPHS = [
  { id: 'g1', text: '𝄞', top: '12%', left: '8%', size: 58, fx: 0.21, fy: 0.27, phase: 0.2 },
  { id: 'g2', text: '♫', top: '20%', left: '42%', size: 46, fx: 0.26, fy: 0.19, phase: 1.5 },
  { id: 'g3', text: 'ஸ', top: '68%', left: '12%', size: 44, fx: 0.18, fy: 0.29, phase: 2.8 },
  { id: 'g4', text: '♪', top: '76%', left: '44%', size: 48, fx: 0.24, fy: 0.22, phase: 4.1 },
  { id: 'g5', text: 'ரி', top: '14%', left: '86%', size: 42, fx: 0.22, fy: 0.25, phase: 0.9 },
  { id: 'g6', text: '𝄢', top: '78%', left: '88%', size: 52, fx: 0.19, fy: 0.24, phase: 3.4 },
  { id: 'g7', text: 'ப', top: '46%', left: '26%', size: 40, fx: 0.25, fy: 0.21, phase: 5.0 },
]

export default function LandingPage({ onAuthSuccess }) {
  const [authMode, setAuthMode] = useState('signin') // 'signin' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [exiting, setExiting] = useState(false)

  const glyphRefs = useRef([])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let rafId = null
    const start = performance.now()
    const tick = (now) => {
      const t = (now - start) * 0.001
      FLOATING_GLYPHS.forEach((g, idx) => {
        const el = glyphRefs.current[idx]
        if (!el) return
        const x = Math.sin(t * g.fx + g.phase) * 18
        const y = Math.cos(t * g.fy + g.phase * 1.2) * 16
        const rz = Math.sin(t * 0.15 + g.phase) * 8
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rz.toFixed(1)}deg)`
      })
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  const switchMode = (nextMode) => {
    setAuthMode(nextMode)
    setError('')
    setSuccessMsg('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')

    const trimmedEmail = email.trim()
    if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (authMode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      const res =
        authMode === 'signup'
          ? await signUpUser(trimmedEmail, password)
          : await signInUser(trimmedEmail, password)

      setSuccessMsg('Welcome to MUSICKLY! Entering studio...')
      setExiting(true)
      setTimeout(() => {
        onAuthSuccess(res)
      }, 280)
    } catch (err) {
      setError(err.message || 'Authentication failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`landing-shell ${exiting ? 'is-exiting' : ''}`}>
      {/* Light-theme StickerPile background with slowed motion (only on Landing/Login) */}
      <StickerPile
        count={24}
        limit={32}
        size={0.9}
        gravity={0.4}
        bounce={0.22}
      />

      {/* Subtle Autonomous Red Floating Musical Symbols (no circular wrappers) */}
      <div className="landing-bg-symbols" aria-hidden="true">
        {FLOATING_GLYPHS.map((g, i) => (
          <span
            key={g.id}
            ref={(el) => {
              glyphRefs.current[i] = el
            }}
            className="landing-glyph"
            style={{ top: g.top, left: g.left, fontSize: `${g.size}px` }}
          >
            {g.text}
          </span>
        ))}
      </div>

      <div className="landing-split">
        {/* LEFT PANEL (54%): Branding */}
        <section className="landing-left">
          <div className="landing-brand-row">
            <div className="landing-brand-icon">
              <Music2 size={26} />
            </div>
            <span className="landing-brand-name">MUSICKLY</span>
          </div>

          <span className="landing-eyebrow">YOUR MUSICAL JOURNEY STARTS HERE</span>
          <h1>
            Discover Your Voice.
            <br />
            Master Every Swara.
          </h1>
          <p className="landing-lead">
            Discover your voice, master your swaras, and experience the beauty of
            Carnatic music.
          </p>

          <div className="landing-swara-motif" aria-hidden="true">
            <span>Sa</span>
            <span>Ri</span>
            <span>Ga</span>
            <span>Ma</span>
            <span>Pa</span>
            <span>Dha</span>
            <span>Ni</span>
          </div>
        </section>

        {/* RIGHT PANEL (46%): Authentication */}
        <section className="landing-right">
          <div className="auth-glass-card">
            <div className="auth-card-head">
              <h2>Welcome to MUSICKLY</h2>
              <p>
                {authMode === 'signin'
                  ? 'Sign in to continue your Carnatic journey.'
                  : 'Create your learner account to begin.'}
              </p>
            </div>

            <div className="auth-mode-switch" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={authMode === 'signin'}
                className={authMode === 'signin' ? 'auth-tab active' : 'auth-tab'}
                onClick={() => switchMode('signin')}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authMode === 'signup'}
                className={authMode === 'signup' ? 'auth-tab active' : 'auth-tab'}
                onClick={() => switchMode('signup')}
              >
                Sign Up
              </button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <label className="auth-field">
                <span>Email</span>
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>

              <label className="auth-field">
                <span>Password</span>
                <div className="auth-pw-wrap">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </label>

              {authMode === 'signup' && (
                <label className="auth-field">
                  <span>Confirm Password</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </label>
              )}

              {error && <div className="auth-alert error">{error}</div>}
              {successMsg && <div className="auth-alert success">{successMsg}</div>}

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading && <Loader2 size={16} className="spin" />}
                <span>{authMode === 'signin' ? 'Sign In' : 'Create Account'}</span>
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  )
}
