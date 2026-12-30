import { useEffect, useRef, useState } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Post from '../components/Post'
import { useReducedMotion } from '../bw/HeroJourney'
import { CASE_STUDIES, REELS } from './caseStudies'
import './cases.css'

const CALENDLY = 'https://calendly.com/rafeequerahman66/30min'
const FILMS = '/videos/work/'
const STILLS = '/images/work/'

// Per-route title, canonical and og:url (same approach as the legal pages).
function usePageMeta(title, path) {
  useEffect(() => {
    document.title = `${title} | Rin Media`
    window.scrollTo(0, 0)
    const url = `https://www.rinmedia.xyz${path}`
    const canonical = document.querySelector('link[rel="canonical"]')
    const ogUrl = document.querySelector('meta[property="og:url"]')
    canonical?.setAttribute('href', url)
    ogUrl?.setAttribute('content', url)
    return () => {
      document.title = 'Rin Media — Media Production & Creative Agency for Startups & Founders | Bangalore'
      canonical?.setAttribute('href', 'https://www.rinmedia.xyz/')
      ogUrl?.setAttribute('content', 'https://www.rinmedia.xyz/')
    }
  }, [title, path])
}

const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

function PlayIcon() {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.8-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z" /></svg>
}

// Nothing downloads until the visitor presses play; after that the browser's own controls take over.
function Film({ src, poster, title, length, ratio, videoRef, started, onStart }) {
  return (
    <div className={`cs-film${ratio === '4:3' ? ' cs-film--4x3' : ''}`}>
      <video ref={videoRef} src={src} poster={poster} preload="none" playsInline
        controls={started} tabIndex={started ? 0 : -1} aria-label={`${title} film`} />
      {!started && (
        <button type="button" className="cs-film__play" onClick={() => onStart()}>
          <span className="cs-film__disc"><PlayIcon /></span>
          <span className="cs-film__label">Play film<span className="rin-sr">: {title}</span></span>
          <span className="cs-film__time">{length}</span>
        </button>
      )}
    </div>
  )
}

function useFilm() {
  const ref = useRef(null)
  const [started, setStarted] = useState(false)
  const play = (t) => {
    const v = ref.current
    // One film at a time
    document.querySelectorAll('video').forEach((o) => { if (o !== v) o.pause() })
    if (t !== undefined) v.currentTime = t
    setStarted(true)
    v.play().catch(() => {})
    v.focus({ preventScroll: true })
  }
  return { videoRef: ref, started, onStart: play }
}

// ---------- /work

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'event', label: 'Events' },
  { key: 'film', label: 'Films and ads' },
]

