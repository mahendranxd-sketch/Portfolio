import { useEffect, useState } from 'react'
import { CAT_HEAD, LOUNGE, studioLounge } from './studioLounge'

/**
 * Mahi on his beanbag and the sleeping cat — small, quiet environmental characters. The
 * only motion is the cat's drifting Z's (held still under reduced motion).
 */
export default function StudioCharacters({ className = '' }: { className?: string }) {
  const [src, setSrc] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    studioLounge().then((url) => live && setSrc(url))
    return () => {
      live = false
    }
  }, [])
  return (
    <div className={`pointer-events-none relative select-none ${className}`} style={{ aspectRatio: `${LOUNGE.width} / ${LOUNGE.height}` }} aria-hidden>
      {src && <img src={src} alt="" className="absolute inset-0 h-full w-full [image-rendering:pixelated]" draggable={false} />}
      <span
        className="absolute flex items-end gap-[0.15em] font-mono font-bold leading-none text-[#fff4e2] [text-shadow:1px_1px_0_#3a2420]"
        style={{ left: `${(CAT_HEAD.x / LOUNGE.width) * 100}%`, bottom: `${(1 - CAT_HEAD.y / LOUNGE.height) * 100 + 4}%`, fontSize: 'clamp(0.7rem, 1.1vw, 1.25rem)' }}
      >
        {[0.7, 0.85, 1].map((s, i) => (
          <span key={i} className="sleep-z" style={{ fontSize: `${s}em`, animationDelay: `${i * -1.2}s` }}>
            z
          </span>
        ))}
      </span>
    </div>
  )
}
