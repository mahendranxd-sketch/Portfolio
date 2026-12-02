import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'

/**
 * The canvas runs frameloop="demand". Ambient idle motion (cat breathing, Z's, lamp flicker,
 * cursor blink, boot intro) only needs ~30fps, so this requests frames at that rate instead of
 * rendering every display refresh. Interaction (pointer parallax) requests extra frames itself.
 */
export default function AmbientTicker({ fps = 30 }: { fps?: number }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const interval = 1000 / fps
    let raf = 0
    let last = 0
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      if (t - last >= interval - 1) {
        last = t
        invalidate()
      }
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [fps, invalidate])
  return null
}
