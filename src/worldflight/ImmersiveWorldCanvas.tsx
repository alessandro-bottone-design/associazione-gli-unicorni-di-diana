import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Component, Suspense, useEffect, useMemo, useRef } from 'react'
import type { ReactNode } from 'react'
import {
  BufferAttribute,
  Box3,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DynamicDrawUsage,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Points,
  TextureLoader,
  TubeGeometry,
  Vector3,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { chapters, illustrations, solidarity } from '@/content'
import type { SolidarityProduct } from '@/content'
import { dracoLoader } from './draco'
import { sampleRainbow } from './rainbow'

const defaultMerchUrls = solidarity.map((item) => item.glb)

class CanvasErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onError()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

function makeDotTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30)
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
    grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.92)')
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 64, 64)
  }
  return new CanvasTexture(canvas)
}

function sampleHeartPoints(image: HTMLImageElement, count: number): Float32Array {
  const canvas = document.createElement('canvas')
  canvas.width = 288
  canvas.height = 288
  const ctx = canvas.getContext('2d')
  if (!ctx) return new Float32Array(count * 3)

  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const ink: number[] = []
  let minX = canvas.width
  let minY = canvas.height
  let maxX = 0
  let maxY = 0

  for (let offset = 0; offset < data.length; offset += 4) {
    if (data[offset + 3] < 110 || data[offset] + data[offset + 1] + data[offset + 2] > 440) continue
    const idx = offset / 4
    const x = idx % canvas.width
    const y = Math.floor(idx / canvas.width)
    ink.push(idx)
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x)
    maxY = Math.max(maxY, y)
  }

  const out = new Float32Array(count * 3)
  if (!ink.length) return out

  const span = Math.max(1, maxX - minX, maxY - minY)
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2

  for (let i = 0; i < count; i++) {
    const pixel = ink[Math.floor(((i + 0.5) * ink.length) / count)]
    const px = pixel % canvas.width
    const py = Math.floor(pixel / canvas.width)
    out[i * 3] = (px - cx) / span
    out[i * 3 + 1] = (cy - py) / span
    out[i * 3 + 2] = (MathUtils.seededRandom(i * 19 + 7) - 0.5) * 0.14
  }
  return out
}

