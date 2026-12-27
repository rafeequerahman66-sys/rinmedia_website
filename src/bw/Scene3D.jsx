import { Component, Suspense, memo, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'

// Neon-corridor scene used twice on the homepage:
//   variant="hero" — the scroll journey (camera flies down the corridor,
//                    the camera mascot rises, purple screens flip headlines)
//   variant="cta"  — the closing scene (the showreel wall behind the call to action)
// `progressRef.current` (0..1) drives everything, so the scene scrubs with scroll.

// Rin lime, from the logo's square
const BLUE = new THREE.Color('#abd173')
const MASCOT = '/models/directors-chair.glb'
useGLTF.preload(MASCOT)
// The showreel wall on the hero and closing screens, made by scripts/build-showreel.mjs
const REEL = '/videos/showreel-v3'
// The chair's seat faces -x in the file: turn it to a three-quarter view toward the camera
const FACE = Math.PI / 2 - 0.45

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const range = (p, a, b) => clamp((p - a) / (b - a)) // 0..1 inside [a, b]
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

// Soft radial sprite used for every glow (no post-processing needed)
function useGlowTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    grd.addColorStop(0, 'rgba(255,255,255,1)')
    grd.addColorStop(0.35, 'rgba(255,255,255,0.35)')
    grd.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grd
    g.fillRect(0, 0, 128, 128)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
}

// ---------- Corridor: a glossy black floor with one neon strip each side.
// The floor mirrors the mascot and the screens, blurred, like the reference.
function Corridor({ length = 160, color = BLUE }) {
  const glow = useGlowTexture()
  const strips = [-2.4, 2.4]
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -length / 2 + 10]}>
        <planeGeometry args={[80, length]} />
        <MeshReflectorMaterial
          resolution={512} blur={[200, 60]} mixBlur={0.7} mixStrength={30}
          mirror={0.85} depthScale={0} color="#050505" metalness={0.6} roughness={1}
        />
      </mesh>
      {strips.map((x) => (
        <group key={x} position={[x, 0.03, -length / 2 + 10]}>
          <mesh>
            <boxGeometry args={[0.14, 0.05, length]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
            <planeGeometry args={[1.6, length]} />
            <meshBasicMaterial map={glow} color={color} transparent opacity={0.7}
              blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// Keyframe track: [[p, [x, y, z]], ...] eased between neighbours
const track = (p, keys, out) => {
  let i = 0
  while (i < keys.length - 2 && p > keys[i + 1][0]) i++
  const [p0, a] = keys[i]
  const [p1, b] = keys[i + 1]
  const t = ease(clamp((p - p0) / (p1 - p0)))
  return out.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)
}

// Hero journey, by scroll progress. The camera starts high, looking down the corridor
// (the mascot is above the frame, only its reflection shows), tilts up as the mascot
// and the dark screens come into view, drops to floor level for "We are", then
// rises to face the lit screens with the mascot hovering in front.
const CAM_KEYS = [
  [0, [0, 16, 22]], [0.16, [0, 15, 14]], [0.3, [0, 11, 2]], [0.41, [0, 8, -8]],
  [0.47, [0, 1.4, -21.5]], [0.62, [0, 1.4, -23.6]], [0.74, [0, 2, -26.6]],
  [0.84, [0, 2.05, -27]], [1, [0, 1.7, -28.6]],
]
const LOOK_KEYS = [
  [0, [0, 0, -10]], [0.16, [0, 1, -18]], [0.3, [0, 4, -30]], [0.41, [0, 3.5, -34]],
  [0.47, [0, 1.7, -36]], [0.62, [0, 1.6, -36]], [0.74, [0, 2.4, -36]],
  [0.84, [0, 2.4, -36]], [1, [0, 1.4, -36]],
]
const MASCOT_KEYS = [
  [0, [0, 16.5, -18]], [0.16, [0, 15, -22]], [0.3, [0, 12.5, -27]], [0.41, [0, 7.5, -30]],
  [0.47, [0, 2.7, -31.5]], [0.62, [0, 2.2, -32]], [0.74, [0, 2, -31.5]],
  [0.84, [0, 1.6, -31.5]], [1, [0, 1.5, -30.4]],
]

// "DIRECTOR" printed on the chair's canvas backrest, front and back.
// The backrest is the higher of the two canvas panels (Material.001); the seat is the lower one.
function addDirectorLabel(chair) {
  chair.updateMatrixWorld(true)
  const panels = []
  chair.traverse((o) => { if (o.isMesh && o.material?.name === 'Material.001') panels.push(new THREE.Box3().setFromObject(o)) })
  if (!panels.length) return
  const back = panels.reduce((a, b) => (b.max.y > a.max.y ? b : a))
  const size = back.getSize(new THREE.Vector3())
  const center = back.getCenter(new THREE.Vector3())
  // The panel is thinnest along its facing axis; its long side runs across it
  const facingX = size.x < size.z
  const width = facingX ? size.z : size.x
  const depth = facingX ? size.x : size.z

  const c = document.createElement('canvas')
  c.width = 1024; c.height = 256
  const FONT = '400 120px "Krona One", "Arial Black", sans-serif'
  const draw = () => {
    const g = c.getContext('2d')
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, c.width, c.height)
    g.fillStyle = '#0a0a0a'
    g.textAlign = 'center'; g.textBaseline = 'middle'
    g.font = FONT
    const label = 'DIRECTOR'
    // Letter-spaced by hand: canvas letterSpacing is not in every browser yet
    const spacing = 14
    const widths = [...label].map((ch) => g.measureText(ch).width)
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (label.length - 1)
    const fit = Math.min(1, (c.width * 0.92) / total)
    g.setTransform(fit, 0, 0, 1, c.width / 2 - (total * fit) / 2, 0)
    let x = 0
    ;[...label].forEach((ch, k) => { g.fillText(ch, x + widths[k] / 2, c.height / 2 + 6); x += widths[k] + spacing })
  }
  draw()
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  // The display font may still be loading: redraw once it is in
  document.fonts?.load(FONT).then(() => { draw(); tex.needsUpdate = true }).catch(() => {})

  const w = width * 0.82
  const geo = new THREE.PlaneGeometry(w, w / 4)
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 })
  // One label on each face of the backrest, each reading left to right from its own side
  ;[1, -1].forEach((side) => {
    const label3d = new THREE.Mesh(geo, mat)
    label3d.position.copy(center)
    if (facingX) {
      label3d.position.x += side * (depth / 2 + 0.002 * width)
      label3d.rotation.y = side * Math.PI / 2
    } else {
      label3d.position.z += side * (depth / 2 + 0.002 * width)
      label3d.rotation.y = side > 0 ? 0 : Math.PI
    }
    label3d.renderOrder = 2
    chair.add(label3d)
  })
}

