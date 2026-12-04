import { useEffect, useId, useRef, useState } from 'react'
import { ArrowUpRight, CloseIcon, MenuIcon } from './icons'

/** The two work pages, and About Me. */
export const NAV_LINKS = [
  { label: 'Professional Work', href: '/work/professional' },
  { label: 'Independent Work', href: '/work/independent' },
  { label: 'About Me', href: '/about' },
] as const

export function AvailabilityBadge({ className = '' }: { className?: string }) {
  return (
    <span className={`items-center gap-2.5 whitespace-nowrap rounded-full border border-cream/45 font-medium text-cream ${className}`}>
      <span className="status-dot size-[0.6rem] rounded-full bg-status" aria-hidden />
      Available for work
    </span>
  )
}

interface NavProps {
  /** Highlights the current page's link (e.g. 'Professional Work' on that page). */
  active?: (typeof NAV_LINKS)[number]['label']
  /** Off the homepage the logo points back into the homepage ("Let’s talk" always opens LinkedIn). */
  page?: { home: string }
}

export default function HeroNav({ active, page }: NavProps = {}) {
  const current = (label: string) => (label === active ? ({ 'aria-current': 'page' } as const) : {})
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const toggle = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    panel.current?.querySelector<HTMLElement>('a')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node
      if (!panel.current?.contains(t) && !toggle.current?.contains(t)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    <header className="relative z-20 flex items-center justify-between gap-3 px-5 pt-5 md:px-[5.5vw] md:pt-[2.3rem]">
      <a href={page ? page.home : '#top'} className="whitespace-nowrap rounded-sm font-mono text-[1rem] font-bold tracking-[0.02em] text-cream min-[360px]:text-[1.15rem] md:text-[1.6rem]" aria-label="MAHIVERSEE — home">
        MAHIVERSEE
        <span className="ml-[2px] inline-block h-[0.14em] w-[0.7em] translate-y-[0.1em] bg-primary align-baseline" aria-hidden />
      </a>

      <nav aria-label="Primary" className="hidden xl:block">
        <ul className="flex items-center gap-[3.4vw] text-[1.03rem] font-medium text-cream/90">
          {NAV_LINKS.map(({ label, href }) => (
            <li key={label}>
              <a
                href={href}
                {...current(label)}
                className="relative rounded-sm px-1 py-1 transition-colors hover:text-primary aria-[current=page]:text-primary aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-1 aria-[current=page]:after:-bottom-[0.55rem] aria-[current=page]:after:h-[3px] aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-primary"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex shrink-0 items-center gap-2 md:gap-4 xl:gap-10">
        <AvailabilityBadge className="hidden px-5 py-[0.6rem] text-[1.05rem] md:inline-flex" />
        <a
          href="https://www.linkedin.com/in/mahendranuxd/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-cream px-3 py-2.5 text-[0.95rem] min-[360px]:px-4 font-medium text-ink shadow-[0_6px_24px_-8px_rgb(0_0_0/.6)] transition-transform hover:-translate-y-0.5 md:px-5 md:py-[0.65rem] md:text-[1.05rem]"
        >
          Let’s talk <ArrowUpRight width={17} height={17} />
          <span className="sr-only"> on LinkedIn (opens in a new tab)</span>
        </a>
        <button
          ref={toggle}
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-full border border-cream/45 text-cream xl:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      <div
        ref={panel}
        id={menuId}
        hidden={!open}
        className="absolute right-5 top-[calc(100%+0.75rem)] w-[min(18rem,calc(100vw-2.5rem))] rounded-2xl border border-cream/15 bg-[rgb(28_18_24/.94)] p-2 shadow-[0_20px_50px_-12px_rgb(0_0_0/.7)] backdrop-blur-md md:right-[5.5vw] xl:hidden"
      >
        <nav aria-label="Primary">
          <ul>
            {NAV_LINKS.map(({ label, href }) => (
              <li key={label}>
                <a href={href} {...current(label)} onClick={() => setOpen(false)} className="block rounded-xl aria-[current=page]:text-primary px-4 py-3 text-[1.05rem] font-medium text-cream hover:bg-cream/10">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