function buildFormations(heartPts: Float32Array, count: number, narrow: boolean, aspect: number) {
  // 9 formations corresponding to the 9 vertical sections:
  // 0: #inizio, 1: #storia, 2: #obiettivi, 3: #progetti,
  // 4: #nuovi-eventi, 5: #eventi, 6: #gadget, 7: #omaggi, 8: #contatti
  const formations = Array.from({ length: 9 }, () => new Float32Array(count * 3))
  const half = Math.floor(count / 2)
  const spreadX = Math.min(4.85, aspect * (narrow ? 2.1 : 2.95))

  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const hx = heartPts[i3]
    const hy = heartPts[i3 + 1]
    const hz = heartPts[i3 + 2]
    const r1 = MathUtils.seededRandom(i * 31 + 11)

    // --- 0. #inizio: Two large 3D Winged Hearts flanking the central Big Logo ---
    {
      const isLeft = i < half
      const localIdx = isLeft ? i : i - half
      const sIdx = Math.min(count - 1, localIdx * 2) * 3
      const lx = heartPts[sIdx]
      const ly = heartPts[sIdx + 1]
      const lz = heartPts[sIdx + 2]
      const scale = narrow ? 2.15 : 3.45
      const cx = isLeft ? -spreadX : spreadX
      const cy = narrow ? 0.45 : 0.18
      const tiltY = isLeft ? 0.24 : -0.24
      const cosT = Math.cos(tiltY)
      const sinT = Math.sin(tiltY)
      const sx = lx * scale
      const sy = ly * scale
      const sz = lz * scale
      formations[0][i3] = cx + (sx * cosT + sz * sinT)
      formations[0][i3 + 1] = cy + sy
      formations[0][i3 + 2] = -sx * sinT + sz * cosT
    }

    // --- 1. #storia: Winged Heart Halo & Flowing Aura on the RIGHT around Diana's portrait ---
    {
      const cx = narrow ? 0 : Math.min(3.1, spreadX * 0.78)
      const cy = narrow ? -0.6 : 0.08
      const scale = narrow ? 2.8 : 4.1
      formations[1][i3] = cx + hx * scale
      formations[1][i3 + 1] = cy + hy * scale
      formations[1][i3 + 2] = hz * 2.5 - 0.4
    }

    // --- 2. #obiettivi: Double Ascending Rainbow Streams on Left & Right edges ---
    {
      const isLeft = i % 2 === 0
      const side = isLeft ? -1 : 1
      const streamT = (Math.floor(i / 2) / Math.max(1, half - 1)) * 2 - 1 // -1 .. 1
      const wave = Math.sin(streamT * Math.PI * 1.6 + (isLeft ? 0 : 1.2))
      const xBase = side * (narrow ? 1.85 : Math.min(4.75, spreadX * 1.08))
      formations[2][i3] = xBase + wave * 0.65 + (r1 - 0.5) * 0.45
      formations[2][i3 + 1] = streamT * 3.3 + hy * 0.4
      formations[2][i3 + 2] = Math.cos(streamT * Math.PI * 1.4) * 1.1 - 0.5
    }

    // --- 3. #progetti: Twin Winged Constellation flanking the left & right edges of ExpandableGallery ---
    {
      const isLeft = i < half
      const localIdx = isLeft ? i : i - half
      const sIdx = Math.min(count - 1, localIdx * 2) * 3
      const scale = narrow ? 2.1 : 3.35
      const cx = (isLeft ? -1 : 1) * (narrow ? 1.85 : Math.min(4.65, spreadX * 1.05))
      const cy = narrow ? 1.45 : 0.65
      formations[3][i3] = cx + heartPts[sIdx] * scale * 0.85
      formations[3][i3 + 1] = cy + heartPts[sIdx + 1] * scale
      formations[3][i3 + 2] = -0.9 + heartPts[sIdx + 2] * 2
    }

    // --- 4. #nuovi-eventi: Large Sculptural 3D Winged Heart on the LEFT (cards are on the right) ---
    {
      const cx = narrow ? 0 : -Math.min(3.15, spreadX * 0.78)
      const cy = narrow ? 1.55 : 0.12
      const scale = narrow ? 2.75 : 4.35
      const tiltY = 0.28
      const cosT = Math.cos(tiltY)
      const sinT = Math.sin(tiltY)
      const sx = hx * scale
      const sy = hy * scale
      const sz = hz * scale
      formations[4][i3] = cx + (sx * cosT + sz * sinT)
      formations[4][i3 + 1] = cy + sy
      formations[4][i3 + 2] = 0.35 + (-sx * sinT + sz * cosT)
    }

    // --- 5. #eventi: 3D Tilted Orbital Ring around the Event Sphere on the RIGHT ---
    {
      const cx = narrow ? 0 : Math.min(2.35, spreadX * 0.58)
      const cy = narrow ? -0.45 : -0.05
      if (i < count * 0.72) {
        const ringAngle = (i / (count * 0.72)) * Math.PI * 2
        const radius = (narrow ? 1.95 : 2.75) + (r1 - 0.5) * 0.42
        const rx = Math.cos(ringAngle) * radius
        const ry = Math.sin(ringAngle) * radius * 0.42
        const rz = Math.sin(ringAngle) * radius * 0.85
        // Tilt the orbital ring 24 degrees
        const tilt = 0.42
        formations[5][i3] = cx + rx * Math.cos(tilt) - ry * Math.sin(tilt)
        formations[5][i3 + 1] = cy + rx * Math.sin(tilt) + ry * Math.cos(tilt)
        formations[5][i3 + 2] = rz - 0.4
      } else {
        // Winged heart emblem inside/behind the sphere
        const sIdx = Math.min(count - 1, Math.floor(((i - count * 0.72) / (count * 0.28)) * count)) * 3
        const scale = narrow ? 1.9 : 2.7
        formations[5][i3] = cx + heartPts[sIdx] * scale
        formations[5][i3 + 1] = cy + heartPts[sIdx + 1] * scale
        formations[5][i3 + 2] = -0.9
      }
    }

    // --- 6. #gadget: Luminous 3D Pedestal Halo on the LEFT around the 3D Gadget Models ---
    {
      const cx = narrow ? 0 : -Math.min(2.45, spreadX * 0.6)
      const cy = narrow ? 1.05 : -0.05
      if (i < count * 0.65) {
        const sIdx = Math.min(count - 1, Math.floor((i / (count * 0.65)) * count)) * 3
        const scale = narrow ? 2.6 : 4.05
        formations[6][i3] = cx + heartPts[sIdx] * scale
        formations[6][i3 + 1] = cy + heartPts[sIdx + 1] * scale
        formations[6][i3 + 2] = -1.25
      } else {
        // Horizontal pedestal light ring beneath/around the 3D gadget
        const ringAngle = ((i - count * 0.65) / (count * 0.35)) * Math.PI * 2
        const radius = (narrow ? 1.45 : 2.1) + (r1 - 0.5) * 0.25
        formations[6][i3] = cx + Math.cos(ringAngle) * radius
        formations[6][i3 + 1] = cy - 1.15 + Math.sin(ringAngle) * 0.28
        formations[6][i3 + 2] = Math.sin(ringAngle) * radius * 0.75 - 0.4
      }
    }

    // --- 7. #omaggi: smaller winged heart + double pedestal ring on the LEFT (same layout as #gadget, different silhouette) ---
    {
      const cx = narrow ? 0 : -Math.min(2.45, spreadX * 0.6)
      const cy = narrow ? 1.05 : -0.05
      if (i < count * 0.65) {
        const sIdx = Math.min(count - 1, Math.floor((i / (count * 0.65)) * count)) * 3
        const scale = narrow ? 2.05 : 3.2
        formations[7][i3] = cx + heartPts[sIdx] * scale
        formations[7][i3 + 1] = cy + 0.1 + heartPts[sIdx + 1] * scale
        formations[7][i3 + 2] = -1.25
      } else {
        // Two concentric horizontal rings beneath/around the free gadgets
        const ringAngle = ((i - count * 0.65) / (count * 0.35)) * Math.PI * 2 * 2
        const outer = i % 2 === 0
        const radius = (narrow ? (outer ? 1.6 : 1.05) : outer ? 1.9 : 1.5) + (r1 - 0.5) * 0.2
        formations[7][i3] = cx + Math.cos(ringAngle) * radius
        formations[7][i3 + 1] = cy - 1.1 + Math.sin(ringAngle) * 0.26 + (outer ? 0 : 0.06)
        formations[7][i3 + 2] = Math.sin(ringAngle) * radius * 0.75 - 0.4
      }
    }

    // --- 8. #contatti (Peak Finale): Grand Monumental 3D Winged Heart centered above Contacts ---
    {
      const scale = narrow ? 3.25 : 5.15
      const cy = narrow ? 1.45 : 1.18
      formations[8][i3] = hx * scale
      formations[8][i3 + 1] = cy + hy * scale
      formations[8][i3 + 2] = 0.45 + hz * 2.2
    }
  }

  return formations
}

