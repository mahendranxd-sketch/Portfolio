import { useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { createTerminalScreen } from '../textures/terminalScreen'
import { createLabelTexture, createStickyNoteTexture } from '../textures/propTextures'
import { sceneControls, SCENE_COLORS } from '../sceneControls'
import { CRT } from '../layout'
import { journey } from '../journey/journeyState'

const { W, H, D, screenW: SCREEN_W, screenH: SCREEN_H, screenY: SCREEN_Y, holeW: HOLE_W, holeH: HOLE_H } = CRT

function roundedRect(path: THREE.Path, w: number, h: number, r: number, cy = 0) {
  const x = -w / 2
  const y = cy - h / 2
  path.moveTo(x + r, y)
  path.lineTo(x + w - r, y)
  path.quadraticCurveTo(x + w, y, x + w, y + r)
  path.lineTo(x + w, y + h - r)
  path.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  path.lineTo(x + r, y + h)
  path.quadraticCurveTo(x, y + h, x, y + h - r)
  path.lineTo(x, y + r)
  path.quadraticCurveTo(x, y, x + r, y)
  return path
}

/**
 * Plastic frame with a real screen-shaped opening, spanning z ∈ [zBack, zFront].
 * Bevels grow the outline outward and shrink the opening, so both are pre-compensated.
 */
function useFrameGeometry(outer: [number, number, number], outerY: number, zBack: number, zFront: number, bevel: number) {
  return useMemo(() => {
    const [ow, oh, or] = outer
    const shape = roundedRect(new THREE.Shape(), ow - 2 * bevel, oh - 2 * bevel, Math.max(0.01, or - bevel), outerY) as THREE.Shape
    shape.holes.push(roundedRect(new THREE.Path(), HOLE_W + 2 * bevel, HOLE_H + 2 * bevel, 0.14 + bevel, SCREEN_Y))
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: zFront - zBack - 2 * bevel,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: 10,
    })
    geo.translate(0, 0, zBack + bevel)
    return geo
  }, [outer, outerY, zBack, zFront, bevel])
}

const BEZEL_OUTER: [number, number, number] = [W, H, 0.32]
const RING_OUTER: [number, number, number] = [SCREEN_W + 0.42, SCREEN_H + 0.42, 0.2]

/** Gently bowed CRT glass: a subdivided plane pushed forward at the centre. */
function useCurvedPlane(width: number, height: number, bulge: number) {
  return useMemo(() => {
    const geo = new THREE.PlaneGeometry(width, height, 24, 18)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) / (width / 2)
      const v = pos.getY(i) / (height / 2)
      pos.setZ(i, bulge * (1 - 0.5 * u * u - 0.5 * v * v))
    }
    geo.computeVertexNormals()
    return geo
  }, [width, height, bulge])
}

function createGlassTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 256, 256)
  g.addColorStop(0, 'rgba(255,240,220,0.16)')
  g.addColorStop(0.35, 'rgba(255,240,220,0.03)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  const r = ctx.createRadialGradient(128, 128, 90, 128, 128, 190)
  r.addColorStop(0, 'rgba(0,0,0,0)')
  r.addColorStop(1, 'rgba(0,0,0,0.5)')
  ctx.fillStyle = r
  ctx.fillRect(0, 0, 256, 256)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

type Props = ThreeElements['group'] & { animate?: boolean }

export default function CRTMonitor({ animate = true, ...groupProps }: Props) {
  const root = useRef<THREE.Group>(null!)
  const terminal = useMemo(() => createTerminalScreen(), [])
  const label = useMemo(() => createLabelTexture('MAHIVERSEE', '#7d6a58', SCENE_COLORS.plastic), [])
  const sticky = useMemo(() => createStickyNoteTexture(), [])
  const glassTex = useMemo(() => createGlassTexture(), [])
  const phosphor = useCurvedPlane(SCREEN_W, SCREEN_H, 0.04)
  const glass = useCurvedPlane(SCREEN_W, SCREEN_H, 0.1)
  const bezel = useFrameGeometry(BEZEL_OUTER, 0, -D / 2, D / 2, 0.12)
  const ring = useFrameGeometry(RING_OUTER, SCREEN_Y, CRT.z.phosphor + 0.01, CRT.z.ringFront, 0.03)
  const cursorOn = useRef(true)
  const boot = useRef({ typed: animate ? 0 : Infinity })

  useEffect(() => sceneControls.register('crt', root.current), [])
  useEffect(
    () => () => {
      ;[terminal.texture, label, sticky, glassTex].forEach((t) => t.dispose())
    },
    [terminal, label, sticky, glassTex],
  )

  // Storyboard 01 · BOOT (page-load trigger): terminal types out, then Mahi materialises.
  useEffect(() => {
    const state = boot.current
    if (!animate) {
      state.typed = Infinity
      terminal.render({ typed: Infinity, cursor: false })
      journey.bootReveal = 1
      return
    }
    state.typed = 0
    terminal.render({ typed: 0, cursor: true })
    journey.bootReveal = 0
    const tl = gsap.timeline({ delay: 0.5 })
    tl.to(state, {
      typed: terminal.totalChars,
      duration: 2.2,
      ease: 'none',
      onUpdate: () => terminal.render({ typed: Math.floor(state.typed), cursor: true }),
    })
    tl.to(journey, { bootReveal: 1, duration: 0.6, ease: 'steps(8)' }, '-=0.3')
    return () => {
      tl.kill()
    }
  }, [animate, terminal])

  // Blinking block cursor once booted (≈2 texture uploads per second).
  useFrame(({ clock }) => {
    if (!animate || boot.current.typed < terminal.totalChars) return
    const on = Math.floor(clock.elapsedTime * 2) % 2 === 0
    if (on !== cursorOn.current) {
      cursorOn.current = on
      terminal.render({ typed: Infinity, cursor: on })
    }
  })

  const plastic = <meshStandardMaterial color={SCENE_COLORS.plastic} roughness={0.55} />

  return (
    <group ref={root} {...groupProps}>
      {/* Stand */}
      <mesh position={[0, 0.18, -0.9]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.36, 2.6]} />
        <meshStandardMaterial color={SCENE_COLORS.plasticShade} roughness={0.6} />
      </mesh>

      <group position={[0, 0.36 + H / 2, 0]}>
        {/* Front bezel — a frame with a real opening so Mahi can be masked by it and climb through */}
        <mesh geometry={bezel} castShadow receiveShadow>
          {plastic}
        </mesh>

        {/* Tapered tube housing */}
        <mesh position={[0, 0.05, -D / 2 - 1.45]} rotation={[Math.PI / 2, Math.PI / 4, 0]} scale={[1.05, 1, 0.9]} castShadow receiveShadow>
          <cylinderGeometry args={[3.55, 2.2, 2.9, 4, 1]} />
          <meshStandardMaterial color={SCENE_COLORS.plasticShade} roughness={0.6} flatShading />
        </mesh>
        <mesh position={[0, 0.05, -D / 2 - 3.0]} castShadow>
          <boxGeometry args={[2.4, 2.2, 0.4]} />
          <meshStandardMaterial color={SCENE_COLORS.plasticShade} roughness={0.6} />
        </mesh>

        {/* Side vents (visible on the camera-facing side) */}
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[W / 2 + 0.005, 1.4 - i * 0.28, -0.05]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.7, 0.07]} />
            <meshStandardMaterial color="#8d7660" roughness={0.9} />
          </mesh>
        ))}

        {/* Screen recess ring; its bottom inner wall is the ledge Mahi climbs onto */}
        <mesh geometry={ring}>
          <meshStandardMaterial color="#cdb18f" roughness={0.7} />
        </mesh>

        {/* Depth stack inside the opening: phosphor → (Mahi, world-space) → glass */}
        <mesh geometry={phosphor} position={[0, SCREEN_Y, CRT.z.phosphor]}>
          <meshBasicMaterial map={terminal.texture} toneMapped={false} />
        </mesh>
        <mesh geometry={glass} position={[0, SCREEN_Y, CRT.z.glass]}>
          <meshBasicMaterial map={glassTex} transparent depthWrite={false} toneMapped={false} />
        </mesh>

        {/* Screen glow spill */}
        <pointLight position={[0, SCREEN_Y, D / 2 + 1.2]} color="#9fe07a" intensity={3} distance={6} decay={1.5} />

        {/* Badge + power button */}
        <mesh position={[-1.55, -H / 2 + 0.45, D / 2 + 0.002]}>
          <planeGeometry args={[1.6, 0.3]} />
          <meshBasicMaterial map={label} toneMapped={false} color="#efe2cf" />
        </mesh>
        <mesh position={[1.9, -H / 2 + 0.45, D / 2 + 0.05]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.1, 0.38, 4, 12]} />
          <meshStandardMaterial color={SCENE_COLORS.primary} emissive={SCENE_COLORS.primary} emissiveIntensity={0.6} roughness={0.4} />
        </mesh>

        {/* Smiley sticky note on the top-right corner */}
        <mesh position={[W / 2 - 0.55, H / 2 - 0.45, CRT.z.ringFront + 0.03]} rotation={[0.05, -0.08, 0.12]}>
          <planeGeometry args={[1.05, 1.05]} />
          <meshStandardMaterial map={sticky} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  )
}
