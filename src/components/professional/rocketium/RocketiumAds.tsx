import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import HoverCorners from '../../ui/HoverCorners'
import Stars from '../../ui/Stars'
import { CarouselCard, CarouselViewer, Caption, EASE, Float, Overlay, SPRING } from '../shared/floating'
import { CA_SLIDES, NIVEA_LEADERBOARDS, NIVEA_RATIO, PR_COUNT, PR_HERO, PR_ROWS, Q4_AD, type AdSize } from './paidAds'
import PointerHint from '../../ui/PointerHint'

type Open = null | 'ca' | 'q4' | 'nivea' | 'pr'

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
      <p className="absolute bottom-3 left-5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/40">
        <PointerHint text="4 campaigns · hover to preview · click to open" />
      </p>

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
