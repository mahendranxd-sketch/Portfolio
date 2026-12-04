import { lazy, Suspense, useRef, useState } from 'react'
import { SceneLoader } from '../ui/LatticeLoader'
import { useEscapeScroll } from '../../hooks/useEscapeScroll'
import HeroNav from './HeroNav'
import HeroContent, { ScrollCue } from './HeroContent'
import MusicToggle from './MusicToggle'
import PrintResume from './PrintResume'
import AnchoredPathCards from '../selection/AnchoredPathCards'
import StackedPathCards from '../selection/StackedPathCards'

// The WebGL scene is code-split so the HTML layer paints immediately.
const HeroScene = lazy(() => import('../../scene/HeroScene'))

/**
 * split (landscape ≥768px): copy over a full-bleed scene, exactly one viewport tall.
 * stacked (phones, portrait tablets): copy first, scene fills the remaining viewport height.
 */
export default function Hero() {
  const section = useRef<HTMLElement>(null)
  const [ready, setReady] = useState(false)
  useEscapeScroll(section)

  return (
    <section
      ref={section}
      id="top"
      aria-label="Introduction"
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-night split:block split:h-svh split:min-h-[600px]"
    >
      {/* Layers 01–06: 3D workstation */}
      <div className="relative order-last min-h-[min(300px,38svh)] w-full flex-1 split:absolute split:inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_70%_40%,#6b4a6e_0%,#2a1a22_60%,#1c1418_100%)]" aria-hidden />
        <Suspense fallback={null}>
          <HeroScene onReady={() => setReady(true)} />
        </Suspense>
        {/* Until the workstation's first frame: the lattice loader, centred in the scene (right of the copy on split layouts). */}
        <SceneLoader ready={ready} label="Loading workstation" className="inset-0 split:left-[48%]" />
        {/* Kept over the desk printer by the scene (hidden until the scene is ready / once the journey starts). */}
        {ready && <PrintResume />}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-night to-transparent split:hidden" aria-hidden />
      </div>

      {/* Legibility scrims for the HTML layer (Layer 07) over the scene. */}
      <div className="pointer-events-none absolute inset-0 z-[1] hidden split:block" data-journey="scrim" aria-hidden>
        <div className="absolute inset-y-0 left-0 w-[64%] bg-[linear-gradient(90deg,rgb(30_18_28/.8)_0%,rgb(30_18_28/.52)_45%,rgb(30_18_28/0)_100%)] xl:w-[55%]" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[rgb(24_14_22/.55)] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[26vh] bg-gradient-to-t from-[rgb(20_12_16/.78)] to-transparent" />
      </div>

      <div className="relative z-10 split:pointer-events-none split:h-full [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <HeroNav />
        <div className="relative">
          <div data-journey="copy">
            <HeroContent />
          </div>
          <StackedPathCards />
        </div>
      </div>
      {/* After the nav in DOM order (tab order); shares the canvas box on split layouts. */}
      <AnchoredPathCards />

      {/* Hero footer: scroll cue (left) and music toggle (right) on one baseline. Stays put while pinned. */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-30 flex items-end justify-between split:inset-x-[6vw] split:bottom-[clamp(1.75rem,5vh,3.5rem)]">
        <ScrollCue />
        <div className="ml-auto">
          <MusicToggle />
        </div>
      </div>
    </section>
  )
}
