import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from 'react'
import HoverCorners from '../../ui/HoverCorners'
import type { Collection, ExperimentalProject } from '../data/collections'
import CaseStudyReader from './CaseStudyReader'

/** Cruise speed (deg/s), friction on flung speed, and how many cards make up the ring. */
const CRUISE = 7
const FRICTION = 2.2
const MIN_CARDS = 14

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** A few faint stars, laid out once. `count` scales with the area they cover. */
export function Stars({ count = 46 }: { count?: number }) {
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = (n: number) => ((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1 + 1) % 1
        return { x: r(1) * 100, y: r(2) * 100, s: r(3) < 0.15 ? 2 : 1, d: 2.5 + r(4) * 4, o: 0.25 + r(5) * 0.55, delay: -r(6) * 6 }
      }),
    [count],
  )
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden>
      {stars.map((s, i) => (
        <span
          key={i}
          className="orbit-star absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, opacity: s.o, animationDuration: `${s.d}s`, animationDelay: `${s.delay}s` }}
        />
      ))}
    </span>
  )
}

/**
 * Landing Page Design: one big black card with a 3D ring of project cards. The ring cruises
 * slowly; drag (mouse or touch) to fling it — speed decays back to the cruise. Hovering a card
 * pauses the ring, brings its colour back and shows white viewfinder corners; clicking opens its
 * case study in the in-page reader. Keyboard: Tab to a card (the ring turns it to the front),
 * ←/→ to step, Enter to open. Reduced motion: no cruise, still steppable and draggable.
 */
export default function OrbitCarousel({ collection }: { collection: Collection }) {
  const projects = collection.projects
  // Repeat the set so the ring stays full; only the first copy is in the tab order.
  const cards = useMemo(() => {
    const reps = Math.max(1, Math.ceil(MIN_CARDS / projects.length))
    return Array.from({ length: reps }, (_, r) => projects.map((p) => ({ p, copy: r > 0 }))).flat()
  }, [projects])
  const n = cards.length
  const step = 360 / n

  const stage = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const angle = useRef(0)
  const vel = useRef(0)
  const target = useRef<number | null>(null)
  const hover = useRef(false)
  const drag = useRef<{ x: number; last: number; t: number; moved: number } | null>(null)
  /** How far the last drag travelled — a real drag must not also count as a click. */
  const lastMoved = useRef(0)
  const [cardW, setCardW] = useState(220)
  const [open, setOpen] = useState<ExperimentalProject | null>(null)

  // Card size follows the stage width; radius follows the card size.
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setCardW(Math.round(Math.min(250, Math.max(130, e.contentRect.width / 5.2)))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const radius = Math.round((cardW / 2 + cardW * 0.08) / Math.tan(Math.PI / n))

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    if (stage.current) io.observe(stage.current)
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      if (!visible || drag.current) return
      if (target.current !== null) {
        const d = target.current - angle.current
        angle.current += d * Math.min(1, dt * 8)
        if (Math.abs(d) < 0.05) target.current = null
      } else {
        const cruise = hover.current || reduceMotion() ? 0 : -CRUISE
        vel.current += (cruise - vel.current) * Math.min(1, dt * FRICTION)
        angle.current += vel.current * dt
      }
      if (ring.current) ring.current.style.transform = `translateZ(${-radius}px) rotateY(${angle.current}deg)`
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [radius])

  const toFront = (i: number) => {
    // Shortest turn that puts card i at the front.
    const want = -i * step
    const k = Math.round((angle.current - want) / 360)
    target.current = want + k * 360
    vel.current = 0
  }

  const onDown = (e: RPointerEvent) => {
    if (e.button !== 0) return
    drag.current = { x: e.clientX, last: e.clientX, t: performance.now(), moved: 0 }
    lastMoved.current = 0
    target.current = null
    // Capture only once it is really a drag, so a plain click still reaches the card.
  }
  const onMove = (e: RPointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.last
    const now = performance.now()
    const deg = dx * (180 / (Math.PI * radius))
    angle.current += deg
    vel.current = deg / Math.max(0.008, (now - d.t) / 1000)
    d.moved += Math.abs(dx)
    if (d.moved > 6 && !(e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    d.last = e.clientX
    d.t = now
    if (ring.current) ring.current.style.transform = `translateZ(${-radius}px) rotateY(${angle.current}deg)`
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    if (d) lastMoved.current = d.moved
    if (d) vel.current = Math.max(-900, Math.min(900, vel.current))
  }

  const onKey = (e: KeyboardEvent, i: number) => {
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    const j = (next + projects.length) % projects.length
    ;(stage.current?.querySelector(`[data-orbit="${j}"]`) as HTMLElement | null)?.focus()
  }

  return (
    <div className="group/orbit relative overflow-hidden rounded-[10px] border border-cream/12 bg-black" data-reveal>
      <Stars />
      <div className="relative flex items-start justify-between gap-4 px-5 pt-5 sm:px-7 sm:pt-6">
        <p className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-white/45">
          {String(projects.length).padStart(2, '0')} landing pages · drag to spin
        </p>
        <p className="hidden font-mono text-[0.66rem] uppercase tracking-[0.14em] text-white/35 sm:block">Hover to reveal · click to open</p>
      </div>
      <div
        ref={stage}
        className="relative h-[clamp(20rem,46vw,34rem)] cursor-grab touch-pan-y select-none active:cursor-grabbing"
        style={{ perspective: `${Math.round(radius * 3.2)}px` }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div ref={ring} className="absolute left-1/2 top-1/2" style={{ transformStyle: 'preserve-3d', transform: `translateZ(${-radius}px)` }}>
          {cards.map(({ p, copy }, i) => {
            const src = projects.indexOf(p)
            return (
              <button
                key={`${p.id}-${i}`}
                type="button"
                tabIndex={copy ? -1 : 0}
                aria-hidden={copy || undefined}
                data-orbit={copy ? undefined : src}
                aria-label={copy ? undefined : `Open ${p.title} — ${p.description}`}
                onFocus={() => toFront(i)}
                onKeyDown={(e) => onKey(e, src)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && (hover.current = true)}
                onPointerLeave={() => (hover.current = false)}
                onClick={() => {
                  if (lastMoved.current > 6) return
                  setOpen(p)
                }}
                className="group cursor-view absolute block [backface-visibility:hidden]"
                style={{
                  width: cardW,
                  height: Math.round(cardW * 1.25),
                  marginLeft: -cardW / 2,
                  marginTop: -Math.round(cardW * 0.625),
                  transform: `rotateY(${i * step}deg) translateZ(${radius}px)`,
                }}
              >
                <span className="relative block h-full w-full overflow-hidden rounded-[8px] border border-white/10 transition-[border-color] duration-300 group-hover:border-white/40 group-focus-visible:border-white/40">
                  <img
                    src={p.cover}
                    alt=""
                    draggable={false}
                    loading="lazy"
                    className="h-full w-full object-cover grayscale transition-[filter,scale] duration-500 ease-out group-hover:scale-[1.04] group-hover:grayscale-0 group-focus-visible:grayscale-0 motion-reduce:transition-none"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pb-3 pt-10 text-left opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span className="block font-display text-[1rem] font-bold leading-tight text-white">{p.title}</span>
                    <span className="block font-mono text-[0.6rem] uppercase tracking-[0.1em] text-white/65">{p.description}</span>
                  </span>
                </span>
                <HoverCorners tone="white" />
              </button>
            )
          })}
        </div>
      </div>
      {open && <CaseStudyReader project={open} onClose={() => setOpen(null)} />}
    </div>
  )
}
