import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import CaseStudyReader from '../../experimental/shared/CaseStudyReader'
import HoverCorners from '../../ui/HoverCorners'
import Stars from '../../ui/Stars'
import { ROCKETIUM_BLOG_COVERS, type BlogCover } from './blogCovers'

const ROWS = 5
const CRUISE = 26 // px/s
const GAP = 14
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Edge bend for a card at screen position t (0 = left, 1 = right): flat across the middle,
 *  turned and stretched toward the viewer at both ends. */
function bend(t: number) {
  const d = (t - 0.5) * 2
  const pull = Math.min(1, Math.max(0, (Math.abs(d) - 0.4) / 0.6)) ** 1.8
  return { rotate: -Math.sign(d) * pull * 55, scale: 1 + pull * 0.35 }
}

/** Covers split across the rows round-robin, so each row mixes the whole set. */
const rowsOf = (all: BlogCover[]) => Array.from({ length: ROWS }, (_, r) => all.filter((_, i) => i % ROWS === r))

function Row({ covers, dir, stage, onOpen, paused }: { covers: BlogCover[]; dir: 1 | -1; stage: React.RefObject<HTMLDivElement | null>; onOpen: (c: BlogCover) => void; paused: React.RefObject<boolean> }) {
  const track = useRef<HTMLDivElement>(null)
  const offset = useRef(Math.random() * 400)
  const vel = useRef(CRUISE * dir)
  const drag = useRef<{ last: number; t: number; moved: number } | null>(null)
  const moved = useRef(0)

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    if (track.current) io.observe(track.current)
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      const el = track.current
      const box = stage.current
      if (!el || !box || !visible) return
      if (!drag.current) {
        const cruise = paused.current || reduceMotion() ? 0 : CRUISE * dir
        vel.current += (cruise - vel.current) * Math.min(1, dt * 2.4)
        offset.current += vel.current * dt
      }
      const half = el.scrollWidth / 2
      if (!half) return
      offset.current = ((offset.current % half) + half) % half
      const x0 = offset.current - half
      el.style.transform = `translate3d(${x0}px,0,0)`
      const W = box.clientWidth
      for (const c of el.children as HTMLCollectionOf<HTMLElement>) {
        const k = bend((c.offsetLeft + x0 + c.offsetWidth / 2) / W)
        c.style.transform = `rotateY(${k.rotate}deg) scale(${k.scale})`
      }
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [dir, stage, paused])

  const onDown = (e: RPointerEvent) => {
    if (e.button !== 0) return
    drag.current = { last: e.clientX, t: performance.now(), moved: 0 }
    moved.current = 0
  }
  const onMove = (e: RPointerEvent) => {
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
    vel.current = Math.max(-2000, Math.min(2000, vel.current))
  }

  const card = (c: BlogCover, i: number, copy: boolean) => (
    <button
      key={`${copy}-${i}`}
      type="button"
      tabIndex={copy ? -1 : 0}
      aria-hidden={copy || undefined}
      aria-label={copy ? undefined : `Open blog cover`}
      onClick={() => moved.current <= 6 && onOpen(c)}
      className="group cursor-view relative shrink-0 will-change-transform"
      style={{ height: 'clamp(4.6rem, 8.2vw, 7.6rem)', aspectRatio: `${c.w} / ${c.h}` }}
    >
      <span className="block h-full w-full overflow-hidden rounded-[5px] border border-white/10 transition-[border-color] duration-300 group-hover:border-white/45">
        <img src={c.src} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover" />
      </span>
      <HoverCorners tone="white" />
    </button>
  )

  return (
    <div className="cursor-grab touch-pan-y select-none active:cursor-grabbing" style={{ perspective: '900px' }} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      <div ref={track} className="flex w-max will-change-transform" style={{ gap: GAP, transformStyle: 'preserve-3d' }}>
        {covers.map((c, i) => card(c, i, false))}
        {covers.map((c, i) => card(c, i, true))}
      </div>
    </div>
  )
}

/**
 * Rocketium blog covers: one big black card with five rows of covers drifting in alternating
 * directions. Each card turns and stretches as it nears either edge, and the edges blur out.
 * Drag a row to fling it; hovering anywhere pauses the wall; click opens a cover large.
 * Reduced motion: still rows, still draggable.
 */
export default function BlogCoverWall() {
  const stage = useRef<HTMLDivElement>(null)
  const paused = useRef(false)
  const [open, setOpen] = useState<BlogCover | null>(null)
  const rows = rowsOf(ROCKETIUM_BLOG_COVERS)
  return (
    <div className="relative mt-7 overflow-hidden rounded-[10px] border border-white/10 bg-black split:mt-[calc(32*var(--px))]" data-reveal>
      <Stars count={50} />
      <div
        ref={stage}
        className="relative space-y-3 pb-12 pt-8"
        onPointerEnter={(e) => e.pointerType === 'mouse' && (paused.current = true)}
        onPointerLeave={() => (paused.current = false)}
      >
        {rows.map((r, i) => (
          <Row key={i} covers={r} dir={i % 2 ? -1 : 1} stage={stage} onOpen={setOpen} paused={paused} />
        ))}
      </div>
      {/* Both edges dissolve: blur ramps up and the dark closes in. */}
      {(['left', 'right'] as const).map((side) => (
        <span
          key={side}
          aria-hidden
          className={`pointer-events-none absolute inset-y-0 z-10 w-[16%] backdrop-blur-[6px] ${side === 'left' ? 'left-0 bg-gradient-to-r' : 'right-0 bg-gradient-to-l'} from-black/80 to-transparent`}
          style={{ maskImage: `linear-gradient(to ${side === 'left' ? 'right' : 'left'}, #000 20%, transparent)` }}
        />
      ))}
      <p className="absolute bottom-3 left-5 z-20 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/40">
        {ROCKETIUM_BLOG_COVERS.length} blog covers · drag a row · hover to pause · click to open
      </p>
      {open && (
        <CaseStudyReader
          project={{ id: open.src, title: 'Rocketium blog cover', description: '', tools: [], preview: 'brand', size: 'compact', caseStudy: { pages: [open], kind: 'Blog cover' } }}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  )
}
