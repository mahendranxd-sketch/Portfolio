import { useRef, type CSSProperties } from 'react'
import LayeredSprite from './LayeredSprite'
import { CAT_RIG, CAT_Z_ANCHOR, type CatPose } from './CatRig'
import { useRigPause } from './useRigPause'

/**
 * The sidekick cat, from the official four-pose sheet. Sleep adds the drifting Z's (the same
 * `sleep-z` loop as the Professional Work studio). `scale` = display length per source pixel.
 */
export default function CatCharacter({
  pose,
  animate = true,
  scale = '0.4px',
  label,
  className = '',
}: {
  pose: CatPose
  animate?: boolean
  scale?: string
  label?: string
  className?: string
}) {
  const root = useRef<HTMLSpanElement>(null)
  const paused = useRigPause(root)
  const rig = CAT_RIG[pose]

  return (
    <span
      ref={root}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-rig-paused={paused || !animate || undefined}
      className={`relative inline-block align-bottom ${className}`}
      style={{ '--sprite-scale': scale } as CSSProperties}
    >
      <span className="absolute bottom-[-3%] left-1/2 h-[7%] w-[86%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(12_6_12/.5),transparent)]" aria-hidden />
      <LayeredSprite key={pose} rig={rig} className="relative rig-fade-in" />
      {pose === 'sleep' && (
        <span
          className="absolute flex items-end gap-[0.15em] font-mono font-bold leading-none text-[#fff4e2] [text-shadow:1px_1px_0_#3a2420]"
          style={{
            left: `${CAT_Z_ANCHOR.x * 100}%`,
            bottom: `${(1 - CAT_Z_ANCHOR.y) * 100}%`,
            fontSize: `calc(${rig.h * 0.34} * var(--sprite-scale))`,
          }}
          aria-hidden
        >
          {[0.7, 0.85, 1].map((s, i) => (
            <span key={i} className="sleep-z" style={{ fontSize: `${s}em`, animationDelay: `${i * -1.2}s` }}>
              z
            </span>
          ))}
        </span>
      )}
    </span>
  )
}
