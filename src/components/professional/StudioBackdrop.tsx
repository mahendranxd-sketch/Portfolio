import { useEffect, useState } from 'react'
import { useBreakpoint } from '../../hooks/useBreakpoint'
import { studioBackdrop } from './studioArt'

/**
 * The studio behind the intro and company selector. Painted once; the blur is a static
 * compositor filter. It scrolls with the page and fades into the deep-brown page surface
 * that carries the company panels.
 */
export default function StudioBackdrop() {
  const detail = useBreakpoint() === 'mobile' ? 'low' : 'full'
  const [src, setSrc] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    studioBackdrop(detail).then((url) => live && setSrc(url))
    return () => {
      live = false
    }
  }, [detail])

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[max(100svh,56.25vw)] overflow-hidden" aria-hidden>
      {src && (
        <img
          src={src}
          alt=""
          className="absolute inset-[-1%] h-[102%] w-[102%] object-cover object-[78%_0%] blur-[2px] split:object-top [animation:studio-in_.6s_ease-out_both]"
        />
      )}
      {/* Legibility behind the heading, then fade into the page surface. */}
      <div className="absolute inset-0 bg-[radial-gradient(48%_42%_at_34%_22%,rgb(18_9_6/.5)_0%,rgb(18_9_6/0)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(18_9_6/.25)_0%,rgb(18_9_6/0)_14%,rgb(27_16_12/0)_55%,#1b100c_100%)]" />
    </div>
  )
}
