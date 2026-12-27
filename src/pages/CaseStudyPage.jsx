import { useEffect } from 'react'
import Footer from '../components/Footer'
import Post from '../components/Post'
import { CASE_STUDIES } from './caseStudies'

const CALENDLY = 'https://calendly.com/rafeequerahman66/30min'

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

function TopBar({ back }) {
  return (
    <header className="rin-legal__nav">
      <a className="rin-legal__brand" href="/" aria-label="Rin Media, home">
        <span className="rin-legal__dot" />
        <span>Rin Media</span>
      </a>
      <a className="rin-legal__back" href={back.href}>{back.label}</a>
    </header>
  )
}

function LogoTile({ cs, size = 'lg' }) {
  return (
    <div className={`rin-case__logo rin-case__logo--${size}`}>
      <img src={cs.logo} alt="" style={cs.logoScale ? { '--s': cs.logoScale } : undefined} />
    </div>
  )
}

function Gallery({ photos }) {
  if (!photos?.length) return null
  return (
    // 1 photo: wide; multiples of 3: 3 columns with the first one large; even counts: 2 columns
    <div className={`rin-case__gallery rin-case__gallery--${photos.length === 1 ? 1 : photos.length % 3 === 0 ? 3 : photos.length % 2 === 0 ? 2 : 'grid'}`}>
      {photos.map((p) => (
        <figure className="rin-case__photo" key={p.src}>
          <img src={p.src} alt={p.alt} loading="lazy" decoding="async" />
        </figure>
      ))}
    </div>
  )
}

function Tweets({ ids, title }) {
  if (!ids?.length) return null
  return (
    <div className="rin-case__block">
      <h3 className="rin-case__h3">{title}</h3>
      <div className="rin-case__tweets">
        {ids.map((id) => (
          <div className="rin-case__tweet" key={id}><Post id={id} /></div>
        ))}
      </div>
    </div>
  )
}

function Stats({ stats }) {
  if (!stats?.length) return null
  return (
    <div className="rin-case__block">
      <h3 className="rin-case__h3">Impact</h3>
      <dl className="rin-case__stats">
        {stats.map((s) => (
          <div className="rin-case__stat" key={s.label}>
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

// Objective / approach / video / stats appear only when the data has them.
function Story({ item }) {
  return (
    <>
      {item.objective && (
        <div className="rin-case__block">
          <h3 className="rin-case__h3">Objective</h3>
          <p className="rin-case__p">{item.objective}</p>
        </div>
      )}
      {item.approach?.length > 0 && (
        <div className="rin-case__block">
          <h3 className="rin-case__h3">Our approach</h3>
          <ul className="rin-case__list">
            {item.approach.map((a) => <li key={a}>{a}</li>)}
          </ul>
        </div>
      )}
      {item.video && (
        <div className="rin-case__video">
          <iframe src={item.video} title={`${item.title} video`} loading="lazy" allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
        </div>
      )}
      <Stats stats={item.stats} />
    </>
  )
}

function ClosingCta() {
  return (
    <section className="rin-case__cta">
      <h2 className="rin-h2">Tell us what you’re launching</h2>
      <p className="rin-body">Book a 30-minute call or email us. We’ll suggest how to cover it and what it would take.</p>
      <div className="rin-case__cta-row">
        <a className="rin-btn rin-btn--lime" href={CALENDLY} target="_blank" rel="noreferrer">Book a call</a>
        <a className="rin-btn rin-btn--outline" href="mailto:rinmedia.xyz@gmail.com" data-native>rinmedia.xyz@gmail.com</a>
      </div>
    </section>
  )
}

export function CaseStudyIndex() {
  usePageMeta('Case studies', '/work')
  return (
    <div className="rin-case-root">
      <TopBar back={{ href: '/', label: 'Back to site' }} />
      <main className="rin-case">
        <header className="rin-case__index-head">
          <h1 className="rin-case__title">Case studies</h1>
          <p className="rin-case__intro">
            Hackathons, demo days, launches and founder sessions we’ve covered for startups,
            protocols and tech communities.
          </p>
        </header>
        <ul className="rin-case__cards">
          {CASE_STUDIES.map((cs) => (
            <li key={cs.slug}>
              <a className="rin-case__card" href={`/work/${cs.slug}`}>
                <span className="rin-case__card-img">
                  <img src={cs.cover} alt="" loading="lazy" decoding="async" />
                </span>
                <span className="rin-case__card-body">
                  <LogoTile cs={cs} size="sm" />
                  <span>
                    <span className="rin-case__card-title">{cs.title}</span>
                    <span className="rin-case__card-client">{cs.client}</span>
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <ClosingCta />
      </main>
      <Footer />
    </div>
  )
}

export default function CaseStudyPage({ cs }) {
  usePageMeta(`${cs.title} case study`, `/work/${cs.slug}`)
  const i = CASE_STUDIES.indexOf(cs)
  const next = CASE_STUDIES[(i + 1) % CASE_STUDIES.length]
  const many = cs.projects.length > 1

  return (
    <div className="rin-case-root">
      <TopBar back={{ href: '/work', label: 'All case studies' }} />
      <main className="rin-case">
        <nav className="rin-legal__crumb" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden>/</span>
          <a href="/work">Case studies</a><span aria-hidden>/</span>
          <span className="rin-legal__crumb-current">{cs.title}</span>
        </nav>

        <header className="rin-case__hero">
          <LogoTile cs={cs} />
          <div>
            <h1 className="rin-case__title">{cs.title}</h1>
            {cs.client !== cs.title && <p className="rin-case__client">{cs.client}</p>}
            <p className="rin-case__intro">{cs.intro}</p>
            <ul className="rin-case__tags">
              {cs.tags.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </header>

        <Story item={cs} />

        {cs.projects.map((p, n) => (
          <section className="rin-case__project" key={p.title} aria-labelledby={`p-${n}`}>
            {many && <p className="rin-case__divider"><span>Project {n + 1}</span></p>}
            <h2 className="rin-case__h2" id={`p-${n}`}>{p.title}</h2>
            {p.summary && <p className="rin-case__p">{p.summary}</p>}
            <Story item={p} />
            <Gallery photos={p.photos} />
            <Tweets ids={p.tweets} title="What they posted" />
          </section>
        ))}

        {cs.gallery?.length > 0 && (
          <section className="rin-case__project" aria-labelledby="from-the-events">
            <h2 className="rin-case__h2" id="from-the-events">From the events</h2>
            <Gallery photos={cs.gallery} />
          </section>
        )}

        {cs.tweets?.length > 0 && (
          <section className="rin-case__project">
            <Tweets ids={cs.tweets} title={`What ${cs.client} posted`} />
          </section>
        )}

        <a className="rin-case__next" href={`/work/${next.slug}`}>
          <span className="rin-case__next-label">Next case study</span>
          <span className="rin-case__next-title">{next.title}</span>
        </a>

        <ClosingCta />
      </main>
      <Footer />
    </div>
  )
}
