import { useEffect, useMemo, useRef, useState } from 'react'
import { Tweet } from 'react-tweet'

const X_EMBED = 'https://platform.twitter.com'

// X's own embed. It reports its height by postMessage once the post has rendered.
function OfficialEmbed({ id }) {
  const ref = useRef(null)
  const [height, setHeight] = useState(420)

  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== X_EMBED || e.source !== ref.current?.contentWindow) return
      const msg = e.data?.['twttr.embed']
      const h = msg?.method === 'twttr.private.resize' && msg.params?.[0]?.height
      if (h) setHeight(h)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return (
    <iframe
      ref={ref}
      src={`${X_EMBED}/embed/Tweet.html?id=${id}&theme=dark&dnt=true`}
      title="Post on X"
      loading="lazy"
      scrolling="no"
      allowFullScreen
      // colorScheme matches the embed's own, otherwise browsers paint it a white background
      style={{ display: 'block', width: '100%', height, border: 0, colorScheme: 'light' }}
    />
  )
}

// A post from X, styled by react-tweet. Its data feed refuses some posts (all
// newer ones since December 2026), so those fall back to X's official embed.
export default function Post({ id }) {
  const components = useMemo(() => ({ TweetNotFound: () => <OfficialEmbed id={id} /> }), [id])
  return <Tweet id={id} components={components} />
}
