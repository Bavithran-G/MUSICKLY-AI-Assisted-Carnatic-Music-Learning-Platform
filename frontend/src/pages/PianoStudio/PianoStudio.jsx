import './PianoStudio.css'

export default function PianoStudio() {
  return (
    <div className="page-content piano-studio-page">
      <div className="piano-studio-header">
        <span className="eyebrow">INTERACTIVE 3D INSTRUMENT</span>
        <h1>Piano Studio</h1>
        <p className="piano-studio-subtitle">
          Click, drag, touch, or use your keyboard to play. Select your{' '}
          <strong>Sa</strong> tonic and explore Carnatic swaras.
        </p>
      </div>

      <iframe
        src="/virtual-sitar-piano/index.html"
        title="3D Virtual Sitar Piano"
        className="piano-iframe"
        allow="autoplay"
      />
    </div>
  )
}
