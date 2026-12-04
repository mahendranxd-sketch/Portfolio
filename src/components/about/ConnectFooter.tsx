import { useEffect, useRef, useState } from 'react'
import meta from '../../scene/characters/pixel/mahiAtlas.json'
import ExploreButton from '../hero/ExploreButton'
import Lightfall from '../ui/Lightfall/Lightfall'

const LINKEDIN = 'https://www.linkedin.com/in/mahendranuxd/'
const LINE = 'Connect with me on LinkedIn'
const ACCENT = LINE.indexOf('LinkedIn') // typed in orange from here

const S = 2 // atlas px → CSS px
const frame = (name: keyof typeof meta.frames) => {
  const [c, r] = meta.frames[name]
  return `${-c * meta.cellW * S}px ${-r * meta.cellH * S}px`
}

/**
 * Closing scene: light streaks fall through deep space (React Bits Lightfall), pixel Mahi stands
 * in the middle with a game-style dialog box that types out "Connect with me on LinkedIn", and
 * the site's cream/orange button below takes you there. Mahi blinks, and hops when the button is
 * hovered or focused. The dialog types once, when the footer scrolls into view.
 */
export default function ConnectFooter() {
  const root = useRef<HTMLElement>(null)
  const [typed, setTyped] = useState(0)
  const [blink, setBlink] = useState(false)
  const [hop, setHop] = useState(false)

  // Type the line once the footer is in view.
  useEffect(() => {
    const el = root.current!
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTyped(LINE.length)
      return
    }
    let timer = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        let n = 0
        timer = window.setInterval(() => {
          n += 1
          setTyped(n)
          if (n >= LINE.length) window.clearInterval(timer)
        }, 55)
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearInterval(timer)
    }
  }, [])

  // Blink every few seconds.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let off = 0
    const id = window.setInterval(() => {
      setBlink(true)
      off = window.setTimeout(() => setBlink(false), 140)
    }, 4200)
    return () => {
      window.clearInterval(id)
      window.clearTimeout(off)
    }
  }, [])

  const done = typed >= LINE.length

  return (
    <footer ref={root} aria-labelledby="connect-title" className="relative isolate overflow-hidden bg-black">
      {/* Streaks fill the whole footer; the content sits on top without blocking the pointer bend. */}
      <div className="absolute inset-0 -z-10" aria-hidden>
        <Lightfall
          colors={['#ffffff', '#c4d0ff', '#94a3b8']}
          backgroundColor="#000000"
          speed={0.5}
          streakCount={2}
          streakWidth={0.4}
          twinkle={1}
          backgroundGlow={0}
          headGlow={0.6}
          bloom={0.9}
          mouseInteraction
          holdToWarp
          intro
          streakLength={1}
          density={0.6}
          glow={1}
          depth={0.5}
          zoom={2.4}
          mouseStrength={0.25}
          mouseRadius={0.45}
          lens={0.5}
          fade={0}
          lightMode={false}
        />
      </div>
      {/* Blend into the starfield above */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black to-transparent" aria-hidden />

      <div className="flex min-h-[min(100svh,860px)] flex-col items-center justify-center px-5 pb-24 pt-28 text-center">
        <p className="font-mono text-[0.78rem] uppercase tracking-[0.2em] text-primary">04 — Let’s connect</p>

        <h2 id="connect-title" className="sr-only">
          {LINE}
        </h2>

        {/* Game dialog box over Mahi's head */}
        <div aria-hidden className="connect-dialog relative mt-8 max-w-full px-5 py-4 text-left sm:px-6">
          <p className="font-mono text-[0.68rem] tracking-[0.06em] text-primary/90 sm:text-[0.74rem]">
            <span className="text-cream/45">mahi@os:~$</span> ./connect --linkedin
          </p>
          {/* Full line reserves the width; the typed part sits on top of it. */}
          <p className="mt-2 grid font-mono text-[clamp(0.82rem,4.1vw,1.05rem)] font-semibold text-cream sm:text-[1.35rem]">
            <span className="invisible col-start-1 row-start-1 whitespace-nowrap">{LINE}▌</span>
            <span className="col-start-1 row-start-1 whitespace-nowrap">
              {LINE.slice(0, Math.min(typed, ACCENT))}
              <span className="text-primary">{LINE.slice(ACCENT, Math.max(ACCENT, typed))}</span>
              <span className={`connect-caret ${done ? 'connect-caret-blink' : ''}`}>▌</span>
            </span>
          </p>
        </div>

        {/* Pixel Mahi */}
        <div aria-hidden className={`connect-mahi relative mt-6 ${hop ? 'connect-hop' : ''}`}>
          <div
            style={{
              width: meta.cellW * S,
              height: meta.cellH * S,
              background: `url(/characters/pixel/mahi-atlas.png) no-repeat ${frame(hop ? 'frontPush' : blink ? 'frontBlink' : 'frontIdle')} / ${576 * S}px ${248 * S}px`,
              imageRendering: 'pixelated',
            }}
          />
          <span className="connect-shadow absolute left-1/2 h-3 w-24 -translate-x-1/2 rounded-[50%] bg-[#c4d0ff]/15 blur-[3px]" style={{ top: (meta.feetRow - 2) * S }} />
        </div>

        <div
          className="mt-8"
          onPointerEnter={() => setHop(true)}
          onPointerLeave={() => setHop(false)}
          onFocus={() => setHop(true)}
          onBlur={() => setHop(false)}
        >
          <ExploreButton href={LINKEDIN} label="Connect on LinkedIn" external />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/10 px-5 py-5 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-white/45 md:px-[5.5vw]">
        <span>© {new Date().getFullYear()} Mahendran S</span>
        <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }} className="hit-area rounded-sm transition-colors hover:text-primary">
          Back to top ↑
        </a>
      </div>
    </footer>
  )
}
