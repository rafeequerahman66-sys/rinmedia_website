const STEPS = [
  {
    title: 'Subscribe',
    caption: 'Pay one monthly fee, then send us as many requests as you like. No quote per project.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 5v14M5 12h14" />
      </svg>
    ),
  },
  {
    title: 'We shoot and edit',
    caption: 'We pick up each request in order and send you a first cut within a few days.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="3" y="6" width="14" height="12" rx="2" />
        <path d="M17 10l4-2v8l-4-2z" />
      </svg>
    ),
  },
  {
    title: 'You review',
    caption: 'Ask for changes as many times as you need until the cut is right.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" />
      </svg>
    ),
  },
]

export default function SectionHow() {
  return (
    <section id="how" className="rin-section">
      <div className="rin-how__header">
        <div>
          <h2 className="rin-h2">How the subscription works</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', alignItems: 'flex-start' }}>
          <p className="rin-body">
            Instead of quoting every video separately, we work on a monthly
            subscription. You keep a queue of requests, and the same team films,
            edits and delivers them.
          </p>
          <a className="rin-btn rin-btn--lime" href="#subscription">See what’s included</a>
        </div>
      </div>

      <div className="rin-how__steps">
        {STEPS.map((step) => (
          <div className="rin-step" key={step.title}>
            <div className="rin-step__icon">{step.icon}</div>
            <div className="rin-step__connector" aria-hidden />
            <h3 className="rin-h3">{step.title}</h3>
            <p className="rin-caption">{step.caption}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