function buildParticleColors(heartPts: Float32Array, count: number): Float32Array {
  let minX = Infinity
  let maxX = -Infinity
  for (let i = 0; i < count; i++) {
    const x = heartPts[i * 3]
    minX = Math.min(minX, x)
    maxX = Math.max(maxX, x)
  }
  const spanX = Math.max(0.001, maxX - minX)
  const color = new Color()
  const deepViolet = new Color('#44205c')
  const colors = new Float32Array(count * 3)

  for (let i = 0; i < count; i++) {
    const nx = (heartPts[i * 3] - minX) / spanX
    sampleRainbow(nx, color).lerp(deepViolet, 0.12).toArray(colors, i * 3)
  }
  return colors
}

function makeAmbientStars(count = 340) {
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const color = new Color()
  const pearl = new Color('#f6edfc')

  for (let i = 0; i < count; i++) {
    positions[i * 3] = Math.sin(i * 17.381) * (6 + (i % 9))
    positions[i * 3 + 1] = Math.cos(i * 4.763) * (3.5 + (i % 6))
    positions[i * 3 + 2] = -2 - ((i * 11.71) % 24)
    sampleRainbow((i % 23) / 22, color).lerp(pearl, 0.25).toArray(colors, i * 3)
  }
  return {
    positions: new Float32BufferAttribute(positions, 3),
    colors: new Float32BufferAttribute(colors, 3),
  }
}

