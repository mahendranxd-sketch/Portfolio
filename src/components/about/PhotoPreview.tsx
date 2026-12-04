import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { PORTRAIT_CROP } from '../../scene/about/AboutScene'
import { preparePaper, type Box, type Paper } from './paper'

const ASPECT = 3 / 4

/** Centred target box for the full portrait. */
function finalRect(): Box {
  const pad = window.innerWidth < 640 ? 20 : 48
  let h = Math.min(window.innerHeight - pad * 2 - 56, 920)
  let w = h * ASPECT
  if (w > window.innerWidth - pad * 2) {
    w = window.innerWidth - pad * 2
    h = w / ASPECT
  }
  return { left: (window.innerWidth - w) / 2, top: (window.innerHeight - h) / 2 - 12, width: w, height: h }
}

const box = (r: DOMRect): Box => ({ left: r.left, top: r.top, width: r.width, height: r.height })

/** Warm-up (hover / focus / tap on the screen): decode the photo and put the paper sheet on the GPU. */
export function preparePreview(src: string): Promise<Paper | null> {
  const img = new Image()
  img.src = src
  return Promise.all([img.decode().catch(() => {}), preparePaper(src, PORTRAIT_CROP)]).then(([, paper]) => paper)
}

const OPEN = 1.25
const CLOSE = 1.05

/**
 * Full-size portrait that peels off the monitor screen like a sheet of paper, flutters across and
 * lands flat in the centre (see paper.ts); closing plays the same flight back onto the screen.
 * While flying it's the WebGL sheet; once landed it's a plain <img> (crisp, selectable by screen
 * readers). Esc, the backdrop and the close button all close it; focus returns to the screen button.
 * Reduced motion or no WebGL: a simple cross-fade.
 */
export default function PhotoPreview({
  src,
  alt,
  paper,
  from,
  onClosed,
}: {
  src: string
  alt: string
  /** From preparePreview(); null → fade instead of fly. */
  paper: Paper | null
  from: () => DOMRect | null
  onClosed: () => void
}) {
  const frame = useRef<HTMLDivElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const chrome = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const closing = useRef(false)
  const tl = useRef<gsap.core.Timeline | null>(null)
  // Flight state: progress, sheet opacity, wave clock, the screen box it started from.
  const fl = useRef({ p: 0, alpha: 0, time: 0, last: 0, start: null as Box | null })

  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const draw = () => {
    const f = fl.current
    if (!paper || !f.start) return
    const now = performance.now()
    f.time += f.last ? Math.min(0.05, (now - f.last) / 1000) : 0
    f.last = now
    paper.draw(f.start, finalRect(), f.p, f.time, 1, f.alpha)
  }
  const attach = () => {
    if (paper && host.current && paper.canvas.parentNode !== host.current) {
      host.current.appendChild(paper.canvas)
      paper.resize()
    }
  }

  const close = () => {
    if (closing.current) return
    closing.current = true
    tl.current?.kill()
    const f = fl.current
    const r = from()
    const t = gsap.timeline({ onComplete: onClosed })
    t.to(chrome.current, { opacity: 0, duration: 0.15 }, 0)
    if (paper && r && !reduce()) {
      // Hand over from the <img> to the sheet in one frame, then fly back onto the screen.
      f.start = box(r)
      f.alpha = 1
      f.last = 0
      attach()
      draw()
      gsap.set(frame.current, { opacity: 0 })
      const d = Math.max(0.45, CLOSE * f.p)
      t.to(f, { p: 0, duration: d, ease: 'power1.inOut', onUpdate: draw }, 0)
      t.to(f, { alpha: 0, duration: 0.16, ease: 'none', onUpdate: draw }, d - 0.04)
      t.to(backdrop.current, { autoAlpha: 0, duration: 0.45, ease: 'power1.out' }, Math.max(0, d - 0.45))
    } else {
      t.to(frame.current, { autoAlpha: 0, duration: 0.2 }, 0)
      t.to(backdrop.current, { autoAlpha: 0, duration: 0.3, ease: 'power1.out' }, 0.05)
    }
    tl.current = t
  }

  useLayoutEffect(() => {
    const f = fl.current
    const r = from()
    gsap.set(frame.current, { ...finalRect(), opacity: 0 })
    const t = gsap.timeline()
    t.fromTo(backdrop.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power1.out' }, 0)
    if (paper && r && !reduce()) {
      f.start = box(r)
      attach()
      draw()
      // Fade the sheet in over the screen (the 3D screen is slightly tinted), then fly.
      t.to(f, { alpha: 1, duration: 0.12, ease: 'none', onUpdate: draw }, 0)
      t.to(f, { p: 1, duration: OPEN, ease: 'power1.inOut', onUpdate: draw }, 0)
      // Landed: swap to the <img> in the same frame the sheet is cleared.
      t.call(() => {
        gsap.set(frame.current, { opacity: 1 })
        paper.clear()
      })
    } else {
      t.to(frame.current, { opacity: 1, duration: 0.25 }, 0)
    }
    t.fromTo(chrome.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }, paper && r && !reduce() ? OPEN - 0.3 : 0)
    tl.current = t
    return () => {
      t.kill()
      paper?.clear()
      paper?.canvas.remove()
    }
    // `from` is read once at open; later reads happen in close().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true })
    // Lock page scroll without a layout jump.
    const html = document.documentElement
    const gap = window.innerWidth - html.clientWidth
    const prev = { overflow: html.style.overflow, pad: html.style.paddingRight }
    html.style.overflow = 'hidden'
    if (gap > 0) html.style.paddingRight = `${gap}px`
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'Tab') {
        e.preventDefault() // the close button is the only control
        closeBtn.current?.focus()
      }
    }
    const onResize = () => {
      paper?.resize()
      if (!closing.current) gsap.set(frame.current, finalRect())
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
      html.style.overflow = prev.overflow
      html.style.paddingRight = prev.pad
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Photo of Mahi" className="fixed inset-0 z-[100]">
      <div ref={backdrop} onClick={close} className="absolute inset-0 bg-[rgb(16_10_12/.82)] opacity-0 backdrop-blur-md" />
      <div ref={host} className="pointer-events-none absolute inset-0" />
      <div ref={frame} onClick={close} className="fixed cursor-zoom-out overflow-hidden rounded-[18px] opacity-0 shadow-[0_40px_120px_-30px_rgb(0_0_0/.9)]">
        <img src={src} alt={alt} draggable={false} className="h-full w-full select-none object-cover" />
      </div>
      <div ref={chrome} className="pointer-events-none fixed inset-x-0 bottom-4 flex items-center justify-center gap-3 opacity-0 sm:bottom-6">
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-cream/60">The real Mahi</span>
        <button
          ref={closeBtn}
          type="button"
          onClick={close}
          className="pointer-events-auto rounded-full border border-cream/30 bg-[rgb(28_20_24/.8)] px-4 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-cream transition-colors hover:border-primary hover:text-primary"
        >
          Close <span aria-hidden>· Esc</span>
        </button>
      </div>
    </div>,
    document.body,
  )
}
