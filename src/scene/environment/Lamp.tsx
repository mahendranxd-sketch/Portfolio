import { useMemo, useRef } from 'react'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import * as THREE from 'three'
import { SCENE_COLORS } from '../sceneControls'
import { createCanvasTexture } from '../textures/canvas'

type V3 = [number, number, number]

function Segment({ from, to, radius = 0.09 }: { from: V3; to: V3; radius?: number }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
      length: dir.length(),
    }
  }, [from, to])
  return (
    <mesh position={position} quaternion={quaternion} castShadow>
      <cylinderGeometry args={[radius, radius, length, 10]} />
      <meshStandardMaterial color={SCENE_COLORS.primary} roughness={0.35} metalness={0.2} />
    </mesh>
  )
}

function createGlowTexture() {
  return createCanvasTexture(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,230,180,1)')
    g.addColorStop(0.25, 'rgba(255,190,120,0.55)')
    g.addColorStop(1, 'rgba(255,150,80,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  })
}

type Props = ThreeElements['group'] & { animate?: boolean; target?: V3 }

/**
 * Orange architect lamp clamped off-frame right. The head (local origin) aims its
 * spotlight at `target` (world-space, relative to this group's parent).
 */
export default function Lamp({ animate = true, target = [-3, -8, 3], ...props }: Props) {
  const spot = useRef<THREE.SpotLight>(null!)
  const glow = useRef<THREE.Sprite>(null!)
  const glowTex = useMemo(() => createGlowTexture(), [])
  const targetObj = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.set(...target)
    return o
  }, [target])

  // Tiny filament flicker — warm, alive, not distracting.
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.elapsedTime
    const f = 1 + Math.sin(t * 7.3) * 0.015 + Math.sin(t * 13.1) * 0.01
    spot.current.intensity = 260 * f
    glow.current.material.opacity = 0.85 * f
  })

  return (
    <group {...props}>
      {/* arm up to the clamp, off-frame */}
      <Segment from={[0.55, 0.65, 0]} to={[2.4, 3.2, -0.6]} />
      <Segment from={[2.4, 3.2, -0.6]} to={[6.5, 2.4, -1.8]} />
      <mesh position={[2.4, 3.2, -0.6]}>
        <sphereGeometry args={[0.17, 12, 10]} />
        <meshStandardMaterial color="#c24c1c" roughness={0.4} />
      </mesh>

      {/* Shade tilted toward the desk */}
      <group rotation={[-0.5, 0, -0.75]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.45, 0.7, 24]} />
          <meshStandardMaterial color={SCENE_COLORS.primary} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <cylinderGeometry args={[0.45, 1.55, 1.1, 40, 1, true]} />
          <meshStandardMaterial color={SCENE_COLORS.primary} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.75, 0]}>
          <sphereGeometry args={[0.42, 20, 14]} />
          <meshBasicMaterial color="#fff1d0" toneMapped={false} />
        </mesh>
        <mesh position={[0, -1.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.52, 40]} />
          <meshBasicMaterial color="#ffd9a0" transparent opacity={0.55} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      </group>

      <sprite ref={glow} position={[-0.5, -0.7, 0.4]} scale={[5, 5, 1]}>
        <spriteMaterial map={glowTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>

      <primitive object={targetObj} />
      <spotLight
        ref={spot}
        position={[-0.4, -0.8, 0]}
        target={targetObj}
        color="#ffb066"
        intensity={260}
        angle={0.75}
        penumbra={0.7}
        decay={1.6}
        distance={30}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      />
    </group>
  )
}
