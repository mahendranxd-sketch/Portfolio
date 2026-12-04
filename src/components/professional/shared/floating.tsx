import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'
import HoverCorners from '../../ui/HoverCorners'
import Stars from '../../ui/Stars'
import PointerHint from '../../ui/PointerHint'

/**
 * The floating gallery kit (Rocketium paid ads & LinkedIn, Kissflow documents): a starry stage whose
 * pieces drift with the pointer and bob, decks that play their pages on hover, tall sheets that
 * scroll themselves, and a portalled viewer that each piece flies into via Motion shared layout.
 */

export const SPRING = { type: 'spring', stiffness: 220, damping: 30, mass: 0.9 } as const
export const EASE = [0.22, 1, 0.36, 1] as const
/* ───────────────────────── shared bits ───────────────────────── */

/** Drifts with the pointer (depth = px at the stage edge, sign = direction) and bobs gently on its own. */
export function Float({ mx, my, depth, bob, delay, className = '', children }: { mx: MotionValue<number>; my: MotionValue<number>; depth: number; bob: number; delay: number; className?: string; children: ReactNode }) {
  const reduce = useReducedMotion()
  const x = useTransform(mx, (v) => v * depth)
  const y = useTransform(my, (v) => v * depth * 0.6)
  return (
    <motion.div style={reduce ? undefined : { x, y }} className={className}>
      {/* The idle bob is a CSS animation (.float-bob): compositor-only, no per-frame JS. */}
      <div className="float-bob" style={{ '--bob': `${-bob}px`, animationDuration: `${6.5 + delay}s`, animationDelay: `${delay}s` } as CSSProperties}>
        {children}
      </div>
    </motion.div>
  )
}

export function Caption({ title, kicker, hint }: { title: string; kicker: string; hint?: string }) {
  return (
    <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <p className="font-display text-[1.02rem] font-bold leading-tight text-white">{title}</p>
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.13em] text-primary">{kicker}</p>
      {hint && (
        <p className="w-full font-mono text-[0.58rem] uppercase tracking-[0.12em] text-white/35">
          <PointerHint text={hint} />
        </p>
      )}
    </div>
  )
}

/** Full-screen viewer, portalled to <body> so shared-layout elements can fly between it and the stage. */
export function Overlay({ kicker, title, onClose, children }: { kicker: string; title: string; onClose: () => void; children: ReactNode }) {
  const close = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    close.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      root.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])
  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.35, ease: EASE } }
  return createPortal(
    <div className="fixed inset-0 z-[3000] flex flex-col text-cream" role="dialog" aria-modal="true" aria-label={title}>
      <motion.div {...fade} className="absolute inset-0 bg-black/90 backdrop-blur-[4px]" onClick={onClose} />
      <motion.header {...fade} className="relative z-10 flex items-center justify-between gap-3 px-5 pt-4 sm:px-8">
        <div>
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-primary">{kicker}</p>
          <p className="mt-0.5 font-display text-[1.15rem] font-bold text-white">{title}</p>
        </div>
        <button
          ref={close}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="btn-sweep grid size-9 place-items-center rounded-[4px] border border-white/25 text-[1.1rem] leading-none hover:border-primary hover:text-[#1b100c] [--sweep:#ff692e]"
        >
          ×
        </button>
      </motion.header>
      <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center overflow-auto p-5 sm:p-8" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {children}
      </div>
    </div>,
    document.body,
  )
}

/* ───────────────────────── Creative Automation carousel ───────────────────────── */

const slideVariants = {
  enter: (d: number) => ({ x: `${d * 100}%` }),
  center: { x: '0%', opacity: 1 },
  exit: (d: number) => ({ x: `${d * -32}%`, opacity: 0.35 }),
}

export type Slide = { src: string; small: string }

function Progress({ index, count, light }: { index: number; count: number; light?: boolean }) {
  return (
    <div className="flex gap-1" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={`h-[2px] flex-1 overflow-hidden rounded-full ${light ? 'bg-white/15' : 'bg-black/10'}`}>
          <motion.span className={`block h-full ${light ? 'bg-white' : 'bg-black'}`} initial={false} animate={{ scaleX: i <= index ? 1 : 0 }} style={{ originX: 0 }} transition={{ duration: 0.4, ease: EASE }} />
        </span>
      ))}
    </div>
  )
}

/** `ratio` = page width / height (1 for square posts, ~0.71 for A4 pages). */
type CarouselProps = { slides: Slide[]; layoutKey: string; index: number; setIndex: (f: (i: number) => number) => void; ratio?: number }