// ---------- Mascot: a director's chair, lit by the lime corridor
function Mascot({ progressRef, variant }) {
  const { scene } = useGLTF(MASCOT)
  const model = useMemo(() => {
    const m = scene.clone(true)
    // The model ships on a round display stage; the reference mascot floats on its own
    const stage = []
    m.traverse((o) => { if (o.isMesh && o.material?.name === 'Material.004') stage.push(o) })
    stage.forEach((o) => o.parent.remove(o))
    m.traverse((o) => {
      if (o.isMesh) {
        // Keep the chair's own wood and canvas colours, with a faint lime glow
        o.material = o.material.clone()
        o.material.emissive = BLUE.clone()
        o.material.emissiveIntensity = 0.6
      }
    })
    addDirectorLabel(m)
    const box = new THREE.Box3().setFromObject(m)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    // Fit by height: the round stage under the chair is much wider than the chair is tall
    const fit = 1.8 / size.y
    m.scale.setScalar(fit)
    m.position.set(-center.x * fit, -center.y * fit, -center.z * fit)
    return m
  }, [scene])
  const ref = useRef()
  const glow = useGlowTexture()

  useFrame(({ clock, size }) => {
    const t = clock.getElapsedTime()
    const p = progressRef.current
    const g = ref.current
    if (!g) return
    // Portrait screens show less width, so the mascot shrinks with them
    const fitW = Math.min(1, Math.max(0.55, size.width / size.height / 1.3))
    // Up close the mascot shrinks so it hovers in front of the screens without hiding them
    // ...then swells toward the camera as the clients section rises over the stage
    g.scale.setScalar(fitW * (variant === 'hero' ? 1.6 - 0.6 * ease(range(p, 0.38, 0.5)) - 0.15 * ease(range(p, 0.5, 0.74)) + 0.3 * ease(range(p, 0.82, 1)) : 1))
    if (variant === 'hero') {
      track(p, MASCOT_KEYS, g.position)
      g.position.y += Math.sin(t * 1.2) * 0.08
    } else {
      g.position.set(0, 0.45 + Math.sin(t * 1.2) * 0.06, -4.4)
    }
    g.rotation.y = FACE + Math.sin(t * 0.5) * 0.35 + (variant === "hero" ? p * 0.8 : 0)
    g.rotation.x = Math.sin(t * 0.7) * 0.06
  })

  return (
    <group ref={ref}>
      <primitive object={model} />
      <pointLight color={BLUE} intensity={20} distance={7} position={[0, 0.6, 1.4]} />
      <sprite scale={[4.5, 4.5, 1]} position={[0, 0, -0.6]}>
        <spriteMaterial map={glow} color={BLUE} transparent opacity={0.35}
          blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  )
}

