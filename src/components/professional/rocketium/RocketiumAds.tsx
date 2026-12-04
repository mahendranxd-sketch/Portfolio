import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'
import HoverCorners from '../../ui/HoverCorners'
import Stars from '../../ui/Stars'
import { CA_SLIDES, NIVEA_LEADERBOARDS, NIVEA_RATIO, PR_COUNT, PR_HERO, PR_ROWS, Q4_AD, type AdSize } from './paidAds'

export const SPRING = { type: 'spring', stiffness: 220, damping: 30, mass: 0.9 } as const
const EASE = [0.22, 1, 0.36, 1] as const
type Open = null | 'ca' | 'q4' | 'nivea' | 'pr'

/* ───────────────────────── shared bits ───────────────────────── */

/** Drifts with the pointer (depth = px at the stage edge, sign = direction) and bobs gently on its own. */
export function Float({ mx, my, depth, bob, delay, className = '', children }: { mx: MotionValue<number>; my: MotionValue<number>; depth: number; bob: number; delay: number; className?: string; children: ReactNode }) {
  const reduce = useReducedMotion()
  const x = useTransform(mx, (v) => v * depth)
  const y = useTransform(my, (v) => v * depth * 0.6)
  return (
    <motion.div style={reduce ? undefined : { x, y }} className={className}>
      <motion.div animate={reduce ? undefined : { y: [0, -bob, 0] }} transition={{ duration: 6.5 + delay, repeat: Infinity, ease: 'easeInOut', delay }}>
        {children}
      </motion.div>
    </motion.div>
  )
}

export function Caption({ title, kicker, hint }: { title: string; kicker: string; hint?: string }) {
  return (
    <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <p className="font-display text-[1.02rem] font-bold leading-tight text-white">{title}</p>
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.13em] text-primary">{kicker}</p>
      {hint && <p className="w-full font-mono text-[0.58rem] uppercase tracking-[0.12em] text-white/35">{hint}</p>}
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

type CarouselProps = { slides: Slide[]; layoutKey: string; index: number; setIndex: (f: (i: number) => number) => void }

/** A carousel post as a floating deck: hover plays the slides, click flies it into CarouselViewer. */
export function CarouselCard({ slides, layoutKey, index, setIndex, hidden, onOpen, title, kicker, label }: CarouselProps & { hidden: boolean; onOpen: () => void; title: string; kicker: string; label: string }) {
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
      <div className="relative aspect-square">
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
      <Caption title={title} kicker={kicker} hint="Hover to play the slides · click to open" />
    </button>
  )
}

export function CarouselViewer({ slides, layoutKey, index, setIndex }: CarouselProps) {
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
        <motion.div layoutId={`${layoutKey}-frame`} transition={SPRING} className="relative overflow-hidden bg-white" style={{ borderRadius: 8, width: 'min(64dvh, 86vw)', aspectRatio: '1' }}>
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
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.2, duration: 0.4 } }} exit={{ opacity: 0, transition: { duration: 0.15 } }} className="flex items-center gap-2">
        {slides.map((s, i) => (
          <button key={s.src} type="button" onClick={() => jump(i)} aria-label={`Slide ${i + 1}`} aria-current={i === index} className="relative size-11 rounded-[4px] sm:size-14">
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

/* ───────────────────────── Q4 single image ───────────────────────── */

function Q4Card({ hidden, onOpen }: { hidden: boolean; onOpen: () => void }) {
  const reduce = useReducedMotion()
  const rx = useSpring(0, { stiffness: 180, damping: 18 })
  const ry = useSpring(0, { stiffness: 180, damping: 18 })
  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 12)
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 12)
      }}
      onPointerLeave={() => {
        rx.set(0)
        ry.set(0)
      }}
      aria-label="Open the Q4 peak season ad"
      className="group cursor-view relative block w-full text-left"
    >
      <motion.div style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }} className="relative aspect-square">
        {!hidden && (
          <motion.img layoutId="q4" transition={SPRING} src={Q4_AD} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover shadow-[0_30px_60px_-20px_rgb(0_0_0/.8)]" style={{ borderRadius: 6 }} />
        )}
        <HoverCorners tone="white" />
      </motion.div>
      <Caption title="Q4 Peak Season" kicker="Single image · 1:1" />
    </button>
  )
}

