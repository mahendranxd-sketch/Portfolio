import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'

const ASPECT = 3 / 4

/** Centred target box for the full portrait. */
function finalRect() {
  const pad = window.innerWidth < 640 ? 20 : 48
  let h = Math.min(window.innerHeight - pad * 2 - 56, 920)
  let w = h * ASPECT
  if (w > window.innerWidth - pad * 2) {
    w = window.innerWidth - pad * 2
    h = w / ASPECT
  }
  return { left: (window.innerWidth - w) / 2, top: (window.innerHeight - h) / 2 - 12, width: w, height: h }
}

/**
 * Full-size portrait that grows out of the monitor screen (`from`, viewport rect) and shrinks back
 * into it on close. One element tweens its box; the image inside is object-fit: cover with the
 * same crop as the screen texture, so the first and last frames match the monitor. Esc, the
 * backdrop and the close button all close it; focus returns to the screen button.
 */
export default function PhotoPreview({
  src,
  alt,
  objectPosition,
  from,
  onClosed,
}: {
  /** Decoded before opening (see AboutHero), so the first frame is never blank. */
  src: string
  alt: string
  objectPosition: string
  from: () => DOMRect | null
  onClosed: () => void
}) {
  const frame = useRef<HTMLDivElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const chrome = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const closing = useRef(false)
  const tween = useRef<gsap.core.Timeline | null>(null)

  const close = () => {
    if (closing.current) return
    closing.current = true
    tween.current?.kill()
    const r = from()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tl = gsap.timeline({ onComplete: onClosed })
    tl.to(chrome.current, { opacity: 0, duration: 0.15 }, 0)
    if (r && !reduce) tl.to(frame.current, { left: r.left, top: r.top, width: r.width, height: r.height, borderRadius: 6, duration: 0.55, ease: 'power3.inOut' }, 0)
    else tl.to(frame.current, { autoAlpha: 0, duration: 0.2 }, 0)
    tl.to(backdrop.current, { autoAlpha: 0, duration: 0.4, ease: 'power1.out' }, reduce ? 0 : 0.15)
    tween.current = tl
  }

  useLayoutEffect(() => {
    const el = frame.current!
    const r = from()
    const to = finalRect()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tl = gsap.timeline()
    tl.fromTo(backdrop.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: 'power1.out' }, 0)
    if (r && !reduce) tl.fromTo(el, { left: r.left, top: r.top, width: r.width, height: r.height, borderRadius: 6 }, { ...to, borderRadius: 18, duration: 0.7, ease: 'expo.out' }, 0)
    else tl.fromTo(el, { ...to, borderRadius: 18, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 0)
    tl.fromTo(chrome.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }, reduce ? 0 : 0.45)
    tween.current = tl
    return () => {
      tl.kill()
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
      <div ref={frame} onClick={close} className="fixed overflow-hidden shadow-[0_40px_120px_-30px_rgb(0_0_0/.9)] will-change-[left,top,width,height]">
        <img src={src} alt={alt} draggable={false} className="h-full w-full select-none object-cover" style={{ objectPosition }} />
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
