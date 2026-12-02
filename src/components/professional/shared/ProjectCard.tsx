import HoverCorners from '../../ui/HoverCorners'
import PreviewGlyph from './PreviewGlyph'
import { FrameBar, VisualPlaceholder } from './ui'
import type { Project, WorkCategory } from '../companies'

const FIELDS: [keyof Project, string][] = [
  ['objective', 'Objective'],
  ['goal', 'Goal'],
  ['impact', 'Impact'],
]

/**
 * One project: a retro window frame holding the preview (the visual focus), then category,
 * title and objective / goal / impact. `project` undefined → a clearly marked placeholder
 * with the same structure.
 */
export default function ProjectCard({ project, category, ratio, index }: { project?: Project; category: WorkCategory; ratio: string; index: number }) {
  const number = String(index + 1).padStart(2, '0')
  return (
    <article data-reveal-card data-placeholder={project ? undefined : 'project'} className="group flex flex-col">
      <div className="relative transition-[translate] duration-300 ease-out group-hover:-translate-y-[2px] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
        <div className="overflow-hidden rounded-[4px] border-2 border-[#e8cfa8]/60 bg-[#1b100c] shadow-[4px_4px_0_0_rgb(0_0_0/.45)] transition-[border-color] duration-300 group-hover:border-[#e8cfa8]/90">
          <FrameBar />
          <div className="relative" style={{ aspectRatio: ratio }}>
            {project?.thumbnail ? (
              <img src={project.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none" />
            ) : (
              <VisualPlaceholder label={`Placeholder · ${number}`} className="h-full w-full">
                <PreviewGlyph kind={category.kind} className="absolute inset-0 m-auto h-[62%] w-[62%] transition-transform duration-300 ease-out group-hover:-translate-y-[2px] motion-reduce:transition-none" />
              </VisualPlaceholder>
            )}
          </div>
        </div>
        <HoverCorners className="inset-[-2px]" />
      </div>
      <div className="mt-4 split:mt-[calc(18*var(--px))]">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-primary split:text-[calc(12*var(--px))]">{category.label}</p>
        <h4 className="mt-1.5 font-display text-[1.1rem] font-bold leading-[1.2] tracking-[-0.01em] split:mt-[calc(6*var(--px))] split:text-[calc(20*var(--px))]">
          {project ? project.title : <span className="text-cream/50">Project title</span>}
        </h4>
        <dl className="mt-3 space-y-1.5 text-[0.86rem] leading-[1.4] split:mt-[calc(12*var(--px))] split:space-y-[calc(6*var(--px))] split:text-[calc(14.5*var(--px))]">
          {FIELDS.map(([key, label]) => (
            <div key={key} className="grid grid-cols-[6.2em_1fr] gap-2">
              <dt className="font-mono text-[0.85em] uppercase tracking-[0.06em] text-cream/55">{label}</dt>
              <dd className="text-cream/80">{project?.[key] || <span className="font-mono text-[0.85em] text-cream/35">To be added</span>}</dd>
            </div>
          ))}
        </dl>
        {project?.caseStudyHref && (
          <a href={project.caseStudyHref} className="mt-3 inline-block font-display font-semibold text-primary hover:underline">
            View case study →
          </a>
        )}
      </div>
    </article>
  )
}