/* ───────────────────────── NIVEA in-app leaderboard ───────────────────────── */

function NiveaCard({ hidden, onOpen }: { hidden: boolean; onOpen: () => void }) {
  const [v, setV] = useState(0)
  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setV(1)}
      onPointerLeave={() => setV(0)}
      onFocus={() => setV(1)}
      onBlur={() => setV(0)}
      aria-label="Open the NIVEA in-app leaderboard ads (2 variants)"
      className="group cursor-view relative block w-full text-left"
    >
      <div className="relative w-full" style={{ aspectRatio: NIVEA_RATIO }}>
        {!hidden && (
          <>
            <motion.img layoutId="nivea-0" transition={SPRING} src={NIVEA_LEADERBOARDS[0]} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ borderRadius: 4 }} />
            {/* Hover wipes the second variant across the first. */}
            <motion.img
              layoutId="nivea-1"
              transition={SPRING}
              src={NIVEA_LEADERBOARDS[1]}
              alt=""
              draggable={false}
              initial={false}
              animate={{ clipPath: v ? 'inset(0% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)' }}
              className="absolute inset-0 h-full w-full object-cover"
              style={{ borderRadius: 4 }}
            />
            <motion.span
              aria-hidden
              initial={false}
              animate={{ left: v ? '100%' : '0%', opacity: v ? 0 : 1 }}
              transition={{ duration: 0.75, ease: EASE }}
              className="absolute inset-y-0 w-px bg-white/70 shadow-[0_0_12px_2px_rgb(255_255_255/.5)] opacity-0 group-hover:opacity-100"
            />
          </>
        )}
        <HoverCorners tone="white" />
      </div>
      <div className="mt-3 flex gap-2" aria-hidden>
        {['01 · Dark', '02 · Blue'].map((l, i) => (
          <span key={l} className={`relative rounded-[3px] px-2 py-0.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] transition-colors duration-300 ${v === i ? 'text-[#1b100c]' : 'text-white/45'}`}>
            {v === i && <motion.span layoutId="nivea-chip" transition={SPRING} className="absolute inset-0 -z-0 rounded-[3px] bg-white" />}
            <span className="relative">{l}</span>
          </span>
        ))}
      </div>
      <Caption title="NIVEA × Rocketium" kicker="In-app leaderboard · 2 variants" hint="Hover to switch variants · click to open" />
    </button>
  )
}

function NiveaViewer() {
  return (
    <div className="flex w-[min(1240px,92vw)] flex-col gap-8">
      {NIVEA_LEADERBOARDS.map((src, i) => (
        <figure key={src}>
          <motion.img layoutId={`nivea-${i}`} transition={SPRING} src={src} alt={`NIVEA leaderboard, variant ${i + 1}`} className="w-full" style={{ borderRadius: 6, clipPath: 'inset(0% 0% 0% 0%)', aspectRatio: NIVEA_RATIO }} />
          <motion.figcaption initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.3 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="mt-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/50">
            Variant {String(i + 1).padStart(2, '0')} · {i ? 'Blue' : 'Dark'}
          </motion.figcaption>
        </figure>
      ))}
    </div>
  )
}

/* ───────────────────────── PR ad · size set ───────────────────────── */

const OTHERS = PR_ROWS.flat().filter((s) => s.id !== PR_HERO.id)

/** Where each size hides behind the card face: fitted inside it, a few fanned out as a hint. */
function ghostStyle(s: AdSize, i: number, hover: boolean) {
  const ratio = s.w / s.h
  const fan = s.id === 'desktop-300x600' ? -1 : s.id === 'mobile-320x640' ? 1 : 0
  const box = ratio < 1 ? { height: '118%', width: 'auto' } : { width: ratio > 3 ? '86%' : '92%', height: 'auto' }
  return {
    box,
    animate: fan
      ? { rotate: fan * (hover ? 13 : 7), x: `${fan * (hover ? 40 : 24)}%`, opacity: 0.6 }
      : { rotate: 0, x: '0%', opacity: 0 },
    z: fan ? 0 : -1 - i,
  }
}

