import { useNavigate } from 'react-router-dom'
import { AudioWaveform, Compass, Drum, Grid3X3, Play, Search, Zap } from 'lucide-react'
import './GamesCorner.css'

const GAMES = [
  {
    id: 'sour-note',
    title: 'Sour Note Detection',
    description:
      'Train your ear to spot the out-of-raga swara in Carnatic phrases and correct it on the 3D Virtual Sitar Piano.',
    route: '/games/sour-note',
    icon: AudioWaveform,
    badge: 'Ear Training',
  },
  {
    id: 'shruti-zip',
    title: 'Shruti Zip',
    description:
      'Solve 4×4 Carnatic swara puzzles with live shruti selection, raga previews, undo/reset controls, and audio playback.',
    route: '/games/shruti-zip',
    icon: Grid3X3,
    badge: 'Swara Puzzle',
  },
  {
    id: 'swara-lokam',
    title: 'Swara Lokam',
    description:
      'Embark on a 7-world Carnatic adventure featuring 49 magical raga door puzzles.',
    route: '/games/swara-lokam',
    icon: Compass,
    badge: '7-World Adventure',
  },
  {
    id: 'raga-detective',
    title: 'Raga Detective',
    description:
      'Listen to melodic phrases played live on the 3D Virtual Piano and identify the raga from four choices.',
    route: '/games/raga-detective',
    icon: Search,
    badge: 'Raga Ear Training',
  },
  {
    id: 'swara-sprint',
    title: 'Swara Sprint',
    description:
      'See the Swara. Hit the Key. Beat the Clock! Fast-paced piano pitch-recognition arcade.',
    route: '/games/swara-sprint',
    icon: Zap,
    badge: 'Speed Arcade',
  },
  {
    id: 'tala-quiz-arena',
    title: 'Tala Quiz Arena',
    description:
      'Challenge your Tala knowledge, identify rhythmic patterns and prove your timing skills!',
    route: '/games/tala-quiz-arena',
    icon: Drum,
    badge: 'Rhythm Arena',
  },
]

export default function GamesCorner() {
  const navigate = useNavigate()

  return (
    <div className="page-content games-corner-page">
      <div className="games-corner-header">
        <span className="eyebrow">CARNATIC MUSIC GAMES</span>
        <h1>Games Corner</h1>
        <p>
          Sharpen your shruti, swara, and raga intuition through three interactive
          musical experiences.
        </p>
      </div>

      <div className="games-grid">
        {GAMES.map((game) => {
          const Icon = game.icon
          return (
            <div className="game-hub-card" key={game.id}>
              <div className="game-hub-top">
                <div className="game-hub-icon">
                  <Icon size={28} />
                </div>
                <span className="badge">{game.badge}</span>
              </div>

              <h2>{game.title}</h2>
              <p>{game.description}</p>

              <button
                className="btn-primary game-play-btn"
                onClick={() => navigate(game.route)}
              >
                <Play size={16} /> Play Now
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
