import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { DREAM, seeded } from './dreamContext'

/**
 * Dream architecture kit: slim towers, an observatory dome, a pastel arch, blossom trees, and
 * the distant futuristic skyline (instanced). Flat-shaded Lambert only — no shadows, cheap.
 */

const lambert = (color: string, extra: Partial<THREE.MeshLambertMaterialParameters> = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra })

export function Tower({ position, height = 2, radius = 0.32, body = DREAM.cream, roof = DREAM.pink }: { position: [number, number, number]; height?: number; radius?: number; body?: string; roof?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[radius, radius * 1.08, height, 8]} />
        <meshLambertMaterial color={body} flatShading />
      </mesh>
      <mesh position={[0, height + radius * 0.9, 0]}>
        <coneGeometry args={[radius * 1.35, radius * 1.8, 8]} />
        <meshLambertMaterial color={roof} flatShading />
      </mesh>
      {[0.35, 0.62].map((f) => (
        <mesh key={f} position={[0, height * f, radius * 0.98]}>
          <boxGeometry args={[radius * 0.5, radius * 0.6, 0.04]} />
          <meshBasicMaterial color={DREAM.window} />
        </mesh>
      ))}
    </group>
  )
}

/** Observatory: drum, dome with an open slit and a telescope tube. */
export function Observatory({ position, radius = 0.9 }: { position: [number, number, number]; radius?: number }) {
  return (
    <group position={position}>
      <mesh position={[0, radius * 0.4, 0]}>
        <cylinderGeometry args={[radius, radius, radius * 0.8, 12]} />
        <meshLambertMaterial color={DREAM.stone} flatShading />
      </mesh>
      <mesh position={[0, radius * 0.8, 0]}>
        <sphereGeometry args={[radius, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshLambertMaterial color={DREAM.cream} flatShading />
      </mesh>
      <mesh position={[0, radius * 1.35, radius * 0.62]} rotation={[0.55, 0, 0]}>
        <boxGeometry args={[radius * 0.28, radius * 0.9, 0.05]} />
        <meshBasicMaterial color={DREAM.violet} />
      </mesh>
      <mesh position={[radius * 0.15, radius * 1.65, radius * 0.4]} rotation={[0.9, 0, -0.5]}>
        <cylinderGeometry args={[radius * 0.1, radius * 0.13, radius * 1.1, 8]} />
        <meshLambertMaterial color={DREAM.orange} flatShading />
      </mesh>
      <mesh position={[0, radius * 0.25, radius * 0.99]}>
        <boxGeometry args={[radius * 0.36, radius * 0.5, 0.04]} />
        <meshBasicMaterial color={DREAM.window} />
      </mesh>
    </group>
  )
}

/** Pastel half-ring arch (the dreamworld landmark). */
export function Arch({ position, radius = 1.3, color = DREAM.pink }: { position: [number, number, number]; radius?: number; color?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0, 0]}>
        <torusGeometry args={[radius, radius * 0.16, 6, 20, Math.PI]} />
        <meshLambertMaterial color={color} flatShading />
      </mesh>
      {[-radius, radius].map((x) => (
        <mesh key={x} position={[x, -0.15, 0]}>
          <boxGeometry args={[radius * 0.42, 0.3, radius * 0.42]} />
          <meshLambertMaterial color={DREAM.stone} flatShading />
        </mesh>
      ))}
    </group>
  )
}

export function BlossomTree({ position, size = 0.5, color = DREAM.blossom }: { position: [number, number, number]; size?: number; color?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, size * 0.6, 0]}>
        <cylinderGeometry args={[size * 0.08, size * 0.12, size * 1.2, 5]} />
        <meshLambertMaterial color={DREAM.wood} flatShading />
      </mesh>
      <mesh position={[0, size * 1.45, 0]}>
        <icosahedronGeometry args={[size * 0.7, 0]} />
        <meshLambertMaterial color={color} flatShading />
      </mesh>
    </group>
  )
}

