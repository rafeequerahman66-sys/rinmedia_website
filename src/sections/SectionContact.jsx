export default function SectionContact() {
  return (
    <section id="contact" className="rin-contact">
      <div className="rin-contact__glow" aria-hidden />
      <div className="rin-contact__inner">
        <h2 className="rin-h2 rin-contact__h2">Tell us what you’re launching</h2>
        <p className="rin-body rin-contact__sub">
          Book a 30-minute call or email us. We’ll suggest how to cover it and what it would take.
        </p>
        <div className="rin-contact__ctas">
          <a
            className="rin-btn rin-btn--lime"
            href="https://calendly.com/rafeequerahman66/30min"
            target="_blank"
            rel="noreferrer"
          >
            Book a call
          </a>
          <a className="rin-btn rin-btn--outline" href="mailto:rinmedia.xyz@gmail.com">
            rinmedia.xyz@gmail.com
          </a>
        </div>
      </div>
    </section>
  )
}
