import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import meta from '../../scene/characters/pixel/mahiAtlas.json'
import Stars from '../ui/Stars'

gsap.registerPlugin(ScrollTrigger)

const ATLAS = '/characters/pixel/mahi-atlas.png'
const CW = meta.cellW
const CH = meta.cellH
const FEET = meta.feetRow
/** Mosaic columns when the portrait first assembles; then ×2, ×4, ×8 as it comes into focus. */
const COLS = 16
const ROWS = Math.round(COLS * 1.4) // the arch is 100 × 140
const LINES = [
  { text: "Hi, I'm Mahi.", parts: [["Hi, I'm Mahi.", 'text-cream']] },
  { text: 'say_hi();', parts: [['say_hi', 'text-[#b9adff]'], ['();', 'text-cream/55']] },
] as const

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const outCubic = (t: number) => 1 - (1 - t) ** 3
const rand = (i: number, n: number) => (((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1) + 1) % 1

type RGB = [number, number, number]
type Geo = { W: number; H: number; s: number; ax: number; ay: number; aw: number; ah: number }
type Dot = { x: number; y: number; c: RGB; r1: number; r2: number; r3: number }

/** The character's pixels (2×2 blocks of one run frame), which scatter into the portal. */
function spritePixels(img: HTMLImageElement): Dot[] {
  const [col, row] = meta.frames.walk2
  const c = document.createElement('canvas')
  c.width = CW
  c.height = CH
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.drawImage(img, col * CW, row * CH, CW, CH, 0, 0, CW, CH)
  const d = g.getImageData(0, 0, CW, CH).data
  const out: Dot[] = []
  for (let y = 0; y < CH; y += 2)
    for (let x = 0; x < CW; x += 2) {
      const i = (y * CW + x) * 4
      if (d[i + 3] < 128) continue
      const k = out.length
      out.push({ x, y, c: [d[i], d[i + 1], d[i + 2]], r1: rand(k, 1), r2: rand(k, 2), r3: rand(k, 3) })
    }
  return out
}

/** The portrait at `cols` columns — the same centred cover crop the <img> shows in the arch. */
function downsample(photo: HTMLImageElement, cols: number) {
  const rows = Math.round(cols * 1.4)
  const c = document.createElement('canvas')
  c.width = cols
  c.height = rows
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.imageSmoothingQuality = 'high'
  const iw = photo.naturalWidth
  const ih = photo.naturalHeight
  const k = Math.max(cols / iw, rows / ih)
  const sw = cols / k
  const sh = rows / k
  g.drawImage(photo, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, cols, rows)
  return c
}

/** Mosaic tiles inside the arch, with their colour. */
function portraitTiles(photo: HTMLImageElement) {
  const d = downsample(photo, COLS).getContext('2d')!.getImageData(0, 0, COLS, ROWS).data
  const tiles: Dot[] = []
  for (let row = 0; row < ROWS; row++)
    for (let col = 0; col < COLS; col++) {
      const u = (col + 0.5) / COLS
      const v = ((row + 0.5) / ROWS) * 1.4
      if (v < 0.5 && Math.hypot(u - 0.5, v - 0.5) > 0.5) continue
      const i = (row * COLS + col) * 4
      const k = tiles.length
      tiles.push({ x: col, y: row, c: [d[i], d[i + 1], d[i + 2]], r1: rand(k, 4), r2: rand(k, 5), r3: rand(k, 6) })
    }
  return tiles
}

function archPath(ctx: CanvasRenderingContext2D, g: Geo) {
  const r = g.aw / 2
  ctx.beginPath()
  ctx.moveTo(g.ax, g.ay + g.ah)
  ctx.lineTo(g.ax, g.ay + r)
  ctx.arc(g.ax + r, g.ay + r, r, Math.PI, 0)
  ctx.lineTo(g.ax + g.aw, g.ay + g.ah)
  ctx.closePath()
}

/**
 * About Me — the right-hand story, one GSAP timeline (~5.6 s), played once when it scrolls in:
 *  01 the nebula fades up · 02 pixel Mahi (the homepage atlas) runs in from the left with an indigo
 *  trail · 03 the portal's rim draws itself and its core lights · 04 he runs in and comes apart into
 *  his own pixels, which swirl into the portal · 05 the pixels fly back out as a mosaic of the real
 *  portrait, which sharpens (16 → 128 columns) into the photo, rim-lit · 06 a terminal types hello.
 * No WebGL: CSS sprite + SVG + one 2D canvas that only draws while the transformation runs.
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
    const canvas = q('canvas')[0] as HTMLCanvasElement
    const arch = one('arch')
    const photo = q('img[data-p="photo"]')[0] as HTMLImageElement
    const mahi = one('mahi')
    const ghosts = q('[data-p="ghost"]') as HTMLElement[]

    let geo: Geo = { W: 1, H: 1, s: 2, ax: 0, ay: 0, aw: 1, ah: 1 }
    let dpr = 1
    const measure = () => {
      const W = root.clientWidth
      const H = root.clientHeight
      const s = Math.max(1, Math.min(3, Math.round((H * 0.34) / CH)))
      root.style.setProperty('--s', String(s))
      geo = { W, H, s, ax: arch.offsetLeft, ay: arch.offsetTop, aw: arch.offsetWidth, ah: arch.offsetHeight }
      q('[data-p="rim"] path').forEach((p) => p.setAttribute('stroke-width', String((Number(p.dataset.w) * 100) / geo.aw)))
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
    }
    measure()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const ro = new ResizeObserver(measure)
      ro.observe(root)
      return () => ro.disconnect()
    }

    const ctx = canvas.getContext('2d')!
    const st = { run: 0, absorb: 0, emerge: 0, res: 0 }
    let sprite: Dot[] = []
    let tiles: Dot[] = []
    const levels = new Map<number, HTMLCanvasElement>()
    const level = (cols: number) => {
      if (!levels.has(cols)) levels.set(cols, downsample(photo, cols))
      return levels.get(cols)!
    }

    const draw = () => {
      const g = geo
      const s = g.s
      const w = CW * s
      // The character: runs to a third of the way across the doorway, then keeps drifting to its centre while dissolving.
      const contactX = g.ax + g.aw * 0.3 - w / 2
      const x =
        st.absorb > 0
          ? lerp(contactX, g.ax + g.aw / 2 - w / 2, outCubic(clamp01(st.absorb / 0.7)))
          : lerp(-w - 8, contactX, st.run)
      const y = g.ay + g.ah - FEET * s
      const running = st.run > 0 && st.absorb === 0
      mahi.style.transform = `translate3d(${Math.round(x)}px,${y}px,0)`
      mahi.style.opacity = running ? '1' : '0'
      const trail = Math.min(1, st.run * 6) * clamp01((1 - st.run) / 0.12)
      ghosts.forEach((el, i) => {
        el.style.transform = `translate3d(${Math.round(x - (i + 1) * 15 * s * Math.min(1, st.run * 6))}px,${y}px,0)`
        el.style.opacity = running ? String((i ? 0.12 : 0.26) * trail) : '0'
      })

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, g.W, g.H)
      const tx = g.ax + g.aw / 2
      const ty = g.ay + g.ah * 0.56

      // 05b — the mosaic sharpens into the photograph.
      if (st.res > 0 && tiles.length) {
        ctx.imageSmoothingEnabled = false
        ctx.save()
        archPath(ctx, g)
        ctx.clip()
        ctx.drawImage(level(COLS * (st.res < 0.34 ? 2 : st.res < 0.67 ? 4 : 8)), g.ax, g.ay, g.aw, g.ah)
        ctx.restore()
        return
      }

      // 04 — pixel Mahi comes apart, front first, and swirls into the portal's core.
      if (st.absorb > 0 && st.absorb < 1)
        for (const p of sprite) {
          const t = clamp01((st.absorb - ((1 - p.x / CW) * 0.42 + p.r1 * 0.12)) / 0.42)
          const bx = x + p.x * s
          const by = y + p.y * s
          let px = bx
          let py = by
          let size = 2 * s
          let c = p.c
          if (t > 0) {
            const e = t * t
            const dx = tx - bx
            const dy = ty - by
            const len = Math.hypot(dx, dy) || 1
            const swirl = Math.sin(t * Math.PI) * (12 + 36 * p.r2) * s * (p.r3 > 0.5 ? 1 : -1)
            px = bx + dx * e - (dy / len) * swirl
            py = by + dy * e + (dx / len) * swirl
            size = 2 * s * (1 - 0.6 * t)
            c = [lerp(c[0], 186, t), lerp(c[1], 170, t), lerp(c[2], 255, t)]
            ctx.globalAlpha = 1 - clamp01((t - 0.7) / 0.3)
          } else ctx.globalAlpha = 1
          ctx.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`
          ctx.fillRect(Math.round(px), Math.round(py), size, size)
        }

      // 05a — the pixels fly back out of the core as a coarse mosaic of the real portrait.
      if (st.emerge > 0) {
        const cw = g.aw / COLS
        const ch = g.ah / ROWS
        for (const p of tiles) {
          const cx = g.ax + (p.x + 0.5) * cw
          const cy = g.ay + (p.y + 0.5) * ch
          const delay = 0.4 * (clamp01(Math.hypot(cx - tx, cy - ty) / (g.ah * 0.6)) * 0.55 + p.r1 * 0.45)
          const t = outCubic(clamp01((st.emerge - delay) / 0.55))
          if (t <= 0) continue
          const sx = tx + (p.r2 - 0.5) * g.aw * 0.25
          const sy = ty + (p.r3 - 0.5) * g.aw * 0.25
          const tw = lerp(2 * s, cw - 1, t)
          const th = lerp(2 * s, ch - 1, t)
          ctx.globalAlpha = clamp01(t * 2.5)
          ctx.fillStyle = `rgb(${p.c[0]},${p.c[1]},${p.c[2]})`
          ctx.fillRect(lerp(sx, g.ax + p.x * cw, t), lerp(sy, g.ay + p.y * ch, t), tw, th)
        }
      }
      ctx.globalAlpha = 1
    }

    const atlas = new Image()
    atlas.src = ATLAS
    const ready = Promise.all([atlas.decode(), photo.decode()])
      .then(() => {
        sprite = spritePixels(atlas)
        tiles = portraitTiles(photo)
      })
      .catch(() => {}) // no particles — the photo still fades in

    const intro = gsap.fromTo(q('[data-p="sky"]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.3, ease: 'power1.out', paused: true })
    const glow = one('glow')
    const [l1, l2] = q('[data-p="line"]') as HTMLElement[]
    const [c1, c2] = q('[data-p="caret"]') as HTMLElement[]
    const typeLine = (el: HTMLElement, n: number) => {
      const o = { n: 0 }
      return gsap.fromTo(o, { n: 0 }, { n, duration: n * 0.04, ease: 'none', onUpdate: () => (el.style.width = `${Math.round(o.n)}ch`), immediateRender: true })
    }

    const tl = gsap
      .timeline({ paused: true, onUpdate: draw })
      // 02 — run in
      .to(st, { run: 1, duration: 1.9, ease: 'none' }, 0.5)
      // 03 — the portal: rim draws up and over, core and floor light
      .fromTo(q('[data-p="rim"]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 0.9)
      .fromTo(q('[data-p="rim"] path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 0.9)
      .fromTo(glow, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 0.55, scale: 1, duration: 1.3, ease: 'power2.out' }, 1.0)
      .fromTo(q('[data-p="floor"]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 1.1)
      .fromTo(one('inner'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9 }, 1.2)
      // 04 — into the portal (it flares as he crosses)
      .to(st, { absorb: 1, duration: 0.85, ease: 'none' }, 2.4)
      .to(glow, { autoAlpha: 1, scale: 1.12, duration: 0.35, ease: 'power2.out' }, 2.55)
      .to(glow, { autoAlpha: 0.6, scale: 1, duration: 1, ease: 'power2.inOut' }, 3.0)
      // 05 — the real Mahi
      .to(st, { emerge: 1, duration: 1.0, ease: 'none' }, 3.0)
      .fromTo(one('portrait'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 4.02)
      .to(st, { res: 1, duration: 0.6, ease: 'none' }, 4.0)
      .fromTo(canvas, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4, ease: 'power1.inOut' }, 4.3)
      .to(one('inner'), { autoAlpha: 0, duration: 0.3 }, 4.3)
      .fromTo(one('light'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 4.3)
      .fromTo(one('reflect'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 4.4)
      // 06 — hello
      .fromTo(one('term'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 4.45)
      .fromTo(c1, { visibility: 'hidden' }, { visibility: 'visible', duration: 0.01 }, 4.7)
      .add(typeLine(l1, LINES[0].text.length), 4.75)
      .set(c1, { visibility: 'hidden' }, 5.35)
      .fromTo(c2, { visibility: 'hidden' }, { visibility: 'visible', duration: 0.01 }, 5.35)
      .add(typeLine(l2, LINES[1].text.length), 5.4)
    tl.progress(0)

    const play = () => ready.then(() => {
      intro.play()
      tl.play(0)
    })
    replay.current = () => tl.restart()
    const trigger = ScrollTrigger.create({ trigger: root, start: 'top 72%', once: true, onEnter: play })
    const ro = new ResizeObserver(() => {
      measure()
      draw()
    })
    ro.observe(root)
    return () => {
      ro.disconnect()
      trigger.kill()
      tl.kill()
      intro.kill()
    }
  }, [])

  return (
    <div ref={box} className="ab-box relative -mx-5 h-[min(122vw,80svh)] w-[calc(100%+2.5rem)] md:-mx-[6vw] md:w-[calc(100%+12vw)] split:mx-0 split:h-[min(88svh,820px)] split:w-full">
      {/* 01 — local nebula behind the portal */}
      <div data-p="sky" className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="ab-drift-b absolute left-[30%] top-[2%] h-[80%] w-[80%] bg-[radial-gradient(closest-side,rgb(98_76_230/.34),rgb(60_44_160/.14)_55%,transparent)]" />
        <div className="absolute left-[58%] top-[6%] h-[40%] w-[40%] bg-[radial-gradient(closest-side,rgb(190_70_200/.14),transparent)]" />
        <Stars count={40} />
      </div>

      <div data-p="glow" className="ab-glow pointer-events-none bg-[radial-gradient(closest-side,rgb(112_92_255/.34),rgb(80_60_200/.12)_55%,transparent)]" aria-hidden />
      <div data-p="floor" className="pointer-events-none" aria-hidden>
        <div className="ab-floor h-px bg-[linear-gradient(90deg,transparent,rgb(150_140_255/.32)_45%,rgb(150_140_255/.32)_75%,transparent)]" />
        <div className="ab-pool bg-[radial-gradient(closest-side,rgb(120_100_255/.32),transparent)]" />
      </div>

      {/* The real-world reflection on the floor */}
      <div data-p="reflect" className="ab-reflect pointer-events-none -scale-y-100" aria-hidden>
        <div className="ab-shape h-full w-full opacity-[0.1] [mask-image:linear-gradient(to_top,#000,transparent_24%)]">
          <img src="/about/mahi-portrait-560.webp" alt="" className="h-full w-full object-cover blur-[2px]" />
        </div>
      </div>

      {/* The portal / doorway, which becomes the portrait's frame */}
      <div data-p="arch" className="ab-arch">
        <div className="ab-shape absolute inset-0 bg-[#090818]">
          <div data-p="inner" className="absolute inset-0 opacity-0" aria-hidden>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_60%,rgb(124_108_255/.5),rgb(52_40_140/.45)_45%,rgb(10_9_30/.92)_80%)]" />
            <div className="ab-swirl absolute -inset-1/2 bg-[conic-gradient(from_0deg,transparent,rgb(150_120_255/.28),transparent_30%,rgb(90_140_255/.22),transparent_60%,rgb(200_90_220/.16),transparent)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_58%,rgb(236_230_255/.4),transparent_22%)]" />
          </div>
          <div data-p="portrait" className="absolute inset-0">
            <img
              data-p="photo"
              src="/about/mahi-portrait-960.webp"
              srcSet="/about/mahi-portrait-560.webp 560w, /about/mahi-portrait-960.webp 960w"
              sizes="(min-width: 768px) 360px, 60vw"
              alt="Mahi, in an olive T-shirt and jeans, leaning on a green garden gate in front of a palace"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            {/* Rim light: indigo and magenta edges, a vignette that tones the bright sky down, and a base fade into the floor */}
            <div data-p="light" className="pointer-events-none absolute inset-0" aria-hidden>
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_50%_58%,transparent_55%,rgb(14_10_44/.55))]" />
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(92_110_255/.26),transparent_20%,transparent_80%,rgb(190_92_232/.2))]" />
              <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(6_6_16/.85),transparent_16%)]" />
              <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(22_18_70/.38),transparent_34%)]" />
              <div className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgb(196_186_255/.22),inset_0_0_44px_rgb(96_80_230/.42)]" />
            </div>
          </div>
        </div>
        <svg data-p="rim" viewBox="0 0 100 140" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          <defs>
            <linearGradient id="ab-rim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="140">
              <stop offset="0" stopColor="#cbbdff" />
              <stop offset="0.45" stopColor="#8b8cff" />
              <stop offset="0.88" stopColor="#5f9dff" stopOpacity="0.8" />
              <stop offset="1" stopColor="#5f9dff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Stroke widths are set in px from JS (the viewBox scales with the arch). */}
          <path className="ab-breathe" data-w="8" d="M0.5 140V50A49.5 49.5 0 0 1 99.5 50V140" fill="none" stroke="url(#ab-rim)" strokeOpacity="0.22" pathLength={1} strokeDasharray="1" />
          <path data-w="1.5" d="M0.5 140V50A49.5 49.5 0 0 1 99.5 50V140" fill="none" stroke="url(#ab-rim)" pathLength={1} strokeDasharray="1" />
        </svg>
      </div>

      {/* 02 — pixel Mahi and his trail (positioned by the timeline) */}
      {/* He emerges out of the dark: the run layer fades in at the scene's left edge. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_7%)] split:[mask-image:linear-gradient(90deg,transparent,#000_14%)]" aria-hidden>
        {[0, 1].map((i) => (
          <div key={i} data-p="ghost" className="ab-mahi ab-ghost" style={{ animationDelay: `${-0.11 * (i + 1)}s` }} />
        ))}
        <div data-p="mahi" className="ab-mahi" />
      </div>
      <canvas className="pointer-events-none absolute inset-0 h-full w-full opacity-0" aria-hidden />

      {/* 06 — the greeting */}
      <div data-p="term" className="ab-term z-10 rounded-[6px] border border-white/12 bg-[linear-gradient(180deg,rgb(20_17_46/.8),rgb(8_8_22/.88))] shadow-[inset_0_1px_0_rgb(255_255_255/.08),0_18px_40px_-18px_rgb(0_0_0/.8)] backdrop-blur-md">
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
              <span data-p="line" className="inline-block overflow-hidden align-bottom" style={{ width: `${line.text.length}ch` } as CSSProperties}>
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
