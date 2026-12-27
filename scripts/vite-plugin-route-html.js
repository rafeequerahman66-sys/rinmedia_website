/**
 * Vite plugin: one HTML file per route, plus 404.html.
 *
 * The site is client-rendered, but search engines and link previews read the
 * HTML before any JavaScript runs. This copies the built index.html for each
 * entry in src/pages/routes.js with that page's own title, description,
 * canonical and share image. Vercel serves 404.html, with a 404 status, for
 * any address that has no file.
 */
import { ROUTES } from '../src/pages/routes.js'

const SITE = 'https://www.rinmedia.xyz'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Fail the build rather than silently ship the homepage's tags.
function swap(html, re, to) {
  if (!re.test(html)) throw new Error(`route-html: ${re} not found in index.html`)
  return html.replace(re, () => to)
}

function shorten(text, max = 200) {
  if (text.length <= max) return text
  return `${text.slice(0, max).replace(/\s+\S*$/, '').replace(/[\s,.;:—-]+$/, '')}…`
}

const setMeta = (html, key, value) =>
  swap(html, new RegExp(`<meta (name|property)="${key}" content="[^"]*" />`),
    `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${esc(value)}" />`)

function renderRoute(html, { path, title, description, image }) {
  const url = SITE + path
  const desc = shorten(description)
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  html = swap(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`)
  html = setMeta(html, 'og:url', url)
  for (const key of ['og:title', 'twitter:title']) html = setMeta(html, key, title)
  for (const key of ['description', 'og:description', 'twitter:description']) html = setMeta(html, key, desc)
  if (image) {
    for (const key of ['og:image', 'twitter:image']) html = setMeta(html, key, SITE + encodeURI(image))
    // The declared 1200x630 only describes the default og-image.jpg
    html = swap(html, /\s*<meta property="og:image:width"[^>]*>\s*<meta property="og:image:height"[^>]*>/, '')
  }
  return html
}

function render404(html) {
  html = swap(html, /<title>[^<]*<\/title>/, '<title>Page not found | Rin Media</title>')
  html = swap(html, /\s*<link rel="canonical"[^>]*>/, '')
  return setMeta(html, 'robots', 'noindex')
}

export default function routeHtmlPlugin() {
  return {
    name: 'rin-media:route-html',
    apply: 'build',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const html = String(bundle['index.html'].source)
        for (const route of ROUTES) {
          this.emitFile({ type: 'asset', fileName: `${route.path.slice(1)}/index.html`, source: renderRoute(html, route) })
        }
        this.emitFile({ type: 'asset', fileName: '404.html', source: render404(html) })
      },
    },
  }
}
