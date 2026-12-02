import { useEffect, useRef, type KeyboardEvent } from 'react'
import { COMPANIES, type CompanyId } from '../companies'

export const PANEL_ID = 'company-panel'
export const tabId = (id: CompanyId) => `tab-${id}`

/** 4 pixel corner squares — the homepage selection-card detail. */
const PixelCorners = ({ className }: { className: string }) => (
  <span className={`pointer-events-none absolute inset-[5px] transition-colors duration-200 ${className}`} aria-hidden>
    {['left-0 top-0', 'right-0 top-0', 'left-0 bottom-0', 'right-0 bottom-0'].map((pos) => (
      <span key={pos} className={`absolute size-[4px] bg-current split:size-[calc(5*var(--px))] ${pos}`} />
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
 * Company selector — one card design for all three companies (homepage selection-card language:
 * cream panel, hard offset shadow, pixel corners, numbered chip). Active: 3px burnt-orange
 * border, filled orange chip, deeper shadow and a pixel pointer. Inactive: thin brown border.
 * Logos are the untouched official files. ARIA tabs: ←/→/Home/End move selection.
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
            className={`group relative flex h-14 min-w-[10.5rem] flex-1 snap-start items-center justify-center gap-[0.5em] rounded-[6px] border-2 bg-cream px-5 split:px-[calc(54*var(--px))] transition-[transform,box-shadow,border-color,height] duration-200 ease-out motion-reduce:transition-none split:min-w-0 split:rounded-[calc(8*var(--px))] ${
              compact ? 'split:h-[calc(54*var(--px))]' : 'split:h-[calc(76*var(--px))]'
            } ${
              selected
                ? 'z-10 -translate-y-[2px] border-primary shadow-[inset_0_0_0_1px_#ff692e,6px_6px_0_0_rgb(0_0_0/.4)] motion-reduce:translate-y-0'
                : 'border-[#5a3a2a]/55 shadow-[3px_3px_0_0_rgb(0_0_0/.24)] hover:-translate-y-[2px] hover:border-[#5a3a2a] hover:shadow-[5px_5px_0_0_rgb(0_0_0/.3)] motion-reduce:hover:translate-y-0'
            }`}
          >
            <PixelCorners className={selected ? 'text-primary' : 'text-[#5a3a2a]/30 group-hover:text-[#5a3a2a]/60'} />
            <span
              className={`absolute left-[9px] top-1/2 hidden -translate-y-1/2 border-[1.5px] px-[0.35em] font-mono text-[0.7rem] font-bold leading-[1.45] transition-colors duration-200 split:left-[calc(14*var(--px))] split:block split:text-[calc(12.5*var(--px))] ${
                selected ? 'border-primary bg-primary text-white' : 'border-[#5a3a2a]/45 text-[#5a3a2a]/75'
              }`}
              aria-hidden
            >
              {c.number}
            </span>
            <span className="sr-only">
              {c.number} — {c.name}
            </span>
            <img
              src={c.logo.src}
              alt=""
              width={c.logo.width}
              height={c.logo.height}
              className="w-auto max-w-[78%] object-contain transition-[height] duration-200 motion-reduce:transition-none"
              style={{ height: `calc(${c.logo.tabHeight} * var(--tab-u) * ${compact ? 0.78 : 1})` }}
            />
            {!c.logo.wordmark && (
              <span className={`whitespace-nowrap font-display text-[0.95rem] font-bold tracking-[-0.02em] text-ink ${compact ? 'split:text-[calc(19*var(--px))]' : 'split:text-[calc(24*var(--px))]'}`} aria-hidden>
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
