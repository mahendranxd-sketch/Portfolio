import { useRef, useState, type ReactNode } from 'react'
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
  const category = work.categories.find((c) => c.id === active)!

  return (
    <section aria-labelledby={`${company.id}-work`} className={`${GUTTER} border-t border-cream/12 py-9 split:py-[calc(52*var(--px))]`}>
      <Heading id={`${company.id}-work`}>{`${work.heading}.`}</Heading>
      <Bar />
      <div className="mt-6 split:mt-[calc(30*var(--px))]" data-reveal>
        <ProjectCategories scope={company.id} label={`${company.name} work categories`} categories={work.categories} active={active} onSelect={setActive} />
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
