import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { useFontsReady } from '../../hooks/useFontsReady'
import AmbientTicker from '../AmbientTicker'
import Lights from '../Lights'
import OnFirstFrame from '../OnFirstFrame'
import SkyBackdrop from '../environment/SkyBackdrop'
import Room from '../environment/Room'
import Pinboard from '../environment/Pinboard'
import Plants from '../environment/Plants'
import Lamp from '../environment/Lamp'
import Desk from '../props/Desk'
import CRTMonitor from '../props/CRTMonitor'
import Keyboard from '../props/Keyboard'
import Books, { BOOK_STACK_HEIGHT } from '../props/Books'
import Robot from '../props/Robot'
import { GameConsole, Mouse, Mug } from '../props/DeskAccessories'
import SleepingCat from '../characters/SleepingCat'
import { BLINK_OF, CELL_H, CELL_W, FEET_ROW, loadMahiAtlas } from '../characters/pixel/mahiAtlas'
import { PX } from '../journey/escapeChoreography'
import { createCanvasTexture } from '../textures/canvas'
import { CRT, CRT_TOP, KEYBOARD, screenToWorld } from '../layout'

export const PORTRAIT_SRC = '/about/mahi-portrait-960.webp'
/**
 * The portrait is cover-cropped onto the 4.1 × 3.25 screen: full width, the band from 15.5% to
 * 75% of its height (palace domes → face → shirt). `PORTRAIT_OBJECT_POSITION` is the same crop
 * for an <img> with object-fit: cover, so the preview can start exactly where the screen is.
 */
const SCREEN_ASPECT = CRT.screenW / CRT.screenH
const PHOTO_ASPECT = 3 / 4
const CROP_H = PHOTO_ASPECT / SCREEN_ASPECT
const CROP_BOTTOM = 0.25
/** The same crop in texture space (repeat.y, offset.y), for the paper fly-out in PhotoPreview. */
export const PORTRAIT_CROP = { repeatY: CROP_H, offsetY: CROP_BOTTOM }
export const PORTRAIT_OBJECT_POSITION = `50% ${(((1 - CROP_BOTTOM - CROP_H) / (1 - CROP_H)) * 100).toFixed(1)}%`

/** Where Mahi stands on the desk: on the mat, in front of the keyboard's left end. */
const MAHI_AT = new THREE.Vector3(0.2, 0.013, 5.6)
const MAHI_SCALE = 1.2

/**
 * The framed box (world units) the camera fits into whatever aspect the canvas has. Wide canvases
 * see the room (window → lamp); narrow ones (phones, < 640 px) crop in on Mahi, the monitor and the mug.
 */
const FRAME = { position: new THREE.Vector3(3.2, 9.2, 31), target: new THREE.Vector3(4.2, 4.6, 0), width: 17.5, height: 14.5 }
const FRAME_NARROW = { position: new THREE.Vector3(3.6, 8.4, 31), target: new THREE.Vector3(4.3, 3.9, 0), width: 13.6, height: 10.5 }
const frameFor = (canvasWidth: number) => (canvasWidth < 640 ? FRAME_NARROW : FRAME)

export interface ScreenRect {
  left: number
  top: number
  width: number
  height: number
}

