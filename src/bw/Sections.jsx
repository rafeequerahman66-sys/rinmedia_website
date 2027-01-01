import { memo, useEffect, useRef, useState } from 'react'
import { ROW_ONE, ROW_TWO } from '../components/TrustedBrands'
import { CASE_STUDIES } from '../pages/caseStudies'
import Scene3D from './Scene3D'
import { useReducedMotion } from './HeroJourney'
import PauseButton from '../components/PauseButton'

const CALENDLY = 'https://calendly.com/rafeequerahman66/30min'

// ---------- Our clients: title, then each visual line of logos, slides up from behind a mask
export function Clients() {
  const all = [...ROW_ONE, ...ROW_TWO]
  const rows = [all.slice(0, 11), all.slice(11, 25), all.slice(25)]
  const ref = useRef(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Stagger by the line each logo actually sits on, so wrapping on small screens still reads top-down.
    const stagger = () => {
      const tops = [...new Set([...el.querySelectorAll('.bw-clients__row li')].map((li) => li.offsetTop))].sort((a, b) => a - b)
      el.querySelectorAll('.bw-clients__row li').forEach((li) => {
        li.style.setProperty('--d', `${0.12 + tops.indexOf(li.offsetTop) * 0.09}s`)
      })
    }
    stagger()
    window.addEventListener('resize', stagger)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect() } }, { threshold: 0.2 })
    io.observe(el)
    return () => { io.disconnect(); window.removeEventListener('resize', stagger) }
  }, [])

  return (
    <section id="clients" ref={ref} className={`bw-section bw-clients${shown ? ' is-in' : ''}`}>
      <h2 className="bw-h2 bw-mask"><span>Our Clients</span></h2>
      <div className="bw-clients__rows">
        {rows.map((row, i) => (
          <ul key={i} className="bw-clients__row">
            {row.map((l) => (
              <li key={l.src} className="bw-mask" style={{ '--s': l.s ?? 1 }}>
                <span>
                  <img src={l.dark ? l.src.replace('/brand-logos/', '/brand-logos/on-dark/') : l.src} alt={l.alt} decoding="async" />
                  {l.label && <span>{l.label}</span>}
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  )
}

// ---------- Our signature work: sticky cards that stack as you scroll
const HOME_CASES = ['monad', 'zo-house', 'nova-residency', 'bybit', 'consumer-ai-breakout', 'ai-infra-day']

const REELS = [
  {
    key: 'builder-events',
    client: 'Builder events',
    accent: '#5aa9ff',
    video: '/videos/builder-events-720.mp4',
    desc: 'Hackathons, demo days and community nights in Bangalore, cut into one reel.',
    facts: [['Format', 'Event reel'], ['Covers', 'Hackathons and demo days']],
  },
  {
    key: 'founder-stories',
    client: 'Founder stories',
    accent: '#c58bff',
    video: '/videos/founder-stories-720.mp4',
    desc: 'Founders talking about what they build and why, filmed and edited by us.',
    facts: [['Format', 'Founder interviews'], ['Cut for', 'YouTube, X and LinkedIn']],
  },
]

function Reel({ src, label }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const v = ref.current
    if (!v || reduced) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {})
      else v.pause()
    }, { threshold: 0.35 })
    io.observe(v)
    return () => io.disconnect()
  }, [reduced])
  return (
    <video ref={ref} src={`${src}#t=0.5`} muted loop playsInline preload="metadata"
      controls={reduced} aria-label={label} />
  )
}

