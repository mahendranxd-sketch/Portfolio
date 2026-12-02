import { useRef } from 'react'
import { useReveal } from '../../../hooks/useReveal'
import ProjectCard from './ProjectCard'
import { categoryPanelId, categoryTabId } from './ProjectCategories'
import type { Work, WorkCategory } from '../companies'

/** Placeholder cards per empty category — same structure as a real project card. */
const PLACEHOLDER_COUNT = 3

/** The active category's projects (tabpanel). Re-keyed per category, so its cards fade up on every switch. */
export default function ProjectGrid({ scope, work, category }: { scope: string; work: Work; category: WorkCategory }) {
  const grid = useRef<HTMLDivElement>(null)
  useReveal(grid, '[data-reveal-card]')
  const ratio = category.ratio ?? work.ratio
  const count = category.projects.length || (category.placeholders ?? PLACEHOLDER_COUNT)

  return (
    <div
      ref={grid}
      id={categoryPanelId(scope)}
      role="tabpanel"
      aria-labelledby={categoryTabId(scope, category.id)}
      className="mt-7 grid gap-x-5 gap-y-9 sm:grid-cols-2 split:mt-[calc(32*var(--px))] split:gap-x-[calc(28*var(--px))] split:gap-y-[calc(44*var(--px))] lg:grid-cols-3"
    >
      {Array.from({ length: count }, (_, i) => (
        <ProjectCard key={category.projects[i]?.title ?? i} project={category.projects[i]} category={category} ratio={ratio} index={i} />
      ))}
    </div>
  )
}