/** Window grid texture for the skyline (lit cells warm or pink, the rest dim). */
function windowTexture() {
  const c = document.createElement('canvas')
  c.width = 32
  c.height = 64
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, 32, 64)
  const rand = seeded(9)
  for (let y = 2; y < 64; y += 5)
    for (let x = 2; x < 32; x += 5) {
      const r = rand()
      ctx.fillStyle = r < 0.18 ? DREAM.window : r < 0.28 ? '#f7a8d0' : '#1a1020'
      ctx.fillRect(x, y, 2, 3)
    }
  const t = new THREE.CanvasTexture(c)
  t.magFilter = THREE.NearestFilter
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

const unitBox = new THREE.BoxGeometry(1, 1, 1)
unitBox.translate(0, 0.5, 0)
const unitCyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 10)
unitCyl.translate(0, 0.5, 0)
const unitCone = new THREE.ConeGeometry(0.5, 1, 8)
unitCone.translate(0, 0.5, 0)

/**
 * Distant futuristic skyline: boxes and round towers with glowing window grids, a few needle
 * spires and domes — three instanced meshes in total. Fog melts it into the horizon.
 */
export function Skyline({ width, baseY, z, count, seed = 3 }: { width: number; baseY: number; z: number; count: number; seed?: number }) {
  const boxes = useRef<THREE.InstancedMesh>(null)
  const cyls = useRef<THREE.InstancedMesh>(null)
  const spires = useRef<THREE.InstancedMesh>(null)
  const mats = useMemo(() => {
    const map = windowTexture()
    return {
      body: lambert(DREAM.skyline, { emissive: new THREE.Color('#ffffff'), emissiveMap: map, emissiveIntensity: 0.85 }),
      spire: lambert(DREAM.lavender),
    }
  }, [])

  const layout = useMemo(() => {
    const rand = seeded(seed)
    const items: { kind: 'box' | 'cyl'; x: number; w: number; h: number; d: number; spire: boolean }[] = []
    for (let i = 0; i < count; i++) {
      const x = (i / (count - 1) - 0.5) * width + (rand() - 0.5) * (width / count)
      const tall = rand() < 0.25
      items.push({ kind: rand() < 0.3 ? 'cyl' : 'box', x, w: 0.9 + rand() * 1.4, h: (tall ? 6 : 2.5) + rand() * (tall ? 6 : 4), d: 0.9 + rand(), spire: tall && rand() < 0.7 })
    }
    return items
  }, [width, count, seed])

  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    let b = 0
    let c = 0
    let s = 0
    for (const it of layout) {
      o.position.set(it.x, baseY, z + (it.kind === 'cyl' ? 0.6 : 0))
      o.scale.set(it.w, it.h, it.d)
      o.updateMatrix()
      if (it.kind === 'box') boxes.current!.setMatrixAt(b++, o.matrix)
      else cyls.current!.setMatrixAt(c++, o.matrix)
      if (it.spire) {
        o.position.set(it.x, baseY + it.h, z)
        o.scale.set(it.w * 0.35, it.h * 0.45, it.w * 0.35)
        o.updateMatrix()
        spires.current!.setMatrixAt(s++, o.matrix)
      }
    }
    for (const [m, n] of [[boxes, b], [cyls, c], [spires, s]] as const) {
      m.current!.count = n
      m.current!.instanceMatrix.needsUpdate = true
    }
  }, [layout, baseY, z])

  return (
    <group>
      <instancedMesh ref={boxes} args={[unitBox, mats.body, count]} frustumCulled={false} dispose={null} />
      <instancedMesh ref={cyls} args={[unitCyl, mats.body, count]} frustumCulled={false} dispose={null} />
      <instancedMesh ref={spires} args={[unitCone, mats.spire, count]} frustumCulled={false} dispose={null} />
    </group>
  )
}
