import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { DREAM } from './dreamContext'

const plank = new THREE.BoxGeometry(1, 1, 1)

/**
 * Rope-and-plank bridge slung between two points (it sags in the middle): instanced planks plus
 * two tube rails. Static — it hangs between islands that bob only a little.
 */
export default function FloatingBridge({ from, to, sag = 0.8, width = 0.7, planks = 22 }: { from: [number, number, number]; to: [number, number, number]; sag?: number; width?: number; planks?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const { curve, side, rails } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const mid = a.clone().lerp(b, 0.5)
    mid.y -= sag
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b)
    const side = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3(0, 1, 0)).normalize()
    const rails = [1, -1].map((s) => {
      const off = side.clone().multiplyScalar((s * width) / 2)
      const lift = new THREE.Vector3(0, 0.35, 0)
      return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a.clone().add(off).add(lift), mid.clone().add(off).add(lift).setY(mid.y + 0.45), b.clone().add(off).add(lift)), 24, 0.03, 4)
    })
    return { curve, side, rails }
  }, [from, to, sag, width])

  useEffect(() => () => rails.forEach((g) => g.dispose()), [rails])

  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    const o = new THREE.Object3D()
    for (let i = 0; i < planks; i++) {
      const u = (i + 0.5) / planks
      o.position.copy(curve.getPoint(u))
      const tangent = curve.getTangent(u)
      // Local z faces across the bridge; pitch about it to follow the sag.
      o.lookAt(o.position.clone().add(side))
      o.rotateZ(Math.asin(Math.max(-1, Math.min(1, tangent.y))))
      o.scale.set(curve.getLength() / planks / 1.6, 0.06, width)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  }, [curve, side, planks, width])

  return (
    <group>
      <instancedMesh ref={mesh} args={[plank, undefined, planks]} frustumCulled={false} dispose={null}>
        <meshLambertMaterial color={DREAM.wood} flatShading />
      </instancedMesh>
      {rails.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshLambertMaterial color={DREAM.cream} />
        </mesh>
      ))}
    </group>
  )
}
