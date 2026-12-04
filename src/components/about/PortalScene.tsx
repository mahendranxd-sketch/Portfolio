import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import meta from '../../scene/characters/pixel/mahiAtlas.json'

gsap.registerPlugin(ScrollTrigger)

const CW = meta.cellW
const CH = meta.cellH
const FEET = meta.feetRow
const LINES = [
  { text: "Hi, I'm Mahi.", parts: [["Hi, I'm Mahi.", 'text-cream']] },
  { text: 'say_hi();', parts: [['say_hi', 'text-[#b9adff]'], ['();', 'text-cream/55']] },
] as const
/** The doorway is a pill in the middle of the card: 22% of its width, 80% of its height. */
const DOOR_X = 39
const DOOR_Y = 10
const CARD_RADIUS = 22

/**
 * About Me — the right-hand story, one GSAP timeline (~5 s), flat 2D throughout:
 *  01 a doorway rises out of the floor · 02 pixel Mahi (a still frame from the homepage atlas)
 *  slides in from the left and passes through it, vanishing at its centre line · 03 the doorway
 *  opens out into a rounded card with the real portrait inside · 04 a terminal types hello.
 * Reduced motion: the final composition, no sequence.
 */
export default function PortalScene() {
  const box = useRef<HTMLDivElement>(null)
  const replay = useRef<() => void>(() => {})

  useLayoutEffect(() => {
    const root = box.current
    if (!root) return
    const q = gsap.utils.selector(root)
    const one = (p: string) => q(`[data-p="${p}"]`)[0] as HTMLElement
    const card = one('card')
    const door = one('door')
    const mahi = one('mahi')

    let s = 2
    // The walk: from off the left edge until the sprite has fully passed the doorway's centre line.
    const walk = { t: 0 }
    const place = () => {
      const w = CW * s
      const centre = door.offsetLeft + door.offsetWidth / 2
      const x = -w - 8 + (centre + 8) * walk.t
      const y = door.offsetTop + door.offsetHeight - FEET * s
      mahi.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`
      // Everything past the centre line is inside the doorway.
      mahi.style.clipPath = `inset(0 ${Math.max(0, Math.min(w, x + w - centre))}px 0 0)`
      mahi.style.opacity = walk.t > 0 && walk.t < 1 ? '1' : '0'
    }
    const measure = () => {
      s = Math.max(1, Math.min(3, Math.round((root.clientHeight * 0.3) / CH)))
      root.style.setProperty('--s', String(s))
      place()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => ro.disconnect()

    // The card is seen through a clip that starts as the doorway (a pill) and opens to the full card.
    // Numbers in, string out: the browser shortens computed inset() values, which breaks string tweening.
    const clip = { top: DOOR_Y, side: DOOR_X, bottom: DOOR_Y, r: 1 }
    const setClip = () => {
      const r = clip.r * (door.offsetWidth / 2) + (1 - clip.r) * CARD_RADIUS
      card.style.clipPath = `inset(${clip.top}% ${clip.side}% ${clip.bottom}% ${clip.side}% round ${r}px)`
    }
    const [l1, l2] = q('[data-p="line"]') as HTMLElement[]
    const [c1, c2] = q('[data-p="caret"]') as HTMLElement[]
    const typeLine = (el: HTMLElement, n: number) => {
      const o = { n: 0 }
      return gsap.fromTo(o, { n: 0 }, { n, duration: n * 0.04, ease: 'none', immediateRender: true, onUpdate: () => (el.style.width = `${Math.round(o.n)}ch`) })
    }
    const photo = one('photo')
    const fill = one('fill')
    const finish = [one('ring'), one('shadow')]

    const tl = gsap
      .timeline({ paused: true })
      .set(photo, { autoAlpha: 0, scale: 1.12 }, 0)
      .set(fill, { autoAlpha: 1 }, 0)
      .set(finish, { autoAlpha: 0 }, 0)
      // 01 — the doorway rises out of the floor
      .fromTo(one('floor'), { autoAlpha: 0, scaleX: 0 }, { autoAlpha: 1, scaleX: 1, duration: 0.7, ease: 'power2.out' }, 0)
      .fromTo(door, { autoAlpha: 0, scaleX: 1, scaleY: 0 }, { autoAlpha: 1, scaleY: 1, duration: 0.7, ease: 'power3.out' }, 0.2)
      .fromTo(clip, { top: 100 - DOOR_Y, side: DOOR_X, r: 1 }, { top: DOOR_Y, duration: 0.7, ease: 'power3.out', onUpdate: setClip }, 0.2)
      // 02 — pixel Mahi passes through (the doorway's outline flashes as he crosses)
      .fromTo(walk, { t: 0 }, { t: 1, duration: 2, ease: 'sine.inOut', onUpdate: place }, 0.8)
      .fromTo(one('flash'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, yoyo: true, repeat: 1 }, 2.45)
      // 03 — the doorway opens out into the portrait card
      .to(clip, { top: 0, side: 0, bottom: 0, r: 0, duration: 0.95, ease: 'expo.inOut', onUpdate: setClip }, 3.0)
      .set(card, { clearProps: 'clipPath' })
      .to(door, { scaleX: () => card.offsetWidth / door.offsetWidth, scaleY: 1.25, duration: 0.95, ease: 'expo.inOut' }, 3.0)
      .to(door, { autoAlpha: 0, duration: 0.3, ease: 'power1.in' }, 3.05)
      .to(one('floor'), { autoAlpha: 0, duration: 0.6 }, 3.1)
      .to(photo, { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'power3.out' }, 3.25)
      .to(fill, { autoAlpha: 0, duration: 0.6 }, 3.5)
      .to(finish, { autoAlpha: 1, duration: 0.6 }, 3.7)
      // 04 — hello
      .fromTo(one('term'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 3.9)
      .fromTo(c1, { visibility: 'hidden' }, { visibility: 'visible', duration: 0.01 }, 4.1)
      .add(typeLine(l1, LINES[0].text.length), 4.15)
      .set(c1, { visibility: 'hidden' }, 4.75)
      .fromTo(c2, { visibility: 'hidden' }, { visibility: 'visible', duration: 0.01 }, 4.75)
      .add(typeLine(l2, LINES[1].text.length), 4.8)
    tl.progress(0)
    setClip()

    replay.current = () => {
      tl.restart()
      setClip()
    }
    const trigger = ScrollTrigger.create({ trigger: root, start: 'top 85%', once: true, onEnter: () => tl.play(0) })
    return () => {
      ro.disconnect()
      trigger.kill()
      tl.kill()
    }
  }, [])

  return (
    <div ref={box} className="ab-box relative -mx-5 h-[min(122vw,80svh)] w-[calc(100%+2.5rem)] md:-mx-[6vw] md:w-[calc(100%+12vw)] split:mx-0 split:h-[min(80svh,760px)] split:w-full">
      <div data-p="floor" className="ab-floor pointer-events-none h-px origin-right bg-[linear-gradient(90deg,transparent,rgb(150_140_255/.35))] opacity-0" aria-hidden />

      {/* The portrait card — seen first only through the doorway's shape */}
      <div data-p="shadow" className="ab-card pointer-events-none shadow-[0_40px_90px_-40px_rgb(0_0_0/.9),0_0_80px_-24px_rgb(96_80_230/.35)]" aria-hidden />
      <div data-p="card" className="ab-card overflow-hidden bg-[#0b0a1c]">
        <img
          data-p="photo"
          src="/about/mahi-portrait-960.webp"
          srcSet="/about/mahi-portrait-560.webp 560w, /about/mahi-portrait-960.webp 960w"
          sizes="(min-width: 768px) 420px, 64vw"
          alt="Mahi, in an olive T-shirt and jeans, leaning on a green garden gate in front of a palace"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div data-p="fill" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#8273ff,#5444d8_55%,#2c2190)] opacity-0" aria-hidden />
        <div data-p="ring" className="pointer-events-none absolute inset-0 rounded-[22px] shadow-[inset_0_0_0_1px_rgb(255_255_255/.14)]" aria-hidden />
      </div>
      {/* The doorway's outline (+ the flash as he crosses) */}
      <div data-p="door" className="ab-door pointer-events-none origin-bottom opacity-0 shadow-[0_0_0_2px_rgb(185_173_255/.75),0_0_22px_rgb(120_100_255/.3)]" aria-hidden>
        <span data-p="flash" className="absolute inset-0 rounded-[inherit] opacity-0 shadow-[0_0_0_2px_rgb(235_230_255),0_0_40px_rgb(140_120_255/.6)]" />
      </div>

      {/* Pixel Mahi, emerging out of the dark at the scene's left edge */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_7%)] split:[mask-image:linear-gradient(90deg,transparent,#000_14%)]" aria-hidden>
        <div data-p="mahi" className="ab-mahi" />
      </div>

      {/* The greeting */}
      <div data-p="term" className="ab-term z-10 rounded-[6px] border border-white/12 bg-[linear-gradient(180deg,rgb(20_17_46/.82),rgb(8_8_22/.9))] shadow-[inset_0_1px_0_rgb(255_255_255/.08),0_18px_40px_-18px_rgb(0_0_0/.8)] backdrop-blur-md">
        <span className="pointer-events-none absolute inset-0 text-[#b9adff]/35" aria-hidden>
          {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
            <span key={c} className={`tab-corner tab-corner-${c}`} />
          ))}
        </span>
        <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-white/40">
          <span aria-hidden>mahi@mahiversee ~</span>
          <button type="button" onClick={() => replay.current()} className="-mr-1 rounded px-1 text-white/40 transition-colors hover:text-cream motion-reduce:hidden">
            ↻ Replay
          </button>
        </div>
        <p className="sr-only">Hi, I’m Mahi. say_hi();</p>
        <div className="px-3.5 py-3 font-mono text-[0.84rem] leading-[1.75]" aria-hidden>
          {LINES.map((line, i) => (
            <div key={i} className="flex items-baseline whitespace-pre">
              <span className="text-primary">&gt; </span>
              <span data-p="line" className="inline-block overflow-hidden align-bottom" style={{ width: `${line.text.length}ch` }}>
                {line.parts.map(([t, cls]) => (
                  <span key={t} className={cls}>
                    {t}
                  </span>
                ))}
              </span>
              <span data-p="caret" className={`caret ml-px inline-block h-[1.05em] w-[0.55ch] translate-y-[0.15em] bg-primary ${i === 0 ? 'invisible' : ''}`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
