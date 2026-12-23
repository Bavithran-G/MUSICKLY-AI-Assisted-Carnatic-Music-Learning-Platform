import { StickerPile } from './sticker-pile'
import './DockTransitionSplash.css'

const MODULE_SUBTITLES = {
  '/': 'Your personalized XP, stars, streaks & musical profile',
  '/piano': '3D Virtual Sitar Piano with live Carnatic swara mapping',
  '/shruti': 'Speedometer vocal calibration & real-time pitch tuner',
  '/academy': 'Progressive Carnatic saga map, lessons & swara mastery',
  '/vocal': 'Live YIN pitch verification, Raga Lab & Tala Lab',
  '/games': 'Ear training, Raga Detective, Swara Sprint & Tala Arena',
  '/settings': 'Customize appearance & studio preferences',
}

export default function DockTransitionSplash({
  target,
  exiting = false,
  onSettled,
  onSkip,
}) {
  if (!target) return null
  const Icon = target.icon
  const subtitle = MODULE_SUBTITLES[target.path] || 'Preparing your workspace...'

  return (
    <div
      className={`dock-splash-overlay ${exiting ? 'is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      onClick={onSkip}
    >
      <StickerPile
        count={26}
        limit={36}
        size={0.95}
        gravity={0.42}
        bounce={0.26}
        onSettled={onSettled}
      />

      <div className="dock-splash-card">
        {Icon && (
          <div className="dock-splash-icon">
            <Icon size={32} />
          </div>
        )}
        <span className="dock-splash-eyebrow">MUSICKLY STUDIO</span>
        <h1 className="dock-splash-title">Welcome to {target.label}</h1>
        <p className="dock-splash-sub">{subtitle}</p>
      </div>
    </div>
  )
}
