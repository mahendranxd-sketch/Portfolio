import { WORK_PATHS } from './paths'
import PathCard from './PathCard'

/**
 * Stacked (mobile / portrait) layout: 3D-anchored cards would be ~150px wide, so the paths
 * take over the copy area once Mahi reaches the desk edge (animated by useEscapeScroll). Top-aligned
 * under the nav: they are taller than the copy area, so centring them pushed them up under it.
 */
export default function StackedPathCards() {
  return (
    <div
      data-journey="cards-stacked"
      className="invisible absolute inset-x-0 top-0 z-10 flex flex-col gap-3 px-5 pt-2 opacity-0 split:hidden"
      role="group"
      aria-label="Choose a path"
    >
      <p className="font-mono text-[0.8rem] uppercase tracking-[0.08em] text-cream/70">&gt; Choose your journey</p>
      {WORK_PATHS.map((path, i) => (
        <PathCard key={path.id} path={path} index={i} size="compact" />
      ))}
    </div>
  )
}
