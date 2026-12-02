import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { DREAM, useDream } from './dreamContext'

let trailTexture: THREE.Texture | null = null
/** Horizontal fade (transparent → colour) for the light trail; shared by every car. */
function trail() {
  if (trailTexture) return trailTexture
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 4
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 128, 0)
  g.addColorStop(0, 'rgba(255,255,255,0)')
  g.addColorStop(1, 'rgba(255,255,255,1)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 4)
  trailTexture = new THREE.CanvasTexture(c)
  return trailTexture
}

/**
 * Hover car crossing the skyline on a straight lane with a gentle sway: capsule body, glass
 * canopy, head/tail lights and an additive light trail. Wraps at ±`wrap` on x.
 */
export default function FlyingCar({
  lane,
  speed = 1.6,
  dir = 1,
  start = 0,
  wrap = 30,
  color = DREAM.cream,
  light = DREAM.pink,
  scale = 1,
}: {
  lane: [number, number]
  speed?: number
  dir?: 1 | -1
  start?: number
  wrap?: number
  color?: string
  light?: string
  scale?: number
}) {
  const { animate } = useDream()
  const group = useRef<THREE.Group>(null)
  const t = useRef(start)
  const map = useMemo(trail, [])

  useFrame((_, dt) => {
    const g = group.current
    if (!g || !animate) return
    const d = Math.min(dt, 0.1)
    t.current += d
    g.position.x += speed * dir * d
    if (g.position.x * dir > wrap) g.position.x = -wrap * dir
    g.position.y = lane[0] + Math.sin(t.current * 1.3) * 0.08
  })

  return (
    <group ref={group} position={[start, lane[0], lane[1]]} scale={scale} rotation={[0, dir > 0 ? 0 : Math.PI, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.16, 0.5, 3, 8]} />
        <meshLambertMaterial color={color} flatShading />
      </mesh>
      <mesh position={[0.06, 0.13, 0]} scale={[1.3, 0.75, 0.9]}>
        <sphereGeometry args={[0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshLambertMaterial color={DREAM.lavender} emissive={DREAM.violet} emissiveIntensity={0.4} flatShading />
      </mesh>
      <mesh position={[0.43, 0, 0]}>
        <boxGeometry args={[0.04, 0.07, 0.18]} />
        <meshBasicMaterial color="#fff6e6" />
      </mesh>
      <mesh position={[-0.43, 0, 0]}>
        <boxGeometry args={[0.04, 0.07, 0.2]} />
        <meshBasicMaterial color={light} />
      </mesh>
      <mesh position={[-1.55, 0, 0]}>
        <planeGeometry args={[2.2, 0.06]} />
        <meshBasicMaterial map={map} color={light} transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}
