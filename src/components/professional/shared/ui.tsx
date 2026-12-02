import type { ReactNode } from 'react'
import { isPlaceholder, type Company } from '../companies'

/**
 * Pixel Editorial building blocks. Split-layout sizes are reference pixels (`--px`, see
 * ProfessionalWorkPage); phones use rem.
 */

/** Horizontal page gutter inside the panel — every block aligns to it. */
export const GUTTER = 'px-5 split:px-[calc(56*var(--px))]'

/** Orange pixel corner brackets on the dark panel. */
export function PanelCorners() {
  return (
    <span className="pointer-events-none absolute inset-[-1px]" aria-hidden>
      {['left-0 top-0 border-l-2 border-t-2', 'right-0 top-0 border-r-2 border-t-2', 'left-0 bottom-0 border-b-2 border-l-2', 'right-0 bottom-0 border-b-2 border-r-2'].map((pos) => (
        <span key={pos} className={`absolute size-3 border-primary split:size-[calc(14*var(--px))] ${pos}`} />
      ))}
    </span>
  )
}

/** `01 / ROCKETIUM` — orange number, mono caps. */
export function ChapterLabel({ company, suffix }: { company: Company; suffix?: string }) {
  return (
    <p className="font-mono text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-cream/85 split:text-[calc(14.5*var(--px))]">
      <span className="text-primary">{company.number}</span> <span className="text-cream/40">/</span> {company.name}
      {suffix && <span className="text-cream/45"> · {suffix}</span>}
    </p>
  )
}

/** Accent bar under headings. */
export const Bar = () => <span className="mt-3 block h-[5px] w-16 bg-primary split:mt-[calc(14*var(--px))] split:h-[calc(6*var(--px))] split:w-[calc(92*var(--px))]" data-reveal aria-hidden />

/** Section heading; a trailing `.` is set in orange. Words reveal via SplitText (`data-reveal-split`). */
export function Heading({ id, children, as: Tag = 'h3', size = 'md' }: { id?: string; children: string; as?: 'h2' | 'h3'; size?: 'hero' | 'lg' | 'md' }) {
  const dot = children.endsWith('.')
  return (
    <Tag
      id={id}
      data-reveal-split
      className={`font-display font-bold leading-[1.04] tracking-[-0.03em] text-cream ${
        size === 'hero'
          ? 'text-[2.3rem] split:whitespace-nowrap split:text-[calc(50*var(--px))]'
          : size === 'lg'
            ? 'text-[2.3rem] split:text-[calc(54*var(--px))]'
            : 'text-[1.8rem] split:text-[calc(38*var(--px))]'
      }`}
    >
      {dot ? children.slice(0, -1) : children}
      {dot && <span className="text-primary">.</span>}
    </Tag>
  )
}

/** Renders data copy; not-yet-supplied copy (`TBA`) is set muted in mono so it never reads as real content. */
export function Copy({ text }: { text: string }) {
  if (!isPlaceholder(text)) return <>{text}</>
  return (
    <span className="font-mono text-[0.84em] text-cream/40" data-placeholder="copy">
      {text}
    </span>
  )
}

/** Hatched slot for a visual that hasn't been supplied. */
export function VisualPlaceholder({ label, className = '', children }: { label: string; className?: string; children?: ReactNode }) {
  return (
    <div className={`relative overflow-hidden bg-[#22160f] ${className}`} data-placeholder="visual">
      <span className="absolute inset-0 text-cream opacity-[0.05] [background:repeating-linear-gradient(135deg,currentColor_0_1px,transparent_1px_12px)]" aria-hidden />
      {children}
      {label && <span className="absolute bottom-2 left-2.5 font-mono text-[0.62rem] uppercase tracking-[0.1em] text-cream/40 split:bottom-[calc(10*var(--px))] split:left-[calc(12*var(--px))] split:text-[calc(11*var(--px))]">{label}</span>}
    </div>
  )
}

/** Retro window chrome (three dots + rule) used for project previews. */
export function FrameBar() {
  return (
    <div className="flex items-center gap-1.5 border-b-2 border-[#e8cfa8]/70 px-2.5 py-2 split:gap-[calc(6*var(--px))] split:px-[calc(12*var(--px))] split:py-[calc(9*var(--px))]" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className="size-[6px] bg-primary split:size-[calc(7*var(--px))]" />
      ))}
    </div>
  )
}
