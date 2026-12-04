import { useRef, useState, type PointerEvent } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { ArrowUpRight } from './icons'

const LABEL = 'Explore my work'
const EASE = [0.22, 1, 0.36, 1] as const
const SPRING = { stiffness: 220, damping: 18, mass: 0.5 }

/**
 * Hero CTA. Keeps the site's cream button + hard orange offset shadow, and on hover:
 *  · magnetic — the button leans toward the pointer on a spring;
 *  · an orange fill floods in from the exact point the pointer entered (and drains out where it leaves);
 *  · the label rolls letter by letter to a fresh copy; the arrow flies out top-right as a new one slides in;
 *  · the button sinks into its shadow, which turns ink-dark under the orange.
 * Reduced motion: colour change only.
 */
export default function ExploreButton({ href, className = '' }: { href: string; className?: string }) {
  const reduce = useReducedMotion()
  const el = useRef<HTMLAnchorElement>(null)
  const [hover, setHover] = useState(false)
  const [origin, setOrigin] = useState({ x: 0, y: 0 })
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const x = useSpring(mx, SPRING)
  const y = useSpring(my, SPRING)

  const local = (e: PointerEvent) => {
    const r = el.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height }
  }
  const enter = (e: PointerEvent) => {
    const p = local(e)
    setOrigin({ x: p.x, y: p.y })
    setHover(true)
  }
  const move = (e: PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse') return
    const p = local(e)
    mx.set((p.x - p.w / 2) * 0.12)
    my.set((p.y - p.h / 2) * 0.25)
  }
  const leave = (e: PointerEvent) => {
    const p = local(e)
    setOrigin({ x: p.x, y: p.y })
    setHover(false)
    mx.set(0)
    my.set(0)
  }

  // The fill is a circle big enough to cover the button from any corner.
  const reach = 560
  return (
    <motion.a
      ref={el}
      href={href}
      onPointerEnter={enter}
      onPointerMove={move}
      onPointerLeave={leave}
      onFocus={() => {
        const r = el.current!.getBoundingClientRect()
        setOrigin({ x: r.width / 2, y: r.height / 2 })
        setHover(true)
      }}
      onBlur={() => setHover(false)}
      style={reduce ? undefined : { x, y }}
      className={`group relative inline-flex select-none items-center gap-3 rounded-[0.9rem] font-display text-[1.05rem] font-semibold text-ink outline-offset-4 md:text-[1.25rem] ${className}`}
    >
      {/* Shadow plate: sits under the face; orange at rest, ink once the face turns orange. */}
      <motion.span
        aria-hidden
        className="absolute inset-0 rounded-[0.9rem]"
        initial={false}
        animate={{ x: hover ? 4 : 5, y: hover ? 4 : 5, backgroundColor: hover ? '#1b100c' : '#ff692e' }}
        transition={{ duration: 0.35, ease: EASE }}
      />
      <motion.span
        className="relative inline-flex items-center gap-3 overflow-hidden rounded-[0.9rem] bg-cream px-6 py-3 md:px-7 md:py-[1.05rem]"
        initial={false}
        animate={{ x: hover ? 1 : 0, y: hover ? 1 : 0 }}
        whileTap={{ x: 4, y: 4 }}
        transition={{ duration: 0.3, ease: EASE }}
      >
        <motion.span
          aria-hidden
          className="pointer-events-none absolute rounded-full bg-primary"
          style={{ left: origin.x - reach / 2, top: origin.y - reach / 2, width: reach, height: reach }}
          initial={false}
          animate={{ scale: hover ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.6, ease: EASE }}
        />

        {/* Letter roll: each glyph and its twin stacked; hover slides the stack up, staggered. */}
        <span className="sr-only">{LABEL}</span>
        <span className="relative flex overflow-hidden" aria-hidden>
          {[...LABEL].map((ch, i) => (
            <span key={i} aria-hidden className="relative inline-block whitespace-pre">
              <motion.span
                className="inline-block"
                initial={false}
                animate={{ y: hover && !reduce ? '-110%' : '0%' }}
                transition={{ duration: 0.5, ease: EASE, delay: reduce ? 0 : i * 0.018 }}
              >
                {ch}
              </motion.span>
              <motion.span
                className="absolute inset-x-0 top-0 inline-block"
                initial={false}
                animate={{ y: hover && !reduce ? '0%' : '110%' }}
                transition={{ duration: 0.5, ease: EASE, delay: reduce ? 0 : i * 0.018 }}
              >
                {ch}
              </motion.span>
            </span>
          ))}
        </span>

        {/* Arrow swap: out to the top-right, a fresh one in from the bottom-left. */}
        <span className="relative grid size-[22px] place-items-center overflow-hidden" aria-hidden>
          <motion.span
            className="absolute"
            initial={false}
            animate={hover && !reduce ? { x: 24, y: -24 } : { x: 0, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <ArrowUpRight className="text-primary" width={22} height={22} strokeWidth={2} />
          </motion.span>
          <motion.span
            className="absolute"
            initial={false}
            animate={hover && !reduce ? { x: 0, y: 0 } : { x: -24, y: 24 }}
            transition={{ duration: 0.45, ease: EASE, delay: hover ? 0.12 : 0 }}
          >
            <ArrowUpRight className="text-ink" width={22} height={22} strokeWidth={2.4} />
          </motion.span>
        </span>
      </motion.span>
    </motion.a>
  )
}
