import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import HeroNav from '../hero/HeroNav'
import ASCIIText from '../ui/ASCIIText/ASCIIText'
import { SceneLoader } from '../ui/LatticeLoader'
import PhotoPreview from './PhotoPreview'
import type { ScreenRect } from '../../scene/about/AboutScene'

// The 3D workstation is its own chunk; the copy paints first.
const AboutScene = lazy(() => import('../../scene/about/AboutScene'))

const PORTRAIT = {
  src: '/about/mahi-portrait-960.webp',
  alt: 'Mahi, in an olive T-shirt and jeans, leaning on a green garden gate in front of a palace',
  // Must match the screen texture's crop in AboutScene (PORTRAIT_OBJECT_POSITION).
  objectPosition: '50% 38.3%',
}

const FolderIcon = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
    <path d="M1.75 3.75h4.1l1.4 1.5h7v7.5H1.75z" strokeLinejoin="round" />
  </svg>
)

/**
 * About hero: who Mahi is on the left; on the right the homepage workstation, recomposed — the
 * CRT shows his photo and pixel Mahi stands on the desk. The screen is a real button: it opens the
 * full portrait, which grows out of the monitor.
 */
export default function AboutHero() {
  const [ready, setReady] = useState(false)
  const [hasRect, setHasRect] = useState(false)
  const rect = useRef<ScreenRect | null>(null)
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  // The screen moves with the camera parallax: position the button directly, no re-render per frame.
  const place = useCallback(() => {
    const r = rect.current
    const b = button.current
    if (!r || !b) return
    b.style.left = `${r.left}px`
    b.style.top = `${r.top}px`
    b.style.width = `${r.width}px`
    b.style.height = `${r.height}px`
  }, [])
  const onRect = useCallback(
    (r: ScreenRect) => {
      rect.current = r
      setHasRect(true)
      place()
    },
    [place],
  )
  const buttonRef = useCallback(
    (el: HTMLButtonElement | null) => {
      button.current = el
      place()
    },
    [place],
  )
  const screenRect = useCallback(() => button.current?.getBoundingClientRect() ?? null, [])
  // Decode the full portrait before the preview opens (warmed on hover / focus), so its first frame is never blank.
  const decoded = useRef<Promise<void> | null>(null)
  const warm = useCallback(() => {
    if (!decoded.current) {
      const img = new Image()
      img.src = PORTRAIT.src
      decoded.current = img.decode().catch(() => {})
    }
    return decoded.current
  }, [])
  const openPreview = useCallback(() => {
    setSeen(true)
    warm().then(() => setOpen(true))
  }, [warm])

  return (
    <section aria-labelledby="about-title" className="relative isolate flex flex-col split:block split:h-svh split:min-h-[640px] split:max-h-[1000px]">
      <HeroNav active="About Me" page={{ home: '/' }} />

      <div className="relative z-10 px-5 pt-8 md:px-[5.5vw] split:pointer-events-none split:absolute split:inset-y-0 split:left-0 split:flex split:w-[44%] split:flex-col split:justify-center split:pt-16">
        <div className="split:pointer-events-auto">
          <p data-a="chip" className="inline-flex items-center gap-2 rounded-full border border-cream/20 px-3.5 py-1.5 text-[0.85rem] text-cream/80">
            <FolderIcon />
            <span className="text-cream/40">/</span>
            about-me
          </p>
          <p data-a="kicker" className="mt-7 font-mono text-[0.78rem] uppercase tracking-[0.2em] text-primary">01 — Who I am</p>
          <h1 id="about-title" className="sr-only">
            Hey, I’m Mahi.
          </h1>
          {/* "Hey!" in waving ASCII (React Bits ASCIIText, WebGL2): tilts toward the pointer, scrambles
              on hover, ripples on click. Its box is wider than the word so tilt/waves never clip; the
              negative margins pull the word's left edge in line with the copy. */}
          <div aria-hidden className="about-ascii relative">
            <ASCIIText
              text="Hey!"
              asciiFontSize={8}
              colors={['#ff6188', '#fc9867', '#ffd866']}
              textScale={1}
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
          <p data-a="copy" className="mt-6 max-w-[29rem] text-[1.05rem] leading-[1.65] text-cream/70 split:text-[1.12rem]">
            I’m a curious creator who loves to explore, build and learn — turning ideas into <span className="text-primary">real experiences</span> through design, technology and AI.
          </p>
          <p data-a="copy" className="mt-7 flex items-center gap-3 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-cream/50">
            <span className="h-px w-8 bg-primary" aria-hidden />
            Visual Designer &amp; Creative Technologist
          </p>
        </div>
      </div>

      {/* The workstation: full-bleed on the right (split), a block under the copy (stacked). */}
      <div className="relative mt-8 h-[min(112vw,72svh)] w-full split:absolute split:inset-y-0 split:right-0 split:mt-0 split:h-auto split:w-[64%]">
        <div className={`about-feather absolute inset-0 bg-[#24161c] transition-opacity duration-700 ease-out ${ready ? 'opacity-100' : 'opacity-0'}`}>
          <Suspense fallback={null}>
            <AboutScene onReady={() => setReady(true)} onScreenRect={onRect} />
          </Suspense>
        </div>
        {/* Legibility under the nav (the window is bright) */}
        <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-40 bg-gradient-to-b from-night/90 via-night/45 to-transparent split:block" aria-hidden />
        <SceneLoader ready={ready} label="Loading workspace" className="inset-0" />

        {/* The monitor screen, as a button over the canvas */}
        {hasRect && ready && (
          <>
            <button
              ref={buttonRef}
              type="button"
              onClick={openPreview}
              onPointerEnter={warm}
              onFocus={warm}
              aria-label="Open Mahi’s photo"
              aria-haspopup="dialog"
              className="group absolute z-10 cursor-zoom-in rounded-[6px] outline-none ring-primary/0 transition-[box-shadow] duration-300 hover:shadow-[0_0_0_2px_rgb(255_105_46/.75),0_0_40px_rgb(255_105_46/.25)] focus-visible:shadow-[0_0_0_2px_rgb(255_105_46),0_0_40px_rgb(255_105_46/.3)]"
            >
              <span
                className={`pointer-events-none absolute left-1/2 top-full mt-3 -translate-x-1/2 whitespace-nowrap rounded-full border border-cream/25 bg-[rgb(28_18_22/.78)] px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-cream/85 backdrop-blur-sm transition-opacity duration-300 ${
                  seen ? 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100' : 'about-hint'
                }`}
              >
                <span className="mr-1.5 inline-block size-1.5 translate-y-[-1px] rounded-full bg-primary align-middle" aria-hidden />
                Click the screen
              </span>
            </button>
          </>
        )}
      </div>

      {open && <PhotoPreview {...PORTRAIT} from={screenRect} onClosed={() => {
        setOpen(false)
        button.current?.focus({ preventScroll: true })
      }} />}
    </section>
  )
}
