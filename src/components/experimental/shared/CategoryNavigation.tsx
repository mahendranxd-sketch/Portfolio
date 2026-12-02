import HoverCorners from '../../ui/HoverCorners'
import { COLLECTIONS, type CategoryIcon } from '../data/collections'
import { onInPageLink } from './navigate'

/** 12×12 pixel icons (crisp rects) — simple, meaningful, one colour. */
const ICONS: Record<CategoryIcon, [number, number, number, number][]> = {
  cursor: [[2, 1, 1, 9], [3, 2, 1, 7], [4, 3, 1, 6], [5, 4, 1, 4], [6, 5, 1, 3], [7, 6, 1, 2], [8, 7, 1, 1], [5, 8, 1, 2], [6, 9, 1, 2]],
  browser: [[1, 2, 10, 1], [1, 2, 1, 8], [10, 2, 1, 8], [1, 9, 10, 1], [1, 4, 10, 1], [2, 3, 1, 1], [4, 3, 1, 1], [3, 6, 4, 1], [3, 7, 3, 1]],
  nib: [[5, 1, 2, 1], [4, 2, 4, 1], [3, 3, 6, 2], [4, 5, 4, 2], [5, 7, 2, 2], [5, 9, 2, 2], [5, 4, 2, 1]],
  megaphone: [[1, 5, 2, 3], [3, 4, 2, 5], [5, 3, 2, 7], [7, 2, 2, 9], [9, 4, 1, 1], [10, 5, 1, 1], [9, 7, 1, 1], [10, 8, 1, 1], [3, 9, 2, 2]],
  cube: [[5, 1, 2, 1], [3, 2, 2, 1], [7, 2, 2, 1], [1, 3, 2, 1], [9, 3, 2, 1], [1, 4, 1, 5], [10, 4, 1, 5], [5, 4, 2, 7], [3, 4, 2, 1], [7, 4, 2, 1], [2, 9, 3, 1], [7, 9, 3, 1]],
  play: [[2, 1, 2, 10], [4, 2, 2, 8], [6, 3, 2, 6], [8, 4, 2, 4], [10, 5, 1, 2]],
}

function PixelIcon({ name }: { name: CategoryIcon }) {
  return (
    <svg viewBox="0 0 12 12" shapeRendering="crispEdges" fill="currentColor" className="size-7" aria-hidden>
      {ICONS[name].map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} />
      ))}
    </svg>
  )
}

/** Six category cards — each jumps to its collection on this page (no route change). */
export default function CategoryNavigation() {
  return (
    <nav aria-label="Experimental work categories">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6 xl:gap-4">
        {COLLECTIONS.map((c) => (
          <li key={c.id} data-reveal>
            <a
              href={`#${c.id}`}
              onClick={onInPageLink}
              className="group relative flex h-full min-h-[9.5rem] flex-col rounded-[6px] border border-[#5a3a2a] bg-[#1d1418] p-4 text-cream transition-[translate,border-color,background-color] duration-300 ease-out hover:-translate-y-[2px] hover:border-cream/30 hover:bg-[#221720] focus-visible:border-cream/30 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <HoverCorners />
              <span className="flex items-start justify-between">
                <span className="text-primary">
                  <PixelIcon name={c.icon} />
                </span>
                <span className="font-mono text-[0.72rem] font-semibold text-cream/45">{c.number}</span>
              </span>
              <span className="mt-auto pt-6 font-display text-[1.02rem] font-semibold leading-[1.2] tracking-[-0.01em]">{c.title}</span>
              <span className="mt-2 flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-cream/50 transition-colors group-hover:text-primary">
                View collection
                <span className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden>
                  →
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