/** Fits FRAME into the canvas; a gentle pointer parallax on fine pointers. */
function AboutCamera({ parallax }: { parallax: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  const pointer = useRef(new THREE.Vector2())
  const eased = useRef(new THREE.Vector2())
  const pos = useMemo(() => new THREE.Vector3(), [])

  const frame = frameFor(size.width)
  useEffect(() => {
    const aspect = size.width / size.height
    const distance = frame.position.distanceTo(frame.target)
    const halfTan = Math.max(frame.height / 2 / distance, frame.width / 2 / distance / aspect)
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(halfTan))
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, size, frame, invalidate])

  useEffect(() => {
    if (!parallax) return
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.current.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
      invalidate()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [parallax, invalidate])

  useFrame((_, dt) => {
    if (parallax) {
      eased.current.lerp(pointer.current, 1 - Math.exp(-Math.min(dt, 1 / 30) * 3))
      if (eased.current.distanceToSquared(pointer.current) > 1e-5) invalidate()
    }
    pos.copy(frame.position)
    pos.x += eased.current.x * 0.45
    pos.y -= eased.current.y * 0.25
    camera.position.copy(pos)
    camera.lookAt(frame.target)
  })
  return null
}

/** Reports the monitor screen's on-canvas rectangle (CSS px) whenever it moves. */
function ScreenProbe({ onRect }: { onRect: (r: ScreenRect) => void }) {
  const { camera, size } = useThree()
  const corners = useMemo(
    () =>
      [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sy]) => screenToWorld((sx * CRT.screenW) / 2, (sy * CRT.screenH) / 2, CRT.z.phosphor)),
    [],
  )
  const last = useRef('')
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    let x0 = Infinity
    let y0 = Infinity
    let x1 = -Infinity
    let y1 = -Infinity
    for (const c of corners) {
      v.copy(c).project(camera)
      const x = ((v.x + 1) / 2) * size.width
      const y = ((1 - v.y) / 2) * size.height
      x0 = Math.min(x0, x)
      x1 = Math.max(x1, x)
      y0 = Math.min(y0, y)
      y1 = Math.max(y1, y)
    }
    const key = [x0, y0, x1, y1].map((n) => n.toFixed(1)).join()
    if (key === last.current) return
    last.current = key
    onRect({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 })
  })
  return null
}

/** The photo on the CRT. */
function PhotoMonitor({ animate }: { animate: boolean }) {
  const gl = useThree((s) => s.gl)
  const photo = useLoader(THREE.TextureLoader, PORTRAIT_SRC)
  const screen = useMemo(() => {
    const t = photo.clone()
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
    t.repeat.set(1, CROP_H)
    t.offset.set(0, CROP_BOTTOM)
    t.needsUpdate = true
    return t
  }, [photo, gl])
  useEffect(() => () => screen.dispose(), [screen])
  // The monitor arrives after the first shadow pass (it waits for the photo): bake shadows again.
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    gl.shadowMap.needsUpdate = true
    invalidate()
  }, [gl, invalidate])
  return <CRTMonitor position={CRT.position} rotation={[0, CRT.yaw, 0]} scale={CRT.scale} animate={animate} screen={screen} />
}

