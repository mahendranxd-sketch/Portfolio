import type { CSSProperties } from 'react'
import type { Collection } from '../data/collections'
import ExperimentalProjectCard from './ExperimentalProjectCard'

/**
 * A slow, endless ticker of project cards. Two identical runs slide left by exactly one run
 * (CSS `ticker` keyframes in index.css), so the loop is seamless. Hovering or focusing anything
 * inside pauses it and the usual card hover takes over; the second run is aria-hidden and out
 * of the tab order. Reduced motion: no movement — a still row you can scroll sideways.
 */
export default function ProjectTicker({ collection }: { collection: Collection }) {
  const run = (copy: boolean) => (
    <ul className="ticker-run flex shrink-0 items-stretch gap-5 pr-5" aria-hidden={copy || undefined} {...(copy ? { 'data-copy': '' } : {})}>
      {collection.projects.map((p, i) => (
        <li key={p.id} className="flex">
          <ExperimentalProjectCard project={p} category={collection.title} index={i} tabbable={!copy} />
        </li>
      ))}
    </ul>
  )
  return (
    <div className="ticker relative -mx-5 sm:-mx-8 lg:-mx-[5vw]" data-reveal>
      <div className="ticker-viewport overflow-hidden px-5 py-3 [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)] sm:px-8 lg:px-[5vw]">
        <div className="ticker-track flex w-max" style={{ '--ticker-duration': `${collection.projects.length * 12}s` } as CSSProperties}>
          {run(false)}
          {run(true)}
        </div>
      </div>
      <p className="mt-2 px-5 font-mono text-[0.66rem] uppercase tracking-[0.12em] text-cream/40 sm:px-8 lg:px-[5vw]">Hover to pause · click a card to preview it live</p>
    </div>
  )
}
