import { useEffect, useRef, type KeyboardEvent } from 'react'
import { COMPANIES, type CompanyId } from '../companies'

export const PANEL_ID = 'company-panel'
export const tabId = (id: CompanyId) => `tab-${id}`

/** Viewfinder L-brackets on the four corners (the site's hover-corner stroke, always on here). */
const CornerStrokes = ({ className }: { className: string }) => (
  <span className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden>
    {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
      <span key={c} className={`tab-corner tab-corner-${c}`} />
    ))}
  </span>
)

/** Stepped pixel pointer under the active card, pointing at its content. */
const ActivePointer = () => (
  <span className="pointer-events-none absolute left-1/2 top-full mt-[3px] flex -translate-x-1/2 flex-col items-center split:mt-[calc(5*var(--px))]" aria-hidden>
    {[12, 8, 4].map((w) => (
      <span key={w} className="block h-[2px] bg-primary split:h-[calc(3*var(--px))]" style={{ width: `calc(${w} * var(--tab-u))` }} />
    ))}
  </span>
)

/**
 * Company selector — one glass card per company: frosted translucent panel, hairline border with a
 * top highlight, viewfinder corner strokes and a numbered chip. Active: orange corners, warm orange
 * tint and glow, filled chip and the pixel pointer. Inactive: faint corners that settle on hover.
 * Logos are the official light-on-dark files. ARIA tabs: ←/→/Home/End move selection.
 * `compact` = the sticky, shorter variant shown while scrolling the company content.
 */
export default function CompanySelector({ active, onSelect, compact = false }: { active: CompanyId; onSelect: (id: CompanyId) => void; compact?: boolean }) {
  const list = useRef<HTMLDivElement>(null)
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  // Phones scroll the selector horizontally: keep the active card in view.
  useEffect(() => {
    const el = refs.current[COMPANIES.findIndex((c) => c.id === active)]
    const box = list.current
    if (!el || !box || box.scrollWidth <= box.clientWidth) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    box.scrollTo({ left: el.offsetLeft - 12, behavior: reduce ? 'auto' : 'smooth' })
  }, [active])

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const n = COMPANIES.length
    const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    refs.current[next]?.focus()
    onSelect(COMPANIES[next].id)
  }

  return (
    <div
      ref={list}
      role="tablist"
      aria-label="Companies"
      className="-mx-3 flex snap-x gap-3 overflow-x-auto px-3 pb-4 pt-1 [--tab-u:0.78px] [scrollbar-width:none] split:mx-0 split:grid split:grid-cols-3 split:gap-[calc(18*var(--px))] split:overflow-visible split:px-0 split:pb-0 split:pt-0 split:[--tab-u:var(--px)]"
    >
      {COMPANIES.map((c, i) => {
        const selected = c.id === active
        return (
          <button
            key={c.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            id={tabId(c.id)}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={PANEL_ID}
            tabIndex={selected ? 0 : -1}
            onClick={() => onSelect(c.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`group relative flex h-14 min-w-[10.5rem] flex-1 snap-start items-center justify-center gap-[0.5em] rounded-[4px] border px-5 backdrop-blur-xl backdrop-saturate-150 split:px-[calc(54*var(--px))] transition-[transform,box-shadow,border-color,background-color,height] duration-300 ease-out motion-reduce:transition-none split:min-w-0 split:rounded-[calc(5*var(--px))] ${
              compact ? 'split:h-[calc(54*var(--px))]' : 'split:h-[calc(76*var(--px))]'
            } ${
              selected
                ? 'z-10 -translate-y-[2px] border-primary/45 bg-[linear-gradient(180deg,rgb(255_105_46/.16),rgb(255_105_46/.05))] shadow-[inset_0_1px_0_rgb(255_255_255/.18),0_14px_40px_-14px_rgb(255_105_46/.55)] motion-reduce:translate-y-0'
                : 'border-white/12 bg-[linear-gradient(180deg,rgb(255_255_255/.09),rgb(255_255_255/.03))] shadow-[inset_0_1px_0_rgb(255_255_255/.12),0_10px_30px_-14px_rgb(0_0_0/.6)] hover:-translate-y-[2px] hover:border-white/25 hover:bg-[linear-gradient(180deg,rgb(255_255_255/.13),rgb(255_255_255/.05))] motion-reduce:hover:translate-y-0'
            }`}
          >
            <CornerStrokes className={selected ? 'text-primary' : 'text-white/30 group-hover:text-white/80 group-focus-visible:text-white/80'} />
            <span
              className={`absolute left-[9px] top-1/2 hidden -translate-y-1/2 border-[1.5px] px-[0.35em] font-mono text-[0.7rem] font-bold leading-[1.45] transition-colors duration-200 split:left-[calc(14*var(--px))] split:block split:text-[calc(12.5*var(--px))] ${
                selected ? 'border-primary bg-primary text-white' : 'border-white/25 text-white/60 group-hover:text-white/85'
              }`}
              aria-hidden
            >
              {c.number}
            </span>
            <span className="sr-only">
              {c.number} — {c.name}
            </span>
            <img
              src={c.logo.onDark ?? c.logo.src}
              alt=""
              width={c.logo.width}
              height={c.logo.height}
              // QuickApp's mark has a black phone outline; a hairline light edge keeps it legible on glass.
              className={`w-auto max-w-[78%] object-contain transition-[height] duration-200 motion-reduce:transition-none ${c.logo.onDark ? '' : '[filter:drop-shadow(0_0_0.6px_rgb(255_255_255/.7))]'}`}
              style={{ height: `calc(${c.logo.tabHeight} * var(--tab-u) * ${compact ? 0.78 : 1})` }}
            />
            {!c.logo.wordmark && (
              <span className={`whitespace-nowrap font-display text-[0.95rem] font-bold tracking-[-0.02em] text-white ${compact ? 'split:text-[calc(19*var(--px))]' : 'split:text-[calc(24*var(--px))]'}`} aria-hidden>
                QuickApp<span className="hidden xl:inline"> Studio</span>
              </span>
            )}
            {selected && <ActivePointer />}
          </button>
        )
      })}
    </div>
  )
}
