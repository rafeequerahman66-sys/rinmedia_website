import { useState } from 'react'
import Post from '../components/Post'
import PauseButton from '../components/PauseButton'

const TWEET_IDS = [
  '2064352315453386874', // @kalamazooooo
  '2026215711010619627', // @Monad_APAC
  '2048766614011846819', // @BLRxZo
  '1999442739377897811', // @BybitSouthasia
  '2065074832891682975', // @rafeeque_w3k
  '2058526074322255978', // @BLRxZo
  '2043706728953622753', // @nitprashant
  '2054195733751091707', // @BybitSouthasia
  '2056345471170601309', // @BLRxZo
  '2055271510747865228', // @WTFxZo
  '2038594548885307406', // @insidrcommunity
  '2036768540758515720', // @BLRxZo
  '2010703714420453411', // @rinmedia_xyz
  '1937542503286341977', // @Atlantis_p2p
  '2054150944485720100', // @deepansh_see
  '1993318811655930113', // @kochuBigaran
  '2067637330090119333', // @kalamazooooo
  '2034223703765008801', // @BuildOnNodeOps
  '2091895807523885524', // @prathadox
  '2129244289729540137', // @dakshpixelup
  '2127353274747797575', // @vcatsindia
  '2130893034938335450', // @theboundlessvc
  '2133839554285285401', // @vcatsindia
  '2136061887523803352', // @dakshpixelup
  '2065536070650085678', // @kalamazooooo
  '2133247109554126934', // @Rounacc
]

// Split across two rows that scroll in opposite directions
const MID = Math.ceil(TWEET_IDS.length / 2)
const ROW_TOP = TWEET_IDS.slice(0, MID)
const ROW_BOTTOM = TWEET_IDS.slice(MID)

function MarqueeRow({ ids, direction }) {
  // Duplicate the set so the -50% loop is seamless
  const doubled = [...ids, ...ids]
  return (
    <div className="rin-tweet-row">
      <div className={`rin-tweet-row__track rin-tweet-row__track--${direction}`}>
        {doubled.map((id, i) => (
          // The second copy only exists to make the loop seamless: inert keeps
          // its links out of the tab order and away from screen readers.
          <div className="rin-tweet" key={`${id}-${i}`} inert={i >= ids.length || undefined}>
            <Post id={id} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function SectionTestimonials() {
  const [paused, setPaused] = useState(false)
  return (
    <section id="testimonials" className="rin-section">
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h2 className="rin-h2">What clients posted</h2>
      </div>

      <div className={`rin-tweet-marquee${paused ? ' is-paused' : ''}`}>
        <MarqueeRow ids={ROW_TOP} direction="right" />
        <MarqueeRow ids={ROW_BOTTOM} direction="left" />
      </div>
      <div className="rin-pause-wrap">
        <PauseButton paused={paused} onToggle={() => setPaused(p => !p)} what="scrolling posts" />
      </div>
    </section>
  )
}
