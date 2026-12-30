// Case studies shown at /work and /work/<slug>.
//
// Everything here comes from the films and photos themselves (titles, lower
// thirds and end cards), the client posts on X, and a plain public description
// of each client. No numbers have been invented.
//
//   kind:   'event' or 'film', used by the filter on /work
//   accent: the case's own colour, also used on the homepage cards
//   logo:   for a single client only, shown in white above its name
//   film:   { length, moments: [{ t, label, zoom, y }] }. zoom and y (0 top, 1 bottom)
//           frame the 16:9 stills. ratio: '4:3' for a 4:3 film. more: further films of
//           the same series, named <slug>-2, <slug>-3. The film, its hover
//           preview and the stills are made by scripts/build-case-films.mjs and
//           named after the slug. They are cached for a year, so a changed film
//           needs a new slug or file name.

const P = '/images/trust/'
const cover = (slug) => `/images/work/${slug}-cover.jpg`

// Silent reels at the foot of /work
export const REELS = [
  { slug: 'builder-events', title: 'Builder events', length: '0:45', src: '/videos/builder-events-720.mp4', still: 11.8, zoom: 1.21,
    text: 'Hackathons, demo days and community nights in Bangalore, cut into one reel.' },
  { slug: 'founder-stories', title: 'Founder stories', length: '0:38', src: '/videos/founder-stories-720.mp4', still: 2.9,
    text: 'Founders talking about what they build and why, filmed and edited by us.' },
]