function WorkCard({ item, index }) {
  const Inner = (
    <>
      <div className="bw-work__media">
        {item.video ? <Reel src={item.video} label={`${item.client} video`} />
          : <img src={item.cover} alt={item.alt} loading="lazy" decoding="async" />}
      </div>
      <div className="bw-work__body">
        <h3 className="bw-work__client" style={{ color: item.accent }}>{item.client}</h3>
        <p className="bw-work__desc">{item.desc}</p>
        <dl className="bw-work__facts">
          {item.facts.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        {item.href && <span className="bw-work__more">Read the case study</span>}
      </div>
    </>
  )
  return (
    <li className="bw-work__card" style={{ '--i': index, '--accent': item.accent }}>
      {item.href ? <a className="bw-work__link" href={item.href}>{Inner}</a> : <div className="bw-work__link">{Inner}</div>}
    </li>
  )
}

export function SignatureWork() {
  const items = [
    ...HOME_CASES.map((slug) => CASE_STUDIES.find((c) => c.slug === slug)).map((c) => ({
      key: c.slug,
      client: c.title === c.client ? c.client : `${c.title}`,
      accent: c.accent,
      cover: c.cover,
      alt: `${c.title} event photo`,
      desc: c.intro,
      href: `/work/${c.slug}`,
      facts: [
        ['Client', c.client],
        ['What we did', c.tags.slice(0, 2).join(', ')],
      ],
    })),
    ...REELS,
  ]
  return (
    <section id="works" className="bw-section bw-work">
      <h2 className="bw-h2 bw-work__title">Our Signature Work</h2>
      <ol className="bw-work__stack">
        {items.map((it, i) => <WorkCard key={it.key} item={it} index={i} />)}
      </ol>
      <div className="bw-center">
        <a className="bw-btn bw-btn--ghost" href="/work">All case studies</a>
      </div>
    </section>
  )
}

// ---------- Our services: two columns of cards scroll past a pinned title tile
const Icon = ({ children }) => (
  <svg viewBox="2 2 44 44" width="46" height="46" fill="none" stroke="currentColor" strokeWidth="2.3"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>
)
const SERVICES_LEFT = [
  { title: 'Product Explainers', text: 'Videos that make a complex product easy to understand.',
    icon: <Icon><rect x="5" y="6" width="38" height="28" rx="3" /><circle cx="24" cy="17" r="5" /><path d="M15 31c1.5-5 5-7.5 9-7.5s7.5 2.5 9 7.5M17 42h14M24 34v8" /></Icon> },
  { title: 'Launch Films', text: 'A film for launch day that people remember and share.',
    icon: <Icon><path d="M24 4c4 3 6 8 6 13v6h-12v-6c0-5 2-10 6-13z" /><circle cx="24" cy="14" r="2.5" /><path d="M18 20l-4 4v3h4M30 20l4 4v3h-4M8 30l16 6 16-6M8 30v10l16 6 16-6V30M24 36v10" /></Icon> },
  { title: 'Event Content', text: 'Keynotes, hackathons and community moments, captured to live on after the event.',
    icon: <Icon><rect x="8" y="6" width="22" height="16" rx="2" /><path d="M30 11l8-4v14l-8-4M19 22v6M19 28l-9 16M19 28l9 16M19 28v16" /></Icon> },
  { title: 'Video Localization', text: 'Your videos adapted for new languages, markets and audiences.',
    icon: <Icon><path d="M24 44s-13-12-13-23a13 13 0 0 1 26 0c0 11-13 23-13 23z" /><circle cx="24" cy="21" r="5" /><circle cx="24" cy="21" r="9" /></Icon> },
]
const SERVICES_RIGHT = [
  { title: 'Social Video', text: 'Platform-native clips made to hold attention.',
    icon: <Icon><circle cx="24" cy="24" r="19" /><circle cx="24" cy="19" r="6.5" /><path d="M11.5 37.5c2.5-5.5 7-8.5 12.5-8.5s10 3 12.5 8.5" /></Icon> },
  { title: 'Founder Content', text: 'Regular founder videos that build trust in the people behind the product.',
    icon: <Icon><path d="M24 4l6 13 14 1.5-10.5 9.5 3 14L24 35l-12.5 7 3-14L4 18.5 18 17z" /><circle cx="24" cy="21" r="3.5" /><path d="M18 30c1.5-3 3.5-4.5 6-4.5s4.5 1.5 6 4.5" /></Icon> },
  { title: 'Performance Creative', text: 'Ads and short videos made to drive clicks, sign-ups and sales.',
    icon: <Icon><path d="M30 42V34c5-2 9-7 9-14a15 15 0 0 0-30 0c0 3 1 5 2 7l-3 6h5v5c0 2 2 4 4 4h3" /><circle cx="24" cy="19" r="4" /><path d="M24 11v3M24 24v3M16 19h3M29 19h3M18.5 13.5l2 2M27.5 22.5l2 2M18.5 24.5l2-2M27.5 15.5l2-2" /></Icon> },
  { title: 'Embedded Creative Team', text: 'We work as part of your marketing team, not as an outside agency.',
    icon: <Icon><circle cx="24" cy="10" r="4.5" /><circle cx="11" cy="17" r="3.5" /><circle cx="37" cy="17" r="3.5" /><path d="M15 32c1-6 4.5-9 9-9s8 3 9 9M4 32c.5-5 3-7.5 7-7.5 2 0 3.5.6 4.6 1.7M44 32c-.5-5-3-7.5-7-7.5-2 0-3.5.6-4.6 1.7M10 44l4-10M38 44l-4-10M18 44l2-8M30 44l-2-8" /></Icon> },
]

// Glossy blue ribbons for the title tile, drawn once on a canvas (slow drift if motion is allowed)
function SwirlArt() {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const c = ref.current
    const ctx = c.getContext('2d')
    const S = c.width
    let raf, visible = true
    // Stacked silk ribbons: each band is shaded by its slope, so the folds catch the light
    const draw = (t) => {
      ctx.fillStyle = '#040a02'
      ctx.fillRect(0, 0, S, S)
      const bands = 30
      const segs = 70
      const curve = (i, x, ph) => {
        const u = x / S
        const amp = S * (0.05 + 0.16 * u * u)
        return S * (-0.25 + i * 0.05) + u * S * 0.55 + amp * Math.sin(u * 7 + i * 0.32 + ph)
      }
      const ph = t * 0.0005
      for (let i = 0; i < bands; i++) {
        for (let j = 0; j < segs; j++) {
          const x0 = (j / segs) * S, x1 = ((j + 1) / segs) * S
          const a0 = curve(i, x0, ph), a1 = curve(i, x1, ph)
          const b0 = curve(i + 1, x0, ph), b1 = curve(i + 1, x1, ph)
          const slope = (a1 - a0) / (x1 - x0)
          const light = Math.max(0, Math.min(1, 0.5 - slope * 0.9))
          const edge = Math.pow(light, 3)
          const r = Math.round(12 + 95 * light + 70 * edge), g = Math.round(28 + 150 * light + 70 * edge), bl = Math.round(6 + 55 * light + 60 * edge)
          ctx.fillStyle = `rgb(${r},${g},${bl})`
          ctx.beginPath()
          ctx.moveTo(x0, a0); ctx.lineTo(x1, a1); ctx.lineTo(x1, b1); ctx.lineTo(x0, b0)
          ctx.closePath()
          ctx.fill()
        }
        // dark crease between bands
        ctx.strokeStyle = 'rgba(2,6,0,0.55)'
        ctx.lineWidth = S * 0.006
        ctx.beginPath()
        for (let j = 0; j <= segs; j++) {
          const x = (j / segs) * S
          j ? ctx.lineTo(x, curve(i, x, ph)) : ctx.moveTo(x, curve(i, x, ph))
        }
        ctx.stroke()
      }
      const v = ctx.createLinearGradient(0, 0, S, S)
      v.addColorStop(0, 'rgba(2,6,0,0.85)')
      v.addColorStop(0.45, 'rgba(2,6,0,0.1)')
      v.addColorStop(1, 'rgba(2,6,0,0)')
      ctx.fillStyle = v
      ctx.fillRect(0, 0, S, S)
    }
    const loop = (t) => { if (visible) draw(t); raf = requestAnimationFrame(loop) }
    draw(0)
    if (reduced) return
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(c)
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [reduced])
  return <canvas ref={ref} width="560" height="560" className="bw-svc__art" aria-hidden />
}

