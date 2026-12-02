import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import * as THREE from 'three'
import { seeded, createCanvasTexture } from '../textures/canvas'

type V3 = [number, number, number]

/** Vine paths in world space (desk surface y = 0, back wall z ≈ -4). */
const VINES: { points: V3[]; leaves: number; size: number }[] = [
  // From the pot behind the CRT, up the window mullion and across the top.
  { points: [[1.4, 1.6, -2.6], [0.8, 5, -3.0], [-0.2, 9, -3.3], [-2.5, 12.4, -3.5], [-6, 13.2, -3.6]], leaves: 46, size: 0.85 },
  // Trailing down the left side of the CRT onto the books.
  { points: [[-1.8, 13.4, -3.4], [-1.2, 10.5, -2.8], [-0.6, 7.5, -1.8], [0.2, 5, -0.9], [0.6, 3.2, -0.2]], leaves: 38, size: 0.8 },
  // Behind/right of the CRT toward the lamp.
  { points: [[2.6, 1.6, -2.8], [3.6, 6.5, -3.2], [5.5, 9.6, -3.5], [8, 12, -3.7]], leaves: 30, size: 0.8 },
  // Short spill over the stand, left of the monitor.
  { points: [[1.2, 1.8, -2.4], [0.4, 3.4, -1.4], [-0.4, 3.0, -0.4]], leaves: 14, size: 0.7 },
]

/** Heart-shaped pothos leaf with a slight fold along the midrib. */
function createLeafGeometry() {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(0.55, 0.15, 0.62, 0.7, 0, 1.15)
  s.bezierCurveTo(-0.62, 0.7, -0.55, 0.15, 0, 0)
  const geo = new THREE.ShapeGeometry(s, 8)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    pos.setZ(i, Math.abs(x) * 0.35 + pos.getY(i) * 0.08)
  }
  geo.computeVertexNormals()
  return geo
}

function createLeafTexture() {
  return createCanvasTexture(64, 64, (ctx) => {
    const g = ctx.createLinearGradient(0, 64, 0, 0)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(1, '#d8e6b8')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 64)
    ctx.strokeStyle = 'rgba(40,70,20,0.35)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(32, 64)
    ctx.lineTo(32, 4)
    ctx.stroke()
  })
}

type Props = ThreeElements['group'] & { animate?: boolean }

/** Layer 03 — pothos vines framing the window; leaves are a single InstancedMesh. */
export default function Plants({ animate = true, ...props }: Props) {
  const leaves = useRef<THREE.InstancedMesh>(null!)
  const group = useRef<THREE.Group>(null!)
  const leafGeo = useMemo(() => createLeafGeometry(), [])
  const leafTex = useMemo(() => createLeafTexture(), [])

  const { curves, instances } = useMemo(() => {
    const rand = seeded(42)
    const curves = VINES.map((v) => new THREE.CatmullRomCurve3(v.points.map((p) => new THREE.Vector3(...p))))
    const greens = ['#5f9a34', '#7db843', '#4c8a2c', '#9cc94e', '#6aa83a', '#b4d35c']
    const instances: { matrix: THREE.Matrix4; color: THREE.Color }[] = []
    VINES.forEach((v, vi) => {
      for (let i = 0; i < v.leaves; i++) {
        const t = (i + rand() * 0.6) / v.leaves
        const p = curves[vi].getPointAt(Math.min(t, 1))
        p.x += (rand() - 0.5) * 0.7
        p.y += (rand() - 0.5) * 0.5
        p.z += rand() * 0.6
        const scale = v.size * (0.6 + rand() * 0.55) * (1 - t * 0.25)
        const e = new THREE.Euler(-0.3 + (rand() - 0.5) * 1.2, (rand() - 0.5) * 1.4, Math.PI + (rand() - 0.5) * 2.4)
        instances.push({
          matrix: new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(e), new THREE.Vector3(scale, scale, scale)),
          color: new THREE.Color(greens[Math.floor(rand() * greens.length)]),
        })
      }
    })
    // Bushy crown in the pot.
    for (let i = 0; i < 26; i++) {
      const a = rand() * Math.PI * 2
      const p = new THREE.Vector3(2 + Math.cos(a) * 1.1, 2.2 + rand() * 1.6, -2.7 + Math.sin(a) * 0.6)
      const e = new THREE.Euler(-0.6 + rand() * 0.4, a, (rand() - 0.5) * 1.5)
      const s = 0.7 + rand() * 0.4
      instances.push({
        matrix: new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(e), new THREE.Vector3(s, s, s)),
        color: new THREE.Color(greens[Math.floor(rand() * greens.length)]),
      })
    }
    return { curves, instances }
  }, [])

  useLayoutEffect(() => {
    instances.forEach((inst, i) => {
      leaves.current.setMatrixAt(i, inst.matrix)
      leaves.current.setColorAt(i, inst.color)
    })
    leaves.current.instanceMatrix.needsUpdate = true
    if (leaves.current.instanceColor) leaves.current.instanceColor.needsUpdate = true
  }, [instances])

  // Barely-there sway from the open window.
  useFrame(({ clock }) => {
    if (!animate) return
    group.current.rotation.z = Math.sin(clock.elapsedTime * 0.5) * 0.004
  })

  return (
    <group ref={group} {...props}>
      {curves.map((c, i) => (
        <mesh key={i} castShadow>
          <tubeGeometry args={[c, 48, 0.05, 5, false]} />
          <meshStandardMaterial color="#4a6a28" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[2, 1.2, -2.7]} castShadow>
        <cylinderGeometry args={[1.0, 0.8, 1.6, 20]} />
        <meshStandardMaterial color="#c8714a" roughness={0.8} />
      </mesh>
      <instancedMesh ref={leaves} args={[leafGeo, undefined, instances.length]} castShadow receiveShadow>
        <meshStandardMaterial map={leafTex} side={THREE.DoubleSide} roughness={0.55} />
      </instancedMesh>
    </group>
  )
}
