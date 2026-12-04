import { useEffect, useRef, useState } from 'react'
import Folder from '../ui/Folder/Folder'
import { paintDither, type Craft } from './ditherArt'
import { Divider, SectionHead } from './shared'

const Glyph = ({ d }: { d: string }) => (
  <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
)

const CRAFTS: { id: Craft; title: string; line: string; glyph: string }[] = [
  { id: 'design', title: 'Design', line: 'Brand, product, campaigns', glyph: 'M3 3h11v11H3zM11 11l6 6M8 6h3' },
  { id: 'motion', title: 'Motion', line: 'Visual stories in motion', glyph: 'M5 3.5v13L16 10z' },
  { id: 'web', title: 'Web & App', line: 'Build and ship experiences', glyph: 'M7 5L2 10l5 5M13 5l5 5-5 5' },
  { id: 'three', title: '3D Scenes', line: 'Create immersive visuals', glyph: 'M10 2l7 4v8l-7 4-7-4V6zM3 6l7 4 7-4M10 10v8' },
  { id: 'ai', title: 'AI Workflows', line: 'Ideate, generate and refine', glyph: 'M10 2v3M10 15v3M2 10h3M15 10h3M5 5l2 2M13 13l2 2M15 5l-2 2M7 13l-2 2' },
]

/** One paper in the folder: title on top (it's what peeks out when closed), dithered art, the line. */
function CraftCard({ craft }: { craft: (typeof CRAFTS)[number] }) {
  const art = useRef<HTMLCanvasElement>(null)
  useEffect(() => paintDither(art.current!, craft.id), [craft.id])
  return (
    <div className="craft-card">
      <h3 className="craft-card-title">
        <span className="text-primary">
          <Glyph d={craft.glyph} />
        </span>
        {craft.title}
      </h3>
      <canvas ref={art} className="craft-card-art" aria-hidden />
      <p className="craft-card-line">{craft.line}</p>
    </div>
  )
}

const ITEMS = CRAFTS.map((c) => ({ title: c.title, content: <CraftCard craft={c} /> }))

/**
 * 02 — What I create: a folder labelled "Now I can create" (React Bits Folder) holding five papers,
 * one per craft, each with dithered dot-art. It springs open the first time it scrolls into view;
 * click it to close / reopen, click a paper to zoom it, drag papers around.
 */
export default function CreateSection() {
  const wrap = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState(1.4)
  const [open, setOpen] = useState(false)
  const [narrow, setNarrow] = useState(false)

  // Fit the open spread (≈ 2.75 folder widths) to the column.
  useEffect(() => {
    const el = wrap.current!
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth
      // Phones: the papers stack instead of spreading, so the folder can be much bigger.
      setNarrow(w < 560)
      setSize(w < 560 ? Math.min(1.5, w / (224 * 1.2)) : Math.max(0.62, Math.min(1.7, w / (224 * 2.75))))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Open once, a beat after the folder's intro, the first time it's well in view.
  useEffect(() => {
    const el = wrap.current!
    let t = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        t = window.setTimeout(() => setOpen(true), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1100)
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearTimeout(t)
    }
  }, [])

  return (
    <section aria-labelledby="create-title" className="px-5 md:px-[5.5vw]">
      <Divider />
      <SectionHead
        id="create-title"
        index="02"
        kicker="What I create"
        title={
          <>
            A wider creative playground <span className="text-primary">with AI.</span>
          </>
        }
      >
        AI has expanded my creative playground. From visual design and motion to websites, apps and 3D scenes, I enjoy experimenting with new tools, while understanding the fundamentals behind what I’m building — and creating results that feel{' '}
        <span className="text-primary">intentionally designed</span>, not just AI-generated.
      </SectionHead>

      <div ref={wrap} className="mx-auto mt-10 flex max-w-[1240px] flex-col items-center lg:mt-14">
        <div className="craft-folder flex w-full justify-center" style={{ paddingTop: `${size * (narrow ? 175 : 150)}px`, paddingBottom: `${size * 40}px` }}>
          <Folder
            frontLabel="Now I can create"
            frontNote="05 crafts"
            items={ITEMS}
            open={open}
            onOpenChange={setOpen}
            mode="flap"
            variant="solid"
            layout={narrow ? 'stack' : 'spread'}
            color="#ff692e"
            paperColor="#17111a"
            tabPosition="right"
            openOn="click"
            size={size}
            tilt={0.5}
            speed={1}
            bounce={0.4}
            peek
            intro
            draggable
            zoomOnClick
            closeOnOutsideClick={false}
            theme="dark"
          />
        </div>
        <p className="mt-2 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-cream/45">
          {open ? (narrow ? 'Tap a card to zoom · tap the folder to close' : 'Click a card to zoom · drag to play · click the folder to close') : narrow ? 'Tap the folder to open' : 'Click the folder to open'}
        </p>
      </div>
    </section>
  )
}
