import { useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { DREAM, useDream } from './dreamContext'

/**
 * Floating island: grass slab, stone rim, faceted rock underside with hanging shards and a
 * glowing crystal. The group origin is the centre of the grass top, so `children` (buildings,
 * trees) sit on it at y = 0. `bob` gives a slow float (off when motion is off).
 */
export default function FloatingIsland({
  position,
  radius = 2,
  seed = 0,
  bob = 0.14,
  rotation = 0,
  children,
}: {
  position: [number, number, number]
  radius?: number
  seed?: number
  bob?: number
  rotation?: number
  children?: ReactNode
}) {
  const { animate } = useDream()
  const group = useRef<THREE.Group>(null)
  const t = useRef(seed * 3.1)

  useFrame((_, dt) => {
    const g = group.current
    if (!g || !bob || !animate) return
    t.current += Math.min(dt, 0.1)
    g.position.y = position[1] + Math.sin(t.current * 0.55) * bob
  })

  const r = radius
  return (
    <group ref={group} position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, -0.14 * r, 0]}>
        <cylinderGeometry args={[r, r * 0.96, 0.28 * r, 9]} />
        {/* A touch of self-colour keeps the meadow fresh under the pink sky light. */}
        <meshLambertMaterial color={DREAM.grass} emissive={DREAM.grassDark} emissiveIntensity={0.35} flatShading />
      </mesh>
      <mesh position={[0, -0.38 * r, 0]}>
        <cylinderGeometry args={[r * 0.95, r * 0.82, 0.22 * r, 9]} />
        <meshLambertMaterial color={DREAM.stone} flatShading />
      </mesh>
      <mesh position={[0, -0.49 * r - 0.7 * r, 0]} rotation={[Math.PI, 0.3, 0]}>
        <coneGeometry args={[r * 0.84, 1.4 * r, 8]} />
        <meshLambertMaterial color={DREAM.rock} flatShading />
      </mesh>
      {[
        [0.45, -0.75, 0.2, 0.32],
        [-0.5, -0.65, -0.1, 0.26],
        [0.05, -0.7, 0.55, 0.22],
      ].map(([x, y, z, s], i) => (
        <mesh key={i} position={[x * r, y * r - s * r, z * r]} rotation={[Math.PI, i, 0]}>
          <coneGeometry args={[s * r, s * r * 2.4, 6]} />
          <meshLambertMaterial color={DREAM.rockDark} flatShading />
        </mesh>
      ))}
      <mesh position={[0.1 * r, -1.95 * r, 0.1 * r]} rotation={[Math.PI, 0, 0]}>
        <octahedronGeometry args={[0.16 * r, 0]} />
        <meshBasicMaterial color={DREAM.crystal} />
      </mesh>
      {children}
    </group>
  )
}
