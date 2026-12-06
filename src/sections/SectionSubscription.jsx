const BENEFITS = [
  {
    title: 'A queue, not a quote',
    caption: 'Add requests whenever you need them. We work through them one at a time, in order.',
  },
  {
    title: 'The same senior team',
    caption: 'The people who film your first event also edit your tenth, so nothing gets lost in handover.',
  },
  {
    title: 'Shoot and edit in-house',
    caption: 'Filming, editing and motion graphics all happen with us, not across separate vendors.',
  },
]

export default function SectionSubscription() {
  return (
    <section id="subscription" className="rin-section">
      <div className="rin-subs__header">
        <div>
          <h2 className="rin-h2">What’s included</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', alignItems: 'flex-start' }}>
          <p className="rin-body">
            One monthly fee covers production, editing, motion graphics and content
            strategy. Pricing depends on how much you need each month, so we agree it on a call.
          </p>
          <a className="rin-btn rin-btn--lime" href="#contact">Ask about pricing</a>
        </div>
      </div>

      <div className="rin-subs__grid">
        {BENEFITS.map((b) => (
          <div className="rin-benefit" key={b.title}>
            <h3 className="rin-h3">{b.title}</h3>
            <p className="rin-caption">{b.caption}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
