// Every page other than the homepage, with the title, description and share
// image that search engines and link previews should see. Read at build time by
// scripts/vite-plugin-route-html.js. Titles match what the pages set at runtime.
import { CASE_STUDIES } from './caseStudies'
import { LEGAL_DOCS } from './legalContent'

export const ROUTES = [
  {
    path: '/work',
    title: 'Case studies | Rin Media',
    description: 'Hackathons, demo days, launches and founder sessions we’ve covered for startups, protocols and tech communities.',
  },
  ...CASE_STUDIES.map((cs) => ({
    path: `/work/${cs.slug}`,
    title: `${cs.title} case study | Rin Media`,
    description: cs.intro,
    image: cs.cover,
  })),
  ...Object.values(LEGAL_DOCS).map((doc) => ({
    path: doc.path,
    title: `${doc.title} — RIN MEDIA`,
    description: doc.intro,
  })),
]
