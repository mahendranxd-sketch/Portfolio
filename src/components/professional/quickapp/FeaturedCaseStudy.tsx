import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import HoverCorners from '../../ui/HoverCorners'
import { ChapterLabel, GUTTER, Heading } from '../shared/ui'
import type { StoryBlock, StoryImage, StoryPhase } from '../caseStudyStory'
import type { Company } from '../companies'

export const caseStudyId = (company: Company) => `${company.id}-case-study`
const phaseId = (company: Company, p: StoryPhase) => `${company.id}-phase-${p.id}`

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const GREEN = '#7ee08a'
const EASE = 'ease-[cubic-bezier(.2,.7,.2,1)]'

/** True once the element has scrolled into view (immediately under reduced motion). */
function useInView<T extends HTMLElement>(threshold = 0.35): [RefObject<T | null>, boolean] {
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
  return [ref, seen]
}

/** Counts 0 → value once `run` turns true. */
function CountUp({ value, run, suffix = '' }: { value: number; run: boolean; suffix?: string }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!run) return
    if (reduceMotion()) return setN(value)
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1300)
      setN(Math.round(value * (1 - (1 - k) ** 3)))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, value])
  return (
    <>
      <span aria-hidden>
        {n}
        {suffix}
      </span>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
    </>
  )
}

