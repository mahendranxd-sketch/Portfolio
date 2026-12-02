import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { WorkCategory } from '../companies'

export const categoryTabId = (scope: string, id: string) => `cat-${scope}-${id}`
export const categoryPanelId = (scope: string) => `cat-panel-${scope}`

/**
 * Minimal category navigation: text labels with an orange block that slides behind the active
 * one. ARIA tabs (←/→/Home/End). Wraps on wide layouts; scrolls horizontally on narrow screens,
 * keeping the active tab in view.
 */
export default function ProjectCategories({
  scope,
  label,
  categories,
  active,
  onSelect,
}: {
  scope: string
  label: string
  categories: WorkCategory[]
  active: string
  onSelect: (id: string) => void
}) {
  const list = useRef<HTMLDivElement>(null)
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number } | null>(null)

  useLayoutEffect(() => {
    const box = list.current
    const el = refs.current[categories.findIndex((c) => c.id === active)]
    if (!box || !el) return
    const measure = () => setPill({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight })
    measure()
    if (box.scrollWidth > box.clientWidth) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' })
    }
    // Labels re-measure once fonts load / the layout scales.
    const ro = new ResizeObserver(measure)
    ro.observe(box)
    return () => ro.disconnect()
  }, [active, categories])

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const n = categories.length
    const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    refs.current[next]?.focus()
    onSelect(categories[next].id)
  }

  return (
    <div ref={list} role="tablist" aria-label={label} className="relative -mx-5 flex gap-1 overflow-x-auto px-5 py-1 [scrollbar-width:none] split:mx-0 split:flex-wrap split:gap-[calc(8*var(--px))] split:overflow-visible split:px-0">
      {pill && (
        <span
          className="pointer-events-none absolute left-0 top-0 rounded-[3px] bg-primary shadow-[3px_3px_0_0_rgb(0_0_0/.45)] transition-[translate,width,height] duration-300 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none"
          style={{ translate: `${pill.x}px ${pill.y}px`, width: pill.w, height: pill.h }}
          aria-hidden
        />
      )}
      {categories.map((c, i) => {
        const selected = c.id === active
        return (
          <button
            key={c.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            id={categoryTabId(scope, c.id)}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={categoryPanelId(scope)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onSelect(c.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`relative shrink-0 whitespace-nowrap rounded-[3px] px-3.5 py-2 font-display text-[0.95rem] font-semibold tracking-[-0.01em] transition-colors duration-200 motion-reduce:transition-none split:px-[calc(18*var(--px))] split:py-[calc(9*var(--px))] split:text-[calc(16.5*var(--px))] ${
              selected ? 'text-[#1b100c]' : 'text-cream/75 hover:text-cream'
            }`}
          >
            {c.label}
            {c.projects.length > 0 && <span className="ml-1.5 align-top font-mono text-[0.68em] opacity-70">{String(c.projects.length).padStart(2, '0')}</span>}
          </button>
        )
      })}
    </div>
  )
}
