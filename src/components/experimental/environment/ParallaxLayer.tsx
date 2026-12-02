import { useRef, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type * as THREE from 'three'
import { useDream } from './dreamContext'

/** Pointer (−1…1) and hero scroll progress (0…1), written by DreamworldBackground. */
export const parallaxInput = { x: 0, y: 0, scroll: 0 }

/**
 * Offsets its children with the pointer and the hero's scroll: `depth` 0 = pinned (the island
 * the characters stand on), larger = farther and moves more against the scroll — restrained,
 * world units. Eases toward the target and asks for frames only while it is still settling.
 */
export default function ParallaxLayer({ depth, children }: { depth: number; children: ReactNode }) {
  const { animate } = useDream()
  const invalidate = useThree((s) => s.invalidate)
  const group = useRef<THREE.Group>(null)

  useFrame((_, dt) => {
    const g = group.current
    if (!g || !animate) return
    const tx = -parallaxInput.x * depth * 0.35
    const ty = parallaxInput.y * depth * 0.18 - parallaxInput.scroll * depth * 1.4
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 4)
    g.position.x += (tx - g.position.x) * k
    g.position.y += (ty - g.position.y) * k
    if (Math.abs(tx - g.position.x) + Math.abs(ty - g.position.y) > 0.002) invalidate()
  })

  return <group ref={group}>{children}</group>
}
