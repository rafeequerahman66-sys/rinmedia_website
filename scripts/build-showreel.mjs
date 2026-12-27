// Builds the hero's showreel wall: one silent 8 s loop holding a 3-row mosaic of clips.
//   node scripts/build-showreel.mjs <folder with be/fs/pix/den/mixer .mp4> <version>
// Writes public/videos/showreel-<version>{,-sm}.mp4 and showreel-<version>.jpg.
// /videos is cached for a year, so bump <version> (and REEL in src/bw/Scene3D.jsx) on every change.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import ffmpeg from 'ffmpeg-static'

const [src, version] = process.argv.slice(2)
if (!src || !version) throw new Error('usage: build-showreel.mjs <clips folder> <version>')

// The wall is three 3.3 x 6 panels side by side; tiles never cross a panel seam.
const W = 1584, H = 960, FPS = 24, LOOP = 8
const PANEL = 528, M = 8, GAP = 10, RADIUS = 12
const TILE_H = 308, FULL = 512, WIDE = 306, SLIM = 196
const rowY = (r) => M + r * (TILE_H + GAP)

// clips: [file, start, seconds of source, seconds on the wall, zoom = 1, vertical crop 0..1 = 0.5]
// (zoomed, high crops cut burnt-in subtitles and letterboxing out)
const TILES = [
  // top row
  { p: 0, r: 0, x: 0, w: SLIM, clips: [['den', 1.9, 1.6, 1.6], ['den', 24.2, 2, 2], ['den', 35.5, 2.4, 2.4], ['den', 95.95, 2, 2]] },
  { p: 0, r: 0, x: SLIM + GAP, w: WIDE, clips: [['mixer', 18.7, 1.7, 2.4], ['mixer', 5.8, 3.2, 3.6, 1.5, 0.15], ['mixer', 77.2, 1.6, 2]] },
  { p: 1, r: 0, x: 0, w: FULL, clips: [['be', 19.8, 2.3, 2.3, 1.25], ['be', 30.2, 1.6, 1.6, 1.25], ['be', 37.6, 1.4, 1.4, 1.25], ['be', 39.4, 2.7, 2.7, 1.25]] },
  { p: 2, r: 0, x: 0, w: WIDE, clips: [['pix', 3.2, 2.2, 2.8], ['pix', 5.8, 1.8, 2.5], ['pix', 21, 2.4, 2.7]] },
  { p: 2, r: 0, x: WIDE + GAP, w: SLIM, clips: [['mixer', 73.7, 1.9, 2.5], ['mixer', 86.4, 2, 2.7], ['mixer', 70.2, 1.6, 2.8]] },
  // middle row, the brightest
  { p: 0, r: 1, x: 0, w: FULL, clips: [['den', 14.5, 4, 4], ['den', 26.5, 4, 4]] },
  { p: 1, r: 1, x: 0, w: FULL, clips: [['fs', 17.55, 1.6, 1.6], ['fs', 9.85, 1.9, 1.9], ['fs', 27.15, 1.8, 1.8], ['fs', 29.1, 2.1, 2.7]] },
  { p: 2, r: 1, x: 0, w: FULL, clips: [['den', 38.2, 4.9, 4.9], ['den', 43.4, 3.1, 3.1]] },
  // bottom row
  { p: 0, r: 2, x: 0, w: WIDE, clips: [['den', 71.1, 2, 2.2, 1.3, 0.1], ['den', 82.4, 2.6, 2.8, 1.3, 0.1], ['den', 79.3, 2.9, 3, 1.3, 0.1]] },
  { p: 0, r: 2, x: WIDE + GAP, w: SLIM, clips: [['mixer', 88.6, 1.7, 2.7], ['pix', 23.8, 2.2, 2.7], ['pix', 34.7, 2, 2.6]] },
  { p: 1, r: 2, x: 0, w: FULL, clips: [['mixer', 30, 3.8, 4.6, 1.35, 0.2], ['mixer', 97.1, 2.7, 3.4]] },
  { p: 2, r: 2, x: 0, w: SLIM, clips: [['den', 86.8, 2.4, 4, 1.5, 0], ['den', 92.8, 2.6, 4, 1.35, 0]] },
  { p: 2, r: 2, x: SLIM + GAP, w: WIDE, clips: [['fs', 31.4, 1.7, 1.8], ['mixer', 0.1, 1.8, 1.8], ['mixer', 10.8, 1.9, 2.4, 1.35, 0.1], ['mixer', 84.7, 1.5, 2]] },
]
for (const t of TILES) {
  const sum = t.clips.reduce((a, c) => a + c[3], 0)
  if (Math.abs(sum - LOOP) > 0.01) throw new Error(`tile p${t.p} r${t.r} x${t.x} runs ${sum}s, not ${LOOP}s`)
}

