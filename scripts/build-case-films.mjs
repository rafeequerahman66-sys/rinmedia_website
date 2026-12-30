// Makes the media for the case studies that have a film (see src/pages/caseStudies.js):
//   public/videos/work/<slug>.mp4           720p film with sound
//   public/videos/work/<slug>-preview.mp4   silent hover loop, about a second of each moment
//   public/images/work/<slug>-cover.jpg     cover and poster
//   public/images/work/<slug>-<n>.jpg       one still per moment
//   public/images/work/<slug>-poster.jpg    4:3 poster, for 4:3 films only
// 4:3 films may arrive with black bars at the sides (a 16:9 export): they are cut off.
// Films in film.more get a film and a poster, named by their own slug.
//
// Usage: node scripts/build-case-films.mjs <folder of films, named as in SOURCES> [slug …]
// Existing files are kept: delete one to rebuild it.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import ffmpeg from 'ffmpeg-static'
import { CASE_STUDIES, REELS } from '../src/pages/caseStudies.js'

const SOURCES = {
  'slushd-bangalore': 'slushd', 'builders-den': 'den', surgepay: 'surge', 'nova-residency': 'nova',
  'physical-ai-showcase': 'mixer', 'buidl-ctc-ideathon': 'fluxor', 'pixelup-labs': 'pix', searchive: 'searchive',
  'paper-plane-mural': 'paperplane', 'infinity-os': 'infinity1', 'infinity-os-2': 'infinity2', 'infinity-os-3': 'infinity3',
}
const [dir, ...only] = process.argv.slice(2)
if (!dir) throw new Error('usage: build-case-films.mjs <films folder> [slug …]')

const VID = 'public/videos/work', IMG = 'public/images/work'
for (const d of [VID, IMG]) fs.mkdirSync(d, { recursive: true })

function make(out, args) {
  if (fs.existsSync(out)) return
  const tmp = out.replace(/(\.\w+)$/, '.part$1')
  const r = spawnSync(ffmpeg, ['-v', 'error', '-y', ...args, tmp], { encoding: 'utf8' })
  if (r.status) throw new Error(`${out}: ${r.stderr}`)
  fs.renameSync(tmp, out)
  console.log(out, `${(fs.statSync(out).size / 1e6).toFixed(2)} MB`)
}
// zoom crops away black bars that are part of the picture
// y picks the part of a taller picture to keep: 0 top, 1 bottom
const fit = (w, zoom = 1, y = 0.5, ratio) => {
  const h = Math.round((w * 9) / 16), zw = Math.round((w * zoom) / 2) * 2, zh = Math.round((h * zoom) / 2) * 2
  return `${ratio === '4:3' ? 'crop=ih*4/3:ih,' : ''}scale=${zw}:${zh}:force_original_aspect_ratio=increase,crop=${w}:${h}:(iw-ow)/2:(ih-oh)*${y}`
}
const grab = (src, t, vf, out) => make(out, ['-ss', String(t), '-i', src, '-frames:v', '1', '-vf', vf, '-q:v', '4', '-update', '1'])
const still = (src, t, w, zoom, out, y, ratio) => grab(src, t, fit(w, zoom, y, ratio), out)
const fullFilm = (src, slug, ratio, posterAt, poster = 'poster') => {
  if (ratio === '4:3') grab(src, posterAt, 'crop=ih*4/3:ih,scale=1280:960', `${IMG}/${slug}-${poster}.jpg`)
  make(`${VID}/${slug}.mp4`, [
    '-i', src, '-map', '0:v:0', '-map', '0:a:0?', '-vf', `${ratio === '4:3' ? 'crop=ih*4/3:ih,scale=960:720' : 'scale=1280:720'},format=yuv420p`, '-fpsmax', '30',
    '-c:v', 'libx264', '-crf', '26', '-maxrate', '1800k', '-bufsize', '3600k', '-preset', 'medium',
    '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-map_metadata', '-1', '-movflags', '+faststart',
  ])
}

for (const { slug, film } of CASE_STUDIES) {
  if (!film || (only.length && !only.includes(slug))) continue
  const src = path.join(dir, `${SOURCES[slug]}.mp4`)
  const { moments } = film
  still(src, film.coverAt, 1600, film.coverZoom, `${IMG}/${slug}-cover.jpg`, film.coverY, film.ratio)
  moments.forEach((m, i) => still(src, m.t, 800, m.zoom, `${IMG}/${slug}-${i + 1}.jpg`, m.y, film.ratio))

  const parts = moments.map((m, i) => `[${i}:v]${fit(640, m.zoom, m.y, film.ratio)},fps=24,setsar=1,format=yuv420p[v${i}]`)
  make(`${VID}/${slug}-preview.mp4`, [
    ...moments.flatMap((m) => ['-ss', String(m.t), '-t', '1.1', '-i', src]),
    '-filter_complex', `${parts.join(';')};${moments.map((_, i) => `[v${i}]`).join('')}concat=n=${moments.length}[v]`,
    '-map', '[v]', '-an', '-c:v', 'libx264', '-crf', '28', '-preset', 'slow', '-movflags', '+faststart',
  ])
  fullFilm(src, slug, film.ratio, film.coverAt)
  for (const r of film.more ?? []) fullFilm(path.join(dir, `${SOURCES[r.slug]}.mp4`), r.slug, r.ratio, r.still, 'cover')
}
if (!only.length || only.includes('reels')) {
  for (const r of REELS) still(`public${r.src}`, r.still, 1280, r.zoom, `${IMG}/${r.slug}-cover.jpg`)
}
