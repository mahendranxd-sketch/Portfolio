import { useLayoutEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { journey } from '../scene/journey/journeyState'

gsap.registerPlugin(ScrollTrigger)

/** Mirrors the `split` Tailwind variant in index.css. */
const SPLIT_QUERY = '(min-width: 768px) and (min-aspect-ratio: 6/5)'
/** Pinned scroll distances, in viewport heights (timeline units are viewport heights too). */
const ESCAPE_LENGTH = 2.6 // TASK 03 — unchanged
const SELECT_LENGTH = 0.6 // TASK 05 — compact two-path reveal

/**
 * Pins the hero and scrubs the journey with native vertical scrolling:
 * escape (Mahi leaves the CRT → desk edge), then the two-path selection.
 * Reduced motion: no pin, no scrub — the static hero, with the paths in the section below.
 */
export function useEscapeScroll(sectionRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    // Mobile URL-bar show/hide must not re-measure (and jump) the pinned hero.
    ScrollTrigger.config({ ignoreMobileResize: true })

    const mm = gsap.matchMedia()
    mm.add({ motion: '(prefers-reduced-motion: no-preference)', split: SPLIT_QUERY }, (ctx) => {
      const { motion, split } = ctx.conditions as { motion: boolean; split: boolean }
      if (!motion) return

      journey.enabled = true
      const q = gsap.utils.selector(section)
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${window.innerHeight * (ESCAPE_LENGTH + SELECT_LENGTH)}`,
          pin: true,
          // Short catch-up smoothing: removes wheel-step jitter without feeling laggy.
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })
      const invalidate = () => journey.invalidate()
      tl.to(journey, { progress: 1, duration: ESCAPE_LENGTH, onUpdate: invalidate }, 0)
      tl.to(journey, { select: 1, duration: SELECT_LENGTH, onUpdate: invalidate }, ESCAPE_LENGTH)
      tl.to(q('[data-journey="cue"]'), { autoAlpha: 0, duration: 0.1 }, 0)
      if (split) {
        // Copy steps aside so the camera can follow Mahi across the desk.
        tl.to(q('[data-journey="copy"]'), { autoAlpha: 0, y: -48, duration: 0.36, ease: 'power1.in' }, 0.26)
        tl.to(q('[data-journey="scrim"]'), { autoAlpha: 0.2, duration: 0.52 }, 0.31)
      } else {
        // Stacked: the path cards take over the copy area at the desk edge.
        tl.to(q('[data-journey="copy"]'), { autoAlpha: 0, y: -24, duration: 0.12, ease: 'power1.in' }, ESCAPE_LENGTH + 0.04)
        tl.fromTo(
          q('[data-journey="cards-stacked"] > *'),
          { autoAlpha: 0, y: 28 },
          { autoAlpha: 1, y: 0, duration: 0.24, stagger: 0.07, ease: 'power2.out' },
          ESCAPE_LENGTH + 0.14,
        )
        tl.set(q('[data-journey="cards-stacked"]'), { autoAlpha: 1 }, ESCAPE_LENGTH + 0.14)
      }

      // "Explore my work" / "Work" play the journey through to the path choice.
      const st = tl.scrollTrigger!
      const toChoice = (behavior: ScrollBehavior) => window.scrollTo({ top: st.end, behavior })
      const onClick = (e: Event) => {
        e.preventDefault()
        toChoice('smooth')
      }
      const links = q('a[href="#work"]')
      links.forEach((a) => a.addEventListener('click', onClick))
      // Returning from a path page ("Back to workstation" → /#choose) lands on the choice.
      // Jump through ScrollTrigger itself (a plain scrollTo during its load-time refresh is ignored),
      // skip the scrub catch-up, and repeat once after the next refresh in case it resets scroll.
      const landOnChoice = () => {
        st.scroll(st.end)
        ScrollTrigger.update()
        st.getTween()?.progress(1)
        journey.invalidate()
      }
      const landAfterRefresh = () => {
        ScrollTrigger.removeEventListener('refresh', landAfterRefresh)
        requestAnimationFrame(landOnChoice)
      }
      if (window.location.hash === '#choose') {
        requestAnimationFrame(landOnChoice)
        ScrollTrigger.addEventListener('refresh', landAfterRefresh)
      }
      // "About Me" (/#about) sits below the pinned journey: land on it the same way, with the journey finished.
      const landOnAbout = () => {
        const about = document.getElementById('about')
        if (!about) return
        st.scroll(about.getBoundingClientRect().top + window.scrollY)
        ScrollTrigger.update()
        st.getTween()?.progress(1)
        journey.invalidate()
      }
      const aboutAfterRefresh = () => {
        ScrollTrigger.removeEventListener('refresh', aboutAfterRefresh)
        requestAnimationFrame(landOnAbout)
      }
      const onHash = () => window.location.hash === '#about' && requestAnimationFrame(landOnAbout)
      if (window.location.hash === '#about') {
        requestAnimationFrame(landOnAbout)
        ScrollTrigger.addEventListener('refresh', aboutAfterRefresh)
      }
      window.addEventListener('hashchange', onHash)

      return () => {
        window.removeEventListener('hashchange', onHash)
        ScrollTrigger.removeEventListener('refresh', aboutAfterRefresh)
        ScrollTrigger.removeEventListener('refresh', landAfterRefresh)
        links.forEach((a) => a.removeEventListener('click', onClick))
        journey.enabled = false
        journey.progress = 0
        journey.select = 0
        journey.invalidate()
      }
    })
    return () => mm.revert()
  }, [sectionRef])
}
