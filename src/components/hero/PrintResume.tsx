import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import { feedPaper, printerStore, resetPaper } from '../../scene/printer/printerStore'

const loadReceipt = () => import('./ResumeReceipt')
const ResumeReceipt = lazy(loadReceipt)

/**
 * The desk printer's HTML side: an invisible button kept over the 3D printer by the scene
 * (printerStore.anchor), with a "Print résumé" chip under it. Click → the paper starts feeding
 * on the desk, then the printing dialog opens out of the printer.
 */
export default function PrintResume() {
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(false)
  const btn = useRef<HTMLButtonElement | null>(null)
  const ref = useCallback((el: HTMLButtonElement | null) => {
    btn.current = el
    printerStore.anchor = el
  }, [])
  const chip = useRef<HTMLButtonElement | null>(null)
  const chipRef = useCallback((el: HTMLButtonElement | null) => {
    chip.current = el
    printerStore.fallback = el
  }, [])
  const opener = useRef<HTMLButtonElement | null>(null)
  const from = useCallback(() => opener.current?.getBoundingClientRect() ?? null, [])

  const start = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (open) return
    opener.current = e.currentTarget
    setSeen(true)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduce) feedPaper(0.9)
    // Let the paper start out of the desk printer, then open the big one.
    Promise.all([loadReceipt(), new Promise((r) => setTimeout(r, reduce ? 0 : 520))]).then(() => setOpen(true))
  }

  return (
    <>
      <button
        ref={ref}
        type="button"
        onClick={start}
        onPointerEnter={() => void loadReceipt()}
        onFocus={() => void loadReceipt()}
        aria-haspopup="dialog"
        aria-label="Print my résumé"
        className="group pointer-events-auto invisible absolute left-0 top-0 z-20 cursor-pointer rounded-xl outline-none focus-visible:shadow-[0_0_0_2px_#ff692e]"
      >
        <span
          className={`pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full border border-cream/25 bg-[rgb(28_18_22/.78)] px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-cream/90 backdrop-blur-sm transition-opacity duration-300 ${
            seen ? 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100' : 'about-hint'
          }`}
        >
          <span className="mr-1.5 inline-block size-1.5 translate-y-[-1px] rounded-full bg-[#e0382a] align-middle" aria-hidden />
          Print résumé
        </span>
      </button>
      {/* Phones: the printer is framed out, so a chip in the scene's bottom-left corner opens it. */}
      <button
        ref={chipRef}
        type="button"
        onClick={start}
        onPointerEnter={() => void loadReceipt()}
        aria-haspopup="dialog"
        className="invisible absolute bottom-3 left-3 z-20 flex items-center gap-2 rounded-md border border-cream/30 bg-[rgb(28_18_22/.82)] px-3 py-2 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-cream backdrop-blur-sm transition-colors hover:border-primary hover:text-primary"
      >
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
          <path d="M4.5 6V2h7v4M4.5 11.5h-2v-5.5h11v5.5h-2M4.5 9.5h7V14h-7z" strokeLinejoin="round" />
        </svg>
        Print résumé
      </button>
      {open && (
        <Suspense fallback={null}>
          <ResumeReceipt
            from={from}
            onClose={() => {
              setOpen(false)
              resetPaper()
              opener.current?.focus({ preventScroll: true })
            }}
          />
        </Suspense>
      )}
    </>
  )
}
