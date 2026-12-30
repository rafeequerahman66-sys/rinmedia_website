// Builds the hero's showreel wall: one silent 8 s loop holding a 3 x 3 grid of 16:9 clips.
//   node scripts/build-showreel.mjs <folder of source films, named as in TILES> <version>
// Writes public/videos/showreel-<version>{,-sm}.mp4 and showreel-<version>.jpg.
// /videos is cached for a year, so bump <version> (and REEL in src/bw/Scene3D.jsx) on every change.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import ffmpeg from 'ffmpeg-static'

const [src, version] = process.argv.slice(2)
if (!src || !version) throw new Error('usage: build-showreel.mjs <clips folder> <version>')

// The wall is three panels side by side (PANEL_W x PANEL_H in Scene3D.jsx), three tiles on each.
const W = 1584, H = 900, FPS = 24, LOOP = 8
const PANEL = 528, M = 8, GAP = 10, RADIUS = 12
const TILE_W = 512, TILE_H = 288
const rowY = (r) => M + r * (TILE_H + GAP)

// clips: [file, start, seconds of source, seconds on the wall, zoom = 1, vertical crop 0..1 = 0.5, brightness = 1]
// (zoomed, high crops cut burnt-in subtitles and letterboxing out)
const TILES = [
  // top row
  { p: 0, r: 0, clips: [['den', 1.9, 1.6, 1.6, 1.35, 0], ['infinity2', 0, 1.5, 2, 1, 0.1], ['surge', 6.6, 1.1, 1.6], ['nova', 29.6, 1.9, 2.8, 1.25]] },
  { p: 1, r: 0, clips: [['slushd', 116.1, 1.7, 1.8], ['surge', 7.9, 1.8, 2], ['den', 24.2, 1.9, 1.9], ['fluxor', 38.1, 1.6, 2.3, 1.25]] },
  { p: 2, r: 0, clips: [['pix', 3.2, 2.2, 2.4], ['mixer', 73.7, 1.6, 1.8], ['pix', 5.8, 1.8, 2], ['paperplane', 10.66, 1.2, 1.8, 1.34, 0.2]] },
  // middle row, the brightest
  { p: 0, r: 1, clips: [['den', 14.5, 2.4, 2.4], ['surge', 31.8, 2.2, 2.2], ['searchive', 28.5, 1.8, 1.8, 1, 0.5, 0.72], ['paperplane', 27.55, 1.2, 1.6, 1.34, 0.8]] },
  { p: 1, r: 1, clips: [['slushd', 210.5, 2.4, 2.4], ['nova', 9.55, 0.85, 1.4], ['den', 26.5, 2.3, 2.3], ['paperplane', 5.4, 1.9, 1.9, 1.34, 0]] },
  { p: 2, r: 1, clips: [['den', 38.2, 2.6, 2.6], ['surge', 29.5, 1.1, 1.5], ['infinity1', 65.4, 1.7, 2, 1, 0.2], ['den', 43.4, 1.9, 1.9]] },
  // bottom row
  { p: 0, r: 2, clips: [['fluxor', 35.65, 1.2, 1.6, 1.25], ['den', 71.1, 2, 2.1, 1.3, 0.1], ['slushd', 60.1, 2.1, 2.1], ['slushd', 99.1, 1.5, 2.2]] },
  { p: 1, r: 2, clips: [['mixer', 30, 2.2, 2.2, 1.35, 0.2], ['be', 37.6, 1.3, 1.6, 1.25], ['infinity3', 39.9, 2, 2, 1, 0.5, 0.65], ['slushd', 217.1, 2.2, 2.2]] },
  { p: 2, r: 2, clips: [['fluxor', 51.4, 1.1, 1.6, 1.25], ['mixer', 86.4, 1.8, 2], ['fs', 31.4, 1.7, 2, 1.35, 0], ['infinity1', 72.9, 2.2, 2.4, 1, 0.7, 0.65]] },
]
for (const t of TILES) {
  const sum = t.clips.reduce((a, c) => a + c[3], 0)
  if (Math.abs(sum - LOOP) > 0.01) throw new Error(`tile p${t.p} r${t.r} runs ${sum}s, not ${LOOP}s`)
}