/** A carousel post as a floating deck: hover plays the slides, click flies it into CarouselViewer. */
export function CarouselCard({ slides, layoutKey, index, setIndex, ratio = 1, hidden, onOpen, title, kicker, label, hint = 'Hover to play the slides · click to open' }: CarouselProps & { hidden: boolean; onOpen: () => void; title: string; kicker: string; label: string; hint?: string }) {
  const [hover, setHover] = useState(false)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!hover || reduce || hidden) return
    const t = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), 1400)
    return () => window.clearInterval(t)
  }, [hover, reduce, hidden, setIndex, slides.length])
  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      aria-label={label}
      className="group cursor-view relative block w-full text-left"
    >
      <div className="relative" style={{ aspectRatio: ratio }}>
        {/* The deck's edges fan out on hover. */}
        {[2, 1].map((k) => (
          <motion.span
            key={k}
            aria-hidden
            className="absolute inset-0 overflow-hidden rounded-[6px] border border-white/10 bg-[#121212]"
            initial={false}
            animate={{ rotate: (hover ? 3.4 : 1.8) * k, x: (hover ? 16 : 7) * k, y: (hover ? -5 : -2) * k }}
            transition={SPRING}
          >
            <img src={slides[(index + k) % slides.length].small} alt="" draggable={false} className="h-full w-full object-cover opacity-30" />
          </motion.span>
        ))}
        {!hidden && (
          <motion.div layoutId={`${layoutKey}-frame`} transition={SPRING} className="absolute inset-0 overflow-hidden bg-white shadow-[0_30px_60px_-20px_rgb(0_0_0/.8)]" style={{ borderRadius: 6 }}>
            <AnimatePresence initial={false} custom={1}>
              <motion.img
                key={index}
                src={slides[index].src}
                alt=""
                draggable={false}
                custom={1}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.6, ease: EASE }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </AnimatePresence>
          </motion.div>
        )}
        <HoverCorners tone="white" />
      </div>
      <div className="mt-3">
        <Progress index={index} count={slides.length} light />
      </div>
      <Caption title={title} kicker={kicker} hint={hint} />
    </button>
  )
}

export function CarouselViewer({ slides, layoutKey, index, setIndex, ratio = 1 }: CarouselProps) {
  const n = slides.length
  const [dir, setDir] = useState(1)
  const go = (d: number) => {
    setDir(d)
    setIndex((i) => (i + d + n) % n)
  }
  const jump = (to: number) => {
    setDir(to > index ? 1 : -1)
    setIndex(() => to)
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  const arrow = 'grid size-10 place-items-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-white hover:text-white'
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex items-center gap-4">
        <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className={`${arrow} hidden sm:grid`}>
          ←
        </button>
        <motion.div layoutId={`${layoutKey}-frame`} transition={SPRING} className="relative overflow-hidden bg-white" style={{ borderRadius: 8, height: `min(64dvh, ${(86 / ratio).toFixed(1)}vw)`, aspectRatio: ratio }}>
          <AnimatePresence initial={false} custom={dir}>
            <motion.img
              key={index}
              src={slides[index].src}
              alt={`Slide ${index + 1} of ${n}`}
              draggable={false}
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.55, ease: EASE }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.5}
              onDragEnd={(_, i) => {
                if (i.offset.x < -60 || i.velocity.x < -450) go(1)
                else if (i.offset.x > 60 || i.velocity.x > 450) go(-1)
              }}
              className="absolute inset-0 h-full w-full cursor-grab object-cover active:cursor-grabbing"
            />
          </AnimatePresence>
        </motion.div>
        <button type="button" onClick={() => go(1)} aria-label="Next slide" className={`${arrow} hidden sm:grid`}>
          →
        </button>
      </div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.2, duration: 0.4 } }} exit={{ opacity: 0, transition: { duration: 0.15 } }} className="flex max-w-[92vw] items-center gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
        {slides.map((s, i) => (
          <button key={s.src} type="button" onClick={() => jump(i)} aria-label={`Slide ${i + 1}`} aria-current={i === index} className="relative h-11 shrink-0 rounded-[4px] sm:h-14" style={{ aspectRatio: ratio }}>
            <img src={s.small} alt="" draggable={false} className={`h-full w-full rounded-[4px] object-cover transition-opacity duration-300 ${i === index ? 'opacity-100' : 'opacity-40 hover:opacity-80'}`} />
            {i === index && <motion.span layoutId={`${layoutKey}-thumb-ring`} transition={SPRING} className="absolute -inset-[3px] rounded-[6px] border-2 border-primary" />}
          </button>
        ))}
      </motion.div>
      <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/45">
        {String(index + 1).padStart(2, '0')} / {String(n).padStart(2, '0')} · drag, arrows or keys
      </p>
    </div>
  )
}


/* ───────────────────────── tall single-page documents ───────────────────────── */

const SHEET_RATIO = 3 / 4

