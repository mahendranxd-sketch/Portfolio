import { useEffect, useMemo } from 'react'
import type { ThreeElements } from '@react-three/fiber'
import { createCanvasTexture, seeded } from '../textures/canvas'

/** Out-of-focus leaves at the left edge (depth-of-field cue from the reference). */
export default function ForegroundFoliage(props: ThreeElements['mesh']) {
  const texture = useMemo(
    () =>
      createCanvasTexture(512, 1024, (ctx, w, h) => {
        const rand = seeded(99)
        ctx.filter = 'blur(14px)'
        for (let i = 0; i < 18; i++) {
          const x = rand() * w * 0.6
          const y = rand() * h
          const r = 50 + rand() * 90
          ctx.fillStyle = rand() > 0.5 ? 'rgba(46,60,30,0.95)' : 'rgba(70,80,38,0.9)'
          ctx.beginPath()
          ctx.ellipse(x, y, r * 0.55, r, rand() * Math.PI, 0, Math.PI * 2)
          ctx.fill()
        }
      }),
    [],
  )
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh {...props}>
      <planeGeometry args={[4, 8]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  )
}
