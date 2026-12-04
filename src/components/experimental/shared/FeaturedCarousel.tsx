import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent } from 'react'
import gsap from 'gsap'
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion'
import { MAX_FEATURED, type FeaturedProject } from '../data/featured'
import PlaceholderArt from './PlaceholderArt'
import { isExternal, onInPageLink } from './navigate'

/** Slide duration. The progress bar's CSS animation is the timer, so pausing it pauses autoplay exactly. */
const SLIDE_MS = 6500

const PixelCorners = () => (
  <span className="pointer-events-none absolute inset-[6px] text-primary" aria-hidden>
    {['left-0 top-0', 'right-0 top-0', 'left-0 bottom-0', 'right-0 bottom-0'].map((p) => (
      <span key={p} className={`absolute size-[5px] bg-current ${p}`} />
    ))}
  </span>
)

const Chevron = ({ flip = false }: { flip?: boolean }) => (
  <svg width="12" height="12" viewBox="0 0 6 6" shapeRendering="crispEdges" fill="currentColor" className={flip ? 'rotate-180' : ''} aria-hidden>
    <rect x="2" y="0" width="1" height="1" />
    <rect x="3" y="1" width="1" height="1" />
    <rect x="4" y="2" width="1" height="2" />
    <rect x="3" y="4" width="1" height="1" />
    <rect x="2" y="5" width="1" height="1" />
  </svg>
)

