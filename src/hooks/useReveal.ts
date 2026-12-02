import { useLayoutEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

/**
 * Gentle fade-up for every `selector` match (default `[data-reveal]`) inside `scope`, batched as they scroll into view so
 * siblings (metric cards, grid cards) stagger. Opacity only — never `visibility` — so hidden
 * items stay focusable and tabbing to one scrolls it in and reveals it. Runs once per mount
 * (re-keyed sections re-run it); skipped entirely under reduced motion.
 *
 * With the default selector, `[data-reveal-split]` headings also rise in word by word (GSAP
 * SplitText; its `aria` handling keeps the heading readable as one label), then un-split.
 */
export function useReveal(scope: RefObject<HTMLElement | null>, selector = '[data-reveal]') {
  useLayoutEffect(() => {
    const root = scope.current
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      if (selector === '[data-reveal]')
        gsap.utils.toArray<HTMLElement>('[data-reveal-split]', root).forEach((el) => {
          const split = SplitText.create(el, { type: 'words', mask: 'words' })
          gsap.from(split.words, {
            yPercent: 100,
            duration: 0.7,
            ease: 'power3.out',
            stagger: 0.06,
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
            onComplete: () => split.revert(),
          })
        })
      const items = gsap.utils.toArray<HTMLElement>(selector, root)
      if (!items.length) return
      gsap.set(items, { opacity: 0, y: 14 })
      ScrollTrigger.batch(items, {
        start: 'top 94%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.06, overwrite: true, clearProps: 'transform' }),
      })
    }, root)
    return () => ctx.revert()
  }, [scope, selector])
}