function makeBackgroundRibbon(side: number) {
  const curve = new CatmullRomCurve3([
    new Vector3(side * 6.5, -1.6, -2.5),
    new Vector3(side * 3.8, -0.8, -5.5),
    new Vector3(side * 1.4, -1.9, -9.0),
    new Vector3(side * 3.2, 0.4, -13.0),
    new Vector3(0, 0.9, -16.5),
  ])
  const geometry = new TubeGeometry(curve, 140, 0.022, 6, false)
  const { position } = geometry.attributes
  const colors = new Float32Array(position.count * 3)
  const color = new Color()

  for (let i = 0; i < position.count; i++) {
    const t = i / Math.max(1, position.count - 1)
    sampleRainbow(side > 0 ? 1 - t : t, color).toArray(colors, i * 3)
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  return geometry
}

// Halo slots around the foreground model on the LEFT side of the viewport (one set per gadget group)
const HALO_SLOTS: Record<'solidale' | 'gratuito', { desktop: [number, number, number][]; mobile: [number, number, number][] }> = {
  solidale: {
    desktop: [
      [-3.95, 1.15, -1.75],
      [-0.85, 1.15, -1.75],
      [-2.35, 1.75, -2.3],
    ],
    mobile: [
      [-1.25, 1.85, -1.85],
      [1.25, 1.85, -1.85],
      [0, 2.3, -2.2],
    ],
  },
  gratuito: {
    desktop: [
      [-4.2, 1.6, -1.5],
      [-0.65, 1.25, -1.4],
    ],
    mobile: [
      [-1.2, 1.95, -1.4],
      [1.2, 1.95, -1.4],
    ],
  },
}

interface WorldProps {
  gadgets: readonly SolidarityProduct[]
  selectedSolidaleId: string
  selectedOmaggioId: string
  onSelectGadget: (id: string) => void
  reducedMotion: boolean
}

function ImmersiveWorld({ gadgets, selectedSolidaleId, selectedOmaggioId, onSelectGadget, reducedMotion }: WorldProps) {
  const heartTexture = useLoader(TextureLoader, illustrations.wingedHeart)
  const gltfs = useLoader(GLTFLoader, defaultMerchUrls, (loader) => loader.setDRACOLoader(dracoLoader))
  const { camera, gl, invalidate, size } = useThree()

  const narrow = size.width / Math.max(1, size.height) < 0.98
  const aspect = size.width / Math.max(1, size.height)
  const count = narrow ? 1150 : 2200

  const pointsRef = useRef<Points>(null!)
  const starsRef = useRef<Points>(null!)
  const ribbonsRef = useRef<Group>(null!)
  const gadgetGroupRef = useRef<Group>(null!)
  const itemRefs = useRef<(Group | null)[]>([])
  const hoveredGadgetIndex = useRef<number | null>(null)
  const presenceByIndex = useRef<number[]>([])

  const scrollState = useRef({
    targetAct: 0,
    currentAct: 0,
    velocity: 0,
    sectionTops: [] as number[],
  })

  const pointerState = useRef({
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
  })

  const dragState = useRef({
    active: false,
    moved: 0,
    lastX: 0,
    lastY: 0,
    yaw: 0,
    pitch: 0.06,
    yawVel: 0,
  })

  const dot = useMemo(makeDotTexture, [])
  const stars = useMemo(() => makeAmbientStars(340), [])
  const ribbons = useMemo(() => [-1, 1].map((s) => makeBackgroundRibbon(s)), [])

  const { formations, colors, phases } = useMemo(() => {
    const heartPts = sampleHeartPoints(heartTexture.image, count)
    const builtFormations = buildFormations(heartPts, count, narrow, aspect)
    const builtColors = buildParticleColors(heartPts, count)
    const builtPhases = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      builtPhases[i] = MathUtils.seededRandom(i * 73 + 19) * Math.PI * 2
    }
    return {
      formations: builtFormations,
      colors: new BufferAttribute(builtColors, 3),
      phases: builtPhases,
    }
  }, [heartTexture.image, count, narrow, aspect])

  const positions = useMemo(
    () => new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage),
    [count],
  )

  const scenesByUrl = useMemo(() => {
    const map = new Map<string, Group>()
    defaultMerchUrls.forEach((url, index) => {
      if (gltfs[index]?.scene) {
        map.set(url, gltfs[index].scene)
      }
    })
    return map
  }, [gltfs])

  const items = gadgets.length > 0 ? gadgets : solidarity

  const clonedScenes = useMemo(
    () =>
      items.map((item) => {
        const template = scenesByUrl.get(item.glb) ?? gltfs[0]?.scene
        return template ? template.clone(true) : new Group()
      }),
    [items, scenesByUrl, gltfs],
  )

  // Per-item normalization for the "gratuito" group: thin/long items (pen) get a boost so all three read at similar visual size
  const normScales = useMemo(() => {
    const measures = clonedScenes.map((scene) => {
      const size = new Box3().setFromObject(scene).getSize(new Vector3())
      const dims = [size.x, size.y, size.z].sort((a, b) => b - a)
      return (dims[0] + dims[1]) / 2
    })
    const gratuitoMeasures = measures.filter((m, i) => items[i]?.kind === 'gratuito' && m > 0)
    const ref = gratuitoMeasures.length
      ? gratuitoMeasures.reduce((a, b) => a + b, 0) / gratuitoMeasures.length
      : 1
    return measures.map((m, i) =>
      items[i]?.kind === 'gratuito' && m > 0 ? MathUtils.clamp(ref / m, 0.5, 3) : 1,
    )
  }, [clonedScenes, items])

  const currentTransforms = useMemo(
    () => items.map(() => ({ x: -2.35, y: 0, z: 0, scale: 0.001 })),
    [items],
  )

  // Per-item layout: group (kind), whether it is the group's hero and its halo rank among the same-kind items
  const layout = useMemo(() => {
    const selectedIds: Record<'solidale' | 'gratuito', string> = {
      solidale: selectedSolidaleId,
      gratuito: selectedOmaggioId,
    }
    const heroIndex: Record<'solidale' | 'gratuito', number> = { solidale: -1, gratuito: -1 }
    ;(['solidale', 'gratuito'] as const).forEach((kind) => {
      const idx = items.findIndex((item) => item.kind === kind && item.id === selectedIds[kind])
      heroIndex[kind] = idx >= 0 ? idx : items.findIndex((item) => item.kind === kind)
    })
    const haloCount = { solidale: 0, gratuito: 0 }
    return items.map((item, index) => {
      const isHero = heroIndex[item.kind] === index
      const haloRank = isHero ? -1 : haloCount[item.kind]++
      return { kind: item.kind, isHero, haloRank }
    })
  }, [items, selectedSolidaleId, selectedOmaggioId])

  useEffect(() => {
    itemRefs.current.length = items.length
  }, [items.length])

  useEffect(() => () => dot.dispose(), [dot])
  useEffect(() => () => ribbons.forEach((r) => r.dispose()), [ribbons])

  useEffect(() => {
    dragState.current.yaw = 0
    dragState.current.pitch = 0.06
    dragState.current.yawVel = 0
    if (reducedMotion) invalidate()
  }, [selectedSolidaleId, selectedOmaggioId, reducedMotion, invalidate])

  // Measure the 9 section offsets and map vertical scroll -> continuous act index [0 .. 8]
  useEffect(() => {
    function measureSections() {
      const tops = chapters.map(({ id }) => {
        const el = document.getElementById(id)
        if (!el) return 0
        const rect = el.getBoundingClientRect()
        return rect.top + window.scrollY
      })
      scrollState.current.sectionTops = tops
    }

    function computeTargetAct() {
      const tops = scrollState.current.sectionTops
      if (!tops.length) measureSections()
      const y = window.scrollY + window.innerHeight * 0.34
      if (y <= tops[0]) {
        scrollState.current.targetAct = 0
        return
      }
      for (let i = 0; i < tops.length - 1; i++) {
        const start = tops[i]
        const end = Math.max(start + 1, tops[i + 1])
        if (y >= start && y <= end) {
          scrollState.current.targetAct = i + (y - start) / (end - start)
          return
        }
      }
      scrollState.current.targetAct = tops.length - 1
    }

    measureSections()
    computeTargetAct()
    scrollState.current.currentAct = scrollState.current.targetAct

    const onScroll = () => {
      computeTargetAct()
      if (reducedMotion) invalidate()
    }
    const onResize = () => {
      measureSections()
      computeTargetAct()
      if (reducedMotion) invalidate()
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    const timer = window.setTimeout(onResize, 450)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.clearTimeout(timer)
    }
  }, [size.width, size.height, reducedMotion, invalidate])

  // Global pointer tracking for 3D world parallax + particle ripple + 3D gadget drag rotation
  useEffect(() => {
    const dom = gl.domElement

    function onPointerDown(event: PointerEvent) {
      if (event.button !== 0) return
      const act = scrollState.current.currentAct
      // #gadget (act 6) and #omaggi (act 7) stages
      if (act < 5.35 || act > 7.65) return
      dragState.current.active = true
      dragState.current.moved = 0
      dragState.current.lastX = event.clientX
      dragState.current.lastY = event.clientY
      dragState.current.yawVel = 0
      dom.style.cursor = 'grabbing'
    }

    function onPointerMove(event: PointerEvent) {
      pointerState.current.targetX = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      pointerState.current.targetY = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1)

      if (!dragState.current.active) return
      const dx = event.clientX - dragState.current.lastX
      const dy = event.clientY - dragState.current.lastY
      dragState.current.lastX = event.clientX
      dragState.current.lastY = event.clientY
      dragState.current.moved += Math.hypot(dx, dy)
      dragState.current.yaw += dx * 0.012
      dragState.current.yawVel = dx * 0.008
      dragState.current.pitch = MathUtils.clamp(dragState.current.pitch + dy * 0.005, -0.45, 0.45)
    }

    function onPointerUp() {
      if (!dragState.current.active) return
      dragState.current.active = false
      dom.style.cursor = hoveredGadgetIndex.current !== null ? 'pointer' : ''
    }

    dom.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    return () => {
      dom.style.cursor = ''
      dom.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [gl])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const time = state.clock.elapsedTime

    // 1. Lerped scroll-craft playhead
    const s = scrollState.current
    const lerpRate = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt)
    const prevAct = s.currentAct
    s.currentAct = MathUtils.lerp(s.currentAct, s.targetAct, lerpRate)
    s.velocity = (s.currentAct - prevAct) / Math.max(0.001, dt)

    // 2. Lerped pointer state & camera world parallax
    const p = pointerState.current
    p.currentX = MathUtils.lerp(p.currentX, p.targetX, 1 - Math.exp(-6.5 * dt))
    p.currentY = MathUtils.lerp(p.currentY, p.targetY, 1 - Math.exp(-6.5 * dt))

    const parallaxX = reducedMotion ? 0 : p.currentX * 0.36
    const parallaxY = reducedMotion ? 0 : p.currentY * 0.24
    camera.position.set(parallaxX, parallaxY, 11)
    camera.lookAt(parallaxX * 0.25, parallaxY * 0.25, 0)

    // 3. Ambient starfield & ribbons continuous gentle drift
    if (starsRef.current && !reducedMotion) {
      starsRef.current.rotation.y = time * 0.018 + p.currentX * 0.05
      starsRef.current.rotation.x = Math.sin(time * 0.12) * 0.03 + p.currentY * 0.04
      starsRef.current.position.y = (s.currentAct * 0.45) % 3.5
    }
    if (ribbonsRef.current && !reducedMotion) {
      ribbonsRef.current.position.y = Math.sin(time * 0.45) * 0.18
      ribbonsRef.current.rotation.z = Math.sin(time * 0.25) * 0.025
    }

    // 4. Rainbow Pointcloud Morphing + Perpetual 60fps Harmonic Motion + Mouse Ripple
    const clampedAct = MathUtils.clamp(s.currentAct, 0, formations.length - 1)
    const indexA = Math.floor(clampedAct)
    const indexB = Math.min(formations.length - 1, indexA + 1)
    const mixT = MathUtils.smoothstep(clampedAct - indexA, 0, 1)

    const formA = formations[indexA]
    const formB = formations[indexB]
    const posArr = positions.array as Float32Array

    const cursorWorldX = p.currentX * (5.8 * aspect * 0.65)
    const cursorWorldY = p.currentY * 3.9
    const velStretch = reducedMotion ? 0 : MathUtils.clamp(s.velocity * 0.08, -0.45, 0.45)

    // Orbital rotation angle from Act 5 (#eventi) through Act 6 (#gadget) and Act 7 (#omaggi)
    const orbitWeight =
      MathUtils.smoothstep(clampedAct, 4.3, 4.85) * (1 - MathUtils.smoothstep(clampedAct, 7.2, 7.75))
    const orbitSpin = reducedMotion ? 0 : time * 0.28 * orbitWeight
    const cosSpin = Math.cos(orbitSpin)
    const sinSpin = Math.sin(orbitSpin)
    const orbitCenterX =
      clampedAct < 5.5
        ? narrow
          ? 0
          : Math.min(2.35, Math.min(4.85, aspect * 2.95) * 0.58)
        : narrow
          ? 0
          : -Math.min(2.45, Math.min(4.85, aspect * 2.95) * 0.6)

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const phase = phases[i]

      let bx = MathUtils.lerp(formA[i3], formB[i3], mixT)
      let by = MathUtils.lerp(formA[i3 + 1], formB[i3 + 1], mixT)
      let bz = MathUtils.lerp(formA[i3 + 2], formB[i3 + 2], mixT)

      // Apply slow orbital rotation when in Act 5 / 6
      if (orbitWeight > 0.01 && i >= count * 0.65) {
        const relX = bx - orbitCenterX
        const rotX = relX * cosSpin - bz * sinSpin
        const rotZ = relX * sinSpin + bz * cosSpin
        bx = orbitCenterX + rotX
        bz = rotZ
      }

      // Perpetual 60fps organic wave & breathing motion
      if (!reducedMotion) {
        const waveAmp = 0.075 + Math.abs(velStretch) * 0.14
        bx += Math.sin(time * 1.45 + phase) * waveAmp
        by += Math.cos(time * 1.2 + phase * 1.3) * waveAmp + velStretch * Math.sin(phase)
        bz += Math.sin(time * 0.95 + phase * 0.7) * (waveAmp * 1.4)

        // Interactive pointer ripple repulsion in 3D space
        const dx = bx - cursorWorldX
        const dy = by - cursorWorldY
        const distSq = dx * dx + dy * dy
        if (distSq < 1.85 && distSq > 0.0001) {
          const dist = Math.sqrt(distSq)
          const push = (1 - dist / 1.36) * 0.42
          if (push > 0) {
            bx += (dx / dist) * push
            by += (dy / dist) * push
            bz += push * 0.55
          }
        }
      }

      posArr[i3] = bx
      posArr[i3 + 1] = by
      posArr[i3 + 2] = bz
    }
    positions.needsUpdate = true

    // 5. 3D Gadget Models Stage on the LEFT: solidali at Act 6 (#gadget), gratuiti at Act 7 (#omaggi)
    const presenceSolidale =
      MathUtils.smoothstep(clampedAct, 5.25, 5.75) * (1 - MathUtils.smoothstep(clampedAct, 6.3, 6.75))
    const presenceGratuito =
      MathUtils.smoothstep(clampedAct, 6.25, 6.75) * (1 - MathUtils.smoothstep(clampedAct, 7.3, 7.75))
    const gadgetVisible = presenceSolidale > 0.005 || presenceGratuito > 0.005
    gadgetGroupRef.current.visible = gadgetVisible

    if (gadgetVisible) {
      const heroPos: [number, number, number] = narrow
        ? [0, 0.95, 2.2]
        : [-Math.min(2.35, aspect * 1.55), -0.12, 2.4]
      const heroBaseScale = narrow ? 1.52 : 2.05
      const haloBaseScale = narrow ? 0.65 : 0.88

      if (!dragState.current.active) {
        if (Math.abs(dragState.current.yawVel) > 0.0004) {
          dragState.current.yaw += dragState.current.yawVel
          dragState.current.yawVel *= Math.pow(0.06, dt)
        } else if (!reducedMotion) {
          dragState.current.yaw += dt * 0.36
        }
      }

      const itemLerp = 1 - Math.exp(-8.5 * dt)

      items.forEach((item, index) => {
        const group = itemRefs.current[index]
        if (!group) return

        const presence = item.kind === 'gratuito' ? presenceGratuito : presenceSolidale
        presenceByIndex.current[index] = presence
        group.visible = presence > 0.005
        if (!group.visible) return

        const info = layout[index]
        const isSelected = info.isHero
        const isHovered = hoveredGadgetIndex.current === index
        const slots = narrow ? HALO_SLOTS[item.kind].mobile : HALO_SLOTS[item.kind].desktop
        const slotPos = slots[Math.max(0, info.haloRank) % slots.length]

        const targetPos = isSelected ? heroPos : slotPos
        const kindHaloBoost = item.kind === 'gratuito' ? 1.9 : 1
        const targetScale =
          (isSelected ? heroBaseScale : haloBaseScale * kindHaloBoost * (isHovered ? 1.12 : 1)) *
          presence *
          (normScales[index] ?? 1)

        const cur = currentTransforms[index] ?? {
          x: targetPos[0],
          y: targetPos[1],
          z: targetPos[2],
          scale: targetScale,
        }
        cur.x = MathUtils.lerp(cur.x, targetPos[0], itemLerp)
        cur.y = MathUtils.lerp(cur.y, targetPos[1], itemLerp)
        cur.z = MathUtils.lerp(cur.z, targetPos[2], itemLerp)
        cur.scale = MathUtils.lerp(cur.scale, targetScale, itemLerp)

        const floatY = !reducedMotion
          ? Math.sin(time * 1.45 + index * 1.6) * (isSelected ? 0.04 : 0.025)
          : 0

        group.position.set(cur.x, cur.y + floatY, cur.z)
        group.scale.setScalar(Math.max(0.001, cur.scale))

        if (isSelected) {
          group.rotation.set(dragState.current.pitch, dragState.current.yaw, 0)
        } else {
          const restYaw = (info.haloRank - 0.5) * 0.4 + (isHovered ? 0.16 : 0)
          group.rotation.set(0.08, restYaw, 0)
        }
      })
    }
  })

  return (
    <>
      <ambientLight color="#f9f3ff" intensity={1.35} />
      <directionalLight color="#ffffff" position={[-4, 6, 7]} intensity={2.25} />
      <directionalLight color="#d7e6ff" position={[3, 4, -5]} intensity={1.75} />

      {/* Background Ambient Starlight */}
      <points ref={starsRef}>
        <bufferGeometry>
          <primitive object={stars.positions} attach="attributes-position" />
          <primitive object={stars.colors} attach="attributes-color" />
        </bufferGeometry>
        <pointsMaterial vertexColors size={0.055} transparent opacity={0.48} depthWrite={false} />
      </points>

      {/* Deep-space Rainbow Light Ribbons */}
      <group ref={ribbonsRef}>
        {ribbons.map((geometry, idx) => (
          <mesh key={idx} geometry={geometry}>
            <meshBasicMaterial vertexColors transparent opacity={0.42} />
          </mesh>
        ))}
      </group>

      {/* Main Living Rainbow Pointcloud (Winged Hearts & Morphing Constellations — Zero Unicorns) */}
      <points ref={pointsRef} frustumCulled={false} renderOrder={2}>
        <bufferGeometry>
          <primitive object={positions} attach="attributes-position" />
          <primitive object={colors} attach="attributes-color" />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          size={narrow ? 0.095 : 0.086}
          map={dot}
          transparent
          opacity={0.94}
          depthWrite={false}
        />
      </points>

      {/* 3D Gadget Models Stage on the Left in Act 6 (#gadget) and Act 7 (#omaggi) */}
      <group ref={gadgetGroupRef} visible={false}>
        <pointLight position={[-2.2, 2.4, 4.5]} intensity={11} distance={18} decay={2} color="#fffaff" />
        <pointLight position={[-4.2, 0.2, 3.0]} intensity={6} distance={15} decay={2} color="#efe4ff" />
        {items.map((product, index) => (
          <group
            key={product.id}
            ref={(el) => {
              itemRefs.current[index] = el
            }}
            onPointerOver={(event) => {
              if ((presenceByIndex.current[index] ?? 0) < 0.5) return
              event.stopPropagation()
              hoveredGadgetIndex.current = index
              gl.domElement.style.cursor = layout[index]?.isHero ? 'grab' : 'pointer'
            }}
            onPointerOut={(event) => {
              event.stopPropagation()
              if (hoveredGadgetIndex.current === index) {
                hoveredGadgetIndex.current = null
                gl.domElement.style.cursor = dragState.current.active ? 'grabbing' : ''
              }
            }}
            onClick={(event) => {
              if ((presenceByIndex.current[index] ?? 0) < 0.5) return
              event.stopPropagation()
              if (dragState.current.moved > 8) return
              onSelectGadget(product.id)
            }}
          >
            <primitive object={clonedScenes[index]} />
          </group>
        ))}
      </group>
    </>
  )
}