function PrCard({ hidden, onOpen }: { hidden: boolean; onOpen: () => void }) {
  const [hover, setHover] = useState(false)
  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      aria-label={`Expand the PR ad into its ${PR_COUNT} sizes`}
      className="group cursor-view relative block w-full text-left"
    >
      <div className="relative mx-auto mt-6 w-[78%]" style={{ aspectRatio: `${PR_HERO.w} / ${PR_HERO.h}` }}>
        {!hidden &&
          OTHERS.map((s, i) => {
            const g = ghostStyle(s, i, hover)
            return (
              <div key={s.id} className="absolute inset-0 flex items-center justify-center" style={{ zIndex: g.z }}>
                <motion.img
                  layoutId={`pr-${s.id}`}
                  transition={SPRING}
                  src={s.src}
                  alt=""
                  draggable={false}
                  initial={false}
                  animate={g.animate}
                  className="max-w-none shadow-[0_20px_40px_-16px_rgb(0_0_0/.9)]"
                  style={{ ...g.box, aspectRatio: `${s.w} / ${s.h}`, borderRadius: 4 }}
                />
              </div>
            )
          })}
        {!hidden && (
          <motion.img layoutId={`pr-${PR_HERO.id}`} transition={SPRING} src={PR_HERO.src} alt="" draggable={false} className="relative z-10 h-full w-full shadow-[0_30px_60px_-20px_rgb(0_0_0/.9)]" style={{ borderRadius: 4 }} />
        )}
        <motion.span
          initial={false}
          animate={{ scale: hover ? 1.08 : 1 }}
          transition={SPRING}
          className="absolute -bottom-3 -right-3 z-20 rounded-full bg-white px-2.5 py-1 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-black shadow-[2px_2px_0_0_rgb(0_0_0/.5)]"
        >
          {PR_COUNT} sizes ↗
        </motion.span>
        <HoverCorners tone="white" className="inset-[-1px] z-20" />
      </div>
      <div className="mt-10">
        <Caption title="PR ad · display set" kicker={`Display ads · ${PR_COUNT} sizes`} hint="Click to expand every size" />
      </div>
    </button>
  )
}

