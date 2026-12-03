import { useEffect, useId, useRef, useState } from 'react'
import type { ExperimentalProject } from '../data/collections'

const Dots = () => (
  <span className="flex gap-1.5" aria-hidden>
    {[0, 1, 2].map((i) => (
      <span key={i} className="size-[7px] bg-primary" />
    ))}
  </span>
)

/** Desktop previews are laid out at this viewport width and scaled to fit, so sites show their desktop breakpoint. */
const DESKTOP_VW = 1440

const BTN = 'btn-sweep shrink-0 rounded-[4px] border border-cream/25 px-3 py-2 font-mono text-[0.7rem] uppercase tracking-[0.08em] text-cream/85 hover:border-primary hover:text-[#1b100c] [--sweep:#ff692e]'

/**
 * In-page reader: a modal <dialog> (focus trap, Esc, inert page come with it) holding a
 * browser-style frame. Two modes:
 *  - case study — the panels stacked edge to edge at their exact proportions, read as one
 *    continuous scroll with a progress bar;
 *  - live preview — the live site playing in an iframe, with a desktop / mobile toggle (desktop
 *    renders a true 1440 px viewport scaled to fit, so the site never drops to its tablet
 *    breakpoint) and links to the live site and its marketplace listing.
 * The page behind stays locked; closing returns focus to the button that opened it.
 */
