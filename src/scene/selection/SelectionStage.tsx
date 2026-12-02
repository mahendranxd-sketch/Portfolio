import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CARD_SIZE, LEDGE, SELECTION_CARDS } from '../layout'
import { journey } from '../journey/journeyState'
import { cardReveal } from '../journey/escapeChoreography'
import { CARD_PX, quadToCssMatrix, selectionStore } from './selectionStore'

const CORNERS: [number, number][] = [
  [-0.5, 0.5],
  [0.5, 0.5],
  [0.5, -0.5],
  [-0.5, -0.5],
]

/**
 * TASK 05 / 05.1 — the two path cards' physical presence: a slim, unlit display stand on the
 * ledge for each. The cards themselves are accessible HTML links, pinned each frame to their 3D
 * card planes with a projective CSS transform (exact under the camera's lens shift).
 */
export default function SelectionStage({ anchored }: { anchored: boolean }) {
  const cache = useRef<string[]>([])
  const scratch = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), pos: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) }), [])

  useFrame(({ camera, size }) => {
    const s = journey.enabled ? journey.select : 0
    SELECTION_CARDS.forEach((card, i) => {
      const r = cardReveal(s, i)
      const el = selectionStore.anchors[i]
      if (!el) return
      const visible = anchored && r > 0.004
      let style = 'hidden'
      if (visible) {
        // Rise onto the stand with a slight turn, then settle (scroll-driven; still once arrived).
        const { m, q, v, pos, up } = scratch
        pos.copy(card.center).add(v.set(0, -(1 - r) * 1.3, 0))
        q.setFromAxisAngle(up, card.yaw + (1 - r) * 0.28)
        m.compose(pos, q, v.set(CARD_SIZE.width, CARD_SIZE.height, 1))
        const quad = CORNERS.map(([x, y]) => {
          v.set(x, y, 0).applyMatrix4(m).project(camera)
          return [((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height] as [number, number]
        })
        style = `${quadToCssMatrix(quad, CARD_PX.width, CARD_PX.height)}|${r.toFixed(3)}`
      }
      if (cache.current[i] === style) return
      cache.current[i] = style
      if (!visible) {
        el.style.visibility = 'hidden'
        el.style.opacity = '0'
        el.inert = true
        return
      }
      const [transform, opacity] = style.split('|')
      el.style.transform = transform
      el.style.opacity = opacity
      el.style.visibility = 'visible'
      // Only clickable once it has (nearly) arrived.
      el.inert = r < 0.85
      el.style.pointerEvents = r < 0.85 ? 'none' : 'auto'
    })
  })

  return (
    <group>
      {SELECTION_CARDS.map((card, i) => (
        <group key={i} position={[card.center.x, LEDGE.top, card.center.z]} rotation={[0, card.yaw, 0]}>
          {/* Low base plate + two slim uprights holding the card (no emissive parts). */}
          <mesh position={[0, 0.07, 0.15]} castShadow receiveShadow>
            <boxGeometry args={[CARD_SIZE.width * 0.62, 0.14, 1.1]} />
            <meshStandardMaterial color="#2b2326" roughness={0.65} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * CARD_SIZE.width * 0.22, 0.7, -0.05]} castShadow>
              <boxGeometry args={[0.1, 1.2, 0.1]} />
              <meshStandardMaterial color="#2b2326" roughness={0.5} metalness={0.2} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}
