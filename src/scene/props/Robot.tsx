import { useMemo } from 'react'
import type { ThreeElements } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { createCanvasTexture } from '../textures/canvas'
import { SCENE_COLORS } from '../sceneControls'

function createRobotFace() {
  return createCanvasTexture(
    16,
    12,
    (ctx) => {
      ctx.fillStyle = '#2a2420'
      ctx.fillRect(0, 0, 16, 12)
      ctx.fillStyle = '#f3e6cf'
      ctx.fillRect(3, 3, 3, 3)
      ctx.fillRect(10, 3, 3, 3)
      ctx.fillRect(5, 8, 6, 1)
      ctx.fillRect(4, 7, 1, 1)
      ctx.fillRect(11, 7, 1, 1)
    },
    { pixelated: true },
  )
}

/** Little desk robot figurine standing on the book stack. */
export default function Robot(props: ThreeElements['group']) {
  const face = useMemo(() => createRobotFace(), [])
  const shell = <meshStandardMaterial color={SCENE_COLORS.plastic} roughness={0.5} />
  const joint = <meshStandardMaterial color="#6b5a4c" roughness={0.6} />
  return (
    <group {...props}>
      {/* legs */}
      {[-0.22, 0.22].map((x) => (
        <mesh key={x} position={[x, 0.22, 0]} castShadow>
          <boxGeometry args={[0.26, 0.44, 0.3]} />
          {shell}
        </mesh>
      ))}
      <RoundedBox args={[0.95, 0.75, 0.6]} radius={0.08} position={[0, 0.82, 0]} castShadow>
        {shell}
      </RoundedBox>
      <mesh position={[0, 0.85, 0.31]}>
        <planeGeometry args={[0.36, 0.22]} />
        <meshStandardMaterial color={SCENE_COLORS.primary} roughness={0.5} />
      </mesh>
      {/* arms */}
      {[-0.6, 0.6].map((x) => (
        <mesh key={x} position={[x, 0.78, 0]} rotation={[0, 0, x > 0 ? 0.15 : -0.15]} castShadow>
          <boxGeometry args={[0.2, 0.6, 0.24]} />
          {shell}
        </mesh>
      ))}
      <mesh position={[0, 1.24, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.12, 12]} />
        {joint}
      </mesh>
      <RoundedBox args={[1.15, 0.9, 0.8]} radius={0.12} position={[0, 1.72, 0]} castShadow>
        {shell}
      </RoundedBox>
      <mesh position={[0, 1.7, 0.41]}>
        <planeGeometry args={[0.84, 0.6]} />
        <meshStandardMaterial map={face} roughness={0.3} />
      </mesh>
      {/* ears + antenna */}
      {[-0.62, 0.62].map((x) => (
        <mesh key={x} position={[x, 1.75, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 0.12, 12]} />
          {joint}
        </mesh>
      ))}
      <mesh position={[0.28, 2.3, 0]}>
        <boxGeometry args={[0.06, 0.3, 0.06]} />
        {joint}
      </mesh>
      <mesh position={[0.28, 2.48, 0]}>
        <boxGeometry args={[0.16, 0.12, 0.16]} />
        <meshStandardMaterial color={SCENE_COLORS.primary} emissive={SCENE_COLORS.primary} emissiveIntensity={0.5} />
      </mesh>
    </group>
  )
}
