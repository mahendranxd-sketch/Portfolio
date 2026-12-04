import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import ASCIIText from '../ui/ASCIIText/ASCIIText'

/**
 * Word widths are in units of the box height (--ah): JetBrains Mono is 0.6em per glyph and the
 * ASCIIText plane is ~0.5 box-heights tall per unit of textScale, so a word is
 * scale × chars × 0.2308 box-heights wide. `shift` moves the (always centred) word so its left
 * edge lines up with the copy below; the box is 1.9 box-heights wide.
 */
const BOX = 1.9
const EDGE = 0.0185 // the glyphs' left bearing, measured against the copy column
const WORDS = [
  { text: 'Hey!', scale: 1 },
  { text: 'I’m Mahi', scale: 0.75 },
].map((w) => {
  const width = w.scale * Array.from(w.text).length * 0.2308
  return { ...w, shift: width / 2 + EDGE - BOX / 2 }
})

/** ASCII cell size: 8px at a 380px box for "Hey!" (as designed), scaled with the box and the word, so
 * the smaller "I’m Mahi" and phone-sized boxes keep enough cells per letter to stay readable. */
const cellFor = (boxHeight: number, scale: number) => Math.max(4, Math.min(8, Math.round((boxHeight * scale) / 47.5)))

const DECODE = 1.4 // ASCIIText's decode intro
const HOLD = 2 // fully formed, before it leaves
const OUT = 0.5
const IN = 0.55

/**
 * The hero greeting: "Hey!" decodes in, holds, dissolves (fade + lift + blur), and "I’m Mahi"
 * decodes in its place, then back again, forever. The ASCII canvas stays mounted; only its text
 * changes, while the word is invisible. Reduced motion: a static "Hey!".
 */
export default function AsciiGreeting() {
  const [index, setIndex] = useState(0)
  const inner = useRef<HTMLDivElement>(null)
  const [boxHeight, setBoxHeight] = useState(380)
  const word = WORDS[index]

  useEffect(() => {
    const box = inner.current!.parentElement!
    const ro = new ResizeObserver(() => setBoxHeight(box.clientHeight))
    ro.observe(box)
    return () => ro.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = inner.current!
    const tl = gsap.timeline({ repeat: -1, delay: DECODE + HOLD + 0.15 })
    const swap = (to: number) => {
      tl.to(el, { autoAlpha: 0, y: -10, filter: 'blur(8px)', duration: OUT, ease: 'power2.in' })
      tl.call(() => setIndex(to))
      tl.fromTo(
        el,
        { autoAlpha: 0, y: 10, filter: 'blur(8px)' },
        { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: IN, ease: 'power2.out', immediateRender: false },
        '+=0.12',
      )
      tl.to({}, { duration: DECODE - IN + HOLD })
    }
    swap(1)
    swap(0)
    return () => {
      tl.kill()
      gsap.set(el, { clearProps: 'opacity,visibility,transform,filter' })
    }
  }, [])

  return (
    <div ref={inner} className="absolute inset-0">
      {/* Separate element: GSAP owns the outer one's transform (and clears `translate` with it). */}
      <div className="absolute inset-0" style={{ translate: `calc(var(--ah) * ${word.shift.toFixed(4)}) 0` }}>
        <ASCIIText
          text={word.text}
          replayIntro
          asciiFontSize={cellFor(boxHeight, word.scale)}
          colors={['#ff6188', '#fc9867', '#ffd866']}
          textScale={word.scale}
          blocks={0.9}
          waves={1}
          waveSpeed={1}
          chroma={1}
          tilt={1}
          hueShift={1}
          scramble={0.6}
          clickRipple
          idle
          interactive
          fontFamily="'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
          charset={" .'`^\",:;Il!i~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$"}
        />
      </div>
    </div>
  )
}
