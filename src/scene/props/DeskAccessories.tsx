import { useMemo } from 'react'
import type { ThreeElements } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { createMugFaceTexture } from '../textures/propTextures'
import { SCENE_COLORS } from '../sceneControls'

type GroupProps = ThreeElements['group']

export function Mouse(props: GroupProps) {
  return (
    <group {...props}>
      <mesh position={[0, 0.22, 0]} scale={[0.75, 0.42, 1.05]} castShadow receiveShadow>
        <sphereGeometry args={[1, 32, 20]} />
        <meshStandardMaterial color={SCENE_COLORS.plastic} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.58, -0.35]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[0.03, 0.05, 0.5]} />
        <meshStandardMaterial color={SCENE_COLORS.plasticShade} />
      </mesh>
    </group>
  )
}

export function Mug(props: GroupProps) {
  const face = useMemo(() => createMugFaceTexture(), [])
  return (
    <group {...props}>
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.78, 0.74, 1.8, 40, 1, true]} />
        <meshStandardMaterial map={face} roughness={0.35} side={2} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.74, 0.74, 0.12, 40]} />
        <meshStandardMaterial color={SCENE_COLORS.primary} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.72, 40]} />
        <meshStandardMaterial color="#3b2015" roughness={0.2} />
      </mesh>
      <mesh position={[-0.82, 0.95, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <torusGeometry args={[0.42, 0.11, 12, 24, Math.PI]} />
        <meshStandardMaterial color={SCENE_COLORS.primary} roughness={0.35} />
      </mesh>
    </group>
  )
}

export function GameConsole(props: GroupProps) {
  return (
    <group {...props}>
      <RoundedBox args={[2.6, 0.32, 1.25]} radius={0.14} smoothness={3} position={[0, 0.16, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={SCENE_COLORS.plastic} roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, 0.33, -0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.95, 0.62]} />
        <meshStandardMaterial color="#2b3440" emissive="#4a6b8a" emissiveIntensity={0.4} roughness={0.2} />
      </mesh>
      {/* D-pad */}
      <mesh position={[-0.88, 0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.42, 0.13]} />
        <meshStandardMaterial color="#3a3030" />
      </mesh>
      <mesh position={[-0.88, 0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.13, 0.42]} />
        <meshStandardMaterial color="#3a3030" />
      </mesh>
      {[
        [0.78, 0.08],
        [0.98, -0.1],
        [0.98, 0.26],
        [1.15, 0.08],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.34, z]}>
          <cylinderGeometry args={[0.085, 0.085, 0.06, 16]} />
          <meshStandardMaterial color={SCENE_COLORS.primary} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}