export default function CaseStudyReader({ project, onClose }: { project: ExperimentalProject; onClose: () => void }) {
  const study = project.caseStudy
  const live = project.livePreview
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const [progress, setProgress] = useState(0)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [loaded, setLoaded] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // Desktop: a DESKTOP_VW-wide viewport scaled down to the frame (never up). Mobile: the frame's own width.
  const scale = device === 'desktop' && box.w > 0 ? Math.min(1, box.w / DESKTOP_VW) : 1
  const frameStyle = device === 'desktop' && box.w > 0 ? { width: Math.max(box.w, DESKTOP_VW), height: box.h / scale, transform: `scale(${scale})`, transformOrigin: '0 0' } : undefined

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (!d.open) d.showModal()
    scroller.current?.focus()
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    // No close() here: unmounting removes the dialog from the top layer by itself, and a close
    // event during cleanup would bounce straight back into onClose.
    return () => {
      root.style.overflow = prev
    }
  }, [])

  const onScroll = () => {
    const el = scroller.current
    if (!el) return
    const max = el.scrollHeight - el.clientHeight
    setProgress(max > 0 ? el.scrollTop / max : 0)
  }

  // Portrait documents (e-books, brochures…) read at page width, not full screen.
  const narrow = !live && !!study?.kind
  const src = live ? live.url : study!.source
  const address = src ? new URL(src) : null
  const host = address ? address.host.replace(/^www\./, '') : project.title
  const path = address && address.pathname !== '/' ? address.pathname : ''

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      // A click on the dimmed area (the dialog box itself, outside the frame) closes it.
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className="case-reader m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-3 text-cream backdrop:bg-[#0d080b]/85 backdrop:backdrop-blur-[3px] open:flex open:flex-col open:items-center sm:p-5"
    >
      <header className={`flex w-full flex-wrap items-center gap-3 pb-3 ${narrow ? 'max-w-[860px]' : 'max-w-[1440px]'}`}>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-primary">
            {live ? `Live preview · ${live.label ?? 'Framer template'}` : `${study!.kind ?? 'Case study'} · ${String(study!.pages.length).padStart(2, '0')} ${study!.kind ? 'pages' : 'panels'}`}
          </p>
          <h2 id={titleId} className="truncate font-display text-[1.05rem] font-bold tracking-[-0.01em] sm:text-[1.25rem]">
            {project.title}
          </h2>
        </div>
        {live ? (
          <>
            <div role="group" aria-label="Preview width" className="hidden rounded-[4px] border border-cream/20 p-0.5 sm:flex">
              {(['desktop', 'mobile'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={device === d}
                  onClick={() => setDevice(d)}
                  className={`rounded-[3px] px-2.5 py-1.5 font-mono text-[0.66rem] uppercase tracking-[0.08em] transition-colors duration-200 ${device === d ? 'bg-cream text-[#1b100c]' : 'text-cream/65 hover:text-cream'}`}
                >
                  {d}
                </button>
              ))}
            </div>
            <a href={live.url} target="_blank" rel="noopener noreferrer" className={BTN}>
              Live site ↗
            </a>
            {live.marketplace && (
              <a href={live.marketplace} target="_blank" rel="noopener noreferrer" className={`${BTN} hidden sm:inline-block`}>
                Marketplace ↗
              </a>
            )}
          </>
        ) : (
          <>
            <span className="hidden font-mono text-[0.72rem] tabular-nums text-cream/55 sm:block" aria-hidden>
              {Math.round(progress * 100)}%
            </span>
            {study!.source && (
              <a href={study!.source} target="_blank" rel="noopener noreferrer" className={BTN}>
                {study!.sourceLabel} ↗
              </a>
            )}
          </>
        )}
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label={live ? 'Close preview' : 'Close case study'}
          className="btn-sweep grid size-9 shrink-0 place-items-center rounded-[4px] border border-cream/25 text-[1.1rem] leading-none hover:border-primary hover:text-[#1b100c] [--sweep:#ff692e]"
        >
          ×
        </button>
      </header>

      <div
        className={`relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-[10px] border-2 border-[#e8cfa8]/70 bg-black shadow-[10px_10px_0_0_rgb(0_0_0/.5)] transition-[max-width] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none ${
          device === 'mobile' && live ? 'max-w-[420px]' : narrow ? 'max-w-[860px]' : 'max-w-[1440px]'
        }`}
      >
        <div className="flex items-center gap-3 border-b-2 border-[#e8cfa8]/70 bg-[#1b100c] px-3 py-2">
          <Dots />
          <span className="min-w-0 flex-1 truncate rounded-[4px] bg-black/40 px-2.5 py-1 font-mono text-[0.68rem] text-cream/60">
            {host}
            <span className="text-cream/35">{path}</span>
          </span>
        </div>

        {live ? (
          <div ref={stage} className="relative min-h-0 flex-1 overflow-hidden bg-[#f4f2ee]">
            <iframe
              style={frameStyle}
              src={live.url}
              title={`${project.title} — live preview`}
              onLoad={() => setLoaded(true)}
              className={`absolute left-0 top-0 h-full w-full border-0 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
              referrerPolicy="no-referrer-when-downgrade"
            />
            {!loaded && (
              <span className="absolute inset-0 grid place-items-center bg-[#140b08] font-mono text-[0.72rem] uppercase tracking-[0.12em] text-cream/60" aria-live="polite">
                <span className="flex items-center gap-3">
                  <span className="size-2 animate-pulse bg-primary" aria-hidden /> Loading live site…
                </span>
              </span>
            )}
          </div>
        ) : (
          <>
            <span className="pointer-events-none absolute inset-x-0 top-[calc(2.4rem+2px)] z-10 h-[3px] origin-left bg-primary" style={{ transform: `scaleX(${progress})` }} aria-hidden />
            <div
              ref={scroller}
              tabIndex={0}
              onScroll={onScroll}
              aria-label={`${project.title} — case study, scrollable`}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none [scrollbar-color:#ff692e_transparent] [scrollbar-width:thin]"
            >
              {study!.pages.map((p, i) => (
                <img
                  key={p.src}
                  src={p.src}
                  width={p.w}
                  height={p.h}
                  loading={i < 2 ? 'eager' : 'lazy'}
                  decoding="async"
                  alt={i === 0 ? `${project.title} — case study` : `Case study panel ${i + 1} of ${study!.pages.length}`}
                  className="block h-auto w-full select-none"
                  draggable={false}
                />
              ))}
            </div>
            <span
              className={`pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-cream/20 bg-[#1b100c]/85 px-3 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-cream/75 transition-opacity duration-300 ${progress > 0.02 ? 'opacity-0' : 'opacity-100'}`}
              aria-hidden
            >
              Scroll to read ↓
            </span>
          </>
        )}
      </div>
    </dialog>
  )
}
