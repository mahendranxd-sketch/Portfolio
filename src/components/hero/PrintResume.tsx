import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { feedPaper, printerStore, resetPaper } from '../../scene/printer/printerStore'
import { journey } from '../../scene/journey/journeyState'
import { RESUME_PAGE } from './resume'

const loadReceipt = () => import('./ResumeReceipt')
const ResumeReceipt = lazy(loadReceipt)

/** The printed page must be decoded before it starts feeding (warmed on hover / focus). */
let pageReady: Promise<void> | null = null
const warmPage = () => {
  if (!pageReady) {
    const img = new Image()
    img.src = RESUME_PAGE
    pageReady = img.decode().catch(() => {})
  }
  return pageReady
}
const warm = () => {
  void loadReceipt()
  void warmPage()
}

const PrinterIcon = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden>
    <path d="M4.5 6V2h7v4M4.5 11.5h-2v-5.5h11v5.5h-2M4.5 9.5h7V14h-7z" strokeLinejoin="round" />
  </svg>
)

/**
 * The desk printer's HTML side.
 * - An invisible button the scene keeps over the 3D printer (printerStore.anchor), with a label.
 * - Cursor gravity (fine pointers): within a radius of the printer the site's viewfinder corners
 *   appear at the cursor and get pulled toward the printer; close enough they snap onto it, the
 *   printer perks up toward you, and a click anywhere in that zone prints.
 * - Phones (printer framed out): a "Print résumé" chip in the scene's corner.
 * Click → paper feeds out of the desk printer, then the printing dialog opens out of it.
 */
export default function PrintResume() {
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(false)
  const btn = useRef<HTMLButtonElement | null>(null)
  const frame = useRef<HTMLSpanElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const busy = useRef(false)
  const ref = useCallback((el: HTMLButtonElement | null) => {
    btn.current = el
    printerStore.anchor = el
  }, [])
  const chipRef = useCallback((el: HTMLButtonElement | null) => {
    printerStore.fallback = el
  }, [])
  const from = useCallback(() => opener.current?.getBoundingClientRect() ?? null, [])

  const start = useCallback((origin: HTMLButtonElement | null) => {
    if (busy.current || !origin) return
    busy.current = true
    opener.current = origin
    setSeen(true)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduce) feedPaper(0.9)
    // Let the paper start out of the desk printer, then open the big one.
    Promise.all([loadReceipt(), warmPage(), new Promise((r) => setTimeout(r, reduce ? 0 : 520))]).then(() => setOpen(true))
  }, [])

  // Cursor gravity
  useEffect(() => {
    const b = btn.current
    const f = frame.current
    if (!b || !f || !window.matchMedia('(pointer: fine)').matches) return
    const parent = b.parentElement!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dur = reduce ? 0 : 0.32
    const to = {
      x: gsap.quickTo(f, 'left', { duration: dur, ease: 'power3.out' }),
      y: gsap.quickTo(f, 'top', { duration: dur, ease: 'power3.out' }),
      w: gsap.quickTo(f, 'width', { duration: dur, ease: 'power3.out' }),
      h: gsap.quickTo(f, 'height', { duration: dur, ease: 'power3.out' }),
      o: gsap.quickTo(f, 'opacity', { duration: 0.2, ease: 'power1.out' }),
    }
    let snapped = false
    const setSnapped = (on: boolean) => {
      if (on === snapped) return
      snapped = on
      b.dataset.snapped = on ? '1' : '0'
      parent.style.cursor = on ? 'pointer' : ''
    }
    const release = () => {
      to.o(0)
      setSnapped(false)
      printerStore.attract = 0
      journey.invalidate()
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || busy.current || getComputedStyle(b).visibility !== 'visible') return release()
      const r = b.getBoundingClientRect()
      const pr = parent.getBoundingClientRect()
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right)
      const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)
      const radius = Math.max(150, r.width * 0.9)
      const pull = Math.max(0, 1 - Math.hypot(dx, dy) / radius)
      if (pull <= 0) return release()
      // Partial pull while approaching, then a snap.
      setSnapped(pull > 0.5)
      const t = snapped ? 1 : pull * 0.55
      const cx = e.clientX - pr.left
      const cy = e.clientY - pr.top
      const box = { x: r.left - pr.left - 12, y: r.top - pr.top - 12, w: r.width + 24, h: r.height + 24 }
      to.x(cx - 20 + (box.x - (cx - 20)) * t)
      to.y(cy - 20 + (box.y - (cy - 20)) * t)
      to.w(40 + (box.w - 40) * t)
      to.h(40 + (box.h - 40) * t)
      to.o(Math.min(1, pull * 2.2))
      printerStore.attract = snapped ? 1 : pull * 0.45
      printerStore.lean = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / radius))
      journey.invalidate()
    }
    // Snapped: a click anywhere in the zone prints (the button itself handles its own clicks).
    const onClick = (e: MouseEvent) => {
      if (!snapped || (e.target as Element).closest('a, button')) return
      start(b)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', release)
    parent.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', release)
      parent.removeEventListener('click', onClick)
      parent.style.cursor = ''
      printerStore.attract = 0
    }
  }, [start])

  return (
    <>
      {/* Viewfinder corners pulled onto the printer (cursor gravity) */}
      <span ref={frame} className="magnet-frame pointer-events-none absolute left-0 top-0 z-20 size-10 opacity-0" aria-hidden>
        {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
          <span key={c} className={`frame-corner frame-corner-${c}`} />
        ))}
      </span>

      <button
        ref={ref}
        type="button"
        onClick={(e) => start(e.currentTarget)}
        onPointerEnter={warm}
        onFocus={warm}
        aria-haspopup="dialog"
        aria-label="Print my résumé"
        data-snapped="0"
        className="group pointer-events-auto invisible absolute left-0 top-0 z-20 cursor-pointer rounded-xl outline-none"
      >
        {/* Keyboard focus gets the same corners */}
        <span className="frame-blend pointer-events-none absolute -inset-3 opacity-0 group-focus-visible:opacity-100" aria-hidden>
          {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
            <span key={c} className={`frame-corner frame-corner-${c} !translate-x-0 !translate-y-0 !opacity-100`} />
          ))}
        </span>
        <span className={`print-label pointer-events-none absolute left-1/2 top-full mt-4 -translate-x-1/2 ${seen ? '' : 'print-label-hint'}`}>
          <span className="print-label-led" aria-hidden />
          <PrinterIcon className="opacity-80" />
          <span className="print-label-text">
            <span className="print-label-idle">Print résumé</span>
            <span className="print-label-armed" aria-hidden>
              Click to print
            </span>
          </span>
          <kbd className="print-label-key" aria-hidden>
            PDF
          </kbd>
        </span>
      </button>

      {/* Phones: the printer is framed out, so a chip in the scene's bottom-left corner opens it. */}
      <button
        ref={chipRef}
        type="button"
        onClick={(e) => start(e.currentTarget)}
        aria-haspopup="dialog"
        className="invisible absolute bottom-3 left-3 z-20 flex items-center gap-2 rounded-md border border-cream/30 bg-[rgb(28_18_22/.82)] px-3 py-2 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-cream backdrop-blur-sm transition-colors hover:border-primary hover:text-primary"
      >
        <PrinterIcon />
        Print résumé
      </button>

      {open && (
        <Suspense fallback={null}>
          <ResumeReceipt
            from={from}
            onClose={() => {
              setOpen(false)
              busy.current = false
              resetPaper()
              opener.current?.focus({ preventScroll: true })
            }}
          />
        </Suspense>
      )}
    </>
  )
}
