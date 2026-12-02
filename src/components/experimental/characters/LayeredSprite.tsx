import type { CSSProperties } from 'react'

/**
 * One horizontal slice of a sprite. `from`/`to` are fractions of the sprite's height; `motion`
 * names a CSS idle keyframe (see index.css, `rig-*`). Lower slices overlap upward, so when an
 * upper slice lifts it uncovers the sheet's own pixels underneath — never a gap, never a stretch.
 */
export interface SpriteLayer {
  from: number
  to: number
  motion?: 'breathe-torso' | 'breathe-head' | 'breathe-body'
}

export interface SpriteRig {
  src: string
  /** Source pixel size of the cut-out. */
  w: number
  h: number
  /** Drawn bottom → top. */
  layers: SpriteLayer[]
}

/**
 * Renders a rig as stacked, clipped copies of the same transparent PNG. Display size is
 * `w/h × var(--sprite-scale)` (a length per source pixel), so every pose of a character keeps
 * the sheet's exact relative scale. `className` must give the root a position (default `relative`).
 */
export default function LayeredSprite({ rig, className = 'relative', style }: { rig: SpriteRig; className?: string; style?: CSSProperties }) {
  return (
    <span
      className={`block ${className}`}
      style={{ width: `calc(${rig.w} * var(--sprite-scale))`, height: `calc(${rig.h} * var(--sprite-scale))`, ...style }}
    >
      {rig.layers.map((l, i) => (
        <img
          key={i}
          src={rig.src}
          alt=""
          draggable={false}
          className={`absolute inset-0 h-full w-full select-none [image-rendering:pixelated] ${l.motion ? `rig-${l.motion}` : ''}`}
          style={{ clipPath: `inset(${(l.from * 100).toFixed(2)}% 0 ${((1 - l.to) * 100).toFixed(2)}% 0)` }}
        />
      ))}
    </span>
  )
}
