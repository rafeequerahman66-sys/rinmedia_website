/**
 * Pause/play control for an auto-scrolling marquee (WCAG 2.2.2: moving
 * content that runs longer than five seconds needs a way to stop it).
 * The parent puts `is-paused` on its wrapper; the CSS stops the tracks.
 */
export default function PauseButton({ paused, onToggle, what }) {
  return (
    <button type="button" className="rin-pause" onClick={onToggle}>
      <span aria-hidden="true" className="rin-pause__icon">{paused ? '▶' : '❚❚'}</span>
      {paused ? 'Play' : 'Pause'}
      <span className="rin-sr"> {what}</span>
    </button>
  )
}
