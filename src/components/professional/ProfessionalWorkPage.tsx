import { Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import LatticeLoader from '../ui/LatticeLoader'
import HeroNav from '../hero/HeroNav'
import Stars from '../ui/Stars'
import PathSwitchCard, { usePathArrival } from '../ui/PathSwitch'
import CompanySelector from './shared/CompanySelector'
import StudioBackdrop from './StudioBackdrop'
import StudioCharacters from './StudioCharacters'
import { COMPANIES, COMPANY_IDS, type CompanyId } from './companies'
import { SECTIONS } from './sections'

const FolderIcon = () => (
  <svg viewBox="0 0 26 22" className="h-[1.15em] w-auto" aria-hidden>
    <path d="M1 3a2 2 0 0 1 2-2h6l3 3h11a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2Z" fill="#c8501c" />
    <path d="M1 8a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2Z" fill="#ff8a4c" />
  </svg>
)

/**
 * One "reference pixel" of the approved Professional Work mock (drawn 1122px wide), so split
 * layouts keep its composition at any width; capped so 1920+ screens don't over-scale.
 */
const PAGE_SCALE = { '--px': 'clamp(0.86px, calc(100vw / 1122), 1.45px)' } as CSSProperties

const fromHash = (): CompanyId => {
  const id = window.location.hash.slice(1) as CompanyId
  return COMPANY_IDS.includes(id) ? id : 'rocketium'
}

/**
 * TASK 06 — Professional Work. Intro over the studio, a company selector (tabs), and the
 * active company's chapter swapped in place below. The hash (#rocketium, #kissflow,
 * #quickapp-studio) mirrors the selection so chapters can be linked directly.
 */
export default function ProfessionalWorkPage() {
  const [active, setActive] = useState<CompanyId>(fromHash)
  usePathArrival()

  useEffect(() => {
    document.title = 'Professional Work — Mahendran S'
    const onHash = () => setActive(fromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Company sections are separate chunks: once the page is idle, warm the other two so switching is instant.
  useEffect(() => {
    const warm = () => {
      import('./rocketium/RocketiumSection')
      import('./kissflow/KissflowSection')
      import('./quickapp/QuickAppSection')
    }
    // Safari has no requestIdleCallback; fall back to a short timeout there.
    if (!('requestIdleCallback' in window)) {
      const t = setTimeout(warm, 2500)
      return () => clearTimeout(t)
    }
    const id = requestIdleCallback(warm, { timeout: 4000 })
    return () => cancelIdleCallback(id)
  }, [])

  // The selector sticks to the top while the company content scrolls under it.
  const sentinel = useRef<HTMLDivElement>(null)
  const nav = useRef<HTMLElement>(null)
  // Spacing above the panel is padding, not margin: a margin would collapse into the sticky nav's compensation margin.
  const panel = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const select = useCallback(
    (id: CompanyId) => {
      setActive(id)
      history.replaceState(null, '', `#${id}`)
      // Switching while deep in a chapter: bring the new chapter's top under the selector.
      if (!stuck) return
      requestAnimationFrame(() => {
        if (!panel.current || !nav.current) return
        const top = panel.current.getBoundingClientRect().top + window.scrollY - nav.current.offsetHeight - 12
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' })
      })
    },
    [stuck],
  )

  const company = COMPANIES.find((c) => c.id === active)!
  const Section = SECTIONS[company.id]

  return (
    <div className="relative isolate min-h-svh overflow-x-clip bg-[#1b100c] text-cream" style={PAGE_SCALE}>
      <StudioBackdrop />
      <HeroNav active="Professional Work" page={{ home: '/' }} />

      <main className="mx-auto w-full max-w-[calc(1122*var(--px))] pb-16 split:pb-[calc(70*var(--px))]">
        {/* Intro: Mahi + cat on the left, editorial heading beside them */}
        <section aria-labelledby="pw-title" className="relative px-4 pt-8 split:min-h-[calc(290*var(--px))] split:pb-[calc(24*var(--px))] split:pl-[calc(250*var(--px))] split:pr-[calc(67*var(--px))] split:pt-[calc(28*var(--px))]">
          <p className="flex items-center gap-2.5 font-mono text-[0.8rem] uppercase tracking-[0.08em] text-cream/90 split:gap-[calc(12*var(--px))] split:text-[calc(14*var(--px))]">
            <FolderIcon /> Professional work
          </p>
          <h1 id="pw-title" className="mt-2 font-display text-[2.5rem] font-bold leading-[1.04] tracking-[-0.03em] split:mt-[calc(10*var(--px))] split:text-[calc(56*var(--px))]">
            Professional Work
          </h1>
          <span className="mt-2 block h-[5px] w-20 rounded-full bg-primary split:mt-[calc(8*var(--px))] split:h-[calc(6*var(--px))] split:w-[calc(105*var(--px))]" aria-hidden />
          <p className="mt-4 max-w-[30rem] text-[1rem] leading-[1.5] text-cream/90 split:mt-[calc(16*var(--px))] split:max-w-[calc(440*var(--px))] split:text-[calc(15.5*var(--px))]">
            Work I’ve contributed to across teams, products and campaigns — from product and visual design to creative systems and go-to-market design.
          </p>
          {/* Switch to the other work page: in flow on phones, top-right of the intro on split layouts. */}
          <PathSwitchCard
            href="/work/independent"
            kicker="Switch path"
            title="See my experimental works"
            label="Experimental Work"
            preview="/work/experimental/folio/thumb-640.webp"
            className="mt-6 split:absolute split:right-[calc(67*var(--px))] split:top-[calc(34*var(--px))] split:mt-0"
          />
          <StudioCharacters className="mt-4 w-[min(56vw,240px)] split:absolute split:bottom-[calc(4*var(--px))] split:left-[calc(12*var(--px))] split:mt-0 split:w-[calc(250*var(--px))]" />
        </section>

        <div ref={sentinel} aria-hidden />
        {/* Compact while stuck; the margin gives back the height it loses, so the page never jumps. */}
        <nav
          ref={nav}
          aria-label="Company selector"
          className={`sticky top-0 z-30 px-3 pt-3 split:px-[calc(67*var(--px))] split:pb-[calc(16*var(--px))] split:pt-[calc(12*var(--px))] ${stuck ? 'split:mb-[calc(22*var(--px))]' : ''}`}
        >
          <span
            className={`pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 bg-[#1b100c]/90 shadow-[0_12px_30px_-14px_rgb(0_0_0/.85)] backdrop-blur-md transition-opacity duration-200 motion-reduce:transition-none ${stuck ? 'opacity-100' : 'opacity-0'}`}
            aria-hidden
          />
          <CompanySelector active={active} onSelect={select} compact={stuck} />
        </nav>

        {/* Below the selector: deep space — black, faint stars, a hairline down each edge (`paper-theme` = the light version). */}
        <div className="pro-space relative isolate">
          <span className="pointer-events-none absolute -bottom-16 left-1/2 top-0 -z-10 w-screen -translate-x-1/2 overflow-hidden bg-black split:-bottom-[calc(70*var(--px))]" aria-hidden>
            <Stars count={170} />
            <span className="space-ruler absolute inset-y-0 left-6 hidden md:block lg:left-8" />
            <span className="space-ruler absolute inset-y-0 right-6 hidden md:block lg:right-8" />
          </span>
        <div ref={panel} className="px-2.5 pt-1 split:pt-[calc(8*var(--px))] split:px-[calc(35*var(--px))]">
          <Suspense fallback={<div className="grid min-h-[60vh] place-items-center"><LatticeLoader label={`Loading ${company.name}`} /></div>}>
            <Section key={company.id} company={company} />
          </Suspense>
        </div>

        <footer className="mt-10 pb-2 flex flex-wrap items-center justify-between gap-4 px-4 font-mono text-[0.85rem] text-cream/70 split:px-[calc(53*var(--px))]">
          <a href="/#choose" className="rounded-sm transition-colors hover:text-primary">
            ← Back to workstation
          </a>
          <a href="/work/independent" className="rounded-sm transition-colors hover:text-primary">
            Independent &amp; Experiments →
          </a>
        </footer>
        </div>
      </main>
    </div>
  )
}
