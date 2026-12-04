import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { RESUME_PAGE, RESUME_PDF } from './resume'

const PRINT_SECONDS = 4.2

/**
 * The printed résumé: a printer dialog. The printer grows out of the desk printer in the scene
 * (`from`), then the actual résumé page (the PDF, rendered) feeds up out of its slot in steps while
 * the light blinks. Taller than the screen → it scrolls, gliding back to the top once printed.
 * The red PRINT button reprints (or finishes the print if pressed mid-way). Esc / backdrop /
 * Close dismiss it; focus returns to the desk printer button. Reduced motion: printed instantly.
 */
export default function ResumeReceipt({ from, onClose }: { from: () => DOMRect | null; onClose: () => void }) {
  const backdrop = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const win = useRef<HTMLDivElement>(null)
  const paper = useRef<HTMLElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const feed = useRef({ p: 0, h: 0, fits: true })
  const printTween = useRef<gsap.core.Tween | null>(null)
  const closing = useRef(false)
  const [state, setState] = useState<'idle' | 'printing' | 'done'>('idle')
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /** Size the paper window to the space above the printer. */
  const layout = useCallback(() => {
    const p = paper.current!
    const w = win.current!
    const h = p.getBoundingClientRect().height
    const avail = window.innerHeight - body.current!.offsetHeight - controls.current!.offsetHeight - 56
    feed.current.h = h
    feed.current.fits = h <= avail + 1
    w.style.height = `${Math.max(140, Math.min(avail, h))}px`
    settle()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Paper position: hidden in the slot at p = 0, fully out at p = 1 (bottom-anchored). */
  const apply = () => {
    paper.current!.style.transform = `translateY(${(1 - feed.current.p) * 100}%)`
  }

  /** Printed and taller than the window: put it in flow so the window scrolls (from the top). */
  const settle = () => {
    const long = feed.current.p >= 1 && !feed.current.fits
    const p = paper.current!
    const w = win.current!
    p.style.position = long ? 'relative' : ''
    w.style.overflowY = long ? 'auto' : 'hidden'
    apply()
  }

  const print = useCallback(() => {
    printTween.current?.kill()
    const f = feed.current
    win.current!.scrollTop = 0
    if (reduce()) {
      f.p = 1
      settle()
      setState('done')
      return
    }
    f.p = 0
    settle()
    setState('printing')
    const t = { v: 0 }
    printTween.current = gsap.to(t, {
      v: 1,
      duration: PRINT_SECONDS,
      ease: 'none',
      onUpdate: () => {
        // Thermal printers feed in little steps.
        f.p = Math.floor(t.v * 56) / 56
        apply()
      },
      onComplete: () => {
        f.p = 1
        settle()
        // Long receipt: it's now scrollable — hold on the end that just printed, then glide to the top.
        const w = win.current!
        if (w.style.overflowY === 'auto') {
          w.scrollTop = w.scrollHeight
          gsap.to(w, { scrollTop: 0, duration: 1.1, ease: 'power2.inOut', delay: 0.4 })
        }
        setState('done')
      },
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pressPrint = () => {
    if (state === 'printing') printTween.current?.progress(1)
    else print()
  }

  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    printTween.current?.kill()
    const tl = gsap.timeline({ onComplete: onClose })
    tl.to([body.current, win.current, controls.current], { y: 40, autoAlpha: 0, duration: 0.35, ease: 'power2.in', stagger: 0.03 }, 0)
    tl.to(backdrop.current, { autoAlpha: 0, duration: 0.35 }, 0.1)
  }, [onClose])

  // Enter: the printer grows out of the desk printer, then prints.
  useLayoutEffect(() => {
    layout()
    const r = from()
    const b = body.current!.getBoundingClientRect()
    const tl = gsap.timeline()
    tl.fromTo(backdrop.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: 'power1.out' }, 0)
    if (r && !reduce()) {
      const s = r.width / b.width
      tl.fromTo(
        body.current,
        { x: r.left + r.width / 2 - (b.left + b.width / 2), y: r.top + r.height / 2 - (b.top + b.height / 2), scale: s, autoAlpha: 0.4 },
        { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.75, ease: 'expo.out' },
        0,
      )
    } else tl.fromTo(body.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 0)
    tl.fromTo(controls.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }, 0.45)
    tl.call(print, [], reduce() ? 0 : 0.55)
    return () => {
      tl.kill()
      printTween.current?.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true })
    const html = document.documentElement
    const gap = window.innerWidth - html.clientWidth
    const prev = { overflow: html.style.overflow, pad: html.style.paddingRight }
    html.style.overflow = 'hidden'
    if (gap > 0) html.style.paddingRight = `${gap}px`
    const root = backdrop.current!.parentElement!
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'Tab') {
        // Keep focus inside the dialog.
        const items = Array.from(root.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
        if (!items.length) return
        const i = items.indexOf(document.activeElement as HTMLElement)
        const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : i === items.length - 1 ? 0 : i + 1
        e.preventDefault()
        items[next].focus()
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', layout)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', layout)
      html.style.overflow = prev.overflow
      html.style.paddingRight = prev.pad
    }
  }, [close, layout])

  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby="resume-title" className="fixed inset-0 z-[100]">
      <div ref={backdrop} onClick={close} className="absolute inset-0 bg-[rgb(14_9_11/.84)] opacity-0 backdrop-blur-md" />

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end px-4 pb-[max(16px,3vh)]">
        {/* Paper window: the receipt rises out of the slot (its bottom edge is the slot). */}
        <div ref={win} className="receipt-window pointer-events-auto relative z-20 -mb-[18px] w-[min(600px,88vw)] overflow-hidden">
          <a
            ref={paper as unknown as React.Ref<HTMLAnchorElement>}
            href={RESUME_PDF}
            target="_blank"
            rel="noopener noreferrer"
            className="resume-sheet absolute inset-x-0 bottom-0 block cursor-zoom-in will-change-transform"
          >
            <h2 id="resume-title" className="sr-only">
              Mahendran S — résumé (opens the PDF in a new tab)
            </h2>
            <img src={RESUME_PAGE} alt="" draggable={false} className="block h-auto w-full select-none" width={1240} height={1754} />
          </a>
        </div>

        {/* The printer */}
        <div ref={body} className={`receipt-printer pointer-events-auto relative z-10 ${state === 'printing' ? 'receipt-buzz' : ''}`} style={{ height: 150, width: 'min(680px, 96vw)', borderRadius: 30 }}>
          <span className="absolute inset-x-[26px] top-[16px] h-[7px] rounded-full bg-[#1d1718]" aria-hidden />
          <span className="absolute inset-x-[34px] top-[22px] h-[2px] bg-[#cfc4b4]" aria-hidden />
          <span className="absolute inset-x-[22px] top-[42px] h-px bg-[#d9cfbf]" aria-hidden />
          <span className="absolute bottom-6 left-7 font-mono text-[0.95rem] font-bold tracking-[0.02em] text-[#2a2224]" aria-hidden>
            mahi_print
          </span>
          <span
            className={`absolute right-[112px] top-[86px] size-2 rounded-full ${state === 'done' ? 'bg-[#4fd27a] shadow-[0_0_8px_#4fd27a]' : 'receipt-led bg-[#ffb02e] shadow-[0_0_8px_#ffb02e]'}`}
            aria-hidden
          />
          <button
            type="button"
            onClick={pressPrint}
            className="receipt-print absolute right-6 top-[54px] grid size-[66px] place-items-center rounded-full font-mono text-[0.68rem] font-extrabold tracking-[0.14em] text-[#fff1ea]"
          >
            PRINT
            <span className="sr-only">{state === 'printing' ? ' — finish printing' : ' my résumé again'}</span>
          </button>
        </div>

        <div ref={controls} className="pointer-events-auto mt-4 flex flex-wrap items-center justify-center gap-3">
          <span className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-cream/55" aria-live="polite">
            {state === 'printing' ? 'Printing… press print to finish' : state === 'done' ? 'Printed · press print to reprint' : ' '}
          </span>
          {(
            <a
              href={RESUME_PDF}
              download="Mahendran_S_Resume.pdf"
              className="rounded-full border border-primary/70 bg-primary px-4 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-ink transition-colors hover:bg-cream"
            >
              Download PDF
            </a>
          )}
          <button
            ref={closeBtn}
            type="button"
            onClick={close}
            className="rounded-full border border-cream/30 bg-[rgb(28_20_24/.8)] px-4 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-cream transition-colors hover:border-primary hover:text-primary"
          >
            Close <span aria-hidden>· Esc</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
