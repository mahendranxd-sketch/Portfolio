import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from 'react'
import CaseStudyReader from '../../experimental/shared/CaseStudyReader'
import type { ExperimentalProject } from '../../experimental/data/collections'
import HoverCorners from '../../ui/HoverCorners'
import Stars from '../../ui/Stars'
import { KF_ADS, KF_BROCHURES, KF_CASE_STUDIES, KF_EBOOKS, KF_INFOGRAPHICS, KF_ONE_PAGERS, KF_SOCIAL, type KfAd, type KfDoc, type KfImage, type KfSocial } from './kissflowContent'

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Shapes a document for the shared scroll reader (Experimental Work's case-study overlay). */
const asReaderProject = (id: string, title: string, kind: string, pages: KfDoc['pages']): ExperimentalProject => ({
  id,
  title,
  description: '',
  tools: [],
  preview: 'brand',
  size: 'compact',
  caseStudy: { pages, kind },
})

function useInView<T extends HTMLElement>(threshold = 0.35) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduceMotion()) return setSeen(true)
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, seen] as const
}

/* ── Documents: case studies, one pagers, e-books, brochures ─────────────────────────── */

/** A document card: on hover the first pages scroll up through the frame like reading it; click
 *  opens every page in the reader. */
function DocCard({ doc }: { doc: KfDoc }) {
  const [open, setOpen] = useState(false)
  const frame = useRef<HTMLSpanElement>(null)
  const strip = useRef<HTMLSpanElement>(null)
  const preview = doc.pages.slice(0, 4)
  const roll = (on: boolean) => {
    const f = frame.current
    const s = strip.current
    if (!f || !s || reduceMotion()) return
    const travel = Math.max(0, s.offsetHeight - f.clientHeight)
    // ~70px/s so long one pagers and multi-page e-books read at the same pace.
    s.style.transitionDuration = on ? `${Math.max(2, travel / 70)}s` : '0.8s'
    s.style.transform = on ? `translateY(${-travel}px)` : 'translateY(0)'
  }
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        onPointerEnter={() => roll(true)}
        onPointerLeave={() => roll(false)}
        onFocus={() => roll(true)}
        onBlur={() => roll(false)}
        aria-label={`Open ${doc.title} (${doc.kind}, ${doc.pages.length} ${doc.pages.length === 1 ? 'page' : 'pages'})`}
        className="group cursor-view relative block w-full text-left"
        data-reveal-card
      >
        <span
          ref={frame}
          className="relative block aspect-[4/5] overflow-hidden rounded-[6px] border border-cream/12 bg-white transition-[border-color,translate] duration-300 group-hover:-translate-y-[2px] group-hover:border-cream/30 motion-reduce:group-hover:translate-y-0"
        >
          <span ref={strip} className="absolute inset-x-0 top-0 block transition-transform ease-in-out will-change-transform">
            {preview.map((p) => (
              <img key={p.src} src={p.src} width={p.w} height={p.h} alt="" loading="lazy" className="block h-auto w-full" />
            ))}
          </span>
          {doc.pages.length > 1 && (
            <span className="absolute right-2.5 top-2.5 rounded-[3px] bg-black/70 px-1.5 py-0.5 font-mono text-[0.62rem] uppercase tracking-[0.1em] text-white/80">
              {doc.pages.length} pages
            </span>
          )}
          <HoverCorners />
        </span>
        <span className="mt-3.5 block font-mono text-[0.62rem] uppercase tracking-[0.12em] text-primary">{doc.kind}</span>
        <span className="mt-1 block font-display text-[1.1rem] font-bold leading-[1.2] tracking-[-0.01em] text-cream split:text-[calc(20*var(--px))]">{doc.title}</span>
      </button>
      {open && <CaseStudyReader project={asReaderProject(doc.id, doc.title, doc.kind, doc.pages)} onClose={() => setOpen(false)} />}
    </>
  )
}

function DocGrid({ docs }: { docs: KfDoc[] }) {
  return (
    <div className={`mt-7 grid gap-x-6 gap-y-9 split:mt-[calc(32*var(--px))] ${docs.length >= 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 lg:max-w-[52rem]'} ${docs.length === 1 ? 'max-w-[26rem]' : ''}`}>
      {docs.map((d) => (
        <DocCard key={d.id} doc={d} />
      ))}
    </div>
  )
}

/* ── Infographics: two opposing, draggable ticker rows in one big card ───────────────── */

