import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'

// Full-screen loader with a percentage ring, tied to the 3D assets loading.
// Never holds the page longer than MAX_MS, and is skipped for reduced motion.
const MIN_MS = 1200
const MAX_MS = 6000

export default function Loader() {
  const { progress, active } = useProgress()
  const [shown, setShown] = useState(0)
  const [done, setDone] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [start] = useState(() => performance.now())

  useEffect(() => {
    if (done) return
    let raf
    const tick = () => {
      const elapsed = performance.now() - start
      const timeCap = Math.min(100, (elapsed / MIN_MS) * 100)
      const target = elapsed > MAX_MS ? 100 : Math.min(timeCap, active ? progress : 100)
      setShown((s) => (s + (target - s) * 0.12 > 99.5 ? 100 : s + (target - s) * 0.12))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [progress, active, done, start])

  useEffect(() => {
    if (shown >= 100 && !done) {
      const t = setTimeout(() => setDone(true), 350)
      return () => clearTimeout(t)
    }
  }, [shown, done])

  // Page behind stays out of the tab order while loading
  useEffect(() => {
    const page = document.querySelectorAll('.rin-nav-wrap, main, footer')
    page.forEach((el) => { el.inert = !done })
    document.documentElement.style.overflow = done ? '' : 'hidden'
    return () => {
      page.forEach((el) => { el.inert = false })
      document.documentElement.style.overflow = ''
    }
  }, [done])

  if (done) return null
  const r = 34
  const c = 2 * Math.PI * r
  return (
    <div className={`bw-loader${shown >= 100 ? ' is-out' : ''}`} role="status" aria-label="Loading">
      <svg viewBox="0 0 80 80" width="92" height="92" aria-hidden>
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - shown / 100)} transform="rotate(-90 40 40)" />
        <text x="40" y="44" textAnchor="middle" fill="#fff" fontSize="12" fontFamily="Krona One, sans-serif">
          {Math.round(shown)}%
        </text>
      </svg>
      <p>Rolling the reel…</p>
    </div>
  )
}
