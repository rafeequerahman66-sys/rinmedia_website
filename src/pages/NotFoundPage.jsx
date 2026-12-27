import { useEffect } from 'react'
import Footer from '../components/Footer'

export default function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page not found | Rin Media'
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="rin-case-root">
      <header className="rin-legal__nav">
        <a className="rin-legal__brand" href="/" aria-label="Rin Media, home">
          <span className="rin-legal__dot" />
          <span>Rin Media</span>
        </a>
        <a className="rin-legal__back" href="/">Back to site</a>
      </header>
      <main className="rin-case">
        <header className="rin-case__index-head">
          <h1 className="rin-case__title">Page not found</h1>
          <p className="rin-case__intro">
            This page doesn’t exist or has moved. Check the address, or pick up from one of these.
          </p>
          <div className="rin-case__cta-row" style={{ marginTop: '2rem', justifyContent: 'flex-start' }}>
            <a className="rin-btn rin-btn--lime" href="/">Go to homepage</a>
            <a className="rin-btn rin-btn--outline" href="/work">See case studies</a>
          </div>
        </header>
      </main>
      <Footer />
    </div>
  )
}