function TickerRow({ items, dir, onOpen }: { items: KfImage[]; dir: 1 | -1; onOpen: (img: KfImage) => void }) {
  const track = useRef<HTMLDivElement>(null)
  const offset = useRef(0)
  const vel = useRef(30 * dir)
  const hover = useRef(false)
  const drag = useRef<{ last: number; t: number; moved: number } | null>(null)
  const moved = useRef(0)

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      const el = track.current
      if (!el) return
      if (!drag.current) {
        const cruise = hover.current || reduceMotion() ? 0 : 30 * dir
        vel.current += (cruise - vel.current) * Math.min(1, dt * 2.4)
        offset.current += vel.current * dt
      }
      const half = el.scrollWidth / 2
      if (half) offset.current = ((offset.current % half) + half) % half
      el.style.transform = `translate3d(${offset.current - half}px,0,0)`
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [dir])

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

  const run = (copy: boolean) =>
    items.map((img, i) => (
      <button
        key={`${copy}-${i}`}
        type="button"
        tabIndex={copy ? -1 : 0}
        aria-hidden={copy || undefined}
        aria-label={copy ? undefined : `Open ${img.title}`}
        onClick={() => moved.current <= 6 && onOpen(img)}
        className="group cursor-view relative shrink-0"
        style={{ height: 'clamp(8.5rem, 15vw, 13rem)', aspectRatio: `${img.w} / ${img.h}` }}
      >
        <span className="block h-full w-full overflow-hidden rounded-[6px] border border-white/10 transition-[border-color] duration-300 group-hover:border-white/40">
          <img src={img.src} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />
        </span>
        <HoverCorners tone="white" />
      </button>
    ))

  return (
    <div
      className="cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerEnter={(e) => e.pointerType === 'mouse' && (hover.current = true)}
      onPointerLeave={() => (hover.current = false)}
    >
      <div ref={track} className="flex w-max gap-4 py-2 will-change-transform">
        {run(false)}
        {run(true)}
      </div>
    </div>
  )
}

function Infographics() {
  const [open, setOpen] = useState<KfImage | null>(null)
  const half = Math.ceil(KF_INFOGRAPHICS.length / 2)
  return (
    <div className="relative mt-7 overflow-hidden rounded-[10px] border border-white/10 bg-black py-6 split:mt-[calc(32*var(--px))]" data-reveal>
      <Stars count={40} />
      <div className="relative space-y-4">
        <TickerRow items={KF_INFOGRAPHICS.slice(0, half)} dir={1} onOpen={setOpen} />
        <TickerRow items={KF_INFOGRAPHICS.slice(half)} dir={-1} onOpen={setOpen} />
      </div>
      <p className="relative mt-4 px-5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/40">
        {String(KF_INFOGRAPHICS.length).padStart(2, '0')} infographics · drag · hover to pause · click to open
      </p>
      {open && (
        <CaseStudyReader project={asReaderProject(open.src, open.title, 'Infographic', [{ src: open.src, w: open.w, h: open.h }])} onClose={() => setOpen(null)} />
      )}
    </div>
  )
}

/* ── Paid ads: the ad on the left, its analytics on the right ─────────────────────────── */

function CountUp({ value, run, decimals = 0, prefix = '', suffix = '' }: { value: number; run: boolean; decimals?: number; prefix?: string; suffix?: string }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!run) return
    if (reduceMotion()) return setN(value)
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1200)
      setN(value * (1 - (1 - k) ** 3))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, value])
  return (
    <>
      <span aria-hidden>
        {prefix}
        {n.toFixed(decimals)}
        {suffix}
      </span>
      <span className="sr-only">
        {prefix}
        {value.toFixed(decimals)}
        {suffix}
      </span>
    </>
  )
}

const max = (k: keyof KfAd['stats']) => Math.max(...KF_ADS.map((a) => a.stats[k] ?? 0))
const EASE_OUT = 'ease-[cubic-bezier(.2,.7,.2,1)]'