/** Click-to-zoom figure; the lightbox is a native modal <dialog> (Esc / backdrop closes). */
function Figure({
  image,
  fit = 'cover',
  className = '',
  overlay = false,
}: {
  image: StoryImage
  fit?: 'cover' | 'contain' | 'top'
  className?: string
  /** Caption sits on the image (photo grids) instead of below it. */
  overlay?: boolean
}) {
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open) dialog.current?.showModal()
  }, [open])
  return (
    <figure className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Enlarge: ${image.alt}`}
        className={`group relative block h-full w-full cursor-zoom-in rounded-[6px] border border-cream/15 transition-[border-color] duration-300 hover:border-cream/35 ${fit === 'contain' ? 'bg-white' : 'bg-[#1b100c]'}`}
      >
        <span className="block h-full w-full overflow-hidden rounded-[5px]">
          <img
            src={image.src}
            width={image.w}
            height={image.h}
            alt={image.alt}
            loading="lazy"
            decoding="async"
            className={`h-full w-full transition-transform duration-700 ${EASE} group-hover:scale-[1.03] motion-reduce:transition-none ${
              fit === 'contain' ? 'object-contain' : fit === 'top' ? 'object-cover object-left-top' : 'object-cover'
            }`}
          />
        </span>
        {overlay && image.caption && (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-[3px] bg-[#140b08]/80 px-2 py-1 font-mono text-[0.64rem] uppercase tracking-[0.1em] text-cream/85 backdrop-blur-sm">{image.caption}</span>
        )}
        <span className="pointer-events-none absolute right-2.5 top-2.5 grid size-7 place-items-center rounded-[3px] bg-[#140b08]/75 text-[0.8rem] text-cream opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden>
          ⤢
        </span>
        <HoverCorners />
      </button>
      {!overlay && image.caption && <figcaption className="mt-2.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-cream/50 split:text-[calc(12*var(--px))]">{image.caption}</figcaption>}
      {open && (
        <dialog
          ref={dialog}
          onClose={() => setOpen(false)}
          onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
          aria-label={image.alt}
          className="case-reader m-auto max-h-[92dvh] max-w-[94vw] overflow-auto rounded-[8px] bg-white p-0 backdrop:bg-[#0d080b]/85 backdrop:backdrop-blur-[3px]"
        >
          <img src={image.src} alt={image.alt} className="block h-auto w-[min(94vw,1600px)] max-w-none" />
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close"
            className="btn-sweep fixed right-4 top-4 grid size-10 place-items-center rounded-[4px] border border-cream/30 bg-[#1b100c] text-[1.2rem] text-cream hover:text-[#1b100c] [--sweep:#ff692e]"
          >
            ×
          </button>
        </dialog>
      )}
    </figure>
  )
}

const Sub = ({ children }: { children: string }) => (
  <h5 className="font-display text-[1.25rem] font-bold tracking-[-0.015em] text-cream split:text-[calc(24*var(--px))]">{children}</h5>
)
const Body = ({ children }: { children: ReactNode }) => <p className="mt-3 max-w-[40rem] text-[1rem] leading-[1.65] text-cream/78 split:text-[calc(16.5*var(--px))]">{children}</p>
const Kicker = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <p className={`font-mono text-[0.68rem] uppercase tracking-[0.12em] text-cream/50 split:text-[calc(12*var(--px))] ${className}`}>{children}</p>
)

/** The problem as a see-saw: two sides out of balance, levelling as it scrolls into view. */
function Tension({ block }: { block: Extract<StoryBlock, { kind: 'tension' }> }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.5)
  const [a, b] = block.sides
  const side = (s: typeof a, tone: string) => (
    <div className="group relative rounded-[6px] border border-cream/12 bg-cream/[0.03] p-5 transition-[border-color,translate] duration-300 hover:-translate-y-[2px] hover:border-cream/30 motion-reduce:hover:translate-y-0 split:p-[calc(26*var(--px))]">
      <Kicker>{s.who}</Kicker>
      <p className="mt-2 font-display text-[2rem] font-bold leading-none tracking-[-0.03em] split:text-[calc(40*var(--px))]" style={{ color: tone }}>
        {s.feels}
      </p>
      <p className="mt-3 text-[0.98rem] leading-[1.55] text-cream/75 split:text-[calc(16*var(--px))]">{s.says}</p>
      <HoverCorners />
    </div>
  )
  return (
    <div ref={ref} data-reveal>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_calc(150*var(--px))_minmax(0,1fr)] lg:items-stretch [&>div:nth-child(2)]:self-center">
        {side(a, '#ff692e')}
        {/* Beam: tilted while the sides pull apart, level once the platform resolves it. */}
        <div className="mx-auto w-[9rem] lg:w-full" aria-hidden>
          <svg viewBox="0 0 150 70" className="w-full overflow-visible">
            <g className={`transition-transform duration-[1400ms] ${EASE}`} style={{ transform: `rotate(${seen ? 0 : -11}deg)`, transformOrigin: '75px 40px', transitionDelay: '350ms' }}>
              <rect x="6" y="37" width="138" height="5" rx="2" fill="#fbefda" opacity=".85" />
              <rect x="4" y="22" width="22" height="15" rx="2" fill="#ff692e" />
              <rect x="124" y="22" width="22" height="15" rx="2" fill={GREEN} />
            </g>
            <path d="M75 42 L63 64 H87 Z" fill="#fbefda" opacity=".35" />
          </svg>
          <p className={`mt-1 text-center font-mono text-[0.62rem] uppercase tracking-[0.12em] transition-colors duration-700 ${seen ? 'text-primary' : 'text-cream/40'}`} style={{ transitionDelay: '1200ms' }}>
            trust ⟷ efficiency
          </p>
        </div>
        {side(b, GREEN)}
      </div>
      <p className="mx-auto mt-8 max-w-[44rem] text-center font-display text-[1.25rem] font-semibold leading-[1.45] tracking-[-0.01em] text-cream split:text-[calc(22*var(--px))]">{block.resolution}</p>
    </div>
  )
}

/** Journey map: stages across, an emotion curve that draws itself, what he does / feels below. */
function Journey({ block }: { block: Extract<StoryBlock, { kind: 'journey' }> }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.3)
  const n = block.stages.length
  const W = 1000
  const H = 140
  const pts = block.stages.map((s, i) => [((i + 0.5) / n) * W, H / 2 - s.mood * (H / 5)] as const)
  const d = pts.reduce((acc, [x, y], i) => {
    if (!i) return `M${x} ${y}`
    const [px, py] = pts[i - 1]
    const cx = (px + x) / 2
    return `${acc} C${cx} ${py} ${cx} ${y} ${x} ${y}`
  }, '')
  return (
    <div ref={ref} data-reveal>
      <Sub>{block.title}</Sub>
      <Body>{block.intro}</Body>
      <div className="mt-6 overflow-x-auto pb-2">
        <div className="min-w-[44rem] rounded-[6px] border border-cream/12 bg-cream/[0.02] p-4 split:p-[calc(22*var(--px))]">
          <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0,1fr))` }}>
            {block.stages.map((s, i) => (
              <p key={s.stage} className="border-l border-cream/10 px-3 first:border-l-0">
                <span className="font-mono text-[0.64rem] text-cream/40">0{i + 1}</span>
                <span className="block font-display text-[1.02rem] font-semibold text-cream">{s.stage}</span>
              </p>
            ))}
          </div>
          <div className="relative my-3">
            {/* The curve wipes in left → right (a clip, so it always ends exactly on the last stage). */}
            <svg
              viewBox={`0 0 ${W} ${H}`}
              preserveAspectRatio="none"
              className={`h-[110px] w-full overflow-visible transition-[clip-path] duration-[1600ms] ${EASE}`}
              style={{ clipPath: seen ? 'inset(-10% -2% -10% 0)' : 'inset(-10% 100% -10% 0)' }}
              aria-hidden
            >
              <defs>
                <linearGradient id="journey-grad" x1="0" x2="1">
                  <stop offset="0" stopColor="#ff692e" />
                  <stop offset=".55" stopColor="#ff692e" />
                  <stop offset="1" stopColor={GREEN} />
                </linearGradient>
              </defs>
              <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="#fbefda" strokeOpacity=".12" strokeDasharray="4 6" />
              <path
                d={d}
                fill="none"
                stroke="url(#journey-grad)"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {pts.map(([x, y], i) => (
              <span
                key={i}
                className={`absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#140b08] transition-[opacity,scale] duration-500 ${seen ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}
                style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, background: block.stages[i].mood > 0 ? GREEN : '#ff692e', transitionDelay: `${300 + i * 300}ms` }}
                aria-hidden
              />
            ))}
          </div>
          <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0,1fr))` }}>
            {block.stages.map((s) => (
              <div key={s.stage} className="border-l border-cream/10 px-3 first:border-l-0">
                <p className="text-[0.88rem] leading-[1.45] text-cream/75">{s.does}</p>
                <p className="mt-2 text-[0.85rem] italic leading-[1.4]" style={{ color: s.mood > 0 ? GREEN : '#ff9a6a' }}>
                  {s.feels}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function Survey({ block }: { block: Extract<StoryBlock, { kind: 'survey' }> }) {
  const [ref, seen] = useInView<HTMLUListElement>(0.4)
  return (
    <div data-reveal>
      <Sub>{block.title}</Sub>
      <Body>{block.intro}</Body>
      <ul ref={ref} className="mt-5 grid gap-6 sm:grid-cols-3">
        {block.items.map((s, i) => (
          <li key={s.question}>
            <p className="font-display text-[2.8rem] font-bold leading-none tracking-[-0.03em] text-[var(--phase)] split:text-[calc(56*var(--px))]">
              <CountUp value={s.yes} run={seen} suffix="%" />
            </p>
            <span className="mt-3 block h-[4px] w-full bg-cream/10" aria-hidden>
              <span className={`block h-full bg-[var(--phase)] transition-[width] duration-[1300ms] ${EASE} motion-reduce:transition-none`} style={{ width: seen ? `${s.yes}%` : 0, transitionDelay: `${i * 150}ms` }} />
            </span>
            <p className="mt-3 text-[0.92rem] leading-[1.45] text-cream/75 split:text-[calc(15*var(--px))]">{s.question}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Compare({ block }: { block: Extract<StoryBlock, { kind: 'compare' }> }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.3)
  return (
    <div ref={ref} data-reveal>
      <Sub>{block.title}</Sub>
      <Body>{block.intro}</Body>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse text-left text-[0.9rem] split:text-[calc(15*var(--px))]">
          <thead>
            <tr>
              <th className="py-2.5 pr-4 font-mono text-[0.68rem] font-normal uppercase tracking-[0.1em] text-cream/45">Feature</th>
              {block.columns.map((c, i) => (
                <th key={c} className={`px-3 py-2.5 text-center font-display font-semibold ${i === block.highlight ? 'rounded-t-[6px] bg-[var(--phase)]/20 text-cream' : 'text-cream/60'}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((r, ri) => {
              const unique = r.values.filter(Boolean).length === 1 && r.values[block.highlight]
              return (
                <tr key={r.label} className="group border-t border-cream/10 transition-colors hover:bg-cream/[0.03]">
                  <td className="py-3 pr-4 text-cream/80">
                    {r.label}
                    {unique && <span className="ml-2 rounded-[3px] bg-primary/15 px-1.5 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.08em] text-primary">Only us</span>}
                  </td>
                  {r.values.map((v, i) => (
                    <td key={i} className={`px-3 py-3 text-center ${i === block.highlight ? 'bg-[var(--phase)]/20' : ''}`}>
                      <span
                        className={`inline-block size-2.5 rounded-full transition-[scale,opacity] duration-500 ${v ? 'bg-[#7ee08a] group-hover:scale-125' : 'bg-cream/15'} ${seen ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}
                        style={{ transitionDelay: seen ? `${ri * 90 + i * 40}ms` : '0ms' }}
                      />
                      <span className="sr-only">{v ? 'Yes' : 'No'}</span>
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Block({ block, site }: { block: StoryBlock; site?: { href: string; label: string } }) {
  switch (block.kind) {
    case 'text':
      return (
        <div data-reveal>
          {block.title && <Sub>{block.title}</Sub>}
          <Body>{block.body}</Body>
        </div>
      )
    case 'list':
      return (
        <div data-reveal>
          {block.title && <Sub>{block.title}</Sub>}
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {block.items.map((it) => (
              <li key={it.text} className="border-t-2 border-[var(--phase,#ff692e)] pt-3 text-[0.95rem] leading-[1.5] text-cream/78">
                {it.lead && <b className="block font-display text-[1.05rem] font-semibold text-cream">{it.lead}</b>}
                {it.text}
              </li>
            ))}
          </ul>
        </div>
      )
    case 'tension':
      return <Tension block={block} />
    case 'goals':
      return (
        <div data-reveal>
          <Kicker>{block.title}</Kicker>
          <ol className="mt-4 grid gap-4 sm:grid-cols-3">
            {block.items.map((g, i) => (
              <li
                key={g.lead}
                className="group relative rounded-[6px] border border-cream/12 p-5 transition-[border-color,translate,background-color] duration-300 hover:-translate-y-[2px] hover:border-cream/30 hover:bg-cream/[0.03] motion-reduce:hover:translate-y-0"
              >
                <span className="font-mono text-[0.7rem] text-primary">0{i + 1}</span>
                <span className={`mt-3 block h-px origin-left scale-x-[.25] bg-primary transition-transform duration-500 ${EASE} group-hover:scale-x-100`} aria-hidden />
                <p className="mt-4 font-display text-[1.3rem] font-bold tracking-[-0.015em] text-cream">{g.lead}</p>
                <p className="mt-2 text-[0.92rem] leading-[1.5] text-cream/70">{g.text}</p>
                <HoverCorners />
              </li>
            ))}
          </ol>
        </div>
      )
    case 'journey':
      return <Journey block={block} />
    case 'image':
      return <Figure image={block.image} fit="contain" className="block" />
    case 'split':
      return (
        <div data-reveal className={`grid items-center gap-6 split:gap-[calc(40*var(--px))] lg:grid-cols-2 ${block.flip ? 'lg:[&>*:first-child]:order-2' : ''}`}>
          <div>
            <Sub>{block.title}</Sub>
            {(Array.isArray(block.body) ? block.body : [block.body]).map((b) => (
              <Body key={b}>{b}</Body>
            ))}
          </div>
          <Figure image={block.image} fit="contain" />
        </div>
      )
    case 'gallery': {
      const imgs = block.images
      if (block.layout === 'event')
        return (
          <div data-reveal className="grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[11rem] lg:auto-rows-[calc(150*var(--px))] lg:grid-cols-4 lg:gap-4">
            <Figure image={imgs[0]} overlay className="col-span-2 row-span-2" />
            <Figure image={imgs[1]} overlay />
            <Figure image={imgs[2]} overlay className="row-span-2" />
            <Figure image={imgs[3]} overlay />
            <Figure image={imgs[4]} overlay className="col-span-2 row-span-2" />
            {site && (
              <a
                href={site.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative col-span-2 row-span-2 flex flex-col justify-between rounded-[6px] border border-cream/15 bg-[radial-gradient(120%_90%_at_100%_100%,rgb(214_85_85/.35),transparent_60%)] p-5 transition-[border-color] duration-300 hover:border-cream/35 split:p-[calc(26*var(--px))]"
              >
                <Kicker className="!text-[var(--phase)]">Live today</Kicker>
                <span>
                  <span className="block font-display text-[1.8rem] font-bold leading-[1.05] tracking-[-0.025em] text-cream split:text-[calc(36*var(--px))]">See it in the wild.</span>
                  <span className="mt-2 block text-[0.95rem] text-cream/70">TrackPilots is live — explore the product.</span>
                  <span className="btn-sweep mt-5 inline-flex items-center gap-2 rounded-[4px] border border-cream/30 px-4 py-2.5 font-display text-[0.92rem] font-semibold text-cream group-hover:border-primary group-hover:text-[#1b100c] [--sweep:#ff692e]">
                    Visit {site.label} <span className="btn-arrow">↗</span>
                  </span>
                </span>
                <HoverCorners />
              </a>
            )}
          </div>
        )
      if (block.layout === 'mosaic')
        return (
          <div data-reveal className="grid gap-4 sm:grid-cols-2 sm:grid-rows-2">
            <Figure image={imgs[0]} fit="top" className="sm:row-span-2 [&_button]:aspect-[4/3] sm:[&_button]:aspect-auto sm:[&_button]:h-[calc(100%-1.75rem)]" />
            {imgs.slice(1).map((im) => (
              <Figure key={im.src} image={im} fit="top" className="[&_button]:aspect-[4/3]" />
            ))}
          </div>
        )
      return (
        <div data-reveal className={`grid gap-4 ${block.layout === 'trio' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          {imgs.map((im) => (
            <Figure key={im.src} image={im} fit={block.layout === 'trio' ? 'cover' : 'contain'} className="[&_button]:aspect-[4/3]" />
          ))}
        </div>
      )
    }
    case 'compare':
      return <Compare block={block} />
    case 'quotes':
      return (
        <div data-reveal>
          <Sub>{block.title}</Sub>
          <Body>{block.intro}</Body>
          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            {block.groups.map((g) => (
              <div key={g.label}>
                <Kicker>{g.label}</Kicker>
                <div className="mt-3 grid gap-3">
                  {g.items.map((q) => (
                    <blockquote
                      key={q.title}
                      className={`rounded-[6px] border border-l-[3px] border-cream/10 bg-cream/[0.03] p-4 transition-[translate,background-color] duration-300 hover:translate-x-1 hover:bg-cream/[0.06] motion-reduce:hover:translate-x-0 ${g.tone === 'manager' ? 'border-l-[var(--phase)]' : 'border-l-[#7ee08a]'}`}
                    >
                      <p className="text-[1rem] italic leading-[1.5] text-cream/90 split:text-[calc(16*var(--px))]">“{q.quote}”</p>
                      <footer className="mt-2 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-cream/50">{q.title}</footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    case 'survey':
      return <Survey block={block} />
    case 'persona':
      return (
        <div data-reveal className="group relative grid gap-6 rounded-[8px] border border-cream/12 bg-cream/[0.03] p-5 transition-[border-color] duration-300 hover:border-cream/30 split:p-[calc(30*var(--px))] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div>
            <div className="flex items-center gap-4">
              <img src={block.photo.src} alt={block.photo.alt} width={block.photo.w} height={block.photo.h} className="size-16 rounded-full object-cover ring-2 ring-[var(--phase)] ring-offset-2 ring-offset-[#140b08]" />
              <div>
                <Kicker className="!text-[var(--phase)]">User persona</Kicker>
                <p className="font-display text-[1.5rem] font-bold leading-tight tracking-[-0.02em]">{block.name}</p>
                <p className="text-[0.88rem] text-cream/60">{block.meta}</p>
              </div>
            </div>
            <p className="mt-5 text-[1rem] leading-[1.6] text-cream/80">{block.background}</p>
            <p className="mt-4 border-l-2 border-[var(--phase)] pl-3 font-display text-[1.1rem] font-semibold leading-[1.4] text-cream">“{block.mainGoal}”</p>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {block.traits.map((t) => (
                <li key={t} className="rounded-[3px] border border-cream/15 px-2 py-0.5 font-mono text-[0.66rem] uppercase tracking-[0.08em] text-cream/65">
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {(
              [
                ['Goals', block.goals, GREEN],
                ['Pain points', block.painPoints, 'var(--phase)'],
              ] as const
            ).map(([label, list, c]) => (
              <div key={label}>
                <Kicker>{label}</Kicker>
                <ul className="mt-3 space-y-2.5">
                  {list.map((x) => (
                    <li key={x} className="flex gap-2.5 text-[0.95rem] leading-[1.45] text-cream/80">
                      <span className="mt-[0.55em] size-1.5 shrink-0" style={{ background: c }} aria-hidden />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <HoverCorners />
        </div>
      )
    case 'quote':
      return (
        <p data-reveal className="max-w-[50rem] font-display text-[1.5rem] font-semibold leading-[1.35] tracking-[-0.015em] text-cream split:text-[calc(30*var(--px))]">
          <span className="text-[var(--phase)]">“</span>
          {block.text}
          <span className="text-[var(--phase)]">”</span>
        </p>
      )
  }
}

/** Phase opener: a big number and a rule in the phase colour that draws across on reveal. */
function PhaseHeader({ phase, index, id }: { phase: StoryPhase; index: number; id: string }) {
  const [ref, seen] = useInView<HTMLElement>(0.6)
  return (
    <header ref={ref} className="relative flex items-end gap-4 pb-4">
      <span className="font-display text-[3rem] font-bold leading-[0.85] tracking-[-0.04em] text-[var(--phase)] split:text-[calc(76*var(--px))]">0{index + 1}</span>
      <div>
        <Kicker>Phase{phase.duration ? ` · ${phase.duration}` : ''}</Kicker>
        <h4 id={id} className="font-display text-[1.9rem] font-bold leading-none tracking-[-0.025em] split:text-[calc(40*var(--px))]">
          {phase.name}
        </h4>
      </div>
      <span className="absolute inset-x-0 bottom-0 h-px bg-cream/12" aria-hidden />
      <span className={`absolute bottom-0 left-0 h-[2px] w-full origin-left bg-[var(--phase)] transition-transform duration-[1100ms] ${EASE}`} style={{ transform: `scaleX(${seen ? 1 : 0})` }} aria-hidden />
    </header>
  )
}

/**
 * Featured case study (QuickApp Studio → TrackPilots.ai), told in the page: title, facts and
 * cover; the problem as a tension that resolves; a sticky process rail that tracks the phase
 * being read; then each phase with native research visuals (see-saw, comparison, survey
 * count-ups, quotes, persona, journey map) and zoomable images. Content: quickapp/trackpilots.ts.
 */
export default function FeaturedCaseStudy({ company }: { company: Company }) {
  const cs = company.caseStudy!
  const { story } = cs
  const [active, setActive] = useState(-1)
  const sections = useRef<(HTMLElement | null)[]>([])

  // The rail follows the phase that crosses the reading line (~40% down the viewport).
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(sections.current.indexOf(e.target as HTMLElement))),
      { rootMargin: '-40% 0px -55% 0px' },
    )
    sections.current.forEach((s) => s && io.observe(s))
    return () => io.disconnect()
  }, [])

  // In-page jumps (not #links: the hash is reserved for the active company).
  const jump = (p: StoryPhase) => document.getElementById(phaseId(company, p))?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' })
  const n = story.phases.length

  return (
    <article id={caseStudyId(company)} aria-labelledby={`${company.id}-cs`} className={`${GUTTER} scroll-mt-28 border-t border-cream/12 py-9 split:scroll-mt-[calc(110*var(--px))] split:py-[calc(56*var(--px))]`}>
      {/* Title + facts */}
      <header className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end split:gap-[calc(40*var(--px))]">
        <div>
          <div data-reveal>
            <ChapterLabel company={company} suffix="Featured case study" />
          </div>
          <div className="mt-4 split:mt-[calc(18*var(--px))]">
            <Heading id={`${company.id}-cs`} size="lg">
              {cs.name}
            </Heading>
          </div>
          <p className="mt-4 max-w-[34rem] text-[1.05rem] leading-[1.55] text-cream/80 split:text-[calc(18*var(--px))]" data-reveal>
            {cs.tagline}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4" data-reveal>
            {cs.site && (
              <a
                href={cs.site.href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sweep inline-flex items-center gap-2 rounded-[4px] bg-primary px-4 py-2.5 font-display text-[0.92rem] font-semibold text-[#1b100c] shadow-[4px_4px_0_0_rgb(0_0_0/.45)] [--sweep:#fbefda]"
              >
                Visit {cs.site.label} <span className="btn-arrow">↗</span>
              </a>
            )}
            <a
              href={cs.source.href}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 font-mono text-[0.72rem] uppercase tracking-[0.1em] text-cream/65 transition-[background-size,color] duration-300 hover:bg-[length:100%_1px] hover:text-cream"
            >
              Full case study on {cs.source.label} ↗
            </a>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-cream/12 bg-cream/12" data-reveal>
          {cs.facts.map((f) => (
            <div key={f.label} className="bg-[#140b08] px-3.5 py-3 transition-colors duration-300 hover:bg-[#1b100c] split:px-[calc(16*var(--px))] split:py-[calc(14*var(--px))]">
              <dt className="font-mono text-[0.66rem] uppercase tracking-[0.12em] text-cream/50 split:text-[calc(11.5*var(--px))]">{f.label}</dt>
              <dd className="mt-1 text-[0.92rem] leading-[1.4] text-cream/90 split:text-[calc(15*var(--px))]">{f.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-8 split:mt-[calc(36*var(--px))]" data-reveal>
        <Figure image={cs.cover} className="[&_button]:aspect-[2/1]" />
      </div>

      {/* The brief */}
      {story.intro.map((c) => (
        <section key={c.id} aria-label={c.title} className="mt-14 split:mt-[calc(72*var(--px))]">
          <Kicker className="!text-primary">{c.title}</Kicker>
          <div className="mt-6 space-y-12 split:space-y-[calc(48*var(--px))]">
            {c.blocks.map((b, i) => (
              <Block key={i} block={b} />
            ))}
          </div>
        </section>
      ))}

      {/* Process rail — sticks under the company selector and tracks the phase being read. */}
      <nav
        aria-label={`${cs.name} design process`}
        className="sticky top-[78px] z-20 -mx-5 mt-14 border-y border-cream/10 bg-[#140b08]/92 px-5 py-2.5 backdrop-blur-md split:top-[calc(82*var(--px))] split:mx-[calc(-56*var(--px))] split:mt-[calc(72*var(--px))] split:px-[calc(56*var(--px))]"
      >
        <ol className="flex gap-1 overflow-x-auto [scrollbar-width:none] sm:grid sm:grid-cols-6 sm:gap-0">
          {story.phases.map((p, i) => {
            const on = i === active
            const done = i < active
            return (
              <li key={p.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => jump(p)}
                  aria-current={on ? 'step' : undefined}
                  className={`group flex w-full items-center gap-2 rounded-[4px] px-2 py-1.5 text-left transition-colors duration-300 ${on ? 'bg-cream/[0.07]' : 'hover:bg-cream/[0.04]'}`}
                >
                  <span className={`grid size-[18px] shrink-0 place-items-center rounded-full border-2 transition-transform duration-300 group-hover:scale-110 ${on ? 'scale-110' : ''}`} style={{ borderColor: p.color }} aria-hidden>
                    <span className={`size-2 rounded-full transition-opacity duration-300 ${on || done ? 'opacity-100' : 'opacity-25'}`} style={{ background: p.color }} />
                  </span>
                  <span className="min-w-0">
                    <span className={`block whitespace-nowrap font-display text-[0.92rem] font-semibold transition-colors duration-300 ${on ? 'text-cream' : 'text-cream/55 group-hover:text-cream'}`}>{p.name}</span>
                    {p.duration && <span className="hidden text-[0.72rem] text-cream/40 lg:block">{p.duration}</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <span className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-cream/5" aria-hidden>
          <span
            className={`block h-full origin-left transition-[transform,background-color] duration-500 ${EASE}`}
            style={{ transform: `scaleX(${active < 0 ? 0 : (active + 1) / n})`, background: active < 0 ? '#ff692e' : story.phases[active].color }}
          />
        </span>
      </nav>

      {/* Phases */}
      {story.phases.map((p, i) => (
        <section
          key={p.id}
          ref={(el) => {
            sections.current[i] = el
          }}
          id={phaseId(company, p)}
          aria-labelledby={`${phaseId(company, p)}-h`}
          className="mt-14 scroll-mt-40 split:mt-[calc(80*var(--px))] split:scroll-mt-[calc(170*var(--px))]"
          style={{ '--phase': p.color } as CSSProperties}
        >
          <PhaseHeader phase={p} index={i} id={`${phaseId(company, p)}-h`} />
          <div className="mt-8 space-y-14 split:mt-[calc(40*var(--px))] split:space-y-[calc(60*var(--px))]">
            {p.blocks.map((b, j) => (
              <Block key={j} block={b} site={cs.site} />
            ))}
          </div>
        </section>
      ))}
    </article>
  )
}