// ---------- Screens: three LED panels sharing one canvas texture
// "WE HELP YOU" stays put; the two big words flip to the next pair.
const WORDS = [
  ['LAUNCH', 'LOUDER'],
  ['EXPLAIN', 'CLEARLY'],
  ['SELL', 'BETTER'],
]
const CYCLE = 2.8 // seconds per pair

function drawWords(ctx, w, h, words, squash) {
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#fff'
  ctx.shadowColor = 'rgba(0,0,0,0.75)'
  ctx.shadowBlur = h * 0.03
  ctx.font = `${h * 0.13}px Anton, Impact, sans-serif`
  ctx.fillText('WE HELP YOU', w / 2, h * 0.14, w * 0.6)
  if (squash <= 0.01) return
  ctx.save()
  ctx.translate(w / 2, h * 0.6)
  ctx.scale(1, squash)
  ctx.font = `${h * 0.3}px Anton, Impact, sans-serif`
  ctx.fillText(words[0], 0, -h * 0.16, w * 0.62)
  ctx.fillText(words[1], 0, h * 0.16, w * 0.62)
  ctx.restore()
}

function drawScreen(ctx, w, h, tone) {
  // Base colour runs left to right, darker at the bottom, like a lit LED wall
  const g = ctx.createLinearGradient(0, 0, w, 0)
  if (tone === 'purple') {
    // Saturated LED wall, darker on the left, like the reference's violet wall
    g.addColorStop(0, '#1d5200'); g.addColorStop(0.5, '#4f9e0c'); g.addColorStop(1, '#8fd63a')
  } else {
    g.addColorStop(0, '#8fbf4f'); g.addColorStop(0.55, '#abd173'); g.addColorStop(1, '#d6efa8')
  }
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  const v = ctx.createLinearGradient(0, 0, 0, h)
  v.addColorStop(0, 'rgba(255,255,255,0.10)')
  v.addColorStop(0.6, 'rgba(0,0,0,0)')
  v.addColorStop(1, 'rgba(0,15,0,0.25)')
  ctx.fillStyle = v
  ctx.fillRect(0, 0, w, h)
  if (tone === 'purple') {
    // Hot spot low in the middle, where the mascot hovers
    const r = ctx.createRadialGradient(w / 2, h * 0.82, 0, w / 2, h * 0.82, w * 0.22)
    r.addColorStop(0, 'rgba(225,255,140,0.32)')
    r.addColorStop(0.4, 'rgba(171,209,115,0.22)')
    r.addColorStop(1, 'rgba(171,209,115,0)')
    ctx.fillStyle = r
    ctx.fillRect(0, 0, w, h)
  }
}

// Squash factor for the big words over one cycle: open, hold, close, blank
function flip(f) {
  if (f < 0.1) return Math.sin((f / 0.1) * (Math.PI / 2))
  if (f < 0.78) return 1
  if (f < 0.88) return Math.cos(((f - 0.78) / 0.1) * (Math.PI / 2))
  return 0
}

// The closing screens stay dimmed so the white call to action reads over the showreel
const CTA_DIM = new THREE.Color().setScalar(0.3)
const PANEL_W = 3.3
const PANEL_H = 5.625 // fits three 16:9 tiles, see scripts/build-showreel.mjs

