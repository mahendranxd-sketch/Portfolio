import { useState } from 'react'
import ProjectCategories from './ProjectCategories'
import ProjectGrid from './ProjectGrid'
import { Bar, GUTTER, Heading } from './ui'
import type { Company } from '../companies'

/** C. Selected work — category navigation filtering the company's project gallery in place. */
export default function WorkShowcase({ company }: { company: Company }) {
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
      <ProjectGrid key={active} scope={company.id} work={work} category={category} />
    </section>
  )
}