export const CASE_STUDIES = [
  {
    slug: 'slushd-bangalore',
    client: 'Headstart',
    title: 'Bangalore Slush’D',
    kind: 'event',
    accent: '#3fd6b0',
    where: 'Atlantis, Bengaluru',
    intro:
      'Bangalore Slush’D is a startup event powered by Headstart. The 2025 edition brought founders, investors ' +
      'and speakers together for talks, panels and an after-party.',
    tags: ['Aftermovie', 'Speaker interviews'],
    cover: cover('slushd-bangalore'),
    story:
      'One film carries the whole day, from the doors opening to the disco ball. Interviews with speakers run ' +
      'between the stage sessions, so you hear what the day was about as well as see it.',
    film: {
      length: '4:24', coverAt: 211,
      moments: [
        { t: 2, label: 'Doors open' },
        { t: 20, label: 'Show of hands' },
        { t: 96, label: 'Speaker interviews' },
        { t: 100, label: 'The deeptech panel' },
        { t: 211, label: 'Everyone on stage' },
        { t: 246, label: 'After-party' },
      ],
    },
  },
  {
    slug: 'builders-den',
    client: 'Builders Den',
    title: 'Build solo, don’t build alone',
    kind: 'film',
    accent: '#6f8cff',
    logo: '/brand-logos/builders-den.webp',
    where: 'Bangalore',
    intro:
      'Builders Den is a 90-day cohort in Bangalore for solo founders. There is no equity and no demo day, ' +
      'just a shared goal of $1K in monthly recurring revenue.',
    tags: ['Launch film', 'Motion graphics'],
    cover: cover('builders-den'),
    story:
      'The film opens as a support group for people who can’t stop building. Each confession cuts to an absurd ' +
      'scene, such as a duck factory or an empty stadium, before the founders step in and explain the cohort.',
    film: {
      length: '1:57', coverAt: 28.5,
      moments: [
        { t: 5, label: 'The solo builders assembly' },
        { t: 16.3, label: 'The duck factory' },
        { t: 28.5, label: 'The furnace' },
        { t: 41, label: 'The empty stadium' },
        { t: 52, label: 'The founders step in' },
        { t: 112, label: 'The offer' },
      ],
    },
  },
  {
    slug: 'paper-plane-mural',
    client: 'Paper Plane',
    title: 'The 108 ft wall',
    kind: 'film',
    accent: '#ffd60a',
    logo: '/brand-logos/paper-plane.webp',
    logoScale: 1.4,
    intro:
      'Paper Plane is turning a wall 108 ft high and close to 250 ft wide into a mural. It is one of the biggest ' +
      'walls the team has ever painted.',
    tags: ['Mural film', 'On-site coverage'],
    cover: cover('paper-plane-mural'),
    story:
      'The first reel covers the days before the paint goes on: planning, ropes, harnesses and a crew working ' +
      'high above the street. It ends with a blank white wall and the line “the transformation begins”.',
    film: {
      length: '0:55', ratio: '4:3', coverAt: 5.8, coverY: 0,
      moments: [
        { t: 5.8, label: '108 ft high', y: 0 },
        { t: 11.3, label: 'Planning the wall', y: 0.2 },
        { t: 14.4, label: 'The crew', y: 0.3 },
        { t: 28.2, label: 'Ropes and rigging', y: 0.8 },
        { t: 38.5, label: 'Working at height', y: 0.6 },
        { t: 40.4, label: 'The canvas is ready' },
      ],
    },
  },
  {
    slug: 'infinity-os',
    client: 'Project X',
    title: 'Infinity OS',
    kind: 'film',
    accent: '#00d49f',
    logo: '/brand-logos/project-x.svg',
    intro:
      'Infinity OS is a cloud operating system by Project X, a Y Combinator company. It runs heavy applications ' +
      'in the browser, for people and AI agents alike.',
    tags: ['Founder personal branding', 'Motion graphics'],
    cover: cover('infinity-os'),
    story:
      'A series of three reels that puts the founder, Rounak, in front of the product. In this one he tells how ' +
      'an idea he had worked on for four years stopped being relevant just after YC, and what he built instead.',
    film: {
      length: '1:35', ratio: '4:3', coverAt: 1.2, coverY: 0.3,
      moments: [
        { t: 0.6, label: 'Funded by YC', y: 0.3 },
        { t: 10.7, label: 'Four years on one idea', y: 0.6 },
        { t: 38.2, label: 'Agents need computers too', y: 0.6 },
        { t: 46.4, label: 'The trouble with sandboxes', y: 0.6 },
        { t: 66.4, label: 'People and agents, together', y: 0.3 },
        { t: 73.8, label: 'Equal citizens', y: 0.7 },
      ],
      more: [
        { slug: 'infinity-os-2', title: 'From IIT Bombay to Y Combinator', length: '1:22', src: '/videos/work/infinity-os-2.mp4', still: 1, ratio: '4:3',
          text: 'Rounak’s own story: a small town in India, research at IIT Bombay, and the operating system he left it to build.' },
        { slug: 'infinity-os-3', title: 'Why sandboxes fall short', length: '1:19', src: '/videos/work/infinity-os-3.mp4', still: 0.8, ratio: '4:3',
          text: 'What AI agents need to do real work in real applications, with the product shown on screen.' },
      ],
    },
  },
  {
    slug: 'surgepay',
    client: 'SurgePay',
    title: 'SurgePay',
    kind: 'film',
    accent: '#35d96b',
    intro: 'SurgePay sends money from the US to India, from inside a WhatsApp chat.',
    tags: ['Ad film', 'Product screens'],
    cover: cover('surgepay'),
    story:
      'The ad starts with people in India waiting: a traveller stranded at night, a family in Kerala, a woman in ' +
      'Rajasthan. Someone in the US sends money from a chat, and each story gets its happy ending.',
    film: {
      length: '0:47', coverAt: 34,
      moments: [
        { t: 1, label: 'Stranded at night' },
        { t: 11.5, label: 'Waiting in Kerala' },
        { t: 21, label: 'San Francisco' },
        { t: 23, label: 'Paying in a chat' },
        { t: 34, label: 'Tickets booked' },
        { t: 36, label: 'Los Angeles to Rajasthan' },
      ],
    },
  },
  {
    slug: 'nova-residency',
    kind: 'event',
    accent: '#4fe3c1',
    where: 'Zo House Whitefield, Bangalore',
    client: 'Nova Residency',
    title: 'Nova Residency',
    logo: '/brand-logos/nova.svg',
    logoScale: 1.2,
    intro:
      'Nova Residency is a founder residency powered by Zo House Whitefield. Cohort 0 ran from launch day to demo day.',
    tags: ['Aftermovie', 'Launch day coverage'],
    cover: P + 'Nova Residency - Launch day (14).jpg',
    story:
      'The film moves between the pitches and the people. The founders’ own words land on screen as they say ' +
      'them, and the night closes on the cohort and its partners.',
    film: {
      length: '1:05', coverAt: 9.5,
      moments: [
        { t: 0.6, label: 'Welcome to demo day' },
        { t: 9.5, label: 'The cohort' },
        { t: 12, label: 'A score out of 10' },
        { t: 27, label: 'Founders pitch', zoom: 1.27 },
        { t: 32, label: 'The room listens', zoom: 1.27 },
        { t: 50, label: 'Thank you' },
      ],
    },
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
    slug: 'physical-ai-showcase',
    client: 'Toshiba × nasscom × IAN Group',
    title: 'Physical AI Showcase',
    kind: 'event',
    accent: '#ff5a5f',
    intro:
      'A day on AI that works in the physical world, with Toshiba, the nasscom Center of Excellence for IoT and AI, and IAN Group.',
    tags: ['Aftermovie', 'Panel coverage'],
    cover: cover('physical-ai-showcase'),
    story:
      'The film goes from the demo tables to the stage. Startups show their hardware first, then the speakers ' +
      'explain, with captions, how machines sense, decide and act.',
    film: {
      length: '1:45', coverAt: 78,
      moments: [
        { t: 7, label: 'Startup demos' },
        { t: 20, label: 'On the demo table' },
        { t: 31, label: 'Sense, decide, act' },
        { t: 46, label: 'The panel' },
        { t: 78, label: 'Questions from the floor' },
        { t: 99, label: 'The speakers' },
      ],
    },
  },
  {
    slug: 'buidl-ctc-ideathon',
    client: 'Fluxor × Creditcoin',
    title: 'BUIDL CTC Ideathon',
    kind: 'event',
    accent: '#2fbf71',
    where: 'Zo House, Bangalore',
    intro: 'BUIDL CTC is an ideathon by Fluxor and Creditcoin, where teams take an idea from first sketch to pitch.',
    tags: ['Aftermovie', 'Event coverage'],
    cover: cover('buidl-ctc-ideathon'),
    story:
      'We followed the teams through the ideathon: the opening session, laptops on every table and the floor, ' +
      'a pizza break, the pitches and the group photo at the end.',
    film: {
      length: '1:06', coverAt: 9.5, coverZoom: 1.21,
      moments: [
        { t: 1.6, label: 'The venue', zoom: 1.21 },
        { t: 9.5, label: 'Teams at work', zoom: 1.21 },
        { t: 17.8, label: 'Opening session', zoom: 1.21 },
        { t: 22.5, label: 'Pizza break', zoom: 1.21 },
        { t: 41.5, label: 'The pitches', zoom: 1.21 },
        { t: 60.8, label: 'Group photo', zoom: 1.21 },
      ],
    },
  },
  {
    slug: 'monad',
    kind: 'event',
    accent: '#9d8cff',
    where: 'Bangalore, Pune',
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
    slug: 'pixelup-labs',
    client: 'Pixelup Labs',
    title: 'Pixelup showreel',
    kind: 'film',
    accent: '#ff4d57',
    logo: '/brand-logos/pixelup-labs.webp',
    intro: 'Pixelup Labs is a design studio. Its showreel puts four of its brand projects into 38 seconds.',
    tags: ['Showreel', 'Motion design'],
    cover: cover('pixelup-labs'),
    story:
      'Pixelup’s identity work for Crossword, Sully AI, Replay and Bland, set in motion. Every brand keeps its ' +
      'own colour and pace, and logos, posters and billboards flow into each other without a hard stop.',
    film: {
      length: '0:38', coverAt: 3.5,
      moments: [
        { t: 3.5, label: 'Crossword' },
        { t: 8.2, label: 'Sully AI' },
        { t: 18.5, label: 'Sully AI posters' },
        { t: 27.6, label: 'Replay' },
        { t: 31.8, label: 'Bland' },
        { t: 33.2, label: 'Bland posters' },
      ],
    },
  },
  {
    slug: 'searchive',
    client: 'Searchive',
    title: 'Searchive',
    kind: 'film',
    accent: '#b5dc4a',
    intro: 'Searchive is a hiring tool that finds candidates who fit the role and are ready to move.',
    tags: ['Product demo', '2D animation'],
    cover: cover('searchive'),
    story:
      'A one-minute animated demo that explains the product without a single screen recording: files go in, ' +
      'the search runs, and a shortlist comes out.',
    film: {
      length: '1:00', coverAt: 32,
      moments: [
        { t: 4.2, label: 'The logo' },
        { t: 6.5, label: 'Files go in' },
        { t: 28, label: 'The search' },
        { t: 32, label: 'The right match' },
        { t: 47, label: 'The shortlist' },
        { t: 58, label: 'Where to go next' },
      ],
    },
  },
  {
    slug: 'zo-house',
    kind: 'event',
    accent: '#ff7a45',
    where: 'Bangalore',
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
    slug: 'bybit',
    kind: 'event',
    accent: '#f7a600',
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
    kind: 'event',
    accent: '#5aa9ff',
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
    kind: 'event',
    accent: '#ff5c8a',
    client: 'SGL × Sarvam × Hugging Face',
    title: 'AI Infra Day',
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