const run = (args) => {
  const r = spawnSync(ffmpeg, ['-v', 'error', '-y', ...args], { encoding: 'utf8' })
  if (r.status !== 0) throw new Error(r.stderr)
}

// Brightness mask: rounded tiles on black, the outer rows falling off to black like the reference
const mask = Buffer.alloc(W * H)
for (const t of TILES) {
  const x0 = t.p * PANEL + M, y0 = rowY(t.r)
  for (let y = 0; y < TILE_H; y++) for (let x = 0; x < TILE_W; x++) {
    const dx = Math.max(RADIUS - x - 0.5, x + 0.5 - (TILE_W - RADIUS), 0)
    const dy = Math.max(RADIUS - y - 0.5, y + 0.5 - (TILE_H - RADIUS), 0)
    const edge = Math.min(1, Math.max(0, RADIUS - Math.hypot(dx, dy) + 0.5))
    const k = (y + 0.5) / TILE_H
    const row = t.r === 0 ? 0.12 + 0.73 * k : t.r === 2 ? 0.85 - 0.65 * k : 1
    mask[(y0 + y) * W + x0 + x] = Math.round(255 * edge * row)
  }
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'showreel-'))
const maskFile = path.join(tmp, 'mask.pgm')
fs.writeFileSync(maskFile, Buffer.concat([Buffer.from(`P5\n${W} ${H}\n255\n`), mask]))

const inputs = [], graph = []
let n = 0
TILES.forEach((t, i) => {
  const labels = t.clips.map(([file, start, len, out, zoom = 1, cy = 0.5, dim = 1]) => {
    inputs.push('-ss', String(start), '-t', String(len), '-i', path.join(src, `${file}.mp4`))
    const w = Math.ceil((TILE_W * zoom) / 2) * 2, h = Math.ceil((TILE_H * zoom) / 2) * 2
    graph.push(`[${n}:v]setpts=(PTS-STARTPTS)*${(out / len).toFixed(4)},fps=${FPS},scale=${w}:${h}:force_original_aspect_ratio=increase,` +
      `crop=${TILE_W}:${TILE_H}:(iw-ow)/2:(ih-oh)*${cy},setsar=1,colorchannelmixer=rr=${dim}:gg=${dim}:bb=${dim},format=yuv420p,tpad=stop_mode=clone:stop_duration=1,trim=duration=${out},setpts=PTS-STARTPTS[c${n}]`)
    return `[c${n++}]`
  })
  graph.push(`${labels.join('')}concat=n=${labels.length}:v=1:a=0[t${i}]`)
})
graph.push(`color=black:s=${W}x${H}:r=${FPS}:d=${LOOP}[b0]`)
TILES.forEach((t, i) => graph.push(`[b${i}][t${i}]overlay=${t.p * PANEL + M}:${rowY(t.r)}[b${i + 1}]`))
graph.push(`[b${TILES.length}]format=gbrp[v];[${n}:v]format=gbrp[m];[v][m]blend=all_mode=multiply,format=yuv420p,split[big][s];[s]scale=${W / 2}:${H / 2}[small]`)

const out = (s) => path.join('public/videos', `showreel-${version}${s}`)
const enc = (crf) => ['-t', String(LOOP), '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-g', '48',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart']
run([...inputs, '-loop', '1', '-framerate', String(FPS), '-i', maskFile, '-filter_complex', graph.join(';'),
  '-map', '[big]', ...enc(27), out('.mp4'), '-map', '[small]', ...enc(27), out('-sm.mp4')])
run(['-ss', '3', '-i', out('.mp4'), '-frames:v', '1', '-vf', `scale=${W / 2}:-2`, '-q:v', '5', '-update', '1', out('.jpg')])
fs.rmSync(tmp, { recursive: true })
for (const s of ['.mp4', '-sm.mp4', '.jpg']) console.log(out(s), (fs.statSync(out(s)).size / 1e6).toFixed(2), 'MB')
