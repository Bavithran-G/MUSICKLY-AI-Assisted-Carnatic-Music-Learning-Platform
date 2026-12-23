import './ShrutiCheck.css'

export default function ShrutiCheck() {
  return (
    <div className="page-content shruti-embed-page">
      <iframe
        src="/shruthi-checker/index.html"
        title="Shruthi Checker"
        className="shruti-embed-iframe"
        allow="microphone *; autoplay *"
      />
    </div>
  )
}
