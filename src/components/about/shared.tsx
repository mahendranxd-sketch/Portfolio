import type { ReactNode } from 'react'

/** Hairline between chapters, with small orange ticks at both ends. */
export const Divider = () => (
  <div className="relative mx-auto h-px max-w-[1240px] bg-gradient-to-r from-cream/5 via-cream/15 to-cream/5" aria-hidden>
    <span className="absolute -top-[3px] left-0 size-[7px] rounded-full bg-primary/80" />
    <span className="absolute -top-[3px] right-0 size-[7px] rounded-full bg-primary/80" />
  </div>
)

/** Chapter header: index + kicker, two-line heading on the left, a short paragraph on the right. */
export function SectionHead({ id, index, kicker, title, children }: { id: string; index: string; kicker: string; title: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-[1240px] gap-6 pt-16 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-12 lg:pt-24">
      <div>
        <p data-reveal className="font-mono text-[0.78rem] uppercase tracking-[0.2em] text-primary">
          {index} — {kicker}
        </p>
        <h2 id={id} data-reveal-split className="mt-4 max-w-[14ch] font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.04] tracking-[-0.03em] text-cream">
          {title}
        </h2>
      </div>
      <p data-reveal className="self-end text-[1rem] leading-[1.7] text-cream/70 md:border-l md:border-cream/15 md:pl-10 lg:text-[1.08rem]">
        {children}
      </p>
    </div>
  )
}