function Slide({ project, index, total }: { project: FeaturedProject; index: number; total: number }) {
  return (
    <div role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${total}: ${project.title}`}>
      <div className="overflow-hidden rounded-[6px] border-2 border-ink/80 shadow-[4px_4px_0_0_rgb(42_27_34/.18)]">
        {project.cover ? (
          /\.(mp4|webm)$/i.test(project.cover) ? (
            <video src={project.cover} muted loop playsInline autoPlay className="aspect-[16/10] w-full bg-black object-cover" />
          ) : (
            <img src={project.cover} alt="" className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none" />
          )
        ) : (
          <PlaceholderArt kind={project.preview} tone="light" label="Cover · placeholder" className="relative aspect-[16/10]" />
        )}
      </div>
      <h3 className="mt-4 font-display text-[1.45rem] font-bold leading-[1.12] tracking-[-0.02em] lg:text-[clamp(1.45rem,1.7vw,1.9rem)]">{project.title}</h3>
      <p className={`mt-2 text-[0.95rem] leading-[1.5] ${project.placeholder ? 'font-mono text-[0.8rem] text-ink/55' : 'text-ink/75'}`}>{project.description}</p>
      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Tags">
        {project.tags.map((t) => (
          <li key={t} className="rounded-[3px] border border-ink/20 px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-[0.08em] text-ink/70">
            {t}
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Hero featured-work card: one fixed cream frame whose artwork and copy rotate through up to
 * five projects (data/featured.ts).
 *
 * - Autoplay every 6.5 s with a fade + small slide; pauses on hover, keyboard focus, hidden tab,
 *   off-screen, and via the pause button. Reduced motion: no autoplay, instant swaps.
 * - The whole card opens the active project (a stretched "View project" link); the controls
 *   sit above that link, so they never navigate.
 */
export default function FeaturedCarousel({ projects, className = '' }: { projects: FeaturedProject[]; className?: string }) {
  const items = projects.slice(0, MAX_FEATURED)
  const n = items.length
  const reduced = usePrefersReducedMotion()
  const root = useRef<HTMLElement>(null)
  const slides = useRef<Map<number, HTMLDivElement>>(new Map())
  const [index, setIndex] = useState(0)
  const [leaving, setLeaving] = useState<{ index: number; dir: 1 | -1 } | null>(null)
  const [hover, setHover] = useState(false)
  const [keyboardFocus, setKeyboardFocus] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [hidden, setHidden] = useState(() => document.visibilityState !== 'visible')
  const [inView, setInView] = useState(true)
  const autoplay = !reduced && n > 1
  const running = autoplay && !userPaused && !hover && !keyboardFocus && !hidden && inView

  useEffect(() => {
    const onVis = () => setHidden(document.visibilityState !== 'visible')
    document.addEventListener('visibilitychange', onVis)
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting))
    if (root.current) io.observe(root.current)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      io.disconnect()
    }
  }, [])

  const go = (to: number, dir: 1 | -1) => {
    if (to === index) return
    setLeaving(reduced ? null : { index, dir })
    setIndex(to)
  }
  const next = () => go((index + 1) % n, 1)
  const prev = () => go((index - 1 + n) % n, -1)

  // Transition: outgoing fades/slides away, incoming fades/slides in from the travel direction.
  useLayoutEffect(() => {
    if (!leaving) return
    const out = slides.current.get(leaving.index)
    const inc = slides.current.get(index)
    const tl = gsap.timeline({ onComplete: () => setLeaving(null) })
    if (out) tl.to(out, { opacity: 0, x: -leaving.dir * 18, duration: 0.3, ease: 'power2.in' })
    if (inc) tl.fromTo(inc, { opacity: 0, x: leaving.dir * 18 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform' }, out ? '-=0.1' : 0)
    return () => {
      tl.kill()
    }
  }, [index, leaving])

  const onFocusIn = (e: FocusEvent) => {
    if ((e.target as HTMLElement).matches(':focus-visible')) setKeyboardFocus(true)
  }
  const onFocusOut = (e: FocusEvent) => {
    if (!root.current?.contains(e.relatedTarget as Node)) setKeyboardFocus(false)
  }

  if (!n) return null
  const active = items[index]
  const external = isExternal(active.href)
  const shown = leaving ? [leaving.index, index] : [index]

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Featured projects"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={onFocusIn}
      onBlur={onFocusOut}
      className={`group relative rounded-[10px] border-2 border-primary bg-cream p-4 text-ink shadow-[10px_10px_0_0_rgb(0_0_0/.38)] transition-[translate,box-shadow] duration-300 hover:-translate-y-[3px] hover:shadow-[12px_14px_0_0_rgb(0_0_0/.4)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-5 ${className}`}
    >
      <PixelCorners />
      <header className="mb-4 flex items-center justify-between gap-3 font-mono text-[0.72rem] uppercase tracking-[0.1em]">
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="shrink-0 border-[1.5px] border-primary bg-primary px-1.5 font-bold leading-[1.5] text-white">{String(index + 1).padStart(2, '0')}</span>
          <span className="truncate text-ink/65">
            Experimental work <span className="text-ink/35">·</span> <span className="text-[#c8501c]">{active.category}</span>
          </span>
        </span>
        <span className="shrink-0 text-ink/45" aria-hidden>
          {String(index + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
        </span>
      </header>

      <div className="grid" aria-live={running ? 'off' : 'polite'}>
        {shown.map((i) => (
          <div
            key={items[i].id}
            ref={(el) => {
              if (el) slides.current.set(i, el)
              else slides.current.delete(i)
            }}
            className="[grid-area:1/1]"
            aria-hidden={i !== index || undefined}
          >
            <Slide project={items[i]} index={i} total={n} />
          </div>
        ))}
      </div>

      <footer className="mt-4 flex items-center justify-between gap-3 border-t border-ink/12 pt-3.5">
        <a
          href={active.href}
          onClick={onInPageLink}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-[3px] font-display text-[0.95rem] font-semibold after:absolute after:inset-0 after:rounded-[10px] after:content-['']"
        >
          View project
          <span className="text-primary transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden>
            {external ? '↗' : '→'}
          </span>
          <span className="sr-only">: {active.title}</span>
        </a>

        {n > 1 && (
          <div className="relative z-10 flex items-center gap-1.5">
            <button type="button" onClick={prev} aria-label="Previous project" className="grid size-7 place-items-center rounded-[4px] min-[400px]:size-8 border border-ink/25 text-ink btn-sweep hover:border-ink hover:text-cream [--sweep:#2a1b22]">
              <Chevron flip />
            </button>
            {/* Dots (24px tall hit area). Narrow phones keep only the active one — its progress bar drives
                autoplay, so it must stay rendered; prev / next and the "01 / 05" counter cover the rest. */}
            <div className="flex items-center px-0.5">
              {items.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => go(i, i > index ? 1 : -1)}
                  aria-label={`Show project ${i + 1}: ${p.title}`}
                  aria-current={i === index || undefined}
                  className={`group/dot h-6 place-items-center px-[2px] ${i === index ? 'grid' : 'hidden min-[400px]:grid'}`}
                >
                  <span
                    className={`relative block h-2 overflow-hidden rounded-full transition-[width] duration-300 motion-reduce:transition-none ${i === index ? 'w-7 bg-ink/15' : 'w-2 bg-ink/25 group-hover/dot:bg-ink/45'}`}
                  >
                    {i === index && (
                      <span
                        key={`${index}-${autoplay}`}
                        className="absolute inset-0 origin-left bg-primary"
                        style={autoplay ? { animation: `carousel-progress ${SLIDE_MS}ms linear forwards`, animationPlayState: running ? 'running' : 'paused' } : undefined}
                        onAnimationEnd={next}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
            <button type="button" onClick={next} aria-label="Next project" className="grid size-7 place-items-center rounded-[4px] min-[400px]:size-8 border border-ink/25 text-ink btn-sweep hover:border-ink hover:text-cream [--sweep:#2a1b22]">
              <Chevron />
            </button>
            {autoplay && (
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? 'Play featured projects' : 'Pause featured projects'}
                className="ml-0.5 grid size-7 place-items-center min-[400px]:size-8 rounded-[4px] border border-ink/25 font-mono text-[0.7rem] font-bold text-ink btn-sweep hover:border-ink hover:text-cream [--sweep:#2a1b22]"
              >
                {userPaused ? '▶' : '❚❚'}
              </button>
            )}
          </div>
        )}
      </footer>
    </section>
  )
}