// The showreel: a still first, then the looping video once it plays. The file is only
// fetched when the visitor starts scrolling, and it stops whenever the screens are out of view.
function useReel(playing, progressRef) {
  const [texture, setTexture] = useState(null)
  const video = useRef(null)
  useEffect(() => {
    let dead = false, videoTex = null
    const posterTex = new THREE.TextureLoader().load(`${REEL}.jpg`, (t) => { if (!dead && !videoTex) setTexture(t) })
    posterTex.colorSpace = THREE.SRGBColorSpace
    const v = document.createElement('video')
    v.muted = v.loop = v.playsInline = true
    v.preload = 'none'
    v.src = window.innerWidth < 768 ? `${REEL}-sm.mp4` : `${REEL}.mp4`
    v.addEventListener('playing', () => {
      if (dead) return
      videoTex = new THREE.VideoTexture(v)
      videoTex.colorSpace = THREE.SRGBColorSpace
      setTexture(videoTex)
    }, { once: true })
    video.current = v
    return () => {
      dead = true
      v.pause(); v.removeAttribute('src'); v.load()
      video.current = null
      posterTex.dispose(); videoTex?.dispose()
    }
  }, [])

  const wants = useRef(false)
  useFrame(() => {
    const v = video.current
    if (!v) return
    const p = progressRef.current
    if (p > 0.03 && v.preload === 'none' && playing) { v.preload = 'auto'; v.load() }
    const want = playing && p > 0.34
    if (want === wants.current) return
    wants.current = want
    // Autoplay can be refused (low-power mode): the still stays up
    if (want) v.play().catch(() => {})
    else v.pause()
  })
  // The render loop stops when the scene leaves the screen, so stop the video from here too
  useEffect(() => () => { wants.current = false; video.current?.pause() }, [playing])
  return texture
}

function Screens({ progressRef, variant, playing }) {
  const hero = variant === 'hero'
  const tone = hero ? 'purple' : 'blue'
  const count = 3
  // Two layers: the lit wall, and the words that sit over it (and over the showreel)
  const [wall, text] = useMemo(() => [0, 1].map(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 2048
    // Each panel's slice keeps the panel's own aspect ratio, so text isn't stretched
    canvas.height = Math.round((2048 / count) * (PANEL_H / PANEL_W))
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    return { ctx: canvas.getContext('2d'), w: canvas.width, h: canvas.height, texture }
  }), [])
  const reelMats = useRef([])
  const textMats = useRef([])
  const reel = useReel(playing, progressRef)
  const group = useRef()
  const mats = useRef([])
  const last = useRef('')
  const glowRef = useRef()

  useEffect(() => {
    drawScreen(wall.ctx, wall.w, wall.h, tone)
    wall.texture.needsUpdate = true
    // Redraw the words once the condensed font has loaded
    document.fonts?.load('100px Anton').then(() => { last.current = '' })
  }, [wall, tone])

  useFrame(({ clock }) => {
    if (hero) {
      const p = progressRef.current
      // Unlit panels show up first, then the wall powers on as the camera arrives
      const show = range(p, 0.36, 0.44)
      const lit = 0.12 + 0.88 * ease(range(p, 0.44, 0.66))
      mats.current.forEach((m, i) => {
        if (!m) return
        m.opacity = i >= count ? show * 0.9 * lit : show
        if (i < count) m.color.setScalar(lit)
      })
      // The showreel powers on with the wall, then dims a little behind the words
      const words = range(p, 0.64, 0.67)
      reelMats.current.forEach((m) => { if (m) { m.opacity = show; m.color.setScalar(ease(range(p, 0.4, 0.5)) * (1 - 0.45 * words)) } })
      textMats.current.forEach((m) => { if (m) m.opacity = words })
      if (glowRef.current) glowRef.current.opacity = 0.5 * show * lit * lit
      if (group.current) group.current.visible = show > 0.001
      if (show <= 0) return
      if (words <= 0) return
      const t = clock.getElapsedTime() / CYCLE
      const idx = Math.floor(t) % WORDS.length
      const sq = flip(t % 1)
      const key = `${idx}:${sq.toFixed(2)}`
      if (key !== last.current) {
        last.current = key
        text.ctx.clearRect(0, 0, text.w, text.h)
        drawWords(text.ctx, text.w, text.h, WORDS[idx], sq)
        text.texture.needsUpdate = true
      }
    }
  })

  const glow = useGlowTexture()
  // One texture across the panels: each panel's UVs cover its own slice
  const geos = useMemo(() => Array.from({ length: count }, (_, i) => {
    const geo = new THREE.PlaneGeometry(PANEL_W, PANEL_H)
    const uv = geo.attributes.uv
    for (let j = 0; j < uv.count; j++) uv.setX(j, (i + uv.getX(j)) / count)
    return geo
  }), [])
  const R = 22
  const step = (PANEL_W + 0.09) / R
  const pos = hero ? [0, 3.91, -36] : [0, 2.91, -6]
  return (
    <group ref={group} position={pos}>
      {geos.map((geo, i) => {
        const k = i - (count - 1) / 2
        return (
          // Panels sit on a shallow arc that curves toward the viewer
          <group key={i} position={[R * Math.sin(k * step), 0, R - R * Math.cos(k * step)]} rotation-y={-k * step}>
            <mesh position-z={-0.02}>
              <planeGeometry args={[PANEL_W + 0.08, PANEL_H + 0.08]} />
              <meshBasicMaterial color={hero ? '#cfe8a8' : '#eef8dc'} transparent opacity={hero ? 0 : 0.6} toneMapped={false}
                ref={(m) => (mats.current[count + i] = m)} />
            </mesh>
            <mesh geometry={geo}>
              <meshBasicMaterial ref={(m) => (mats.current[i] = m)} map={wall.texture} transparent color={hero ? '#fff' : CTA_DIM}
                opacity={hero ? 0 : 1} toneMapped={false} />
            </mesh>
            {reel && (
              <mesh geometry={geo} position-z={0.01}>
                <meshBasicMaterial ref={(m) => (reelMats.current[i] = m)} map={reel} transparent
                  opacity={hero ? 0 : 1} color={hero ? '#fff' : CTA_DIM} toneMapped={false} />
              </mesh>
            )}
            {hero && (
              <mesh geometry={geo} position-z={0.02}>
                <meshBasicMaterial ref={(m) => (textMats.current[i] = m)} map={text.texture} transparent opacity={0}
                  depthWrite={false} toneMapped={false} />
              </mesh>
            )}
          </group>
        )
      })}
      <sprite scale={[count * PANEL_W * 1.9, PANEL_H * 2.2, 1]} position={[0, 0, -1]}>
        <spriteMaterial ref={glowRef} map={glow} color={hero ? '#6fa52a' : '#abd173'} transparent opacity={0.5}
          blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  )
}

