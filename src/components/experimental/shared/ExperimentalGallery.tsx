import { COLLECTIONS } from '../data/collections'
import ExperimentalProjectCard from './ExperimentalProjectCard'
import MotionReel from './MotionReel'
import OrbitCarousel from './OrbitCarousel'

/**
 * The four collections, each an anchored section (#framer-projects …) with an editorial grid of
 * varied card sizes (wide / regular / tall, packed densely on a 12-column grid).
 */
export default function ExperimentalGallery() {
  return (
    <div className="space-y-20 lg:space-y-28">
      {COLLECTIONS.map((c) => {
        const placeholders = c.projects.every((p) => p.placeholder)
        const real = c.projects.filter((p) => !p.placeholder).length
        return (
          <section key={c.id} id={c.id} aria-labelledby={`${c.id}-title`} className="scroll-mt-6">
            <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 border-b border-cream/12 pb-5" data-reveal>
              <div>
                <p className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-cream/60">
                  <span className="text-primary">{c.number}</span> <span className="text-cream/30">/</span> Collection
                </p>
                <h3 id={`${c.id}-title`} className="mt-2 font-display text-[clamp(1.7rem,2.6vw,2.4rem)] font-bold leading-[1.05] tracking-[-0.03em]">
                  {c.title}
                  <span className="text-primary">.</span>
                </h3>
              </div>
              <div className="max-w-[26rem] text-right max-sm:text-left">
                <p className="text-[0.95rem] leading-[1.5] text-cream/70">{c.description}</p>
                <p className="mt-1 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-cream/40">
                  {placeholders ? `${String(c.projects.length).padStart(2, '0')} placeholder slots` : `${String(real).padStart(2, '0')} ${real === 1 ? 'project' : 'projects'}${real < c.projects.length ? ` · ${c.projects.length - real} coming soon` : ''}`}
                </p>
              </div>
            </header>
            {c.layout === 'orbit' ? (
              <div className="mt-7">
                <OrbitCarousel collection={c} />
              </div>
            ) : c.layout === 'reel' ? (
              <div className="mt-7">
                <MotionReel collection={c} />
              </div>
            ) : (
              <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-flow-dense lg:grid-cols-12">
                {c.projects.map((p, i) => (
                  <ExperimentalProjectCard key={p.id} project={p} category={c.title} index={i} />
                ))}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
