import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Stars from '../ui/Stars'
import PortalScene from './PortalScene'

gsap.registerPlugin(ScrollTrigger, SplitText)

/** A few distant motes drifting up through the galaxy (fixed layout, CSS only). */
const MOTES = Array.from({ length: 9 }, (_, i) => {
  const r = (n: number) => (((Math.sin(i * 91.7 + n * 47.3) * 43758.5453) % 1) + 1) % 1
  return { left: `${8 + r(1) * 88}%`, top: `${12 + r(2) * 80}%`, size: r(3) < 0.3 ? 3 : 2, o: 0.25 + r(4) * 0.35, dur: 12 + r(5) * 10, delay: -r(6) * 20 }
})

/**
 * About Me — a different universe below the workstation: a dark nebula, Mahi in a few words on the
 * left, and the pixel-to-real story on the right (PortalScene). Copy rises in once when the section
 * arrives; ambient loops freeze while it is offscreen.
 */
export default function AboutSection() {
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = root.current!
    const section = el.closest('section') ?? el
    const io = new IntersectionObserver(([e]) => section.classList.toggle('ab-off', !e.isIntersecting))
    io.observe(section)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => io.disconnect()

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el)
      const split = SplitText.create(q('h2'), { type: 'words', mask: 'words' })
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: 'top 68%', once: true } })
        .fromTo(q('[data-a="nebula"]'), { autoAlpha: 0, scale: 1.06 }, { autoAlpha: 1, scale: 1, duration: 1.8, ease: 'power2.out' }, 0)
        .fromTo(q('[data-a="kicker"]'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.15)
        .from(split.words, { yPercent: 105, duration: 0.8, ease: 'power3.out', stagger: 0.08, onComplete: () => split.revert() }, 0.25)
        .fromTo(q('[data-a="copy"]'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.12 }, 0.6)
    }, el)
    return () => {
      io.disconnect()
      ctx.revert()
    }
  }, [])

  return (
    <div ref={root} className="relative min-h-svh">
      {/* The galaxy: near-black navy, restrained indigo / violet nebula, faint magenta, stars. */}
      <div data-a="nebula" className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="ab-drift-a absolute -right-[12%] -top-[10%] h-[85%] w-[75%] bg-[radial-gradient(closest-side,rgb(76_58_190/.3),rgb(46_36_130/.12)_55%,transparent)]" />
        <div className="ab-drift-b absolute -bottom-[18%] right-[18%] h-[70%] w-[60%] bg-[radial-gradient(closest-side,rgb(118_62_200/.22),transparent)]" />
        <div className="absolute -left-[16%] bottom-[-10%] h-[70%] w-[55%] bg-[radial-gradient(closest-side,rgb(34_60_170/.16),transparent)]" />
        <div className="absolute right-[6%] top-[18%] h-[30%] w-[26%] bg-[radial-gradient(closest-side,rgb(196_64_176/.1),transparent)]" />
        <Stars count={70} />
        {MOTES.map((m, i) => (
          <span
            key={i}
            className="ab-mote absolute rounded-full bg-[#c9c0ff]"
            style={{ left: m.left, top: m.top, width: m.size, height: m.size, '--o': m.o, animationDuration: `${m.dur}s`, animationDelay: `${m.delay}s` } as CSSProperties}
          />
        ))}
      </div>
      {/* Blend out of the workstation above. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-night/80 to-transparent" aria-hidden />

      <div className="relative grid min-h-svh grid-cols-1 content-center gap-10 px-5 pb-14 pt-24 md:px-[6vw] split:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] split:items-center split:gap-[3vw] split:py-16">
        <div className="relative z-10 max-w-[34rem]">
          <p data-a="kicker" className="font-mono text-[0.72rem] uppercase tracking-[0.24em] text-primary">/ About me</p>
          <h2 id="about-title" className="mt-5 font-display text-[clamp(2.9rem,6.4vw,6.2rem)] font-bold leading-[0.98] tracking-[-0.04em] text-cream">
            Hey, I’m <span className="whitespace-nowrap">Mahi<span className="text-primary">.</span></span>
          </h2>
          <p data-a="copy" className="mt-6 max-w-[30rem] text-[1.05rem] leading-[1.65] text-cream/70 split:mt-8 split:text-[1.15rem]">
            I’m a curious creator who loves to explore, build and learn — turning ideas into real experiences through design, technology and AI.
          </p>
          <p data-a="copy" className="mt-7 flex items-center gap-3 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-cream/50 split:mt-10">
            <span className="h-px w-8 bg-primary" aria-hidden />
            Visual Designer &amp; Creative Technologist
          </p>
        </div>
        <PortalScene />
      </div>
    </div>
  )
}
