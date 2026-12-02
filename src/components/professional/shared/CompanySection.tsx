import { useLayoutEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { useReveal } from '../../../hooks/useReveal'
import ContributionLayout from './ContributionLayout'
import MetricCounter from './MetricCounter'
import PixelEnvironment from './PixelEnvironment'
import { PANEL_ID, tabId } from './CompanySelector'
import { Bar, ChapterLabel, Copy, GUTTER, Heading, PanelCorners } from './ui'
import type { PixelScene } from './pixelKit'
import type { Company } from '../companies'

/**
 * The shared company chapter (tabpanel) in the Pixel Editorial system — one dark panel:
 *   A. heading over the company's pixel environment, then the impact strip
 *   B. role & contribution (with an optional vignette / aside)
 *   C. `children` — selected work or a featured case study.
 * Re-mounted per company: it eases in on switch and its blocks reveal as they scroll in.
 */
export default function CompanySection({
  company,
  scene,
  vignette,
  aside,
  children,
}: {
  company: Company
  scene: PixelScene
  vignette?: PixelScene
  aside?: ReactNode
  children?: ReactNode
}) {
  const root = useRef<HTMLDivElement>(null)
  useReveal(root)

  // Company-switch transition.
  useLayoutEffect(() => {
    if (!root.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tween = gsap.fromTo(root.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', clearProps: 'opacity,transform' })
    return () => {
      tween.kill()
    }
  }, [])

  return (
    <div
      ref={root}
      id={PANEL_ID}
      role="tabpanel"
      aria-labelledby={tabId(company.id)}
      tabIndex={-1}
      className="relative rounded-[6px] border border-cream/12 bg-[#140b08] text-cream shadow-[0_40px_80px_-40px_rgb(0_0_0/.9)] split:rounded-[calc(8*var(--px))]"
    >
      <PanelCorners />
      <header className="relative overflow-hidden rounded-t-[inherit]">
        <div className={`${GUTTER} relative z-10 pt-7 split:absolute split:left-0 split:top-0 split:max-w-[calc(640*var(--px))] split:pt-[calc(44*var(--px))]`}>
          <div data-reveal>
            <ChapterLabel company={company} />
          </div>
          <div className="mt-3 split:mt-[calc(16*var(--px))]">
            <Heading as="h2" size="hero">
              {company.impact.heading}
            </Heading>
          </div>
          <Bar />
          <p className="mt-5 text-[1rem] leading-[1.55] text-cream/80 split:mt-[calc(20*var(--px))] split:max-w-[calc(370*var(--px))] split:text-[calc(16*var(--px))]" data-reveal>
            <Copy text={company.impact.description} />
          </p>
        </div>
        <PixelEnvironment scene={scene} crop={0.6} className="mt-6 split:mt-0" />
      </header>

      {company.impact.metrics.length > 0 && <MetricCounter company={company} />}
      <ContributionLayout company={company} vignette={vignette} aside={aside} />
      {children}
    </div>
  )
}
