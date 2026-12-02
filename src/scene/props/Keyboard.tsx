import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { ThreeElements } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { sceneControls, SCENE_COLORS } from '../sceneControls'

export interface KeyboardApi {
  /** Depress keycaps around a world-space point (0 = released, 1 = fully pressed). */
  press(world: THREE.Vector3, amount: number): void
}

const PRESS_DEPTH = 0.1
const PRESS_RADIUS = 0.75

const KEY = 0.42
const GAP = 0.06
const ROWS: number[][] = [
  // widths in key units per row (60% layout + function row)
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
]

/** Retro mechanical keyboard; keycaps are one InstancedMesh (single draw call). */
export default function Keyboard(props: ThreeElements['group']) {
  const root = useRef<THREE.Group>(null!)
  const keys = useRef<THREE.InstancedMesh>(null!)

  const layout = useMemo(() => {
    const out: { x: number; z: number; w: number; accent: boolean }[] = []
    const totalW = 15 * (KEY + GAP)
    ROWS.forEach((row, r) => {
      let x = -totalW / 2
      row.forEach((units, i) => {
        const w = units * KEY + (units - 1) * GAP
        // Orange alphas, cream modifiers — matches the reference colourway.
        const accent = r > 0 && r < 4 && units === 1 && (i + r) % 5 !== 0
        out.push({ x: x + w / 2, z: -1 + r * (KEY + GAP), w, accent: accent || (r === 0 && i % 4 === 1) })
        x += w + GAP
      })
    })
    return out
  }, [])

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const cream = new THREE.Color(SCENE_COLORS.plastic)
    const orange = new THREE.Color('#ff7a35')
    layout.forEach((k, i) => {
      m.compose(new THREE.Vector3(k.x, 0.33, k.z), q, new THREE.Vector3(k.w, 1, 1))
      keys.current.setMatrixAt(i, m)
      keys.current.setColorAt(i, k.accent ? orange : cream)
    })
    keys.current.instanceMatrix.needsUpdate = true
    if (keys.current.instanceColor) keys.current.instanceColor.needsUpdate = true
  }, [layout])

  useEffect(() => sceneControls.register('keyboard', root.current), [])

  // Key travel under Mahi's feet. Only rewrites instance matrices when something changes.
  useEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const local = new THREE.Vector3()
    const offsets = new Float32Array(layout.length)
    const api: KeyboardApi = {
      press(world, amount) {
        local.copy(world)
        root.current.worldToLocal(local)
        let dirty = false
        layout.forEach((k, i) => {
          const d = Math.hypot(local.x - k.x, local.z - k.z)
          const target = -PRESS_DEPTH * amount * Math.max(0, 1 - d / PRESS_RADIUS)
          if (Math.abs(target - offsets[i]) < 1e-4) return
          offsets[i] = target
          m.compose(new THREE.Vector3(k.x, 0.33 + target, k.z), q, new THREE.Vector3(k.w, 1, 1))
          keys.current.setMatrixAt(i, m)
          dirty = true
        })
        if (dirty) keys.current.instanceMatrix.needsUpdate = true
      },
    }
    return sceneControls.registerApi('keyboard', api)
  }, [layout])

  return (
    <group ref={root} {...props}>
      <RoundedBox args={[7.5, 0.34, 2.75]} radius={0.12} smoothness={3} position={[0, 0.12, -0.05]} rotation={[0.05, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={SCENE_COLORS.plastic} roughness={0.5} />
      </RoundedBox>
      <instancedMesh ref={keys} args={[undefined, undefined, layout.length]} castShadow>
        <boxGeometry args={[1, 0.2, KEY]} />
        <meshStandardMaterial roughness={0.45} />
      </instancedMesh>
    </group>
  )
}