function ServiceCard({ s }) {
  return (
    <li className="bw-svc__card">
      {s.icon}
      <h3>{s.title}</h3>
      <p>{s.text}</p>
    </li>
  )
}

export function Services() {
  return (
    <section id="capabilities" className="bw-section bw-svc" aria-labelledby="svc-title">
      <div className="bw-svc__grid">
        <ul className="bw-svc__col">{SERVICES_LEFT.map((s) => <ServiceCard key={s.title} s={s} />)}</ul>
        <div className="bw-svc__mid">
          <div className="bw-svc__title">
            <SwirlArt />
            <h2 id="svc-title">Our<br />Services</h2>
          </div>
        </div>
        <ul className="bw-svc__col">{SERVICES_RIGHT.map((s) => <ServiceCard key={s.title} s={s} />)}</ul>
      </div>
    </section>
  )
}

// ---------- How we work (study, strategy, content, distribution), then the subscription it runs on
const STEPS = [
  { title: 'We study your company', text: 'We start with your product, your audience and your market, so we understand what you do before we suggest anything.' },
  { title: 'We build the strategy', text: 'You get a marketing strategy and content ideas made for your company: what to say, who to say it to and where.' },
  { title: 'We make the content', text: 'Launch films, product explainers, founder videos and event content, all filmed and edited by our team.' },
  { title: 'We help you distribute it', text: 'We shape each piece for the platforms your audience uses, so it keeps reaching people after launch day.' },
]
const INCLUDED = [
  { title: 'Ideas, not just edits', text: 'You don’t need to arrive with a brief. We bring content ideas based on what we learn about your company.' },
  { title: 'We know the tech world', text: 'We work with startups, VCs and tech communities, so you spend less time explaining your product and your audience.' },
  { title: 'One team, start to finish', text: 'The people who plan your strategy also film and edit your content, so nothing gets lost in handover.' },
]