const run = (args) => {
  const r = spawnSync(ffmpeg, ['-v', 'error', '-y', ...args], { encoding: 'utf8' })
  if (r.status !== 0) throw new Error(r.stderr)
}

// Brightness mask: rounded tiles on black, the outer rows falling off to black like the reference
const mask = Buffer.alloc(W * H)
for (const t of TILES) {
  const x0 = t.p * PANEL + M + t.x, y0 = rowY(t.r)
  for (let y = 0; y < TILE_H; y++) for (let x = 0; x < t.w; x++) {
    const dx = Math.max(RADIUS - x - 0.5, x + 0.5 - (t.w - RADIUS), 0)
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
  const labels = t.clips.map(([file, start, len, out, zoom = 1, cy = 0.5]) => {
    inputs.push('-ss', String(start), '-t', String(len), '-i', path.join(src, `${file}.mp4`))
    const w = Math.ceil((t.w * zoom) / 2) * 2, h = Math.ceil((TILE_H * zoom) / 2) * 2
    graph.push(`[${n}:v]setpts=(PTS-STARTPTS)*${(out / len).toFixed(4)},fps=${FPS},scale=${w}:${h}:force_original_aspect_ratio=increase,` +
      `crop=${t.w}:${TILE_H}:(iw-ow)/2:(ih-oh)*${cy},setsar=1,format=yuv420p,tpad=stop_mode=clone:stop_duration=1,trim=duration=${out},setpts=PTS-STARTPTS[c${n}]`)
    return `[c${n++}]`
  })
  graph.push(`${labels.join('')}concat=n=${labels.length}:v=1:a=0[t${i}]`)
})
graph.push(`color=black:s=${W}x${H}:r=${FPS}:d=${LOOP}[b0]`)
TILES.forEach((t, i) => graph.push(`[b${i}][t${i}]overlay=${t.p * PANEL + M + t.x}:${rowY(t.r)}[b${i + 1}]`))
graph.push(`[b${TILES.length}]format=gbrp[v];[${n}:v]format=gbrp[m];[v][m]blend=all_mode=multiply,format=yuv420p,split[big][s];[s]scale=${W / 2}:${H / 2}[small]`)

const out = (s) => path.join('public/videos', `showreel-${version}${s}`)
const enc = (crf) => ['-t', String(LOOP), '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-g', '48',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart']
run([...inputs, '-loop', '1', '-framerate', String(FPS), '-i', maskFile, '-filter_complex', graph.join(';'),
  '-map', '[big]', ...enc(27), out('.mp4'), '-map', '[small]', ...enc(27), out('-sm.mp4')])
run(['-ss', '3', '-i', out('.mp4'), '-frames:v', '1', '-vf', `scale=${W / 2}:-2`, '-q:v', '5', '-update', '1', out('.jpg')])
fs.rmSync(tmp, { recursive: true })
for (const s of ['.mp4', '-sm.mp4', '.jpg']) console.log(out(s), (fs.statSync(out(s)).size / 1e6).toFixed(2), 'MB')
