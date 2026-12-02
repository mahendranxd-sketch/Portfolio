import { useEffect, useId, useRef, useState } from 'react'
import type { ExperimentalProject } from '../data/collections'

const Dots = () => (
  <span className="flex gap-1.5" aria-hidden>
    {[0, 1, 2].map((i) => (
      <span key={i} className="size-[7px] bg-primary" />
    ))}
  </span>
)

/**
 * In-page case-study reader: a modal <dialog> (focus trap, Esc, inert page come with it) holding
 * a browser-style frame. The case study's panels are stacked edge to edge at their exact
 * proportions, so the published page reads as one continuous scroll. A progress bar tracks the
 * scroll; the page behind stays locked. Closing returns focus to the button that opened it.
 */
export default function CaseStudyReader({ project, onClose }: { project: ExperimentalProject; onClose: () => void }) {
  const study = project.caseStudy!
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const [progress, setProgress] = useState(0)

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

  const host = new URL(study.source).host.replace(/^www\./, '')
  const path = new URL(study.source).pathname

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      // A click on the dimmed area (the dialog box itself, outside the frame) closes it.
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className="case-reader m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-3 text-cream backdrop:bg-[#0d080b]/85 backdrop:backdrop-blur-[3px] open:flex open:flex-col open:items-center sm:p-5"
    >
      <header className="flex w-full max-w-[1180px] items-center gap-3 pb-3">
        <div className="min-w-0">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-primary">
            Case study · {String(study.pages.length).padStart(2, '0')} panels
          </p>
          <h2 id={titleId} className="truncate font-display text-[1.05rem] font-bold tracking-[-0.01em] sm:text-[1.25rem]">
            {project.title}
          </h2>
        </div>
        <span className="ml-auto hidden font-mono text-[0.72rem] tabular-nums text-cream/55 sm:block" aria-hidden>
          {Math.round(progress * 100)}%
        </span>
        <a
          href={study.source}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-[4px] border border-cream/25 px-3 py-2 font-mono text-[0.7rem] uppercase tracking-[0.08em] text-cream/85 btn-sweep hover:border-primary hover:text-[#1b100c] [--sweep:#ff692e]"
        >
          {study.sourceLabel} ↗
        </a>
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label="Close case study"
          className="grid size-9 shrink-0 place-items-center rounded-[4px] border border-cream/25 text-[1.1rem] leading-none btn-sweep hover:border-primary hover:text-[#1b100c] [--sweep:#ff692e]"
        >
          ×
        </button>
      </header>

      <div className="relative flex min-h-0 w-full max-w-[1180px] flex-1 flex-col overflow-hidden rounded-[10px] border-2 border-[#e8cfa8]/70 bg-black shadow-[10px_10px_0_0_rgb(0_0_0/.5)]">
        <div className="flex items-center gap-3 border-b-2 border-[#e8cfa8]/70 bg-[#1b100c] px-3 py-2">
          <Dots />
          <span className="min-w-0 flex-1 truncate rounded-[4px] bg-black/40 px-2.5 py-1 font-mono text-[0.68rem] text-cream/60">
            {host}
            <span className="text-cream/35">{path}</span>
          </span>
        </div>
        <span className="pointer-events-none absolute inset-x-0 top-[calc(2.4rem+2px)] z-10 h-[3px] origin-left bg-primary" style={{ transform: `scaleX(${progress})` }} aria-hidden />

        <div
          ref={scroller}
          tabIndex={0}
          onScroll={onScroll}
          aria-label={`${project.title} — case study, scrollable`}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none [scrollbar-color:#ff692e_transparent] [scrollbar-width:thin]"
        >
          {study.pages.map((p, i) => (
            <img
              key={p.src}
              src={p.src}
              width={p.w}
              height={p.h}
              loading={i < 2 ? 'eager' : 'lazy'}
              decoding="async"
              alt={i === 0 ? `${project.title} — case study` : `Case study panel ${i + 1} of ${study.pages.length}`}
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
      </div>
    </dialog>
  )
}
