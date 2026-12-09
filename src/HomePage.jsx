import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import SectionTestimonials from './sections/SectionTestimonials'
import Loader from './bw/Loader'
import HeroJourney from './bw/HeroJourney'
import { Clients, SignatureWork, Services, Subscription, Stats, FinalCta } from './bw/Sections'

export default function HomePage() {
  const lenisRef = useRef(null)

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    document.title = 'Rin Media — Media Production & Creative Agency for Startups & Founders | Bangalore'

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = reduced ? null : new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 0.9,
      smoothWheel: true,
    })
    lenisRef.current = lenis

    const hash = window.location.hash
    if (hash) {
      requestAnimationFrame(() => {
        const el = document.getElementById(hash.slice(1))
        if (el) lenis ? lenis.scrollTo(el, { offset: -80 }) : el.scrollIntoView()
      })
    } else {
      window.scrollTo(0, 0)
    }

    let raf
    const tick = (t) => {
      lenis?.raf(t)
      raf = requestAnimationFrame(tick)
    }
    if (lenis) raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      lenis?.destroy()
    }
  }, [])

  return (
    <div className="bw-page">
      <Loader />
      <Navbar lenisRef={lenisRef} />
      <main>
        <HeroJourney />
        <Clients />
        <SignatureWork />
        <Services />
        <Subscription />
        <SectionTestimonials />
        <Stats />
        <FinalCta />
      </main>
      <Footer />
    </div>
  )
}
