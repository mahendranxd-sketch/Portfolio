import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { useReveal } from '../../hooks/useReveal'
import AboutHero from './AboutHero'
import CreateSection from './CreateSection'
import JourneySection from './JourneySection'
import ConnectFooter from './ConnectFooter'
import Stars from '../ui/Stars'

/**
 * /about — told in three chapters: 01 who I am (the workstation, with Mahi's photo on the CRT),
 * 02 what I create, 03 my journey (a pixel Mahi runs the timeline), closing on a Lightfall footer where pixel Mahi invites you to connect on LinkedIn.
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
      gsap
        .timeline({ delay: 0.1 })
        .fromTo(q('[data-a="chip"], [data-a="kicker"]'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.08 }, 0)
        .fromTo(q('.about-ascii'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'power1.out' }, 0.15)
        .fromTo(q('[data-a="copy"]'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.12 }, 0.55)
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={root} className="relative overflow-x-clip bg-night">
      <AboutHero />
      {/* Below the hero: deep space, like the work pages — black, faint stars, a hairline down each edge. */}
      <div className="relative isolate bg-black">
        <span className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden>
          <Stars count={180} />
          <span className="space-ruler absolute inset-y-0 left-6 hidden md:block lg:left-8" />
          <span className="space-ruler absolute inset-y-0 right-6 hidden md:block lg:right-8" />
        </span>
        {/* The hero's dusk melts into the dark */}
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-48 bg-gradient-to-b from-night to-transparent" aria-hidden />
        <main className="relative pt-6">
          <CreateSection />
          <div className="h-20 lg:h-28" />
          <JourneySection />
        </main>
        <div className="h-20 lg:h-28" />
        <ConnectFooter />
      </div>
    </div>
  )
}
