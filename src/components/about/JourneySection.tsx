import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import meta from '../../scene/characters/pixel/mahiAtlas.json'
import { Divider, SectionHead } from './shared'

gsap.registerPlugin(ScrollTrigger)

/** Roles as on the Professional Work page (companies.ts); the order follows the journey. */
const STOPS = [
  {
    id: 'quickapp',
    name: 'QuickApp Studio',
    role: 'UX Designer',
    chip: 'First steps',
    logo: '/logos/quickapp-studio.png',
    text: 'Product and UX design for TrackPilots.ai — research, flows and interfaces, from the first interview to launch.',
  },
  {
    id: 'kissflow',
    name: 'Kissflow',
    role: 'Visual Design Intern',
    chip: 'Expanding scope',
    logo: '/logos/kissflow-mark.svg',
    text: 'Marketing and demand-generation design — e-books, case studies, brochures, paid ads and social creatives for a global B2B audience.',
  },
  {
    id: 'rocketium',
    name: 'Rocketium',
    role: 'Visual Designer',
    chip: 'Building bigger',
    logo: '/logos/rocketium-mark-light.svg',
    text: 'Worked across brand, marketing and product initiatives, designing experiences, campaigns and scalable creative systems.',
  },
]

/** Run cycle (walk1 → walk4) from the homepage atlas, drawn at half size. */
const RUN = (['walk1', 'walk2', 'walk3', 'walk4'] as const).map((f) => meta.frames[f])
const S = 0.5
const STRIDE = 16 // px of travel per frame

const Cloud = ({ className }: { className: string }) => (
  <svg viewBox="0 0 24 8" className={`pointer-events-none absolute w-24 opacity-[0.16] [image-rendering:pixelated] ${className}`} shapeRendering="crispEdges" aria-hidden>
    <path d="M6 2h5V1h4v1h2v2h3v2h2v2H0V6h2V4h4z" fill="#c4d0ff" />
  </svg>
)

/**
 * 03 — My journey. On wide screens a pixel Mahi runs the timeline as you scroll (scrubbed, so it
 * runs back when you scroll up): the track fills behind him and each stop lights up as he passes
 * it, ending at the flag by Rocketium. Narrow screens get a vertical rail instead.
 */