/** Shared frame for one mini-chart: label, value, and the visual underneath. */
function StatCard({ label, value, children, className = '' }: { label: string; value: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col rounded-[6px] border border-cream/10 bg-cream/[0.03] p-3.5 transition-colors duration-300 hover:border-cream/25 ${className}`}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-cream/50">{label}</p>
        <p className="font-display text-[1.05rem] font-bold leading-none tracking-[-0.01em] text-cream">{value}</p>
      </div>
      <div className="mt-3 flex-1">{children}</div>
    </div>
  )
}

const Missing = () => <span className="text-cream/35" title="Not visible in the source analytics">—</span>

/** Impressions — this ad's bar among all four ads, bars rising in turn. */
function ImpressionsBars({ ad, run }: { ad: KfAd; run: boolean }) {
  const top = max('impressions')
  return (
    <div className="flex h-16 items-end gap-2" aria-hidden>
      {KF_ADS.map((a, i) => {
        const me = a.id === ad.id
        return (
          <span key={a.id} className="flex h-full flex-1 items-end">
            <span
              className={`block w-full rounded-t-[2px] transition-[height] duration-[1100ms] ${EASE_OUT} ${me ? 'bg-primary' : 'bg-cream/15'}`}
              style={{ height: run ? `${(a.stats.impressions / top) * 100}%` : '4%', transitionDelay: `${i * 90}ms` }}
            />
          </span>
        )
      })}
    </div>
  )
}

/** Clicks — a grid of cursor dots, one lighting up per click. */
function ClickDots({ clicks, run }: { clicks: number | null; run: boolean }) {
  const cells = 12
  return (
    <div className="grid grid-cols-6 gap-1.5" aria-hidden>
      {Array.from({ length: cells }, (_, i) => {
        const on = clicks !== null && i < clicks
        return (
          <span
            key={i}
            className={`aspect-square rounded-[3px] transition-[background-color,scale] duration-300 ${on && run ? 'scale-100 bg-primary' : 'scale-90 bg-cream/10'}`}
            style={{ transitionDelay: on ? `${200 + i * 120}ms` : '0ms' }}
          />
        )
      })}
    </div>
  )
}

/** CTR — a ring that sweeps to the rate (scaled to the best ad so small % still reads). */
function CtrRing({ ctr, run }: { ctr: number | null; run: boolean }) {
  const share = ctr === null ? 0 : ctr / max('ctr')
  const C = 2 * Math.PI * 26
  return (
    <div className="flex items-center gap-3" aria-hidden>
      <svg viewBox="0 0 64 64" className="size-16 -rotate-90">
        <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" strokeOpacity=".1" strokeWidth="7" className="text-cream" />
        <circle
          cx="32"
          cy="32"
          r="26"
          fill="none"
          stroke="#ff692e"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={C}
          className={`transition-[stroke-dashoffset] duration-[1300ms] ${EASE_OUT}`}
          style={{ strokeDashoffset: run ? C * (1 - share) : C }}
        />
      </svg>
      <p className="text-[0.75rem] leading-[1.35] text-cream/55">{ctr === null ? 'Not in report' : `${Math.round(share * 100)}% of the best ad in the set`}</p>
    </div>
  )
}

/** Attention — a 0–5s timeline with a playhead that runs to the average watch time. */
function AttentionTimeline({ seconds, run }: { seconds: number; run: boolean }) {
  const pct = (seconds / 5) * 100
  return (
    <div aria-hidden>
      <div className="relative h-8">
        <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-cream/10" />
        <span className={`absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-primary transition-[width] duration-[1600ms] ease-linear`} style={{ width: run ? `${pct}%` : 0 }} />
        <span
          className={`absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-[#050505] transition-[left] duration-[1600ms] ease-linear`}
          style={{ left: run ? `${pct}%` : 0 }}
        />
      </div>
      <div className="flex justify-between font-mono text-[0.58rem] text-cream/35">
        {[0, 1, 2, 3, 4, 5].map((t) => (
          <span key={t}>{t}s</span>
        ))}
      </div>
    </div>
  )
}

/** Leads — the funnel: impressions → clicks → leads, each stage narrowing in. */
function LeadFunnel({ s, run }: { s: KfAd['stats']; run: boolean }) {
  const stages: [string, number | null][] = [
    ['Impressions', s.impressions],
    ['Clicks', s.clicks],
    ['Leads', s.leads],
  ]
  const widths = [100, 62, 30]
  return (
    <div className="space-y-1.5" aria-hidden>
      {stages.map(([label, v], i) => (
        <div key={label} className="flex items-center gap-3">
          <span className="flex flex-1 justify-center">
            <span
              className={`block h-5 rounded-[3px] transition-[width] duration-[900ms] ${EASE_OUT} ${i === 2 ? 'bg-primary' : i === 1 ? 'bg-primary/45' : 'bg-cream/15'}`}
              style={{ width: run ? `${widths[i]}%` : '0%', transitionDelay: `${i * 220}ms` }}
            />
          </span>
          <span className="w-24 shrink-0 font-mono text-[0.62rem] uppercase tracking-[0.08em] text-cream/55">
            {label} <b className="text-cream">{v ?? '—'}</b>
          </span>
        </div>
      ))}
    </div>
  )
}

function AdRow({ ad, index }: { ad: KfAd; index: number }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.3)
  const [open, setOpen] = useState(false)
  const s = ad.stats
  return (
    <div ref={ref} className="grid items-start gap-6 border-t border-cream/10 pt-8 first:border-t-0 first:pt-0 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10" data-reveal-card>
      <button type="button" onClick={() => setOpen(true)} aria-label={`Open ${ad.image.title}`} className="group cursor-view relative block">
        <span className="block overflow-hidden rounded-[6px] border border-cream/12 transition-[border-color] duration-300 group-hover:border-cream/30">
          <img src={ad.image.src} width={ad.image.w} height={ad.image.h} alt={ad.image.title} loading="lazy" className="block h-auto w-full transition-transform duration-700 group-hover:scale-[1.02] motion-reduce:transition-none" />
        </span>
        <HoverCorners />
      </button>
      <div>
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-primary">Ad {String(index + 1).padStart(2, '0')}</p>
        <h4 className="mt-1.5 font-display text-[1.3rem] font-bold leading-[1.2] tracking-[-0.015em] text-cream split:text-[calc(24*var(--px))]">{ad.title}</h4>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <StatCard label="Impressions" value={<CountUp value={s.impressions} run={seen} />} className="col-span-2 sm:col-span-1">
            <ImpressionsBars ad={ad} run={seen} />
          </StatCard>
          <StatCard label="Clicks" value={s.clicks === null ? <Missing /> : <CountUp value={s.clicks} run={seen} />}>
            <ClickDots clicks={s.clicks} run={seen} />
          </StatCard>
          <StatCard label="CTR" value={s.ctr === null ? <Missing /> : <CountUp value={s.ctr} run={seen} decimals={2} suffix="%" />}>
            <CtrRing ctr={s.ctr} run={seen} />
          </StatCard>
          <StatCard label="Attention" value={<CountUp value={s.attention} run={seen} decimals={2} suffix="s" />}>
            <AttentionTimeline seconds={s.attention} run={seen} />
          </StatCard>
          <StatCard label="Leads" value={<CountUp value={s.leads} run={seen} />} className="col-span-2">
            <LeadFunnel s={s} run={seen} />
          </StatCard>
        </div>
        <dl className="mt-5 grid gap-3 text-[0.92rem] leading-[1.5] sm:grid-cols-3">
          {(
            [
              ['Objective', ad.objective],
              ['Goal', ad.goal],
              ['Impact', ad.impact],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="border-t-2 border-primary/70 pt-2.5">
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-cream/50">{k}</dt>
              <dd className="mt-1 text-cream/80">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {open && <CaseStudyReader project={asReaderProject(ad.id, ad.image.title, 'Paid ad', [{ src: ad.image.src, w: ad.image.w, h: ad.image.h }])} onClose={() => setOpen(false)} />}
    </div>
  )
}

function PaidAds() {
  return (
    <div className="mt-8 space-y-10 split:mt-[calc(36*var(--px))]">
      {KF_ADS.map((a, i) => (
        <AdRow key={a.id} ad={a} index={i} />
      ))}
      <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-cream/40">
        Campaign analytics · impressions and CTR compare each ad with the set · “—” not shown in the source report
      </p>
    </div>
  )
}

/* ── Social media: a carousel bent away at both ends, in one big card ─────────────────── */

/** Concave bend: flat in the middle, pulled toward the viewer and stretched at both edges. */
function bend(t: number) {
  const d = (t - 0.5) * 2
  const pull = Math.min(1, Math.max(0, (Math.abs(d) - 0.25) / 0.75)) ** 1.8
  return { rotate: -Math.sign(d) * pull * 60, scaleY: 1 + pull * 0.5, z: pull * 140 }
}

function VideoOverlay({ item, onClose }: { item: KfSocial; onClose: () => void }) {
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
      aria-label={item.title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className="case-reader m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-4 text-cream backdrop:bg-black/90 backdrop:backdrop-blur-[3px] open:flex open:flex-col open:items-center open:justify-center"
    >
      <div className="flex w-full max-w-[min(92vw,1100px)] items-center justify-between gap-3 pb-3">
        <p className="font-display text-[1.15rem] font-bold text-white">{item.title}</p>
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label="Close video"
          className="btn-sweep grid size-9 place-items-center rounded-[4px] border border-white/25 text-[1.1rem] leading-none hover:border-primary hover:text-[#1b100c] [--sweep:#ff692e]"
        >
          ×
        </button>
      </div>
      <video src={item.src} controls autoPlay playsInline className="max-h-[82dvh] max-w-[min(92vw,1100px)] rounded-[8px] border border-white/15 bg-black" />
    </dialog>
  )
}

const COPIES = 3
const GAP = 22

function SocialCarousel() {
  const stage = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  const offset = useRef(0)
  const vel = useRef(-45)
  const hover = useRef(false)
  const drag = useRef<{ last: number; t: number; moved: number } | null>(null)
  const moved = useRef(0)
  const [open, setOpen] = useState<KfSocial | null>(null)
  const list = Array.from({ length: COPIES }, (_, c) => KF_SOCIAL.map((p) => ({ p, copy: c > 0 }))).flat()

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
        const cruise = hover.current || reduceMotion() ? 0 : -45
        vel.current += (cruise - vel.current) * Math.min(1, dt * 2.4)
        offset.current += vel.current * dt
      }
      const W = el.clientWidth
      const widths = cards.current.map((c) => c?.offsetWidth ?? 0)
      const setW = widths.slice(0, KF_SOCIAL.length).reduce((a, w) => a + w + GAP, 0)
      if (!setW) return
      const total = setW * COPIES
      let x = 0
      cards.current.forEach((c, i) => {
        if (!c) return
        const w = widths[i]
        const pos = ((((x + offset.current) % total) + total) % total) - setW
        x += w + GAP
        const k = bend((pos + w / 2) / W)
        c.style.transform = `translate3d(${pos}px, -50%, ${k.z}px) rotateY(${k.rotate}deg) scaleY(${k.scaleY})`
      })
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [])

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
    vel.current = Math.max(-2400, Math.min(2400, vel.current))
  }

  return (
    <div className="relative mt-7 overflow-hidden rounded-[10px] border border-white/10 bg-black split:mt-[calc(32*var(--px))]" data-reveal>
      <Stars count={40} />
      <div
        ref={stage}
        className="relative h-[clamp(20rem,36vw,32rem)] cursor-grab touch-pan-y select-none active:cursor-grabbing"
        style={{ perspective: '1000px' }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerEnter={(e) => e.pointerType === 'mouse' && (hover.current = true)}
        onPointerLeave={() => (hover.current = false)}
      >
        {list.map(({ p, copy }, i) => (
          <button
            key={`${p.id}-${i}`}
            ref={(el) => {
              cards.current[i] = el
            }}
            type="button"
            tabIndex={copy ? -1 : 0}
            aria-hidden={copy || undefined}
            aria-label={copy ? undefined : `Open ${p.title}`}
            onClick={() => moved.current <= 6 && setOpen(p)}
            className="group cursor-view absolute left-0 top-1/2 will-change-transform"
            style={{ height: 'clamp(11rem, 19vw, 17rem)', aspectRatio: `${p.w} / ${p.h}` } as CSSProperties}
          >
            <span className="block h-full w-full overflow-hidden rounded-[8px] border border-white/10 bg-black transition-[border-color] duration-300 group-hover:border-white/40">
              {p.video ? (
                <video src={p.src} muted loop playsInline autoPlay preload="metadata" className="pointer-events-none h-full w-full object-cover" />
              ) : (
                <img src={p.src} alt="" draggable={false} loading="lazy" className="h-full w-full object-cover" />
              )}
            </span>
            <span className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-[8px] bg-gradient-to-t from-black/85 to-transparent px-3 pb-3 pt-8 text-left opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <span className="block font-display text-[0.95rem] font-bold text-white">{p.title}</span>
              {p.video && <span className="mt-0.5 block font-mono text-[0.58rem] uppercase tracking-[0.12em] text-white/60">Video · click to play</span>}
            </span>
            <HoverCorners tone="white" />
          </button>
        ))}
      </div>
      <p className="absolute bottom-3 left-5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/40">Drag · hover to pause · click to open</p>
      {open &&
        (open.video ? (
          <VideoOverlay item={open} onClose={() => setOpen(null)} />
        ) : (
          <CaseStudyReader project={asReaderProject(open.id, open.title, 'Social post', [{ src: open.src, w: open.w, h: open.h }])} onClose={() => setOpen(null)} />
        ))}
    </div>
  )
}

/** Body for each Kissflow category tab (see companies.ts → kissflow.work.categories). */
export const KISSFLOW_CATEGORY: Record<string, () => ReactNode> = {
  'e-books': () => <DocGrid docs={KF_EBOOKS} />,
  'case-study-reports': () => <DocGrid docs={KF_CASE_STUDIES} />,
  brochures: () => <DocGrid docs={[...KF_BROCHURES, ...KF_ONE_PAGERS]} />,
  'paid-ads': () => <PaidAds />,
  'social-media': () => <SocialCarousel />,
  infographics: () => <Infographics />,
}
