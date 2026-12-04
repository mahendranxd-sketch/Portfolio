import { AvailabilityBadge } from './HeroNav'
import ExploreButton from './ExploreButton'
import { ChevronRight, MouseIcon } from './icons'

export default function HeroContent() {
  return (
    <div className="relative z-10 px-5 pb-5 pt-5 md:px-[6vw] md:pb-10 md:pt-[5vh] split:max-w-[58vw] split:pb-0 xl:max-w-[46vw] xl:pt-[8.6vh]">
      <div className="flex flex-wrap items-center gap-2.5">
        <p className="inline-flex items-center gap-2 rounded-full border border-cream/55 px-4 py-[0.4rem] font-mono text-[0.95rem] text-cream md:text-[1.15rem]">
          <ChevronRight width={16} height={16} strokeWidth={2} aria-hidden />
          Mahendran S
        </p>
        {/* The nav badge is hidden on phones; keep availability visible there. */}
        <AvailabilityBadge className="inline-flex px-3.5 py-[0.4rem] text-[0.85rem] md:hidden" />
      </div>

      <h1 className="mt-4 font-display text-[clamp(1.85rem,7.9vw,2.6rem)] font-semibold leading-[1.04] tracking-[-0.025em] text-cream [text-shadow:0_2px_24px_rgb(20_10_20/.35)] md:mt-6 md:text-[clamp(2.75rem,6.6vw,3.9rem)] split:max-xl:text-[clamp(2.1rem,4vw,3.4rem)] xl:mt-[1.4rem] xl:text-[clamp(3rem,3.75vw,5rem)]">
        Visual Designer &amp;
        <br />
        Creative Technologist
        <span className="caret font-mono font-bold text-primary" aria-hidden>
          _
        </span>
      </h1>

      <ExploreButton href="#work" className="mt-5 md:mt-8 xl:mt-[5vh]" />
    </div>
  )
}

/** Bottom-left of the hero footer on side-by-side layouts; fades as the journey starts. */
export function ScrollCue() {
  return (
    <div className="hidden items-center gap-4 split:flex" data-journey="cue" aria-hidden>
      <MouseIcon className="text-cream/85" />
      <div>
        <p className="font-mono text-[0.85rem] uppercase tracking-[0.06em] text-cream/90">Scroll to explore</p>
        <div className="mt-3 h-px w-[17rem] bg-cream/25">
          <div className="scroll-cue-bar h-px w-14 bg-primary" />
        </div>
      </div>
    </div>
  )
}