export default function JourneySection() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current!
    const mm = gsap.matchMedia()
    mm.add({ wide: '(min-width: 1024px)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
      const { wide, reduce } = ctx.conditions as { wide: boolean; reduce: boolean }
      if (!wide) return
      const q = gsap.utils.selector(el)
      const track = q('[data-j="track"]')[0] as HTMLElement
      const runner = q('[data-j="runner"]')[0] as HTMLElement
      const fill = q('[data-j="fill"]')[0] as HTMLElement
      const dash = q('[data-j="dash"]')[0] as HTMLElement
      const nodes = q('[data-j="node"]') as HTMLElement[]
      const cards = q('[data-j="card"]') as HTMLElement[]
      const flag = q('[data-j="flag"]')[0] as HTMLElement
      const w = meta.cellW * S
      let facing = 1
      const dashTo = gsap.quickTo(dash, 'opacity', { duration: 0.35, ease: 'power2.out' })

      const render = (p: number) => {
        const end = flag.offsetLeft - w - 6
        const x = p * end
        runner.style.transform = `translate3d(${x}px,0,0) scaleX(${facing})`
        fill.style.transform = `scaleX(${end > 0 ? x / track.offsetWidth : 0})`
        const [col, row] = RUN[Math.floor(x / STRIDE) % 4]
        runner.style.backgroundPosition = `${-col * meta.cellW * S}px ${-row * meta.cellH * S}px`
        nodes.forEach((n, i) => {
          const on = x + w / 2 >= n.offsetLeft
          n.dataset.on = on ? '1' : '0'
          cards[i].dataset.on = on ? '1' : '0'
        })
        flag.dataset.on = p > 0.995 ? '1' : '0'
      }
      if (reduce) {
        render(1)
        return
      }
      const st = ScrollTrigger.create({
        trigger: track,
        start: 'top 78%',
        end: 'top 28%',
        scrub: 0.6,
        onUpdate: (self) => {
          facing = self.direction < 0 ? -1 : 1
          dashTo(Math.min(1, Math.abs(self.getVelocity()) / 900))
        },
        animation: gsap.to({ p: 0 }, { p: 1, ease: 'none', onUpdate() { render(this.targets()[0].p) } }),
      })
      const settle = () => dashTo(0)
      ScrollTrigger.addEventListener('scrollEnd', settle)
      render(0)
      return () => {
        st.kill()
        ScrollTrigger.removeEventListener('scrollEnd', settle)
      }
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} aria-labelledby="journey-title" className="relative px-5 md:px-[5.5vw]">
      <Divider />
      <SectionHead
        id="journey-title"
        index="03"
        kicker="My journey"
        title={
          <>
            A path of learning, creating and <span className="text-primary">growing.</span>
          </>
        }
      >
        From my first professional experience to working on broader, global initiatives — a journey shaped by curiosity, constant learning and a love for building.
      </SectionHead>

      <div className="relative mx-auto mt-14 max-w-[1240px] lg:mt-10">
        {/* Track (wide screens): runner, filled line, a node over each card, the flag */}
        <div data-j="track" className="relative hidden h-[120px] lg:block" aria-hidden>
          <Cloud className="left-[30%] top-2" />
          <Cloud className="right-[22%] top-8 scale-75" />
          <div className="absolute inset-x-0 bottom-[22px] h-[2px] bg-cream/12">
            <div data-j="fill" style={{ transform: 'scaleX(0)' }} className="h-full origin-left bg-primary shadow-[0_0_12px_rgb(255_105_46/.6)]" />
          </div>
          <div className="absolute inset-x-0 bottom-[16px] grid grid-cols-3 gap-6">
            {STOPS.map((s) => (
              <div key={s.id} className="flex justify-center">
                <span data-j="node" data-on="0" className="journey-node" />
              </div>
            ))}
          </div>
          <div data-j="flag" data-on="0" className="journey-flag absolute bottom-[23px] left-[93%]">
            <span className="block h-14 w-[3px] bg-primary/80" />
            <span className="journey-flag-cloth absolute left-[3px] top-0 h-6 w-9 bg-primary [clip-path:polygon(0_0,100%_0,72%_50%,100%_100%,0_100%)]" />
          </div>
          <div className="absolute bottom-[23px] left-0">
            <div
              data-j="runner"
              className="relative"
              style={{
                width: meta.cellW * S,
                height: meta.cellH * S,
                marginBottom: -(meta.cellH - meta.feetRow - 1) * S,
                background: `url(/characters/pixel/mahi-atlas.png) no-repeat ${-meta.frames.walk1[0] * meta.cellW * S}px 0 / ${576 * S}px ${248 * S}px`,
              }}
            >
              <span data-j="dash" className="absolute -left-7 bottom-5 flex flex-col gap-1.5 opacity-0">
                <i className="block h-[3px] w-5 bg-primary/80" />
                <i className="ml-2 block h-[3px] w-3 bg-primary/60" />
              </span>
            </div>
          </div>
        </div>

        <ol className="relative grid grid-cols-1 gap-5 border-l border-cream/15 pl-6 lg:grid-cols-3 lg:gap-6 lg:border-0 lg:pl-0">
          {STOPS.map((s, i) => (
            <li key={s.id} data-reveal data-j="card" data-on={i === STOPS.length - 1 ? '1' : '0'} className="journey-card relative rounded-[14px] border p-6">
              <span className="absolute -left-[31px] top-8 size-[11px] rounded-full border-2 border-primary bg-black lg:hidden" aria-hidden />
              <div className="flex items-center gap-4">
                <span className="grid size-11 shrink-0 place-items-center">
                  <img src={s.logo} alt="" className="max-h-10 max-w-10 object-contain" />
                </span>
                <div>
                  <h3 className="font-display text-[1.15rem] font-semibold leading-tight text-cream">{s.name}</h3>
                  <p className="mt-0.5 text-[0.92rem] text-cream/65">{s.role}</p>
                </div>
              </div>
              <span className="journey-chip mt-5 inline-block rounded-full px-3 py-1 text-[0.82rem] font-medium">{s.chip}</span>
              <p className="mt-4 text-[0.95rem] leading-[1.6] text-cream/70">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
