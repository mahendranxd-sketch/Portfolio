import { useMemo, useRef } from 'react'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import type { Mesh, MeshBasicMaterial } from 'three'
import { useSpriteTexture } from './useSpriteTexture'
import type { PixelSprite } from './pixel/pixelSprite'

const Z_SPRITE: PixelSprite = {
  outline: '#3a2420',
  palette: { Z: '#fff4e2' },
  rows: ['ZZZZZ', '...Z.', '..Z..', '.Z...', 'ZZZZZ'],
}

const COUNT = 3
const CYCLE = 3.6

type Props = ThreeElements['group'] & { animate?: boolean }

/** Three pixel Z's that drift up-right and fade, staggered (sleep loop). */
export default function SleepZs({ animate = true, ...groupProps }: Props) {
  const { texture, width, height } = useSpriteTexture(Z_SPRITE)
  const refs = useRef<Mesh[]>([])
  const px = 0.05
  const offsets = useMemo(() => Array.from({ length: COUNT }, (_, i) => i / COUNT), [])

  useFrame(({ clock }) => {
    refs.current.forEach((mesh, i) => {
      if (!mesh) return
      // Reduced motion: hold the classic small→large "z z Z" arrangement.
      const t = animate ? (clock.elapsedTime / CYCLE + offsets[i]) % 1 : 0.2 + i * 0.3
      const scale = 0.6 + t * 0.8
      mesh.position.set(t * 0.8, t * 0.75, 0)
      mesh.scale.setScalar(scale)
      const mat = mesh.material as MeshBasicMaterial
      mat.opacity = animate ? Math.min(1, t * 5) * (1 - Math.max(0, (t - 0.7) / 0.3)) : 1
    })
  })

  return (
    <group {...groupProps}>
      {offsets.map((_, i) => (
        <mesh key={i} ref={(m) => void (refs.current[i] = m!)}>
          <planeGeometry args={[width * px, height * px]} />
          <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
