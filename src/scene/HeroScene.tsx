import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { useBreakpoint } from '../hooks/useBreakpoint'
import { useFontsReady } from '../hooks/useFontsReady'
import AmbientTicker from './AmbientTicker'
import CameraRig from './CameraRig'
import Lights from './Lights'
import SkyBackdrop from './environment/SkyBackdrop'
import Room from './environment/Room'
import Pinboard from './environment/Pinboard'
import Plants from './environment/Plants'
import Lamp from './environment/Lamp'
import ForegroundFoliage from './environment/ForegroundFoliage'
import Desk from './props/Desk'
import CRTMonitor from './props/CRTMonitor'
import Keyboard from './props/Keyboard'
import Books, { BOOK_STACK_HEIGHT } from './props/Books'
import Robot from './props/Robot'
import { Mouse, Mug } from './props/DeskAccessories'
import ReceiptPrinter from './printer/ReceiptPrinter'
import SleepingCat from './characters/SleepingCat'
import MahiCharacter from './characters/MahiCharacter'
import EscapeDriver from './journey/EscapeDriver'
import SelectionStage from './selection/SelectionStage'
import { CRT, CRT_TOP, KEYBOARD } from './layout'
import { sceneControls } from './sceneControls'
import OnFirstFrame from './OnFirstFrame'
import { journey } from './journey/journeyState'

// Dev-only handle for automated scroll/jitter checks.
if (import.meta.env.DEV) Object.assign(window, { __mahiverse: { sceneControls, journey } })

/**
 * Hero workstation (Hero Blueprint v1.0 · B. Scene Breakdown & Layers 01–06).
 * Layer 07 (UI) is plain HTML rendered above this canvas.
 */
export default function HeroScene({ onReady }: { onReady?: () => void } = {}) {
  const reducedMotion = usePrefersReducedMotion()
  const breakpoint = useBreakpoint()
  const wrapper = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(true)
  const animate = !reducedMotion
  const fontsReady = useFontsReady(['500 22px "JetBrains Mono"', '600 34px "JetBrains Mono"', '700 30px "JetBrains Mono"'])

  // Stop rendering entirely once the hero scrolls out of view.
  useEffect(() => {
    const el = wrapper.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '100px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Always on-demand: static frames cost nothing; ambient motion ticks at 30fps while visible.
  const frameloop = inView ? 'demand' : 'never'

  if (!fontsReady) return <div ref={wrapper} className="absolute inset-0" aria-hidden />

  return (
    <div ref={wrapper} className="absolute inset-0" aria-hidden>
      <Canvas
        frameloop={frameloop}
        shadows={{ type: THREE.PCFSoftShadowMap }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ fov: 30, near: 0.5, far: 200, position: [2, 8, 25] }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          // Lights and props are static, so shadow maps render once. The scroll journey must set
          // gl.shadowMap.needsUpdate = true (or autoUpdate) when it moves shadow casters.
          gl.shadowMap.autoUpdate = false
          gl.shadowMap.needsUpdate = true
        }}
      >
        <OnFirstFrame onReady={onReady} />
        {animate && inView && <AmbientTicker fps={30} />}
        <color attach="background" args={['#2a1a22']} />
        {/* Driver before rig: the camera must read this frame's journey offsets. */}
        <EscapeDriver animate={animate} stacked={breakpoint === 'mobile'} />
        <CameraRig breakpoint={breakpoint} parallax={animate && breakpoint === 'desktop'} />
        <Lights />

        {/* Layer 01 */}
        <SkyBackdrop position={[-6, 11.2, -42]} />
        {/* Layers 02–03 */}
        <Room />
        <Pinboard position={[11.4, 5.8, -4.45]} />
        <Plants animate={animate} />
        <Lamp position={[9.4, 8.35, 0.6]} target={[-5, -8.35, 2.2]} animate={animate} />

        {/* Layer 04 — props */}
        <Desk />
        <Books position={[0.3, 0, 1.0]} rotation={[0, -0.1, 0]} scale={0.95} />
        <Robot position={[0.45, BOOK_STACK_HEIGHT * 0.95, 0.9]} rotation={[0, 0.3, 0]} scale={0.85} />
        <Keyboard position={KEYBOARD.position} rotation={[0, KEYBOARD.yaw, 0]} scale={KEYBOARD.scale} />
        <Mouse position={[8.2, 0, 3.4]} rotation={[0, 0.2, 0]} scale={1.1} />
        <Mug position={[10.2, 0, 2.0]} rotation={[0, Math.PI - 0.4, 0]} scale={1.02} />
        {/* The résumé printer (HTML button + dialog: components/hero/PrintResume) */}
        <ReceiptPrinter position={[-3.5, 0, 2.6]} rotation={[0, 0.22, 0]} scale={1.2} />

        {/* Layer 05 */}
        <CRTMonitor position={CRT.position} rotation={[0, CRT.yaw, 0]} scale={CRT.scale} animate={animate} />

        {/* Layer 06 — characters. Mahi is a world-space actor; at progress 0 he stands inside the tube. */}
        <MahiCharacter />
        <SleepingCat position={[5.9, CRT_TOP, -0.15]} rotation={[0, CRT.yaw * 0.5, 0]} width={2.4} animate={animate} />

        {/* TASK 05 — plinths + anchors for the two path cards (HTML) */}
        <SelectionStage anchored={breakpoint !== 'mobile'} />

        <ForegroundFoliage position={[-5.2, 5, 16]} />
      </Canvas>
    </div>
  )
}
