import { Component, lazy, Suspense, useEffect, useState, type ReactNode, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useBreakpoint } from '../../../hooks/useBreakpoint'
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion'
import { parallaxInput } from '../environment/ParallaxLayer'
import { SceneLoader } from '../../ui/LatticeLoader'
import type { Ground } from './DreamworldScene'

gsap.registerPlugin(ScrollTrigger)

const DreamworldScene = lazy(() => import('./DreamworldScene'))

/** No WebGL (or a GPU hiccup) → keep the painted sky and lose nothing else. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * The dreamworld behind the Experimental Work hero: a CSS dusk sky (always there — it is the
 * fallback and the loading state) with the Three.js world on top.
 *
 * - Renders only while on screen and the tab is visible; ambient motion off under reduced motion.
 * - `low` detail on phones / ≤4-core devices.
 * - Measures `anchor` (the DOM box the characters stand in) so the foreground island sits
 *   exactly under their feet at every size.
 */
export default function DreamworldBackground({ anchor, className = '' }: { anchor: RefObject<HTMLElement | null>; className?: string }) {
  const [box, setBox] = useState<HTMLDivElement | null>(null)
  const [inView, setInView] = useState(true)
  const [visible, setVisible] = useState(() => document.visibilityState === 'visible')
  const [ground, setGround] = useState<Ground | null>(null)
  const [ready, setReady] = useState(false)
  const reduced = usePrefersReducedMotion()
  const mobile = useBreakpoint() === 'mobile'
  const quality = mobile || (navigator.hardwareConcurrency ?? 8) <= 4 ? 'low' : 'full'
  const animate = inView && visible && !reduced

  useEffect(() => {
    if (!box) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting))
    io.observe(box)
    const onVis = () => setVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVis)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [box])

  // Characters' ground point, in canvas pixels.
  useEffect(() => {
    const el = anchor.current
    if (!box || !el) return
    const measure = () => {
      const c = box.getBoundingClientRect()
      const a = el.getBoundingClientRect()
      setGround((g) => {
        const next = { x: a.left + a.width / 2 - c.left, y: a.bottom - c.top, w: a.width }
        return g && Math.abs(g.x - next.x) + Math.abs(g.y - next.y) + Math.abs(g.w - next.w) < 0.5 ? g : next
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(box)
    ro.observe(el)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [anchor, box])

  // Pointer + scroll parallax inputs (read by ParallaxLayer inside the canvas).
  useEffect(() => {
    if (!box || reduced) return
    const onMove = (e: PointerEvent) => {
      parallaxInput.x = (e.clientX / window.innerWidth) * 2 - 1
      parallaxInput.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    const st = ScrollTrigger.create({ trigger: box, start: 'top top', end: 'bottom top', onUpdate: (self) => (parallaxInput.scroll = self.progress) })
    return () => {
      window.removeEventListener('pointermove', onMove)
      st.kill()
      parallaxInput.x = parallaxInput.y = parallaxInput.scroll = 0
    }
  }, [box, reduced])

  return (
    <div ref={setBox} className={`pointer-events-none overflow-hidden ${className}`} aria-hidden>
      {/* Dusk sky: near-black violet → lavender → pink → peach horizon → back to the page surface. */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#171015_0%,#2a1934_16%,#55396d_36%,#9b6496_54%,#d98f9e_64%,#f0ad8f_70%,#b97ea0_78%,#4a2c52_90%,#171015_100%)]" />
      <SceneBoundary>
        <Suspense fallback={null}>
          <DreamworldScene settings={{ animate, quality }} ground={ground} active={inView && visible} onReady={() => setReady(true)} />
        </Suspense>
      </SceneBoundary>
      <SceneLoader ready={ready} label="Loading dreamworld" className="inset-x-0 bottom-[22%]" />
      {/* Legibility behind the heading (a top scrim on narrow screens, where copy spans the width). */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(23_16_21/.7)_0%,rgb(23_16_21/.45)_32%,rgb(23_16_21/0)_46%)] lg:bg-[radial-gradient(46%_40%_at_22%_34%,rgb(23_16_21/.55)_0%,rgb(23_16_21/0)_100%)]" />
    </div>
  )
}
