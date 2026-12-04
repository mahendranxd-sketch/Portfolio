import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Observer } from 'gsap/Observer'
import CaseStudyReader from '../../experimental/shared/CaseStudyReader'
import HoverCorners from '../../ui/HoverCorners'
import Stars from '../../ui/Stars'
import { ROCKETIUM_BLOG_COVERS, type BlogCover } from './blogCovers'
import PointerHint from '../../ui/PointerHint'

gsap.registerPlugin(Observer)

const ROWS = 5
const CRUISE = 28 // px/s
const HOVER_SPEED = 0.3 // hovering a row slows just that row to 30%, never stops it
const GAP = 24
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Edge bend for a card at screen position t (0 = left, 1 = right): flat across the middle,
 *  turning toward the viewer near both ends. Each card pivots on its inner edge and eases
 *  outward, so bent cards open up space instead of piling onto their neighbours. */
function bend(t: number) {
  const d = (t - 0.5) * 2
  const pull = Math.min(1, Math.max(0, (Math.abs(d) - 0.45) / 0.55)) ** 2
  return { side: Math.sign(d), rotate: -Math.sign(d) * pull * 48, push: pull }
}

/** Covers split across the rows round-robin, so each row mixes the whole set. */
const rowsOf = (all: BlogCover[]) => Array.from({ length: ROWS }, (_, r) => all.filter((_, i) => i % ROWS === r))

type Speed = { value: number }

function Row({ covers, dir, stage, onOpen }: { covers: BlogCover[]; dir: 1 | -1; stage: React.RefObject<HTMLDivElement | null>; onOpen: (c: BlogCover) => void }) {
  // This row's own speed: hovering it eases only this row down to the crawl.
  const [speed] = useState<Speed>(() => ({ value: 1 }))
  const ease = (v: number) => gsap.to(speed, { value: v, duration: 0.9, ease: 'power2.out', overwrite: true })
  const wrap = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const moved = useRef(0)

  useEffect(() => {
    const el = track.current
    const box = stage.current
    const host = wrap.current
    if (!el || !box || !host) return
    // offset: position along the loop; boost: fling velocity that GSAP eases back to 0.
    const st = { offset: Math.random() * 400, boost: 0, dragging: false }
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(host)
    const setX = gsap.quickSetter(el, 'x', 'px') as (v: number) => void

    const render = (_t: number, deltaMs: number) => {
      if (!visible) return
      const dt = Math.min(0.05, deltaMs / 1000)
      if (!st.dragging) st.offset += ((reduceMotion() ? 0 : CRUISE * dir * speed.value) + st.boost) * dt
      const half = el.scrollWidth / 2
      if (!half) return
      st.offset = ((st.offset % half) + half) % half
      const x0 = st.offset - half
      setX(x0)
      const W = box.clientWidth
      for (const c of el.children as HTMLCollectionOf<HTMLElement>) {
        const w = c.offsetWidth
        const k = bend((c.offsetLeft + x0 + w / 2) / W)
        c.style.transformOrigin = k.side < 0 ? '100% 50%' : '0% 50%'
        c.style.transform = `translateX(${k.side * k.push * w * 0.18}px) rotateY(${k.rotate}deg)`
      }
    }
    gsap.ticker.add(render)

    const obs = Observer.create({
      target: host,
      type: 'pointer,touch',
      dragMinimum: 4,
      onPress: () => {
        moved.current = 0
        gsap.killTweensOf(st)
      },
      onDragStart: () => (st.dragging = true),
      onDrag: (self) => {
        st.offset += self.deltaX
        moved.current += Math.abs(self.deltaX)
      },
      onDragEnd: (self) => {
        st.dragging = false
        st.boost = gsap.utils.clamp(-2200, 2200, self.velocityX)
        gsap.to(st, { boost: 0, duration: 1.8, ease: 'power3.out' })
      },
    })

    return () => {
      gsap.ticker.remove(render)
      obs.kill()
      io.disconnect()
      gsap.killTweensOf(st)
    }
  }, [dir, stage, speed])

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
    <div
      ref={wrap}
      onPointerEnter={(e) => e.pointerType === 'mouse' && ease(HOVER_SPEED)}
      onPointerLeave={() => ease(1)}
      className="cursor-grab touch-pan-y select-none active:cursor-grabbing" style={{ perspective: '1100px' }}>
      <div ref={track} className="flex w-max will-change-transform" style={{ gap: GAP, transformStyle: 'preserve-3d' }}>
        {covers.map((c, i) => card(c, i, false))}
        {covers.map((c, i) => card(c, i, true))}
      </div>
    </div>
  )
}

/**
 * Rocketium blog covers: one big black card with five rows of covers drifting in alternating
 * directions, driven by gsap.ticker. Cards turn toward the viewer near either edge, which blurs out.
 * Drag a row to fling it (GSAP Observer + eased decay); hovering a row slows just that row to 30%; click
 * opens a cover large.
 * Reduced motion: still rows, still draggable.
 */
export default function BlogCoverWall() {
  const stage = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<BlogCover | null>(null)
  const rows = rowsOf(ROCKETIUM_BLOG_COVERS)
  return (
    <div className="relative mt-7 overflow-hidden rounded-[10px] border border-white/10 bg-black split:mt-[calc(32*var(--px))]" data-reveal>
      <Stars count={50} />
      <div
        ref={stage}
        className="relative space-y-6 pb-12 pt-9"
      >
        {rows.map((r, i) => (
          <Row key={i} covers={r} dir={i % 2 ? -1 : 1} stage={stage} onOpen={setOpen} />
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
        <PointerHint text={`${ROCKETIUM_BLOG_COVERS.length} blog covers · drag a row · hover to slow · click to open`} />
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
