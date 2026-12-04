import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

/** Calls `onReady` once, right after the canvas has drawn its first frame (scene compiled + painted). */
export default function OnFirstFrame({ onReady }: { onReady?: () => void }) {
  const done = useRef(false)
  useFrame(() => {
    if (done.current) return
    done.current = true
    requestAnimationFrame(() => onReady?.())
  })
  return null
}
