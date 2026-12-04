import { useCallback, useMemo, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { CarouselCard, CarouselViewer, Float, FloatingStage, Overlay, SheetCard, SheetViewer, placeFor, type Slide } from '../shared/floating'
import type { KfDoc } from './kissflowContent'

const slidesOf = (d: KfDoc): Slide[] => d.pages.map((p) => ({ src: p.src, small: p.src.replace(/\.webp$/, '-320.webp') }))
const kickerOf = (d: KfDoc) => (d.pages.length > 1 ? `${d.kind} · ${d.pages.length} pages` : d.kind)

/**
 * Kissflow documents in the floating gallery. Multi-page documents (e-books, brochure) are decks
 * that play their pages on hover and open into the page viewer; single tall pages (case studies,
 * one pagers) are sheets that scroll themselves on hover and open into a scrolling reader.
 */
export default function DocGallery({ docs, hint }: { docs: KfDoc[]; hint: string }) {
  const [open, setOpen] = useState<string | null>(null)
  const [index, setIndex] = useState<Record<string, number>>({})
  const close = useCallback(() => setOpen(null), [])
  const setters = useMemo(() => Object.fromEntries(docs.map((d) => [d.id, (f: (i: number) => number) => setIndex((m) => ({ ...m, [d.id]: f(m[d.id] ?? 0) }))])), [docs])
  const doc = docs.find((d) => d.id === open)

  return (
    <>
      <FloatingStage hint={hint}>
        {(mx, my) =>
          docs.map((d, i) => {
            const place = placeFor(i, docs.length)
            const key = `kf-${d.id}`
            const first = d.pages[0]
            return (
              <Float key={d.id} mx={mx} my={my} depth={place.depth} bob={place.bob} delay={place.delay} className={place.className}>
                {d.pages.length > 1 ? (
                  <CarouselCard
                    slides={slidesOf(d)}
                    layoutKey={key}
                    ratio={first.w / first.h}
                    index={index[d.id] ?? 0}
                    setIndex={setters[d.id]}
                    hidden={open === d.id}
                    onOpen={() => setOpen(d.id)}
                    title={d.title}
                    kicker={kickerOf(d)}
                    label={`Open “${d.title}” (${d.kind}, ${d.pages.length} pages)`}
                    hint="Hover to flip the pages · click to open"
                  />
                ) : (
                  <SheetCard
                    src={first.src}
                    w={first.w}
                    h={first.h}
                    layoutKey={key}
                    hidden={open === d.id}
                    onOpen={() => setOpen(d.id)}
                    title={d.title}
                    kicker={kickerOf(d)}
                    label={`Read “${d.title}” (${d.kind})`}
                  />
                )}
              </Float>
            )
          })
        }
      </FloatingStage>
      <AnimatePresence>
        {doc && (
          <Overlay key={doc.id} kicker={kickerOf(doc)} title={doc.title} onClose={close}>
            {doc.pages.length > 1 ? (
              <CarouselViewer slides={slidesOf(doc)} layoutKey={`kf-${doc.id}`} ratio={doc.pages[0].w / doc.pages[0].h} index={index[doc.id] ?? 0} setIndex={setters[doc.id]} />
            ) : (
              <SheetViewer src={doc.pages[0].src} layoutKey={`kf-${doc.id}`} title={doc.title} />
            )}
          </Overlay>
        )}
      </AnimatePresence>
    </>
  )
}
