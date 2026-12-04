import { useEffect, useRef, useState } from 'react'
import HoverCorners from '../../ui/HoverCorners'
import type { Collection, ExperimentalProject } from '../data/collections'
import PointerHint from '../../ui/PointerHint'

/** Reel card height (px); width follows each video's own ratio, so nothing is cropped. */
const CARD_H = 'clamp(9rem, 14vw, 13rem)'

/** Full-size player with sound, in a native modal <dialog> (Esc / backdrop closes). */
function VideoOverlay({ project, onClose }: { project: ExperimentalProject; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dialog.current
    if (d && !d.open) d.showModal()
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = prev
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-label={project.title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className="case-reader m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-4 text-cream backdrop:bg-black/90 backdrop:backdrop-blur-[3px] open:flex open:flex-col open:items-center open:justify-center"
    >
      <div className="flex w-full max-w-[min(92vw,1100px)] items-center justify-between gap-3 pb-3">
        <p className="font-display text-[1.15rem] font-bold text-white">{project.title}</p>
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label="Close video"
          className="btn-sweep grid size-9 place-items-center rounded-[4px] border border-white/25 text-[1.1rem] leading-none hover:border-primary hover:text-[#1b100c] [--sweep:#ff692e]"
        >
          ×
        </button>
      </div>
      <video
        src={project.cover}
        controls
        autoPlay
        playsInline
        className={`max-h-[82dvh] max-w-[min(92vw,1100px)] rounded-[8px] border border-white/15 bg-black ${project.media!.crop ? 'w-[min(92vw,1100px)] object-cover' : ''}`}
        style={{ aspectRatio: `${project.media!.w} / ${project.media!.h}` }}
      />
    </dialog>
  )
}

const CRUISE = 58 // px/s, right → left
const FRICTION = 2.4

/** How a card at screen position t (0 = left edge, 1 = right edge) is bent: flat and far on the
 *  left, then pulled harder and harder toward the right edge — the "gravity well" stretch. */
function warp(t: number) {
  const f = Math.max(0, Math.min(1, (t - 0.45) / 0.55)) // 0 until ~45%, then ramps to 1 at the edge
  const pull = f ** 2.2
  const far = Math.max(0, Math.min(1, (0.22 - t) / 0.22)) // a gentle recede at the far left
  return {
    rotate: -pull * 78 + far * 18,
    scaleY: 1 + pull * 1.35 - far * 0.18,
    scaleX: 1 + pull * 0.6,
    z: pull * 260 - far * 120,
    fade: 1 - far * 0.55,
  }
}

function ReelCard({
  project,
  copy,
  onOpen,
  onHover,
  cardRef,
}: {
  project: ExperimentalProject
  copy: boolean
  onOpen: () => void
  /** The wall slows only while the pointer is on a card itself, not anywhere on the stage. */
  onHover: (on: boolean) => void
  cardRef: (el: HTMLButtonElement | null) => void
}) {
  const video = useRef<HTMLVideoElement>(null)
  const { w, h } = project.media!
  return (
    <button
      ref={cardRef}
      type="button"
      tabIndex={copy ? -1 : 0}
      aria-hidden={copy || undefined}
      aria-label={copy ? undefined : `Play ${project.title}`}
      onClick={onOpen}
      onPointerEnter={(e) => {
        video.current?.pause()
        if (e.pointerType === 'mouse') onHover(true)
      }}
      onPointerLeave={() => {
        onHover(false)
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) video.current?.play()
      }}
      onFocus={() => video.current?.pause()}
      onBlur={() => video.current?.play()}
      className="group cursor-view absolute left-0 top-1/2 will-change-transform"
      style={{ height: CARD_H, aspectRatio: `${w} / ${h}` }}
    >
      <span className="block h-full w-full overflow-hidden rounded-[8px] border border-white/10 bg-black transition-[border-color] duration-300 group-hover:border-white/40 group-focus-visible:border-white/40">
        <video ref={video} src={project.cover} muted loop playsInline autoPlay preload="metadata" className={`pointer-events-none h-full w-full ${project.media!.crop ? 'object-cover' : 'object-contain'}`} />
      </span>
      <span className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-[8px] bg-gradient-to-t from-black/85 to-transparent px-3 pb-3 pt-10 text-left opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        <span className="block font-display text-[0.95rem] font-bold leading-tight text-white">{project.title}</span>
        <span className="mt-1 block font-mono text-[0.6rem] uppercase tracking-[0.12em] text-white/60">
          <PointerHint text="Click to play with sound" />
        </span>
      </span>
      <HoverCorners tone="white" />
    </button>
  )
}

