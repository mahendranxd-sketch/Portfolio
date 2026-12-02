import { useEffect, useState, type RefObject } from 'react'

/** True while the element is off screen — idle loops pause (`data-rig-paused`) so they cost nothing there. */
export function useRigPause(ref: RefObject<HTMLElement | null>) {
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return paused
}
