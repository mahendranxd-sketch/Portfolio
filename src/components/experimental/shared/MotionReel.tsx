import { useEffect, useRef, useState, type CSSProperties } from 'react'
import HoverCorners from '../../ui/HoverCorners'
import type { Collection, ExperimentalProject } from '../data/collections'

/** Reel card height (px); width follows each video's own ratio, so nothing is cropped. */
const CARD_H = 'clamp(10rem, 16vw, 15rem)'

/** Full-size player with sound, in a native modal <dialog> (Esc / backdrop closes). */
function VideoOverlay({ project, onClose }: { project: ExperimentalProject; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dialog.current
    if (d && !d.open) d.showModal()
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = prev
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-label={project.title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className="case-reader m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-4 text-cream backdrop:bg-black/90 backdrop:backdrop-blur-[3px] open:flex open:flex-col open:items-center open:justify-center"
    >
      <div className="flex w-full max-w-[min(92vw,1100px)] items-center justify-between gap-3 pb-3">
        <p className="font-display text-[1.15rem] font-bold text-white">{project.title}</p>
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label="Close video"
          className="btn-sweep grid size-9 place-items-center rounded-[4px] border border-white/25 text-[1.1rem] leading-none hover:border-primary hover:text-[#1b100c] [--sweep:#ff692e]"
        >
          ×
        </button>
      </div>
      <video
        src={project.cover}
        controls
        autoPlay
        playsInline
        className="max-h-[82dvh] max-w-[min(92vw,1100px)] rounded-[8px] border border-white/15 bg-black"
        style={{ aspectRatio: `${project.media!.w} / ${project.media!.h}` }}
      />
    </dialog>
  )
}

function ReelCard({ project, copy, onOpen }: { project: ExperimentalProject; copy: boolean; onOpen: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const { w, h } = project.media!
  return (
    <button
      type="button"
      tabIndex={copy ? -1 : 0}
      aria-hidden={copy || undefined}
      aria-label={copy ? undefined : `Play ${project.title}`}
      onClick={onOpen}
      onPointerEnter={() => video.current?.pause()}
      onPointerLeave={() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches && video.current?.play()}
      onFocus={() => video.current?.pause()}
      onBlur={() => video.current?.play()}
      className="group cursor-view relative shrink-0"
      style={{ height: CARD_H, aspectRatio: `${w} / ${h}` }}
    >
      <span className="block h-full w-full overflow-hidden rounded-[8px] border border-white/10 bg-black transition-[border-color] duration-300 group-hover:border-white/40 group-focus-visible:border-white/40">
        <video ref={video} src={project.cover} muted loop playsInline autoPlay preload="metadata" className="h-full w-full object-contain" />
      </span>
      <span className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-[8px] bg-gradient-to-t from-black/85 to-transparent px-3 pb-3 pt-10 text-left opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        <span className="block font-display text-[0.95rem] font-bold leading-tight text-white">{project.title}</span>
        <span className="mt-1 block font-mono text-[0.6rem] uppercase tracking-[0.12em] text-white/60">Click to play with sound</span>
      </span>
      <HoverCorners tone="white" />
    </button>
  )
}

/**
 * Motion & AI: a dark, curved video wall. The row is tilted in 3D so it recedes into the left
 * edge and comes close on the right, and it drifts right → left in an endless loop (two
 * identical runs). Videos autoplay muted; hovering pauses the reel and that video and shows its
 * name; clicking plays it full size with sound. Reduced motion: still row, scroll sideways.
 */
export default function MotionReel({ collection }: { collection: Collection }) {
  const [open, setOpen] = useState<ExperimentalProject | null>(null)
  const run = (copy: boolean) => (
    <div className="flex shrink-0 items-center gap-4 pr-4" {...(copy ? { 'data-copy': '' } : {})}>
      {collection.projects.map((p) => (
        <ReelCard key={p.id} project={p} copy={copy} onOpen={() => setOpen(p)} />
      ))}
    </div>
  )
  return (
    <div className="reel relative overflow-hidden rounded-[10px] border border-white/10 bg-black py-[clamp(3rem,7vw,6rem)]" data-reveal>
      <div className="reel-stage" style={{ perspective: '1800px', perspectiveOrigin: '30% 50%' } as CSSProperties}>
        <div className="reel-tilt">
          <div className="reel-track flex w-max">
            {run(false)}
            {run(true)}
          </div>
        </div>
      </div>
      {/* Fade the far (left) end into the dark. */}
      <span className="pointer-events-none absolute inset-y-0 left-0 w-[22%] bg-gradient-to-r from-black to-transparent" aria-hidden />
      <p className="absolute bottom-3 right-5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/40">Hover to pause · click to play</p>
      {open && <VideoOverlay project={open} onClose={() => setOpen(null)} />}
    </div>
  )
}