/** Pixel Mahi (the homepage atlas), standing on the desk; blinks now and then. */
function DeskMahi({ animate }: { animate: boolean }) {
  const atlas = useMemo(() => loadMahiAtlas(), [])
  const material = useMemo(() => new THREE.MeshBasicMaterial({ map: atlas.texture, alphaTest: 0.5, toneMapped: false, color: '#ffe2c4' }), [atlas])
  const shadow = useMemo(
    () =>
      createCanvasTexture(64, 32, (ctx) => {
        const g = ctx.createRadialGradient(32, 16, 2, 32, 16, 30)
        g.addColorStop(0, 'rgba(30,14,10,0.55)')
        g.addColorStop(1, 'rgba(30,14,10,0)')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, 64, 32)
      }),
    [],
  )
  const shown = useRef('')
  const show = (frame: 'frontIdle' | 'frontBlink') => {
    if (shown.current === frame) return
    shown.current = frame
    const [u, v] = atlas.uv[frame]
    atlas.texture.repeat.set(...atlas.repeat)
    atlas.texture.offset.set(u, v)
  }
  show('frontIdle')
  useEffect(
    () => () => {
      atlas.texture.dispose()
      material.dispose()
      shadow.dispose()
    },
    [atlas, material, shadow],
  )
  useFrame(({ clock }) => {
    if (!animate) return
    // A 0.14 s blink every ~4.2 s.
    show(clock.elapsedTime % 4.2 < 0.14 ? (BLINK_OF.frontIdle ?? 'frontBlink') as 'frontBlink' : 'frontIdle')
  })
  const h = CELL_H * PX * MAHI_SCALE
  // Plane centre above the feet: the cell's feet row sits (FEET_ROW + 1 - CELL_H / 2) px below its middle.
  const centreY = (FEET_ROW + 1 - CELL_H / 2) * PX * MAHI_SCALE
  return (
    <group position={MAHI_AT}>
      <mesh position={[0, centreY, 0]} material={material}>
        <planeGeometry args={[CELL_W * PX * MAHI_SCALE, h]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.05]}>
        <planeGeometry args={[1.5, 0.6]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

/**
 * About page workstation — the homepage's room and props, recomposed: the CRT shows Mahi's
 * photo, pixel Mahi stands on the desk, the cat sleeps on the monitor. On-demand rendering,
 * ambient motion at 30 fps only while visible, static shadows.
 */
export default function AboutScene({ onReady, onScreenRect }: { onReady?: () => void; onScreenRect: (r: ScreenRect) => void }) {
  const reduced = usePrefersReducedMotion()
  const animate = !reduced
  const wrapper = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(true)
  const fontsReady = useFontsReady(['500 22px "JetBrains Mono"', '600 34px "JetBrains Mono"', '700 30px "JetBrains Mono"'])
  const fine = useMemo(() => window.matchMedia('(pointer: fine)').matches, [])

  useEffect(() => {
    const el = wrapper.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '100px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrapper} className="absolute inset-0" aria-hidden>
      {fontsReady && (
        <Canvas
          frameloop={inView ? 'demand' : 'never'}
          shadows={{ type: THREE.PCFSoftShadowMap }}
          dpr={[1, 1.75]}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          camera={{ fov: 30, near: 0.5, far: 200, position: FRAME.position.toArray() }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 1.05
            gl.shadowMap.autoUpdate = false
            gl.shadowMap.needsUpdate = true
          }}
        >
          {animate && inView && <AmbientTicker fps={30} />}
          <color attach="background" args={['#24161c']} />
          <AboutCamera parallax={animate && fine} />
          <ScreenProbe onRect={onScreenRect} />
          <Lights />

          <SkyBackdrop position={[-6, 11.2, -42]} />
          <Room />
          <Pinboard position={[11.4, 5.8, -4.45]} />
          <Plants animate={animate} />
          <Lamp position={[9.4, 8.35, 0.6]} target={[-5, -8.35, 2.2]} animate={animate} />

          <Desk />
          <Books position={[0.3, 0, 1.0]} rotation={[0, -0.1, 0]} scale={0.95} />
          <Robot position={[0.45, BOOK_STACK_HEIGHT * 0.95, 0.9]} rotation={[0, 0.3, 0]} scale={0.85} />
          <Keyboard position={KEYBOARD.position} rotation={[0, KEYBOARD.yaw, 0]} scale={KEYBOARD.scale} />
          <Mouse position={[8.2, 0, 3.4]} rotation={[0, 0.2, 0]} scale={1.1} />
          <Mug position={[10.2, 0, 2.0]} rotation={[0, Math.PI - 0.4, 0]} scale={1.02} />
          <GameConsole position={[-3.6, 0, 2.8]} rotation={[0, 0.14, 0]} />
          <SleepingCat position={[5.9, CRT_TOP, -0.15]} rotation={[0, CRT.yaw * 0.5, 0]} width={2.4} animate={animate} />
          <DeskMahi animate={animate} />

          {/* The monitor waits for the photo; the loader stays up until it's on screen. */}
          <Suspense fallback={null}>
            <PhotoMonitor animate={animate} />
            <OnFirstFrame onReady={onReady} />
          </Suspense>
        </Canvas>
      )}
    </div>
  )
}
