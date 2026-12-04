import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useReveal } from '../../hooks/useReveal'
import AboutHero from './AboutHero'
import CreateSection from './CreateSection'
import JourneySection from './JourneySection'
import Skyline from './Skyline'

gsap.registerPlugin(SplitText)

/**
 * /about — told in three chapters: 01 who I am (the workstation, with Mahi's photo on the CRT),
 * 02 what I create, 03 my journey (a pixel Mahi runs the timeline), closing on a pixel skyline.
 */
export default function AboutPage() {
  const root = useRef<HTMLDivElement>(null)
  useReveal(root)

  // Hero copy rises in on arrival (chapter headings below reveal on scroll via useReveal).
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = root.current!
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el)
      const split = SplitText.create(q('h1'), { type: 'words', mask: 'words' })
      gsap
        .timeline({ delay: 0.1 })
        .fromTo(q('[data-a="chip"], [data-a="kicker"]'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.08 }, 0)
        .from(split.words, { yPercent: 105, duration: 0.8, ease: 'power3.out', stagger: 0.08, onComplete: () => split.revert() }, 0.2)
        .fromTo(q('[data-a="copy"]'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.12 }, 0.55)
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={root} className="relative overflow-x-clip bg-night">
      {/* A faint dusk glow down the page */}
      <div className="pointer-events-none absolute inset-x-0 top-[80svh] h-[60%] bg-[radial-gradient(60%_50%_at_70%_40%,rgb(120_60_120/.12),transparent)]" aria-hidden />
      <AboutHero />
      <main className="relative">
        <CreateSection />
        <div className="h-20 lg:h-28" />
        <JourneySection />
        <Skyline />
      </main>
    </div>
  )
}
