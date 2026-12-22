import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import App from './App.jsx'
import './styles.css'
import './system.css'
// the public pages bring their own styles, after these, so theirs win where names meet
import './site/court.css'

// A tab left open while a new version went live asks for pages that are no longer there: load
// the new version. Once a minute at most, or a browser that can't fetch them would go round forever.
window.addEventListener('vite:preloadError', e => {
  if (Date.now() - sessionStorage.getItem('stridian.reloaded') < 60000) return
  sessionStorage.setItem('stridian.reloaded', Date.now())
  e.preventDefault()
  window.location.reload()
})

// a page that breaks says so, instead of leaving the window empty
class Guard extends Component {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  render() {
    if (!this.state.broken) return this.props.children
    return (
      <main>
        <div className="banner bad" role="alert" style={{ marginTop: 24 }}>
          Something went wrong on this page.{' '}
          <button className="linkbtn" onClick={() => window.location.reload()}>Load it again</button>
        </div>
      </main>
    )
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Guard><App /></Guard>
    {/* Vercel Web Analytics: anonymous page views, no cookies */}
    {__ON_VERCEL__ && <Analytics />}
  </StrictMode>
)
