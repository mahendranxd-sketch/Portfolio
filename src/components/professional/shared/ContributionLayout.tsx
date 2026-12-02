import type { ReactNode } from 'react'
import PixelEnvironment from './PixelEnvironment'
import { Bar, Copy, GUTTER, Heading } from './ui'
import type { PixelScene } from './pixelKit'
import type { Company } from '../companies'

/**
 * B. My role & contribution — asymmetric editorial layout: heading, intro and a small pixel
 * vignette on the left; ROLE / KEY CONTRIBUTIONS / COLLABORATION / APPROACH rows on the right.
 * An optional `aside` (QuickApp's featured-work card) takes a third column on wide screens; the
 * rows then stack label over value to fit.
 */
export default function ContributionLayout({ company, vignette, aside }: { company: Company; vignette?: PixelScene; aside?: ReactNode }) {
  const { role } = company
  return (
    <section
      aria-labelledby={`${company.id}-role`}
      className={`${GUTTER} grid gap-8 py-9 split:gap-[calc(40*var(--px))] split:py-[calc(52*var(--px))] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] ${aside ? 'xl:grid-cols-[minmax(0,0.78fr)_minmax(0,1fr)_minmax(0,0.85fr)]' : ''}`}
    >
      <div className="flex flex-col">
        <Heading id={`${company.id}-role`}>{`${role.heading}.`}</Heading>
        <Bar />
        <p className="mt-5 max-w-[30rem] text-[1rem] leading-[1.6] text-cream/80 split:mt-[calc(24*var(--px))] split:text-[calc(17*var(--px))]" data-reveal>
          <Copy text={role.summary} />
        </p>
        {vignette && <PixelEnvironment scene={vignette} className="mt-6 w-full max-w-[22rem] split:mt-auto split:max-w-[calc(330*var(--px))] split:pt-[calc(28*var(--px))]" />}
      </div>

      <dl className="self-start lg:border-l lg:border-cream/12 lg:pl-[calc(40*var(--px))]">
        {role.rows.map((r) => (
          <div
            key={r.label}
            data-reveal
            className={`grid gap-1 border-b border-dotted border-cream/25 py-4 split:py-[calc(20*var(--px))] first:pt-0 ${
              aside ? 'split:gap-[calc(8*var(--px))]' : 'sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)] sm:gap-4'
            }`}
          >
            <dt className="font-mono text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-cream split:text-[calc(14*var(--px))]">
              {r.label} <span className="text-primary">/</span>
            </dt>
            <dd className="text-[0.95rem] leading-[1.45] text-cream/80 split:text-[calc(16*var(--px))]">
              <Copy text={r.value} />
            </dd>
          </div>
        ))}
      </dl>

      {aside && <div className="lg:col-span-2 xl:col-span-1 xl:border-l xl:border-cream/12 xl:pl-[calc(40*var(--px))]">{aside}</div>}
    </section>
  )
}