/** Every size at true relative scale, laid out as a board. */
function PrBoard() {
  const gap = 20
  const [s, setS] = useState(0.5)
  useEffect(() => {
    const fit = () => {
      const W = Math.min(1280, window.innerWidth - 48)
      const wide = window.innerWidth >= 900
      const byW = wide ? (W - gap * 2) / 2060 : (W - 8) / 1440
      const byH = (window.innerHeight - 260) / (706 + 250 + 90)
      setS(Math.max(0.1, Math.min(0.62, byW, wide ? byH : 1)))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  let n = 0
  return (
    <div className="flex flex-col items-center" style={{ gap: gap + 6 }}>
      {PR_ROWS.map((row, r) => (
        <div key={r} className="flex flex-wrap items-end justify-center" style={{ gap }}>
          {row.map((a) => {
            const i = n++
            return (
              <figure key={a.id} className="flex flex-col items-start">
                <motion.img
                  layoutId={`pr-${a.id}`}
                  transition={{ ...SPRING, delay: a.id === PR_HERO.id ? 0 : 0.03 * i }}
                  src={a.src}
                  alt={`${a.platform} ${a.w}×${a.h}`}
                  initial={a.id === PR_HERO.id ? false : { opacity: 0 }}
                  animate={{ opacity: 1, rotate: 0, x: '0%' }}
                  draggable={false}
                  className="max-w-none"
                  style={{ width: Math.round(a.w * s), height: Math.round(a.h * s), borderRadius: 4 }}
                />
                <motion.figcaption
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: 0.35 + 0.03 * i } }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  className="mt-1.5 whitespace-nowrap font-mono text-[0.58rem] uppercase tracking-[0.12em] text-white/50"
                >
                  {a.platform} · {a.w}×{a.h}
                </motion.figcaption>
              </figure>
            )
          })}
        </div>
      ))}
    </div>
  )
}

/* ───────────────────────── the stage ───────────────────────── */

/**
 * Rocketium paid ads: a floating gallery in a black, starry stage. Each piece drifts with the
 * pointer at its own depth and bobs on its own; each has its own preview — the carousel plays its
 * slides on hover, the NIVEA leaderboard wipes between variants, Q4 tilts — and a click flies it
 * (Motion shared layout) into a full-screen viewer. The PR ad expands into its whole size set.
 */
export default function RocketiumAds() {
  const [open, setOpen] = useState<Open>(null)
  const [slide, setSlide] = useState(0)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 50, damping: 16 })
  const sy = useSpring(my, { stiffness: 50, damping: 16 })
  const close = useCallback(() => setOpen(null), [])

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
      <Stars count={60} />
      <div className="relative grid grid-cols-1 gap-x-12 gap-y-14 px-6 pb-16 pt-10 sm:grid-cols-2 lg:grid-cols-12 lg:px-14 lg:pt-14">
        <Float mx={sx} my={sy} depth={-14} bob={8} delay={0} className="lg:col-span-5">
          <CarouselCard
            slides={CA_SLIDES}
            layoutKey="ca"
            index={slide}
            setIndex={setSlide}
            hidden={open === 'ca'}
            onOpen={() => setOpen('ca')}
            title="Creative Automation"
            kicker={`Carousel ad · ${CA_SLIDES.length} slides`}
            label={`Open the Creative Automation carousel ad (${CA_SLIDES.length} slides)`}
          />
        </Float>
        <Float mx={sx} my={sy} depth={10} bob={10} delay={1.2} className="lg:col-span-4 lg:mt-24">
          <Q4Card hidden={open === 'q4'} onOpen={() => setOpen('q4')} />
        </Float>
        <Float mx={sx} my={sy} depth={-8} bob={7} delay={0.6} className="sm:col-span-2 lg:col-span-3 lg:mt-6 lg:self-start">
          <PrCard hidden={open === 'pr'} onOpen={() => setOpen('pr')} />
        </Float>
        <Float mx={sx} my={sy} depth={6} bob={6} delay={1.8} className="sm:col-span-2 lg:col-span-10 lg:col-start-2">
          <NiveaCard hidden={open === 'nivea'} onOpen={() => setOpen('nivea')} />
        </Float>
      </div>
      <p className="absolute bottom-3 left-5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/40">4 campaigns · hover to preview · click to open</p>

      <AnimatePresence>
        {open === 'ca' && (
          <Overlay key="ca" kicker={`Carousel ad · ${CA_SLIDES.length} slides`} title="Creative Automation" onClose={close}>
            <CarouselViewer slides={CA_SLIDES} layoutKey="ca" index={slide} setIndex={setSlide} />
          </Overlay>
        )}
        {open === 'q4' && (
          <Overlay key="q4" kicker="Single image · 1:1" title="Q4 Peak Season" onClose={close}>
            <motion.img layoutId="q4" transition={SPRING} src={Q4_AD} alt="Q4 peak season ad" style={{ borderRadius: 8, width: 'min(78dvh, 90vw)', aspectRatio: '1' }} />
          </Overlay>
        )}
        {open === 'nivea' && (
          <Overlay key="nivea" kicker="In-app leaderboard · 2 variants" title="NIVEA × Rocketium" onClose={close}>
            <NiveaViewer />
          </Overlay>
        )}
        {open === 'pr' && (
          <Overlay key="pr" kicker={`Display ads · ${PR_COUNT} sizes`} title="PR ad · display set" onClose={close}>
            <PrBoard />
          </Overlay>
        )}
      </AnimatePresence>
    </div>
  )
}