function Card({ cs, wide, level: H = 'h2' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const [preview, setPreview] = useState(false) // loaded on the first hover or focus
  const canPreview = cs.film && !reduced

  const start = () => { if (canPreview) { setPreview(true); ref.current?.play().catch(() => {}) } }
  const stop = () => { const v = ref.current; if (v) { v.pause(); v.currentTime = 0 } }

  return (
    <a className={`cs-card${wide ? ' cs-card--wide' : ''}`} href={`/work/${cs.slug}`} style={{ '--accent': cs.accent }}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') start() }} onPointerLeave={stop} onFocus={start} onBlur={stop}>
      <div className="cs-card__media">
        <img src={cs.cover} alt="" loading={wide ? 'eager' : 'lazy'} decoding="async" />
        {preview && <video ref={ref} src={`${FILMS}${cs.slug}-preview.mp4`} autoPlay muted loop playsInline aria-hidden tabIndex={-1} />}
        {cs.film && <span className="cs-card__time"><PlayIcon /><span className="rin-sr">Film, </span>{cs.film.length}</span>}
      </div>
      <div className="cs-card__body">
        <H className="cs-card__title">{cs.title}</H>
        <p className="cs-card__desc">{cs.intro}</p>
        <dl className="cs-facts">
          {cs.client !== cs.title && <div><dt>Client</dt><dd>{cs.client}</dd></div>}
          <div><dt>What we made</dt><dd>{cs.tags.slice(0, 2).join(', ')}</dd></div>
        </dl>
      </div>
    </a>
  )
}

function ReelBlock({ reel }) {
  const film = useFilm()
  return (
    <li className="cs-reel">
      <Film {...film} src={reel.src} poster={`${STILLS}${reel.slug}-cover.jpg`} title={reel.title} length={reel.length} ratio={reel.ratio} />
      <h3 className="cs-reel__title">{reel.title}</h3>
      <p>{reel.text}</p>
    </li>
  )
}

function ClosingCta() {
  return (
    <section className="cs-cta">
      <h2 className="cs-h2">Tell us what you’re launching</h2>
      <p>Book a 30-minute call or email us. We’ll suggest how to cover it and what it would take.</p>
      <div className="cs-cta__row">
        <a className="bw-btn" href={CALENDLY} target="_blank" rel="noreferrer">Book a call</a>
        <a className="cs-mail" href="mailto:rinmedia.xyz@gmail.com" data-native>rinmedia.xyz@gmail.com</a>
      </div>
    </section>
  )
}

export function CaseStudyIndex() {
  usePageMeta('Case studies', '/work')
  const [filter, setFilter] = useState('all')
  const inFilter = (key) => CASE_STUDIES.filter((c) => key === 'all' || c.kind === key)
  const list = inFilter(filter)
  return (
    <div className="cs-root">
      <Navbar home={false} />
      <main className="cs">
        <header className="cs-head">
          <h1 className="cs-title" tabIndex={-1}>Case studies</h1>
          <p className="cs-intro">
            Aftermovies, launch films and ads we’ve made for startups, protocols and tech communities.
            Cards with a running time include the full film.
          </p>
        </header>

        <div className="cs-filter" role="group" aria-label="Filter case studies">
          {FILTERS.map((f) => (
            <button key={f.key} type="button" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
              {f.label} <span>{inFilter(f.key).length}</span>
            </button>
          ))}
        </div>
        <p className="rin-sr" role="status">{`Case studies shown: ${list.length}`}</p>

        {/* An odd count leads with one wide card, so the two-column grid always closes */}
        <ul className="cs-grid">
          {list.map((c, i) => {
            const wide = i === 0 && list.length % 2 === 1
            return <li key={c.slug} className={wide ? 'is-wide' : undefined}><Card cs={c} wide={wide} /></li>
          })}
        </ul>

        <section className="cs-section" aria-labelledby="more-reels">
          <h2 className="cs-h2" id="more-reels">More reels</h2>
          <ul className="cs-reels">{REELS.map((r) => <ReelBlock key={r.slug} reel={r} />)}</ul>
        </section>
        <ClosingCta />
      </main>
      <Footer />
    </div>
  )
}

// ---------- /work/<slug>

// Rows of three; one or two left over lead at a larger size, so no row is left half empty
function Gallery({ photos }) {
  if (!photos?.length) return null
  return (
    <div className={`cs-gallery cs-gallery--${photos.length % 3}`}>
      {photos.map((p) => <img key={p.src} src={p.src} alt={p.alt} loading="lazy" decoding="async" />)}
    </div>
  )
}

function Posts({ ids }) {
  if (!ids?.length) return null
  return <div className="cs-posts">{ids.map((id) => <Post key={id} id={id} />)}</div>
}

function CaseStudy({ cs }) {
  usePageMeta(`${cs.title} case study`, `/work/${cs.slug}`)
  const film = useFilm()
  const stage = useRef(null)
  const reduced = useReducedMotion()
  const next = CASE_STUDIES[(CASE_STUDIES.indexOf(cs) + 1) % CASE_STUDIES.length]
  // Without a film the cover leads the page, so the galleries leave it out
  const photos = (list) => list?.filter((p) => cs.film || p.src !== cs.cover)
  const coverAlt = [...cs.projects ?? [], { photos: cs.gallery }]
    .flatMap((p) => p.photos ?? []).find((p) => p.src === cs.cover)?.alt ?? ''

  const jump = (t) => {
    film.onStart(t)
    stage.current.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <div className="cs-root">
      <Navbar home={false} />
      <main className="cs" style={{ '--accent': cs.accent }}>
        <header className="cs-head cs-head--case">
          <nav aria-label="Breadcrumb" className="cs-crumb"><a href="/work">Case studies</a></nav>
          <h1 className="cs-title" tabIndex={-1}>{cs.title}</h1>
          <div className="cs-head__grid">
            <p className="cs-intro">{cs.intro}</p>
            <dl className="cs-facts">
              <div>
                <dt>Client</dt>
                {cs.logo && <dd className="cs-logo"><img src={cs.logo} alt="" style={{ '--s': cs.logoScale }} /></dd>}
                <dd>{cs.client}</dd>
              </div>
              <div><dt>What we made</dt><dd>{cs.tags.slice(0, 2).join(', ')}</dd></div>
              {cs.where && <div><dt>Where</dt><dd>{cs.where}</dd></div>}
            </dl>
          </div>
        </header>

        <div className="cs-stage" ref={stage}>
          {cs.film
            ? <Film {...film} src={`${FILMS}${cs.slug}.mp4`} poster={`${STILLS}${cs.slug}-${cs.film.ratio ? 'poster' : 'cover'}.jpg`}
                title={cs.title} length={cs.film.length} ratio={cs.film.ratio} />
            : <img className="cs-stage__img" src={cs.cover} alt={coverAlt} />}
        </div>

        {cs.film && (
          <section className="cs-section" aria-labelledby="in-the-film">
            <div className="cs-section__head">
              <h2 className="cs-h2" id="in-the-film">In the film</h2>
              <p>{cs.story}</p>
            </div>
            <ol className="cs-moments">
              {cs.film.moments.map((m, i) => (
                <li key={m.t}>
                  <button type="button" onClick={() => jump(m.t)}>
                    <span className="cs-moments__img">
                      <img src={`${STILLS}${cs.slug}-${i + 1}.jpg`} alt="" loading="lazy" decoding="async" />
                      <span className="cs-moments__play"><PlayIcon /></span>
                    </span>
                    <span className="cs-moments__text">
                      <span className="rin-sr">Play from </span>
                      <span className="cs-moments__time">{clock(m.t)}</span> {m.label}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </section>
        )}

        {cs.film?.more && (
          <section className="cs-section" aria-labelledby="more-films">
            <h2 className="cs-h2" id="more-films">More from the series</h2>
            <ul className="cs-reels">{cs.film.more.map((r) => <ReelBlock key={r.slug} reel={r} />)}</ul>
          </section>
        )}

        {cs.projects?.map((p) => (
          <section className="cs-section" key={p.title}>
            <div className="cs-section__head">
              <h2 className="cs-h2">{p.title}</h2>
              {p.summary && <p>{p.summary}</p>}
            </div>
            <Gallery photos={photos(p.photos)} />
            <Posts ids={p.tweets} />
          </section>
        ))}

        {cs.gallery?.length > 0 && (
          <section className="cs-section">
            <h2 className="cs-h2">From the events</h2>
            <Gallery photos={photos(cs.gallery)} />
          </section>
        )}

        {cs.tweets?.length > 0 && (
          <section className="cs-section">
            <h2 className="cs-h2">What {cs.client} posted</h2>
            <Posts ids={cs.tweets} />
          </section>
        )}

        <section className="cs-section" aria-labelledby="next-case">
          <h2 className="cs-h2" id="next-case">Next case study</h2>
          <Card cs={next} wide level="h3" />
        </section>
        <ClosingCta />
      </main>
      <Footer />
    </div>
  )
}

// Keyed, so moving to the next case study resets the player
export default function CaseStudyPage({ cs }) {
  return <CaseStudy key={cs.slug} cs={cs} />
}
