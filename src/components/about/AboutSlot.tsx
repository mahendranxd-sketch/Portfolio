import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import LatticeLoader from '../ui/LatticeLoader'

const load = () => import('./AboutSection')
const AboutSection = lazy(load)

/**
 * The homepage's #about anchor. The section itself (galaxy, portal story, portrait) is its own
 * chunk, mounted a viewport and a half before it scrolls in and prefetched when the page is idle.
 */
export default function AboutSlot() {
  const el = useRef<HTMLElement>(null)
  const [show, setShow] = useState(() => window.location.hash === '#about')

  useEffect(() => {
    if (show) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setShow(true)
        io.disconnect()
      },
      { rootMargin: '150% 0px' },
    )
    io.observe(el.current!)
    const prefetch = () => void load()
    const idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(prefetch, { timeout: 6000 }) : setTimeout(prefetch, 4000)
    return () => {
      io.disconnect()
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idle)
      else clearTimeout(idle)
    }
  }, [show])

  return (
    <section ref={el} id="about" aria-labelledby="about-title" className="relative isolate min-h-svh overflow-hidden bg-[#05050c]">
      {show && (
        <Suspense
          fallback={
            <div className="grid min-h-svh place-items-center">
              <LatticeLoader label="Loading about me" />
            </div>
          }
        >
          <AboutSection />
        </Suspense>
      )}
    </section>
  )
}
