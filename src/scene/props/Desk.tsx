import { useEffect, useMemo, useRef } from 'react'
import type { ThreeElements } from '@react-three/fiber'
import * as THREE from 'three'
import { createDeskMatTexture, createWoodTexture } from '../textures/propTextures'
import { sceneControls } from '../sceneControls'
import { DESK_EDGE_X } from '../layout'

/** Desk top (y = 0 is the work surface) plus the woven desk mat. */
export default function Desk(props: ThreeElements['group']) {
  const root = useRef<THREE.Group>(null!)
  const wood = useMemo(() => {
    const t = createWoodTexture('#9a6240', '#5a321e', 9)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(3, 2)
    return t
  }, [])
  const mat = useMemo(() => {
    const t = createDeskMatTexture()
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(2.4, 1)
    return t
  }, [])

  useEffect(() => sceneControls.register('desk', root.current), [])
  useEffect(() => () => [wood, mat].forEach((t) => t.dispose()), [wood, mat])

  return (
    <group ref={root} {...props}>
      {/* Deep enough to run past the bottom of frame; ends on the right at DESK_EDGE_X (Mahi's stop). */}
      <mesh position={[(DESK_EDGE_X - 22) / 2, -0.35, 7]} receiveShadow castShadow>
        <boxGeometry args={[DESK_EDGE_X + 22, 0.7, 23]} />
        <meshStandardMaterial map={wood} roughness={0.7} />
      </mesh>
      <mesh position={[6.2, 0.012, 3.4]} rotation={[-Math.PI / 2, 0, 0.04]} receiveShadow>
        <planeGeometry args={[13.5, 5.4]} />
        <meshStandardMaterial map={mat} roughness={0.95} />
      </mesh>
    </group>
  )
}
