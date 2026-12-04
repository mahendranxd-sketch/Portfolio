import { useEffect, useRef } from 'react'
import { useReveal } from '../../hooks/useReveal'
import CategoryNavigation from './shared/CategoryNavigation'
import ExperimentalGallery from './shared/ExperimentalGallery'
import ExperimentalHero from './shared/ExperimentalHero'
import Stars from '../ui/Stars'
import { usePathArrival } from '../ui/PathSwitch'

/** A single hairline down each edge — the grid's outer rails. */
const Ruler = ({ side }: { side: 'left' | 'right' }) => (
  <span
    className={`space-ruler pointer-events-none absolute inset-y-0 hidden md:block ${side === 'left' ? 'left-6 lg:left-8' : 'right-6 lg:right-8'}`}
    aria-hidden
  />
)

/**
 * Experimental Work — the dreamworld beyond the studio. Hero (copy, featured carousel, Mahi and
 * the cat in a Three.js world), four category cards, then the four collections. All content
 * lives in ./data; categories jump to their collection on this page.
 */
export default function ExperimentalWorkPage() {
  const main = useRef<HTMLElement>(null)
  useReveal(main)
  usePathArrival()

  useEffect(() => {
    document.title = 'Experimental Work — Mahendran S'
  }, [])

  return (
    <div className="relative isolate min-h-svh overflow-x-clip bg-[#171015] text-cream">
      <ExperimentalHero />

      {/* Below the dreamworld: deep space — pure black, faint stars, ruler edges, white accents. */}
      <div className="space-theme relative bg-black">
        <Stars count={160} />
        <Ruler side="left" />
        <Ruler side="right" />
      <main ref={main} className="relative mx-auto w-full max-w-[1440px] px-5 pb-20 sm:px-10 lg:px-[6vw]">
        <section aria-labelledby="xw-categories" className="pt-10 lg:pt-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <h2 id="xw-categories" data-reveal-split className="font-display text-[clamp(1.8rem,3vw,2.6rem)] font-bold leading-[1.05] tracking-[-0.03em]">
              Explore by category<span className="text-white">.</span>
            </h2>
            <p className="max-w-[24rem] text-[0.95rem] text-cream/65" data-reveal>
              Four collections of self-initiated work — pick one to jump straight to it.
            </p>
          </div>
          <CategoryNavigation />
        </section>

        <section aria-label="Collections" className="pt-20 lg:pt-28">
          <ExperimentalGallery />
        </section>

        <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-cream/10 pt-6 font-mono text-[0.85rem] text-cream/70">
          <a href="/#choose" className="hit-area rounded-sm transition-colors hover:text-white">
            ← Back to workstation
          </a>
          <a href="/work/professional" className="hit-area rounded-sm transition-colors hover:text-white">
            Professional Work →
          </a>
        </footer>
      </main>
      </div>
    </div>
  )
}
