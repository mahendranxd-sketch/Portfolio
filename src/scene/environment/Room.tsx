import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { createWoodTexture } from '../textures/propTextures'
import { SCENE_COLORS } from '../sceneControls'
import { LEDGE, SELECT_WINDOW_LEFT } from '../layout'

const WALL_Z = -4.2
const WINDOW_RIGHT = 3.8

function Beam({ position, size }: { position: [number, number, number]; size: [number, number, number] }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={SCENE_COLORS.frame} roughness={0.8} />
    </mesh>
  )
}

/** Layers 02–03 — window frame, sill, wood-panelled wall on the right. */
export default function Room() {
  const panel = useMemo(() => {
    const t = createWoodTexture('#5b3a2c', '#2e1c15', 13)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.rotation = Math.PI / 2
    t.repeat.set(2, 3)
    return t
  }, [])
  useEffect(() => () => panel.dispose(), [panel])

  return (
    <group>
      {/* Window: outer frame, mullions, transom, sill */}
      <Beam position={[-6, 16.4, WALL_Z]} size={[22, 0.9, 0.8]} />
      <Beam position={[-6, 0.5, WALL_Z + 0.2]} size={[22, 1.0, 1.2]} />
      <Beam position={[WINDOW_RIGHT - 0.3, 8, WALL_Z]} size={[0.9, 17, 0.8]} />
      <Beam position={[-4.6, 8, WALL_Z - 0.05]} size={[0.55, 17, 0.6]} />
      <Beam position={[-13.6, 8, WALL_Z - 0.05]} size={[0.55, 17, 0.6]} />
      <Beam position={[-6, 12.6, WALL_Z - 0.05]} size={[22, 0.4, 0.55]} />

      {/* Wall between the two windows (pegboard lives here) */}
      <mesh position={[(WINDOW_RIGHT + SELECT_WINDOW_LEFT) / 2, 8, WALL_Z - 0.3]} receiveShadow>
        <planeGeometry args={[SELECT_WINDOW_LEFT - WINDOW_RIGHT, 18]} />
        <meshStandardMaterial map={panel} roughness={0.85} />
      </mesh>
      {/* Wall below the sill line + floor: what you see past the desk edge (next environment comes later) */}
      <mesh position={[4, -9, WALL_Z - 0.2]}>
        <planeGeometry args={[64, 18]} />
        <meshStandardMaterial color="#2c1c1c" roughness={1} />
      </mesh>
      <mesh position={[4, -16, 8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[64, 30]} />
        <meshStandardMaterial color="#1f1418" roughness={1} />
      </mesh>

      {/* Second window + ledge past the desk edge: where the two path cards stand (TASK 05) */}
      <Beam position={[SELECT_WINDOW_LEFT + 0.2, 8, WALL_Z]} size={[0.9, 17, 0.8]} />
      <Beam position={[28.5, 8, WALL_Z - 0.05]} size={[0.55, 17, 0.6]} />
      <Beam position={[38.5, 8, WALL_Z - 0.05]} size={[0.55, 17, 0.6]} />
      <Beam position={[30, 16.4, WALL_Z]} size={[24, 0.9, 0.8]} />
      <Beam position={[30, 12.6, WALL_Z - 0.05]} size={[24, 0.4, 0.55]} />
      <mesh position={[LEDGE.x, LEDGE.top - 0.35, LEDGE.z]} castShadow receiveShadow>
        <boxGeometry args={[LEDGE.width, 0.7, LEDGE.depth]} />
        <meshStandardMaterial color="#6e4530" roughness={0.7} />
      </mesh>

      {/* Faint warm glass sheen */}
      <mesh position={[-6, 8.5, WALL_Z - 0.1]}>
        <planeGeometry args={[19, 16]} />
        <meshBasicMaterial color="#ffcfa8" transparent opacity={0.06} depthWrite={false} />
      </mesh>
    </group>
  )
}
