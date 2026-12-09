// Case studies shown at /work and /work/<slug>.
//
// Everything here comes from material already on the site: the event photos in
// /public/images/trust, the client posts on X in the testimonials marquee, and a
// plain public description of each client. No numbers have been invented.
//
// To fill in a case study, add any of these optional fields to a project (or
// to the case itself) and the page shows the matching section automatically:
//   objective: 'One paragraph on what the client needed.'
//   approach:  ['What we did, one item per line', '…']
//   stats:     [{ value: '200K+', label: 'Views on X' }, …]
//   video:     'https://www.youtube.com/embed/<id>'   (an embeddable URL)

const P = '/images/trust/'

export const CASE_STUDIES = [
  {
    slug: 'monad',
    client: 'Monad',
    title: 'Monad Blitz',
    logo: '/brand-logos/monad.svg',
    intro:
      'Monad is a high-performance Layer 1 blockchain that is fully compatible with Ethereum. ' +
      'Monad Blitz is its one-day sprint hackathon, where developers learn about Monad and the EVM and ship their apps.',
    tags: ['Hackathon coverage', 'Event photography', 'Bangalore', 'Pune'],
    cover: P + 'DSC06731.jpg',
    projects: [
      {
        title: 'Monad Blitz hackathons',
        summary: 'Builders heads-down on the hackathon floor, founder conversations on the couch and the group photo at the end of the day.',
        photos: [
          { src: P + 'DSC06731.jpg', alt: 'Monad Blitz group photo' },
          { src: P + 'DSC00708.JPG', alt: 'Monad Blitz Pune: participant in front of the Blitz banner' },
          { src: P + 'monad-blitz.jpg', alt: 'Monad Blitz group with HYD DAO and Blitz flags' },
          { src: P + 'couch-talk.jpg', alt: 'Conversation on the couch at Monad Blitz' },
          { src: P + 'IMG_0159.JPEG', alt: 'Monad Blitz: builders focused at their screens' },
          { src: P + 'IMG_0161.JPEG', alt: 'Monad Blitz: builder at work' },
        ],
        tweets: ['2065074832891682975', '2026215711010619627'],
      },
    ],
  },
  {
    slug: 'zo-house',
    client: 'Zo House',
    title: 'Zo House',
    logo: '/brand-logos/00-zo-house.svg',
    intro:
      'Zo House is a network of hacker houses in Bangalore where founders and builders live, work and ship together, ' +
      'with build sprints, hackathons and demo days running through the year.',
    tags: ['Demo days', 'Build sprints', 'Community events', 'Bangalore'],
    cover: P + 'demo day.JPG',
    projects: [
      {
        title: 'Demo day and build sprints',
        summary: 'Demo days, Build Sprint, Zo’ Sprint at Zo House Whitefield and Claw Hack BLR.',
        photos: [
          { src: P + 'demo day.JPG', alt: 'Demo day at Zo House' },
          { src: P + 'OCU_0778.JPG', alt: 'Speaker at Zo House' },
        ],
      },
    ],
    tweets: [
      '2048766614011846819',
      '2036768540758515720',
      '2055271510747865228',
      '2056345471170601309',
      '2058526074322255978',
    ],
  },
  {
    slug: 'nova-residency',
    client: 'Nova Residency',
    title: 'Nova Residency',
    logo: '/brand-logos/nova.svg',
    logoScale: 1.2,
    intro:
      'Nova Residency is a founder residency powered by Zo House Whitefield. Cohort 0 ran from launch day to demo day.',
    tags: ['Launch day', 'Demo day', 'Residency', 'Bangalore'],
    cover: P + 'Nova Residency - Launch day (14).jpg',
    projects: [
      {
        title: 'Cohort 0, from launch day to demo day',
        summary: 'The first cohort of Nova Residency, from the launch day to the demo day that closed it.',
        photos: [{ src: P + 'Nova Residency - Launch day (14).jpg', alt: 'Nova Residency launch day' }],
        tweets: ['2064352315453386874', '2067637330090119333'],
      },
    ],
  },
  {
    slug: 'bybit',
    client: 'Bybit',
    title: 'Bybit',
    logo: '/brand-logos/bybit.webp',
    intro: 'Bybit is a global cryptocurrency exchange with a growing community in India.',
    tags: ['Brand activations', 'Conferences', 'Event photography'],
    cover: P + 'bybit-booth.jpg',
    projects: [
      {
        title: 'After Hours at India Blockchain Week 2025',
        summary: 'An evening of networking and conversations with the Bybit India community.',
        tweets: ['1999442739377897811'],
      },
      {
        title: 'World Fintech Summit 2026, Bengaluru',
        summary: 'Bybit’s Global Policy Head on how tokenising real-world assets can widen access to investment.',
        tweets: ['2054195733751091707'],
      },
    ],
    gallery: [
      { src: P + 'bybit-booth.jpg', alt: 'Bybit booth activation' },
      { src: P + 'DSC05073.jpg', alt: 'Bybit-branded burgers' },
      { src: P + 'bybit-cheers.jpg', alt: 'Bybit cheers' },
      { src: P + 'bybit-card.jpg', alt: 'Bybit card held up at Zo House' },
    ],
  },
  {
    slug: 'consumer-ai-breakout',
    client: 'Boundless VC',
    title: 'Consumer AI Breakout',
    logo: '/brand-logos/boundless-vc.webp',
    intro: 'A Consumer AI Breakout session with Boundless VC, bringing founders and investors in consumer AI into one room.',
    tags: ['Founder session', 'Event photography', 'Consumer AI'],
    cover: P + 'cai-breakout-speaker.jpg',
    projects: [
      {
        title: 'Consumer AI Breakout',
        summary: 'Talks, breakout discussions and the conversations in between.',
        photos: [
          { src: P + 'cai-breakout-speaker.jpg', alt: 'Speaker at the Consumer AI Breakout' },
          { src: P + 'Consumer Ai Breakout - Boundless VC.jpg', alt: 'Consumer AI Breakout group photo' },
          { src: P + 'cai-breakout-discussion.jpg', alt: 'Consumer AI Breakout: candid discussion' },
          { src: P + 'cai-breakout-listener.jpg', alt: 'Consumer AI Breakout: engaged audience' },
          { src: P + 'cai-breakout-conversation.jpg', alt: 'Consumer AI Breakout: conversation' },
          { src: P + 'cai-breakout-colorgame.jpg', alt: 'Consumer AI Breakout: colour game' },
        ],
      },
    ],
  },
  {
    slug: 'ai-infra-day',
    client: 'SGL × Sarvam × Hugging Face',
    title: 'AI Infra Day',
    logo: '/brand-logos/sgl.webp',
    logoScale: 1.2,
    intro: 'AI Infra Day brought together SGL, Sarvam and Hugging Face for a day on the infrastructure behind AI.',
    tags: ['Conference', 'Event photography', 'AI'],
    cover: P + '_DSC2101.jpg',
    projects: [
      {
        title: 'AI Infra Day',
        summary: 'Sessions and the team at the backdrop.',
        photos: [
          { src: P + '_DSC2101.jpg', alt: 'AI Infra Day: SGL × Sarvam × Hugging Face' },
          { src: P + '_DSC2132.jpg', alt: 'AI Infra Day: team at the backdrop' },
        ],
      },
    ],
  },
]

export const CASE_BY_PATH = Object.fromEntries(CASE_STUDIES.map((c) => [`/work/${c.slug}`, c]))
