import { useMemo } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import AmbientTicker from '../../../scene/AmbientTicker'
import OnFirstFrame from '../../../scene/OnFirstFrame'
import { Arch, BlossomTree, Observatory, Skyline, Tower } from '../environment/DreamBuilding'
import { DREAM, DreamContext, type DreamSettings } from '../environment/dreamContext'
import FloatingBridge from '../environment/FloatingBridge'
import FloatingIsland from '../environment/FloatingIsland'
import FlyingCar from '../environment/FlyingCar'
import ParallaxLayer from '../environment/ParallaxLayer'
import PixelCloud from '../environment/PixelCloud'
import { Moon, Planet, Stars } from '../environment/SkyElements'

/** Where the characters stand, in canvas pixels (bottom-centre of their DOM anchor). */
export interface Ground {
  x: number
  y: number
  w: number
}

const CAM_Z = 14
const FOV = 38

type V3 = [number, number, number]

/**
 * Lays the world out in screen fractions per depth (fx, fy ∈ −1…1 at depth z), so the
 * composition holds from wide desktop to portrait phone. Every object is its own component.
 */
function World({ ground, quality }: { ground: Ground | null; quality: DreamSettings['quality'] }) {
  const { camera, size, viewport } = useThree()
  const low = quality === 'low'

  const L = useMemo(() => {
    const vp = (z: number) => viewport.getCurrentViewport(camera, new THREE.Vector3(0, 0, z), size)
    const at = (fx: number, fy: number, z: number): V3 => {
      const v = vp(z)
      return [(fx * v.width) / 2, (fy * v.height) / 2, z]
    }
    const span = (z: number) => vp(z).width
    const tall = (z: number) => vp(z).height
    return { at, span, tall }
  }, [camera, size, viewport])

  // Foreground island under the characters' DOM anchor (depth 0 = the screen plane at z = 0).
  const fore = useMemo(() => {
    if (!ground || !size.height) return null
    const wpp = L.tall(0) / size.height
    const r = Math.max(1.4, (ground.w * wpp) / 2) * 1.12
    return { pos: [(ground.x - size.width / 2) * wpp, (size.height / 2 - ground.y) * wpp + 0.02 * r, -0.35 * r] as V3, r }
  }, [ground, size.width, size.height, L])

  // Landscape keeps the centre gap between copy and card busy; portrait (phones, tablets
  // upright) keeps the top clear for the headline and fills the band beside the characters.
  const portrait = size.width < size.height
  const isle = portrait
    ? { observatory: L.at(0.5, 0.0, -24), arch: L.at(0.12, -0.22, -30), towers: L.at(0.9, 0.18, -36), garden: L.at(0.7, -0.5, -18), islet: L.at(0.35, 0.3, -42) }
    : { observatory: L.at(-0.04, 0.04, -24), arch: L.at(-0.32, -0.1, -30), towers: L.at(0.36, 0.34, -36), garden: L.at(0.62, -0.42, -18), islet: L.at(0.1, 0.5, -42) }
  const sky = portrait
    ? { moon: L.at(0.62, 0.8, -60), moonR: L.tall(-60) * 0.045, ringed: L.at(-0.7, 0.92, -62), pink: L.at(0.78, 0.42, -58) }
    : { moon: L.at(0.08, 0.55, -60), moonR: L.tall(-60) * 0.075, ringed: L.at(-0.34, 0.74, -62), pink: L.at(0.66, 0.36, -58) }
  const skyW = L.span(-44) * 1.25
  const wrapAt = (z: number) => L.span(z) * 0.65

  return (
    <>
      <hemisphereLight args={['#f7c9dc', '#3b2450', 1.25]} />
      <directionalLight position={[10, 8, 6]} intensity={1.6} color="#ffc8a0" />
      <ambientLight intensity={0.25} color={DREAM.lavender} />

      {/* Sky — farthest, moves most with scroll */}
      <ParallaxLayer depth={1}>
        <Stars count={low ? 110 : 260} width={L.span(-70) * 1.1} height={L.tall(-70) * 0.55} y={-L.tall(-70) * 0.02} z={-70} />
        <Moon position={sky.moon} radius={sky.moonR} />
        <Planet position={sky.ringed} radius={L.tall(-62) * 0.024} color={DREAM.peach} ring={DREAM.lavender} />
        <Planet position={sky.pink} radius={L.tall(-58) * 0.014} color={DREAM.pink} />
      </ParallaxLayer>

      {/* Distant city + horizon cloud bank */}
      <ParallaxLayer depth={0.7}>
        <Skyline width={skyW} baseY={L.at(0, -0.14, -44)[1]} z={-44} count={low ? 26 : 46} />
        {Array.from({ length: low ? 3 : 5 }, (_, i) => (
          <PixelCloud key={i} position={[(i / (low ? 2 : 4) - 0.5) * skyW, L.at(0, -0.22, -38)[1], -38]} width={skyW / 3.2} seed={20 + i} speed={0.12} wrap={wrapAt(-38)} />
        ))}
      </ParallaxLayer>

      {/* Mid world: islands, bridges, traffic */}
      <ParallaxLayer depth={0.4}>
        <FloatingIsland position={isle.towers} radius={2.4} seed={1}>
          <Tower position={[-0.8, 0, 0.2]} height={2.6} />
          <Tower position={[0.5, 0, -0.4]} height={3.6} radius={0.38} roof={DREAM.orange} />
          <Tower position={[1.1, 0, 0.7]} height={1.6} radius={0.26} body={DREAM.peach} roof={DREAM.lavender} />
        </FloatingIsland>
        <FloatingIsland position={isle.arch} radius={2.6} seed={2}>
          <Arch position={[0, 0.15, 0]} radius={1.5} />
          <BlossomTree position={[-1.6, 0, 0.8]} size={0.7} />
          <Tower position={[1.7, 0, -0.6]} height={1.8} radius={0.3} roof={DREAM.lavender} />
        </FloatingIsland>
        <FloatingIsland position={isle.islet} radius={1} seed={5} bob={0.1}>
          <BlossomTree position={[0, 0, 0]} size={0.45} color={DREAM.lavender} />
        </FloatingIsland>
        <FloatingIsland position={isle.observatory} radius={2.2} seed={3}>
          <Observatory position={[0.2, 0, -0.2]} radius={0.95} />
          <BlossomTree position={[-1.3, 0, 0.6]} size={0.6} />
        </FloatingIsland>
        <FloatingBridge from={[isle.observatory[0] - 2, isle.observatory[1] + 0.05, isle.observatory[2]]} to={[isle.arch[0] + 2.4, isle.arch[1] + 0.05, isle.arch[2]]} sag={0.9} />
        <FloatingBridge from={[isle.observatory[0] + 2, isle.observatory[1] + 0.05, isle.observatory[2]]} to={[isle.towers[0] - 2.2, isle.towers[1] + 0.05, isle.towers[2]]} sag={0.8} width={0.55} />

        {(low
          ? [[0.3, -26, 1.9, 1], [0.05, -20, 1.4, -1], [0.44, -34, 2.2, -1]]
          : [[0.3, -26, 1.9, 1], [0.05, -20, 1.4, -1], [0.44, -34, 2.2, -1], [0.18, -30, 1.6, 1], [-0.12, -22, 1.2, 1], [0.58, -38, 2.6, 1]]
        ).map(([fy, z, speed, dir], i) => (
          <FlyingCar
            key={i}
            lane={[L.at(0, fy, z)[1], z]}
            speed={speed}
            dir={dir as 1 | -1}
            start={((i * 0.37) % 1 - 0.5) * wrapAt(z) * 2}
            wrap={wrapAt(z)}
            color={[DREAM.cream, DREAM.orange, DREAM.lavender, DREAM.peach][i % 4]}
            light={[DREAM.pink, DREAM.window, DREAM.crystal][i % 3]}
            scale={1.3}
          />
        ))}
      </ParallaxLayer>

      {/* Near: garden island and big low clouds */}
      <ParallaxLayer depth={0.18}>
        <FloatingIsland position={isle.garden} radius={1.6} seed={4}>
          <BlossomTree position={[-0.4, 0, 0.2]} size={0.55} />
          <BlossomTree position={[0.6, 0, -0.3]} size={0.42} color={DREAM.lavender} />
        </FloatingIsland>
        <PixelCloud position={L.at(-0.55, -0.86, -12)} width={L.span(-12) * 0.42} seed={7} speed={0.18} wrap={wrapAt(-12)} />
        {!low && <PixelCloud position={L.at(0.55, -0.92, -14)} width={L.span(-14) * 0.46} seed={8} speed={0.16} wrap={wrapAt(-14)} />}
        <PixelCloud position={L.at(0.78, 0.74, -30)} width={L.span(-30) * 0.22} seed={9} speed={0.1} wrap={wrapAt(-30)} opacity={0.9} />
      </ParallaxLayer>

      {/* Pinned: the island Mahi and the cat stand on (no parallax, no bob — it must stay under the DOM characters). */}
      {fore && <FloatingIsland position={fore.pos} radius={fore.r} seed={6} bob={0} rotation={0.2} />}
    </>
  )
}

/** The dreamworld canvas. Demand-rendered: ~30 fps only while `animate`, otherwise one frame per change. */
export default function DreamworldScene({ settings, ground, active, onReady }: { settings: DreamSettings; ground: Ground | null; active: boolean; onReady?: () => void }) {
  return (
    <Canvas
      frameloop={active ? 'demand' : 'never'}
      // No tone mapping: the pastel palette renders exactly as authored.
      flat
      dpr={settings.quality === 'low' ? [1, 1.25] : [1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      camera={{ position: [0, 0, CAM_Z], fov: FOV, near: 0.5, far: 120 }}
      style={{ position: 'absolute', inset: 0 }}
      aria-hidden
    >
      <fog attach="fog" args={[DREAM.skyFog, 26, 78]} />
      <DreamContext.Provider value={settings}>
        <World ground={ground} quality={settings.quality} />
        {settings.animate && <AmbientTicker fps={30} />}
        <OnFirstFrame onReady={onReady} />
      </DreamContext.Provider>
    </Canvas>
  )
}
