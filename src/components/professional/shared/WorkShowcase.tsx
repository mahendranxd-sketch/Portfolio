import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useReveal } from '../../../hooks/useReveal'
import ProjectCategories from './ProjectCategories'
import ProjectGrid from './ProjectGrid'
import { Bar, GUTTER, Heading } from './ui'
import type { Company } from '../companies'

/** Re-keyed per category so its cards fade up on every switch. */
function CustomBody({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  useReveal(root, '[data-reveal-card]')
  return <div ref={root}>{children}</div>
}

/**
 * C. Selected work — category navigation filtering the company's project gallery in place.
 * `bodies` lets a company swap in its own layout per category (Kissflow); others use ProjectGrid.
 */
export default function WorkShowcase({ company, bodies }: { company: Company; bodies?: Record<string, () => ReactNode> }) {
  const work = company.work!
  const [active, setActive] = useState(work.categories[0].id)
  // Switching category swaps content of a different height; hold the tab row where the reader
  // left it on screen, so the page never jumps to the middle of the section or the top.
  const tabs = useRef<HTMLDivElement>(null)
  const anchor = useRef<number | null>(null)
  const select = (id: string) => {
    anchor.current = tabs.current?.getBoundingClientRect().top ?? null
    setActive(id)
  }
  useLayoutEffect(() => {
    if (anchor.current === null || !tabs.current) return
    const drift = tabs.current.getBoundingClientRect().top - anchor.current
    anchor.current = null
    if (Math.abs(drift) > 1) window.scrollBy({ top: drift, behavior: 'instant' as ScrollBehavior })
  }, [active])
  const category = work.categories.find((c) => c.id === active)!

  return (
    <section aria-labelledby={`${company.id}-work`} className={`${GUTTER} border-t border-cream/12 py-9 split:py-[calc(52*var(--px))]`}>
      <Heading id={`${company.id}-work`}>{`${work.heading}.`}</Heading>
      <Bar />
      <div ref={tabs} className="mt-6 split:mt-[calc(30*var(--px))]" data-reveal>
        <ProjectCategories scope={company.id} label={`${company.name} work categories`} categories={work.categories} active={active} onSelect={select} />
      </div>
      {bodies?.[active] ? (
        <div key={active} id={`cat-panel-${company.id}`} role="tabpanel" aria-labelledby={`cat-${company.id}-${active}`}>
          <CustomBody>{bodies[active]()}</CustomBody>
        </div>
      ) : (
        <ProjectGrid key={active} scope={company.id} work={work} category={category} />
      )}
    </section>
  )
}