export function ImmersiveWorldCanvas({
  gadgets,
  selectedSolidaleId,
  selectedOmaggioId,
  onSelectGadget,
  reducedMotion,
  isGadgetChapter,
  onUnavailable,
}: {
  gadgets: readonly SolidarityProduct[]
  selectedSolidaleId: string
  selectedOmaggioId: string
  onSelectGadget: (id: string) => void
  reducedMotion: boolean
  /** True while #gadget or #omaggi is the active chapter (enables pointer events on the canvas). */
  isGadgetChapter: boolean
  onUnavailable: () => void
}) {
  return (
    <div
      className={`immersive-world-stage${isGadgetChapter ? ' is-gadget-active' : ''}`}
      aria-hidden="true"
    >
      <CanvasErrorBoundary onError={onUnavailable}>
        <Suspense fallback={null}>
          <Canvas
            flat
            frameloop={reducedMotion ? 'demand' : 'always'}
            dpr={[1, typeof window !== 'undefined' && window.innerWidth < 840 ? 1.25 : 1.5]}
            camera={{ fov: 42, position: [0, 0, 11], near: 0.1, far: 60 }}
            gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          >
            <CanvasErrorBoundary onError={onUnavailable}>
              <ImmersiveWorld
                gadgets={gadgets}
                selectedSolidaleId={selectedSolidaleId}
                selectedOmaggioId={selectedOmaggioId}
                onSelectGadget={onSelectGadget}
                reducedMotion={reducedMotion}
              />
            </CanvasErrorBoundary>
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>
    </div>
  )
}

export default ImmersiveWorldCanvas
