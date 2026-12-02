import { useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import * as THREE from 'three'
import { CAT_SLEEP_SPRITE } from './pixel/mahiAtlas'
import { sceneControls } from '../sceneControls'
import SleepZs from './SleepZs'

type Props = ThreeElements['group'] & {
  /** World width of the cat (height follows the sprite's aspect). */
  width?: number
  animate?: boolean
}

/** The sidekick: the official orange-and-white cat (sleep pose) napping on the CRT, with floating Z's. */
export default function SleepingCat({ width = 2.4, animate = true, ...groupProps }: Props) {
  const root = useRef<THREE.Group>(null!)
  const body = useRef<THREE.Mesh>(null!)
  const texture = useMemo(() => {
    const t = new THREE.TextureLoader().load(CAT_SLEEP_SPRITE.src)
    t.colorSpace = THREE.SRGBColorSpace
    t.magFilter = THREE.NearestFilter
    t.minFilter = THREE.NearestFilter
    t.generateMipmaps = false
    return t
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  const w = width
  const h = (width * CAT_SLEEP_SPRITE.h) / CAT_SLEEP_SPRITE.w

  useEffect(() => sceneControls.register('cat', root.current), [])

  // Slow breathing: scale from the belly line so the cat stays grounded.
  useFrame(({ clock }) => {
    if (!animate) return
    const s = 1 + Math.sin(clock.elapsedTime * 1.4) * 0.035
    body.current.scale.y = s
    body.current.position.y = (h * s) / 2
  })

  return (
    <group ref={root} {...groupProps}>
      <mesh ref={body} position={[0, h / 2, 0]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={texture} transparent alphaTest={0.5} color="#f4e2cc" toneMapped={false} />
      </mesh>
      <SleepZs position={[w * 0.12, h * 1.05, 0.02]} animate={animate} />
    </group>
  )
}
