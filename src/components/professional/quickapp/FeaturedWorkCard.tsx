import HoverCorners from '../../ui/HoverCorners'
import { Bar, FrameBar, Heading } from '../shared/ui'
import type { Company } from '../companies'

/** "Featured work." — compact TrackPilots.ai teaser beside the role rows; jumps to the full case study below. */
export default function FeaturedWorkCard({ company, target }: { company: Company; target: string }) {
  const cs = company.caseStudy!
  // In-page jump (not a #link: the hash is reserved for the active company).
  const jump = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(target)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <div>
      <Heading>Featured work.</Heading>
      <Bar />
      <button
        type="button"
        onClick={jump}
        data-reveal
        className="group relative mt-6 block w-full rounded-[4px] border-2 border-[#e8cfa8]/60 bg-[#1b100c] text-left shadow-[4px_4px_0_0_rgb(0_0_0/.45)] transition-[translate,border-color] duration-300 ease-out hover:-translate-y-[2px] hover:border-[#e8cfa8]/90 motion-reduce:transition-none motion-reduce:hover:translate-y-0 split:mt-[calc(26*var(--px))]"
        aria-label={`Read the ${cs.name} case study`}
      >
        <HoverCorners className="inset-[-2px]" />
        <FrameBar />
        <div className="aspect-[2/1] overflow-hidden bg-black">
          <img src={cs.cover.src} alt="" width={cs.cover.w} height={cs.cover.h} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />
        </div>
        <div className="flex items-center justify-between gap-3 border-t-2 border-[#e8cfa8]/70 px-3 py-3 split:px-[calc(16*var(--px))] split:py-[calc(14*var(--px))]">
          <div>
            <p className="font-display text-[1.2rem] font-bold leading-[1.1] tracking-[-0.02em] text-cream split:text-[calc(22*var(--px))]">{cs.name}</p>
            <p className="mt-1 text-[0.82rem] text-cream/70 split:text-[calc(13.5*var(--px))]">
              UX case study · research to launch
            </p>
          </div>
          <span className="inline-grid size-8 shrink-0 place-items-center rounded-[3px] border-2 border-primary text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-[#1b100c] split:size-[calc(34*var(--px))]" aria-hidden>
            <span className="transition-[translate] duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none">↓</span>
          </span>
        </div>
      </button>
    </div>
  )
}
