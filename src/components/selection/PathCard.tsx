import { useMemo } from 'react'
import type { WorkPath } from './paths'
import { previewArt } from './previewArt'

/** Pixel chevron (crisp rects) — the selection-menu arrow. */
const PixelArrow = ({ className = '' }: { className?: string }) => (
  <svg width="14" height="14" viewBox="0 0 7 7" shapeRendering="crispEdges" fill="currentColor" className={className} aria-hidden>
    <rect x="1" y="0" width="2" height="1" />
    <rect x="2" y="1" width="2" height="1" />
    <rect x="3" y="2" width="2" height="1" />
    <rect x="4" y="3" width="2" height="1" />
    <rect x="3" y="4" width="2" height="1" />
    <rect x="2" y="5" width="2" height="1" />
    <rect x="1" y="6" width="2" height="1" />
  </svg>
)

/** 4 pixel corner brackets — a quiet "selectable panel" cue. */
const PixelCorners = ({ className }: { className: string }) => (
  <span className={`pointer-events-none absolute inset-[5px] transition-colors duration-200 ${className}`} aria-hidden>
    {['left-0 top-0', 'right-0 top-0', 'left-0 bottom-0', 'right-0 bottom-0'].map((pos) => (
      <span key={pos} className={`absolute size-[5px] bg-current ${pos}`} />
    ))}
  </span>
)

const TONE = {
  dark: {
    card: 'bg-[#1c1512] text-cream border-cream/15 hover:border-primary',
    frame: 'border-cream/15',
    chip: 'border-primary text-primary',
    meta: 'text-cream/55',
    body: 'text-cream/75',
    labels: 'border-primary/45 bg-primary/15 text-primary',
    rule: 'border-cream/12',
    action: 'text-cream group-hover:text-primary',
    corners: 'text-cream/25 group-hover:text-primary',
  },
  light: {
    card: 'bg-cream text-ink border-ink/80 hover:border-primary',
    frame: 'border-ink/70',
    chip: 'border-accent text-accent',
    meta: 'text-ink/55',
    body: 'text-ink/75',
    labels: 'border-[#c8501c]/40 bg-[#c8501c]/10 text-[#c8501c]',
    rule: 'border-ink/12',
    action: 'text-ink group-hover:text-[#c8501c]',
    corners: 'text-ink/30 group-hover:text-primary',
  },
}

/** The path's tags as highlighted chips (tinted fill + hairline in the card's accent). */
const Labels = ({ labels, chip, className = '' }: { labels: readonly string[]; chip: string; className?: string }) => (
  <ul className={`flex min-w-0 flex-wrap gap-1.5 ${className}`} aria-label="Includes">
    {labels.map((l) => (
      <li key={l} className={`whitespace-nowrap rounded-[3px] border px-2 py-[0.2em] font-mono leading-[1.35] ${chip}`}>
        {l}
      </li>
    ))}
  </ul>
)

interface Props {
  path: WorkPath
  index: number
  /** stage: 420×540 panel (anchored in the 3D scene, or the static section). compact: mobile row. */
  size?: 'stage' | 'compact'
  className?: string
}

/**
 * Game-selection panel: still by default; on hover it lifts 3px, the border takes the accent
 * and the arrow steps forward. No glow, no idle motion.
 */
export default function PathCard({ path, index, size = 'stage', className = '' }: Props) {
  const art = useMemo(() => previewArt(path.id), [path.id])
  const t = TONE[path.tone]
  const number = String(index + 1).padStart(2, '0')
  const action = path.id === 'professional' ? 'View work' : 'View experiments'
  const base = `group relative block border-2 shadow-[6px_6px_0_0_rgb(0_0_0/.3)] transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-[3px] hover:shadow-[7px_9px_0_0_rgb(0_0_0/.32)] ${t.card}`

  if (size === 'compact') {
    return (
      <a href={path.href} className={`${base} flex gap-3.5 rounded-[6px] p-3 ${className}`}>
        <img src={art} alt="" className={`w-[30%] shrink-0 rounded-[3px] border-2 object-cover [image-rendering:pixelated] ${t.frame}`} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className={`flex items-center gap-2 font-mono text-[0.66rem] uppercase tracking-[0.1em] ${t.meta}`}>
            <span className={`border px-1 leading-[1.4] ${t.chip}`}>{number}</span> Path {number}
          </p>
          <h3 className="font-display text-[1.2rem] font-semibold leading-[1.1] tracking-[-0.02em]">{path.title}</h3>
          <p className={`text-[0.8rem] leading-[1.38] ${t.body}`}>{path.description}</p>
          <div className="mt-auto flex items-end justify-between gap-2 pt-1.5">
            <Labels labels={path.labels} chip={`text-[0.66rem] ${t.labels}`} />
            <PixelArrow className={`shrink-0 transition-transform duration-200 group-hover:translate-x-[3px] ${t.action}`} />
          </div>
        </div>
      </a>
    )
  }

  return (
    <a href={path.href} className={`${base} flex h-[540px] w-[420px] max-w-full flex-col rounded-[8px] p-5 ${className}`}>
      <PixelCorners className={t.corners} />

      <div className="flex items-center gap-3">
        <span className={`grid h-8 min-w-8 place-items-center border-2 px-1 font-mono text-[0.85rem] font-bold ${t.chip}`}>{number}</span>
        <span className={`font-mono text-[0.75rem] uppercase tracking-[0.14em] ${t.meta}`}>Path {number}</span>
      </div>

      <div className={`mt-4 h-[188px] shrink-0 overflow-hidden rounded-[4px] border-2 ${t.frame}`}>
        <img src={art} alt="" className="h-full w-full object-cover [image-rendering:pixelated]" />
      </div>

      <h3 className="mt-5 font-display text-[2.2rem] font-semibold leading-[1.05] tracking-[-0.025em]">{path.title}</h3>
      <p className={`mt-3 text-[1rem] leading-[1.5] ${t.body}`}>{path.description}</p>
      <Labels labels={path.labels} className="mt-auto pt-3" chip={`text-[0.8rem] font-semibold ${t.labels}`} />

      <div className={`mt-3.5 flex items-center justify-between border-t-2 pt-3.5 font-mono text-[0.8rem] font-semibold uppercase tracking-[0.12em] transition-colors duration-200 ${t.rule} ${t.action}`}>
        {action}
        <PixelArrow className="transition-transform duration-200 group-hover:translate-x-1" />
      </div>
    </a>
  )
}
