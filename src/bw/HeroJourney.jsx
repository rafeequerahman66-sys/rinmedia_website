import { useEffect, useRef, useState } from 'react'
import Scene3D from './Scene3D'
import PauseButton from '../components/PauseButton'

// Scroll-driven 3D opening. The section is tall; its stage sticks to the
// viewport while scroll progress (0..1) flies the camera down the corridor
// and swaps the headlines below.
const STAGES = [
  // y: where the block's centre sits, as a share of the viewport height (from the reference)
  { from: -1, to: 0.13, small: 'Great startups deserve', big: 'Better storytelling.', h1: true, y: 46, xl: true },
  { from: 0.17, to: 0.27, small: 'Stories that', big: 'People actually watch.', y: 55 },
  { from: 0.33, to: 0.41, small: 'We film, edit and', big: 'Put it out there.', y: 58 },
  { from: 0.45, to: 0.62, small: 'We are', big: 'Rin Media', brand: true,
    sub: 'A media house for startups, founders and tech communities.' },
]

const fade = (p, from, to) => {
  const edge = 0.025
  if (p < from - edge || p > to + edge) return 0
  if (p < from) return (p - (from - edge)) / edge
  if (p > to) return 1 - (p - to) / edge
  return 1
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

export default function HeroJourney() {
  const reduced = useReducedMotion()
  const sectionRef = useRef(null)
  const progressRef = useRef(reduced ? 0.58 : 0)
  const [p, setP] = useState(progressRef.current)
  const [inView, setInView] = useState(true)
  const [reelPaused, setReelPaused] = useState(false)

  useEffect(() => {
    if (reduced) { progressRef.current = 0.58; setP(0.58); return }
    let raf
    const tick = () => {
      const el = sectionRef.current
      if (el) {
        const r = el.getBoundingClientRect()
        const total = r.height - window.innerHeight
        const next = Math.min(1, Math.max(0, -r.top / total))
        if (Math.abs(next - progressRef.current) > 0.0005) {
          progressRef.current = next
          setP(next)
        }
        setInView(r.bottom > 0)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reduced])

  const madeIn = fade(p, 0.64, 1.1)

  return (
    <section id="hero" ref={sectionRef} className={`bw-journey${reduced ? ' bw-journey--static' : ''}`}>
      <div className="bw-journey__stage">
        <Scene3D progressRef={progressRef} variant="hero" active={inView} playing={inView && !reduced && !reelPaused} />

        <div className="bw-journey__copy">
          {reduced ? (
            <div className="bw-headline">
              <h1 className="bw-headline__wrap">
                <span className="bw-headline__small">Great startups deserve</span>
                <span className="bw-headline__big">Better storytelling.</span>
              </h1>
              <p className="bw-headline__sub">We are Rin Media, a media house for startups, founders and tech communities.</p>
            </div>
          ) : STAGES.map((s) => {
            const o = fade(p, s.from, s.to)
            const Tag = s.h1 ? 'h1' : 'p'
            return (
              <div key={s.big} className={`bw-headline${s.brand ? ' bw-headline--low' : ''}${s.xl ? ' bw-headline--xl' : ''}`}
                style={{ opacity: o, '--y': s.y ? `${s.y}%` : undefined }} aria-hidden={o < 0.5 || undefined}>
                <Tag className="bw-headline__wrap">
                  <span className="bw-headline__small">{s.small}</span>
                  <span className={`bw-headline__big${s.brand ? ' bw-headline__big--brand' : ''}`}>
                    {s.big}{s.brand && <sup>®</sup>}
                  </span>
                </Tag>
                {s.sub && <p className="bw-headline__sub">{s.sub}</p>}
              </div>
            )
          })}
        </div>

        {!reduced && (
          <div className="bw-scroll-hint" style={{ opacity: 1 - Math.min(1, p / 0.06) }} aria-hidden>
            <span>Scroll down</span>
            <i />
          </div>
        )}

        {!reduced && p > 0.45 && (
          <div className="bw-reel-pause"><PauseButton paused={reelPaused} onToggle={() => setReelPaused(v => !v)} what="showreel" /></div>
        )}

        <p className="bw-madein" style={{ opacity: reduced ? 1 : madeIn }}>Made with love in Bangalore</p>
        <p className="bw-sr">The screens read: We help you launch louder. We help you explain clearly. We help you sell better.</p>

      </div>
    </section>
  )
}
