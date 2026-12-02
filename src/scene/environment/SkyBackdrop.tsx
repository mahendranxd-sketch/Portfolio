import { useEffect, useMemo } from 'react'
import type { ThreeElements } from '@react-three/fiber'
import { createSkyTexture } from '../textures/skyTexture'

/** Layer 01 — sunset sky & city, far behind the window so it parallaxes against the frame. */
export default function SkyBackdrop(props: ThreeElements['group']) {
  const texture = useMemo(() => createSkyTexture(), [])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <group {...props}>
      <mesh>
        <planeGeometry args={[96, 54]} />
        <meshBasicMaterial map={texture} toneMapped={false} fog={false} />
      </mesh>
      {/* Mirrored continuation (seamless edge) for the second window beside the selection cards. */}
      <mesh position={[96, 0, 0]} scale={[-1, 1, 1]}>
        <planeGeometry args={[96, 54]} />
        <meshBasicMaterial map={texture} toneMapped={false} fog={false} />
      </mesh>
    </group>
  )
}