/** A long one-page document as a floating sheet: hover scrolls it top → bottom at a reading pace. */
export function SheetCard({ src, w, h, layoutKey, hidden, onOpen, title, kicker, label }: { src: string; w: number; h: number; layoutKey: string; hidden: boolean; onOpen: () => void; title: string; kicker: string; label: string }) {
  const [hover, setHover] = useState(false)
  const reduce = useReducedMotion()
  // How far the image travels, as a % of its own height, to bring its foot into the 3:4 frame.
  const travel = Math.max(0, 100 - ((w / SHEET_RATIO) / h) * 100)
  const pages = h / (w / SHEET_RATIO)
  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      aria-label={label}
      className="group cursor-view relative block w-full text-left"
    >
      <div className="relative" style={{ aspectRatio: SHEET_RATIO }}>
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-[6px] border border-white/10 bg-[#121212]"
          initial={false}
          animate={{ rotate: hover ? 4 : 2, x: hover ? 14 : 6, y: hover ? -6 : -3 }}
          transition={SPRING}
        />
        {!hidden && (
          <motion.div layoutId={`${layoutKey}-frame`} transition={SPRING} className="absolute inset-0 overflow-hidden bg-white shadow-[0_30px_60px_-20px_rgb(0_0_0/.8)]" style={{ borderRadius: 6 }}>
            <motion.img
              src={src}
              alt=""
              draggable={false}
              initial={false}
              animate={{ y: hover && !reduce ? `-${travel}%` : '0%' }}
              transition={hover ? { duration: Math.max(4, pages * 3.2), ease: 'linear' } : { duration: 0.9, ease: EASE }}
              className="block w-full"
            />
          </motion.div>
        )}
        <HoverCorners tone="white" />
      </div>
      <Caption title={title} kicker={kicker} hint="Hover to scroll · click to read" />
    </button>
  )
}

/** The sheet opened: a tall reading column that scrolls inside the flown-in frame. */
export function SheetViewer({ src, layoutKey, title }: { src: string; layoutKey: string; title: string }) {
  return (
    <motion.div
      layoutId={`${layoutKey}-frame`}
      transition={SPRING}
      className="overflow-y-auto overscroll-contain bg-white [scrollbar-width:thin]"
      style={{ borderRadius: 8, width: 'min(780px, 92vw)', height: 'calc(100dvh - 9rem)' }}
    >
      <img src={src} alt={title} className="block w-full" />
    </motion.div>
  )
}

/* ───────────────────────── stage ───────────────────────── */

/** Placement on the 12-col stage for 1–3 pieces: staggered heights, alternating drift. */
const PLACES: Record<number, { className: string; depth: number; bob: number; delay: number }[]> = {
  1: [{ className: 'lg:col-span-4 lg:col-start-5', depth: -12, bob: 8, delay: 0 }],
  2: [
    { className: 'lg:col-span-4 lg:col-start-3', depth: -14, bob: 8, delay: 0 },
    { className: 'lg:col-span-4 lg:col-start-7 lg:mt-24', depth: 12, bob: 10, delay: 1.1 },
  ],
  3: [
    { className: 'lg:col-span-4', depth: -14, bob: 8, delay: 0 },
    { className: 'lg:col-span-4 lg:mt-24', depth: 10, bob: 10, delay: 1.2 },
    { className: 'lg:col-span-4 lg:mt-10', depth: -8, bob: 7, delay: 0.6 },
  ],
}
export const placeFor = (i: number, n: number) => (PLACES[Math.min(3, n)] ?? PLACES[3])[i % Math.min(3, n)]

/** The black starry stage; its pointer position (−1…1, sprung) drives every Float's drift. */
export function FloatingStage({ hint, children }: { hint: string; children: (mx: MotionValue<number>, my: MotionValue<number>) => ReactNode }) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 50, damping: 16 })
  const sy = useSpring(my, { stiffness: 50, damping: 16 })
  return (
    <div
      data-reveal
      className="relative mt-7 overflow-hidden rounded-[10px] border border-white/10 bg-black split:mt-[calc(32*var(--px))]"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set(((e.clientX - r.left) / r.width - 0.5) * 2)
        my.set(((e.clientY - r.top) / r.height - 0.5) * 2)
      }}
      onPointerLeave={() => {
        mx.set(0)
        my.set(0)
      }}
    >
      <Stars count={50} />
      <div className="relative grid grid-cols-1 gap-x-14 gap-y-14 px-6 pb-20 pt-10 sm:grid-cols-2 lg:grid-cols-12 lg:px-14 lg:pt-14">{children(sx, sy)}</div>
      <p className="absolute bottom-3 left-5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/40">
        <PointerHint text={hint} />
      </p>
    </div>
  )
}
