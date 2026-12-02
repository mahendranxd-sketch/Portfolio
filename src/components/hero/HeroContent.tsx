import { AvailabilityBadge } from './HeroNav'
import { AiIcon, ArrowUpRight, CampaignIcon, ChevronRight, MouseIcon, ProductIcon, WebIcon } from './icons'

const SERVICES = [
  { label: 'Product Design', Icon: ProductIcon },
  { label: 'Campaigns', Icon: CampaignIcon },
  { label: 'Web & Framer', Icon: WebIcon },
  { label: 'AI Workflows', Icon: AiIcon },
] as const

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

      <p className="mt-3 max-w-[30rem] text-[0.97rem] leading-[1.5] text-cream/85 md:mt-5 md:text-[1.15rem] split:max-xl:max-w-[min(30rem,40vw)] xl:mt-[2.8vh] xl:max-w-[28rem] xl:text-[clamp(1.1rem,1.08vw,1.4rem)] 2xl:max-w-[31rem]">
        Designing products, campaigns, web experiences and creative systems that create{' '}
        <span className="text-primary">real impact.</span>
      </p>

      <ul className="mt-4 flex flex-wrap gap-2 md:mt-7 md:gap-3 split:max-2xl:max-w-[25rem] xl:mt-[4.4vh]" aria-label="Services">
        {SERVICES.map(({ label, Icon }) => (
          <li
            key={label}
            className="inline-flex items-center gap-2 rounded-full border border-cream/45 bg-ink/20 px-3.5 py-[0.4rem] text-[0.86rem] text-cream/95 backdrop-blur-[2px] md:px-5 md:py-[0.6rem] md:text-[1.02rem]"
          >
            <Icon aria-hidden />
            {label}
          </li>
        ))}
      </ul>

      <a
        href="#work"
        className="group mt-5 inline-flex items-center gap-3 rounded-[0.9rem] bg-cream px-6 py-3 font-display text-[1.05rem] font-semibold text-ink shadow-[5px_5px_0_0_var(--color-primary)] transition-[transform,box-shadow] duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_0_var(--color-primary)] md:mt-8 md:px-7 md:py-[1.05rem] md:text-[1.25rem] xl:mt-[5vh]"
      >
        Explore my work
        <ArrowUpRight className="text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" width={22} height={22} strokeWidth={2} aria-hidden />
      </a>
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
