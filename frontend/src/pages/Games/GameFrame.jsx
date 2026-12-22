import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import './GamesCorner.css'

export default function GameFrame({ title, src }) {
  const navigate = useNavigate()

  return (
    <div className="page-content game-frame-page">
      <div className="game-frame-bar">
        <button className="btn-secondary" onClick={() => navigate('/games')}>
          <ChevronLeft size={16} /> Back to Games Corner
        </button>
        <h2>{title}</h2>
      </div>

      <iframe
        src={src}
        title={title}
        className="game-embed-iframe"
        allow="autoplay"
      />
    </div>
  )
}