// ---------- Camera rig
function Rig({ progressRef, variant }) {
  const look = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, pointer }) => {
    const p = progressRef.current
    if (variant === 'hero') {
      track(p, CAM_KEYS, camera.position)
      camera.position.x += pointer.x * 0.2
      camera.position.y += pointer.y * 0.1
      track(p, LOOK_KEYS, look)
      // Portrait screens are narrow: back away from the screens so all three panels fit
      if (camera.aspect < 1) camera.position.z += (1 - camera.aspect) * 16 * ease(range(p, 0.4, 0.6))
    } else {
      // Closing scene: same framing as the end of the journey, dollying in as it scrolls up
      camera.position.set(pointer.x * 0.15, 1.5 + pointer.y * 0.08, 0.6 + (1 - p) * 3)
      look.set(0, 2.75, -6)
    }
    camera.lookAt(look)
  })
  return null
}

class GLBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}

function Scene3D({ progressRef, variant = 'hero', active = true, playing = active }) {
  const fallback = <div className={`bw-scene-fallback bw-scene-fallback--${variant}`} aria-hidden />
  if (!hasWebGL()) return fallback
  return (
    <GLBoundary fallback={fallback}>
      <Canvas
        className="bw-scene"
        aria-hidden
        frameloop={active ? 'always' : 'never'}
        dpr={[1, 1.75]}
        camera={{ fov: 50, near: 0.1, far: 140, position: [0, 1.2, 8] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor('#000000')
          scene.fog = new THREE.Fog('#000000', 22, 75)
        }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 6, 6]} intensity={1.8} color="#ffffff" />
        <Corridor />
        {/* A model that fails to load must not take the rest of the scene with it */}
        <GLBoundary fallback={null}>
          <Suspense fallback={null}>
            <Mascot progressRef={progressRef} variant={variant} />
          </Suspense>
        </GLBoundary>
        <Screens progressRef={progressRef} variant={variant} playing={playing} />
        <Rig progressRef={progressRef} variant={variant} />
      </Canvas>
    </GLBoundary>
  )
}
export default memo(Scene3D)
