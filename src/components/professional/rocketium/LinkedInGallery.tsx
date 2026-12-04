import { useCallback, useMemo, useState } from 'react'
import { AnimatePresence, useMotionValue, useSpring } from 'motion/react'
import Stars from '../../ui/Stars'
import { CarouselCard, CarouselViewer, Float, Overlay, type Slide } from '../shared/floating'
import { ROCKETIUM_LINKEDIN } from './linkedinPosts'
import PointerHint from '../../ui/PointerHint'

const POSTS = ROCKETIUM_LINKEDIN.map((d) => ({
  id: d.id,
  title: d.title,
  slides: d.pages.map((p): Slide => ({ src: p.src, small: p.src.replace(/\.webp$/, '-480.webp') })),
}))

/** Where each post floats on the stage (lg): staggered heights, opposite drift directions. */
const PLACES = [
  { className: 'lg:col-span-5 lg:col-start-2', depth: -14, bob: 8, delay: 0 },
  { className: 'lg:col-span-5 lg:col-start-7 lg:mt-24', depth: 12, bob: 10, delay: 1.1 },
]

/**
 * Rocketium LinkedIn carousels in the same floating gallery as the paid ads: each post is a deck
 * that drifts with the pointer and bobs, plays its slides on hover, and flies into a slide viewer.
 */
export default function LinkedInGallery() {
  const [open, setOpen] = useState<string | null>(null)
  const [index, setIndex] = useState<Record<string, number>>({})
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 50, damping: 16 })
  const sy = useSpring(my, { stiffness: 50, damping: 16 })
  const close = useCallback(() => setOpen(null), [])
  // One stable setter per post, so a deck's hover timer isn't restarted by every render.
  const setters = useMemo(() => Object.fromEntries(POSTS.map((p) => [p.id, (f: (i: number) => number) => setIndex((m) => ({ ...m, [p.id]: f(m[p.id] ?? 0) }))])), [])
  const post = POSTS.find((p) => p.id === open)

  return (
    <div
      data-reveal
      className="relative mt-7 overflow-hidden rounded-[10px] border border-white/10 bg-black split:mt-[calc(32*var(--px))]"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set(((e.clientX - r.left) / r.width - 0.5) * 2)
        my.set(((e.clientY - r.top) / r.height - 0.5) * 2)
      }}
      onPointerLeave={() => {
        mx.set(0)
        my.set(0)
      }}
    >
      <Stars count={50} />
      <div className="relative grid grid-cols-1 gap-x-14 gap-y-14 px-6 pb-20 pt-10 sm:grid-cols-2 lg:grid-cols-12 lg:px-14 lg:pt-14">
        {POSTS.map((p, i) => (
          <Float key={p.id} mx={sx} my={sy} depth={PLACES[i % PLACES.length].depth} bob={PLACES[i % PLACES.length].bob} delay={PLACES[i % PLACES.length].delay} className={PLACES[i % PLACES.length].className}>
            <CarouselCard
              slides={p.slides}
              layoutKey={`li-${p.id}`}
              index={index[p.id] ?? 0}
              setIndex={setters[p.id]}
              hidden={open === p.id}
              onOpen={() => setOpen(p.id)}
              title={p.title}
              kicker={`LinkedIn carousel · ${p.slides.length} slides`}
              label={`Open the LinkedIn carousel “${p.title}” (${p.slides.length} slides)`}
            />
          </Float>
        ))}
      </div>
      <p className="absolute bottom-3 left-5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/40">
        <PointerHint text={`${POSTS.length} carousels · hover to play · click to open`} />
      </p>

      <AnimatePresence>
        {post && (
          <Overlay key={post.id} kicker={`LinkedIn carousel · ${post.slides.length} slides`} title={post.title} onClose={close}>
            <CarouselViewer slides={post.slides} layoutKey={`li-${post.id}`} index={index[post.id] ?? 0} setIndex={setters[post.id]} />
          </Overlay>
        )}
      </AnimatePresence>
    </div>
  )
}
