import { useEffect, useRef, useState, type CSSProperties } from 'react'
import LayeredSprite from './LayeredSprite'
import { MAHI_BOX, MAHI_RIG, type MahiView } from './MahiRig'
import { useRigPause } from './useRigPause'

const FADE_MS = 200

/**
 * Mahi, from the official five-view sheet. `view` picks the approved artwork for that angle;
 * changing it cross-fades between the two real views. `animate` runs the layered breathing idle
 * (paused off screen; off under reduced motion via CSS). `scale` = display length per source
 * pixel, e.g. `0.45px` or a clamp().
 */
export default function MahiCharacter({
  view,
  animate = true,
  scale = '0.45px',
  label,
  className = '',
}: {
  view: MahiView
  animate?: boolean
  scale?: string
  /** Omit for decorative use (hidden from assistive tech). */
  label?: string
  className?: string
}) {
  const root = useRef<HTMLSpanElement>(null)
  const paused = useRigPause(root)
  const [prev, setPrev] = useState<MahiView | null>(null)
  const current = useRef(view)

  useEffect(() => {
    if (current.current === view) return
    setPrev(current.current)
    current.current = view
    const id = window.setTimeout(() => setPrev(null), FADE_MS)
    return () => clearTimeout(id)
  }, [view])

  return (
    <span
      ref={root}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-rig-paused={paused || !animate || undefined}
      className={`relative inline-block align-bottom ${className}`}
      style={{ '--sprite-scale': scale, width: `calc(${MAHI_BOX.w} * var(--sprite-scale))`, height: `calc(${MAHI_BOX.h} * var(--sprite-scale))` } as CSSProperties}
    >
      <span className="absolute bottom-[-1.5%] left-1/2 h-[4%] w-[82%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(12_6_12/.55),transparent)]" aria-hidden />
      {prev && (
        <LayeredSprite key={`p-${prev}`} rig={MAHI_RIG[prev]} className="rig-fade-out absolute bottom-0 left-1/2 -translate-x-1/2" />
      )}
      <LayeredSprite key={view} rig={MAHI_RIG[view]} className={`absolute bottom-0 left-1/2 -translate-x-1/2 ${prev ? 'rig-fade-in' : ''}`} />
    </span>
  )
}