const COPIES = 3
const GAP = 30

/**
 * Motion & AI: a dark, warped video wall. Cards drift right → left in an endless loop; each is
 * bent by its screen position — flat and far on the left, stretched and pulled toward the
 * viewer near the right edge (`warp`). Drag or fling it; speed eases back to the cruise. Videos
 * autoplay muted; hovering a card slows the wall and pauses that video and shows its name; clicking plays it
 * full size with sound. Reduced motion: no cruise, still draggable.
 */
export default function MotionReel({ collection }: { collection: Collection }) {
  const [open, setOpen] = useState<ExperimentalProject | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  const offset = useRef(0)
  const vel = useRef(-CRUISE)
  const hover = useRef(false)
  const drag = useRef<{ last: number; t: number; moved: number } | null>(null)
  const moved = useRef(0)
  const list = Array.from({ length: COPIES }, (_, c) => collection.projects.map((p) => ({ p, copy: c > 0 }))).flat()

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
      const el = stage.current
      if (!el || !visible) return
      if (!drag.current) {
        const cruise = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : (-CRUISE) * (hover.current ? 0.3 : 1) // hover slows to 30%, never stops
        vel.current += (cruise - vel.current) * Math.min(1, dt * FRICTION)
        offset.current += vel.current * dt
      }
      const W = el.clientWidth
      const widths = cards.current.map((c) => c?.offsetWidth ?? 0)
      const setW = widths.slice(0, collection.projects.length).reduce((a, w) => a + w + GAP, 0)
      if (!setW) return
      const total = setW * COPIES
      let x = 0
      cards.current.forEach((c, i) => {
        if (!c) return
        const w = widths[i]
        const pos = ((((x + offset.current) % total) + total) % total) - setW
        x += w + GAP
        const k = warp((pos + w / 2) / W)
        c.style.transform = `translate3d(${pos}px, -50%, ${k.z}px) rotateY(${k.rotate}deg) scale(${k.scaleX}, ${k.scaleY})`
        c.style.opacity = String(k.fade)
        c.style.zIndex = String(Math.round(1000 - Math.abs(pos + w / 2 - W * 0.4)))
      })
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [collection.projects.length])

  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    drag.current = { last: e.clientX, t: performance.now(), moved: 0 }
    moved.current = 0
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.last
    const now = performance.now()
    offset.current += dx
    vel.current = dx / Math.max(0.008, (now - d.t) / 1000)
    d.moved += Math.abs(dx)
    if (d.moved > 6 && !(e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    d.last = e.clientX
    d.t = now
  }
  const onUp = () => {
    if (drag.current) moved.current = drag.current.moved
    drag.current = null
    vel.current = Math.max(-2400, Math.min(2400, vel.current))
  }

  return (
    <div className="reel relative overflow-hidden rounded-[10px] border border-white/10 bg-black" data-reveal>
      <div
        ref={stage}
        className="relative h-[clamp(20rem,34vw,30rem)] cursor-grab touch-pan-y select-none active:cursor-grabbing"
        style={{ perspective: '1000px', perspectiveOrigin: '45% 50%' }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {list.map(({ p, copy }, i) => (
          <ReelCard
            key={`${p.id}-${i}`}
            project={p}
            copy={copy}
            cardRef={(el) => {
              cards.current[i] = el
            }}
            onOpen={() => moved.current <= 6 && setOpen(p)}
            onHover={(on) => (hover.current = on)}
          />
        ))}
      </div>
      {/* The far (left) end dissolves into the dark. */}
      <span className="pointer-events-none absolute inset-y-0 left-0 z-[2000] w-[18%] bg-gradient-to-r from-black to-transparent" aria-hidden />
      <p className="pointer-events-none absolute inset-x-0 bottom-0 z-[3000] bg-gradient-to-t from-black/85 via-black/50 to-transparent px-5 pb-3 pt-8 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/50">
        <PointerHint text="Drag to scrub · hover to slow · click to play" />
      </p>
      {open && <VideoOverlay project={open} onClose={() => setOpen(null)} />}
    </div>
  )
}