export function Subscription() {
  return (
    <section id="how" className="bw-section bw-sub">
      <h2 className="bw-h2">How we work</h2>
      <p className="bw-lead">
        We work with tech startups, VCs, tech communities and tech companies. We get to know your
        company or product first, then plan, make and distribute the content it needs.
      </p>
      <ol className="bw-sub__steps">
        {STEPS.map((s, i) => (
          <li key={s.title} className="bw-card">
            <span className="bw-sub__n">Step {i + 1}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
      <div id="subscription" className="bw-sub__incl">
        <div>
          <h3 className="bw-h3">One monthly subscription</h3>
          <p>
            One monthly fee covers strategy, content ideas, filming, editing and motion graphics.
            Send requests whenever you need them, and we work through them in order. Pricing
            depends on how much you need each month, so we agree it on a call.
          </p>
          <a className="bw-btn" href={CALENDLY} target="_blank" rel="noreferrer">Ask about pricing</a>
        </div>
        <ul>
          {INCLUDED.map((b) => (
            <li key={b.title} className="bw-card">
              <h4>{b.title}</h4>
              <p>{b.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// ---------- Numbers
const STATS = [
  ['100+', 'Events captured'],
  ['50+', 'Brands served'],
  ['1M+', 'Views generated'],
  ['1000+', 'Stories told'],
]
// Counts up from 0 once the row scrolls into view; '1M+' runs through thousands (…850K+) first
function CountUp({ value, run, delay }) {
  const [, num, suffix] = value.match(/^(\d+)(.*)$/)
  const millions = suffix.startsWith('M')
  const target = Number(num) * (millions ? 1000 : 1)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!run) return
    let raf
    const dur = 1800
    const start = performance.now() + delay
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / dur))
      setN(Math.round(target * (1 - Math.pow(2, -10 * t))))
      if (t < 1) raf = requestAnimationFrame(tick)
      else setN(target)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, target, delay])
  return (
    <dd aria-label={value}>
      <span aria-hidden>{millions && n < target ? `${n}K+` : `${millions ? num : n}${suffix}`}</span>
    </dd>
  )
}

export function Stats() {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const [run, setRun] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setRun(true); io.disconnect() }
    }, { threshold: 0.4 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <section id="stats" className="bw-section bw-stats" ref={ref}>
      <dl>
        {STATS.map(([v, l], i) => (
          <div key={l}>
            {reduced ? <dd>{v}</dd> : <CountUp value={v} run={run} delay={i * 120} />}
            <dt>{l}</dt>
          </div>
        ))}
      </dl>
    </section>
  )
}

// ---------- Closing scene: the showreel wall behind the call to action
const Social = {
  x: <path d="M16.5 12.4 24 4h-2.3l-6.1 6.9L10.8 4H4l7.9 11.2L4 24h2.3l6.5-7.3 5.1 7.3H24zM7.1 5.7h2.9l10 14.7h-2.9z" />,
  ig: <><rect x="4" y="4" width="20" height="20" rx="6" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="14" cy="14" r="4.6" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="19.8" cy="8.3" r="1.3" /></>,
  in: <><rect x="5" y="11" width="3.6" height="11" /><circle cx="6.8" cy="7.3" r="2.1" /><path d="M11 11h3.4v1.6c.6-1 1.8-1.9 3.6-1.9 3 0 4 1.9 4 5V22h-3.6v-5.6c0-1.5-.5-2.5-1.8-2.5-1.3 0-2 .9-2 2.5V22H11z" /></>,
}

function FinalCtaImpl() {
  const ref = useRef(null)
  const progressRef = useRef(0.5)
  const reduced = useReducedMotion()
  const [inView, setInView] = useState(false)
  const [reelPaused, setReelPaused] = useState(false)
  useEffect(() => {
    const el = ref.current
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '200px' })
    io.observe(el)
    const onScroll = () => {
      const r = el.getBoundingClientRect()
      progressRef.current = Math.min(1, Math.max(0, 1 - r.top / window.innerHeight))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll) }
  }, [])
  return (
    <section id="contact" ref={ref} className="bw-cta">
      {inView ? <Scene3D progressRef={progressRef} variant="cta" active playing={!reduced && !reelPaused} /> : <div className="bw-scene-fallback bw-scene-fallback--cta" aria-hidden />}
      <div className="bw-cta__copy">
        <h2>Ready for your next launch?</h2>
        <p>Let’s make videos that people actually watch.</p>
        <a className="bw-btn" href={CALENDLY} target="_blank" rel="noreferrer">Book an intro call</a>
      </div>
      {!reduced && (
        <div className="bw-reel-pause"><PauseButton paused={reelPaused} onToggle={() => setReelPaused(v => !v)} what="showreel" /></div>
      )}
      <div className="bw-cta__bar">
        <a href="mailto:rinmedia.xyz@gmail.com">rinmedia.xyz@gmail.com</a>
        <a className="bw-pill" href="/work">Case studies <span aria-hidden>↗</span></a>
        <ul className="bw-cta__social">
          <li><a href="https://x.com/rinmedia_xyz" target="_blank" rel="noreferrer" aria-label="Rin Media on X"><svg viewBox="0 0 28 28" width="18" height="18" fill="currentColor" aria-hidden>{Social.x}</svg></a></li>
          <li><a href="https://www.instagram.com/rinmedia_xyz/" target="_blank" rel="noreferrer" aria-label="Rin Media on Instagram"><svg viewBox="0 0 28 28" width="18" height="18" fill="currentColor" aria-hidden>{Social.ig}</svg></a></li>
          <li><a href="https://www.linkedin.com/company/rin-media" target="_blank" rel="noreferrer" aria-label="Rin Media on LinkedIn"><svg viewBox="0 0 28 28" width="18" height="18" fill="currentColor" aria-hidden>{Social.in}</svg></a></li>
        </ul>
      </div>
    </section>
  )
}
export const FinalCta = memo(FinalCtaImpl)
