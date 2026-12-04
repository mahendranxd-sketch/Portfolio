import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react'
import { gsap } from 'gsap'
import { ArrowUpRight } from './icons'


/**
 * Hero CTA. Keeps the site's cream button + hard orange offset shadow, and on hover:
 *  · magnetic — the button leans toward the pointer (GSAP quickTo, already on the homepage);
 *  · an orange fill floods in from the exact point the pointer entered (and drains out where it leaves);
 *  · the label rolls letter by letter to a fresh copy; the arrow flies out top-right as a new one slides in;
 *  · the button sinks into its shadow, which turns ink-dark under the orange.
 * Everything else is CSS transitions (`.xb-*` in index.css) keyed off `data-on` — no animation
 * library, no React re-renders while hovering. Reduced motion: colour change only.
 */
export default function ExploreButton({
  href,
  label: LABEL = 'Explore my work',
  external = false,
  className = '',
}: {
  href: string
  label?: string
  /** Opens in a new tab. */
  external?: boolean
  className?: string
}) {
  const el = useRef<HTMLAnchorElement>(null)
  const magnet = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null)

  useEffect(() => {
    if (!el.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    magnet.current = {
      x: gsap.quickTo(el.current, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.6)' }),
      y: gsap.quickTo(el.current, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.6)' }),
    }
    return () => gsap.killTweensOf(el.current)
  }, [])

  /** Hover on/off, with the fill's origin at the pointer (or the centre for keyboard focus). */
  const set = (on: boolean, e?: PointerEvent) => {
    const a = el.current!
    const r = a.getBoundingClientRect()
    a.style.setProperty('--fx', `${e ? e.clientX - r.left : r.width / 2}px`)
    a.style.setProperty('--fy', `${e ? e.clientY - r.top : r.height / 2}px`)
    a.dataset.on = on ? '1' : '0'
    if (!on) {
      magnet.current?.x(0)
      magnet.current?.y(0)
    }
  }
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !magnet.current) return
    const r = el.current!.getBoundingClientRect()
    magnet.current.x((e.clientX - r.left - r.width / 2) * 0.12)
    magnet.current.y((e.clientY - r.top - r.height / 2) * 0.25)
  }

  return (
    <a
      ref={el}
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : null)}
      data-on="0"
      onPointerEnter={(e) => set(true, e)}
      onPointerMove={move}
      onPointerLeave={(e) => set(false, e)}
      onFocus={() => set(true)}
      onBlur={() => set(false)}
      className={`xb group relative inline-flex select-none items-center rounded-[0.9rem] font-display text-[1.05rem] font-semibold text-ink outline-offset-4 md:text-[1.25rem] ${className}`}
    >
      <span aria-hidden className="xb-plate absolute inset-0 rounded-[0.9rem]" />
      <span className="xb-face relative inline-flex items-center gap-3 overflow-hidden rounded-[0.9rem] bg-cream px-6 py-3 md:px-7 md:py-[1.05rem]">
        <span aria-hidden className="xb-fill pointer-events-none absolute rounded-full bg-primary" />
        <span className="sr-only">{LABEL}{external ? ' (opens in a new tab)' : ''}</span>
        <span className="relative flex overflow-hidden" aria-hidden>
          {[...LABEL].map((ch, i) => (
            <span key={i} className="xb-glyph relative inline-block whitespace-pre" style={{ '--i': i } as CSSProperties}>
              <span className="inline-block">{ch}</span>
              <span className="absolute inset-x-0 top-0 inline-block">{ch}</span>
            </span>
          ))}
        </span>
        <span className="relative grid size-[22px] place-items-center overflow-hidden" aria-hidden>
          <span className="xb-arrow-out absolute">
            <ArrowUpRight className="text-primary" width={22} height={22} strokeWidth={2} />
          </span>
          <span className="xb-arrow-in absolute">
            <ArrowUpRight className="text-ink" width={22} height={22} strokeWidth={2.4} />
          </span>
        </span>
      </span>
    </a>
  )
}
