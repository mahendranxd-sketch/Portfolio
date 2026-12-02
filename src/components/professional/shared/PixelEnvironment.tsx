import { useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { paintLayer, type PixelScene } from './pixelKit'

gsap.registerPlugin(ScrollTrigger)

/**
 * A company's pixel-art environment: static painted layers (no WebGL, no per-frame work) with
 * restrained one-shot motion — `rise` / `glow` play once when the scene scrolls in, `drift`
 * sways a few pixels with scroll on larger screens. Reduced motion → the static picture.
 *
 * `crop` (0–1): on narrow layouts only the right-hand part of the art is shown (the left is
 * empty sky reserved for the heading on wide layouts).
 */
export default function PixelEnvironment({ scene, crop = 1, className = '' }: { scene: PixelScene; crop?: number; className?: string }) {
  const root = useRef<HTMLDivElement>(null)
  const urls = useMemo(() => scene.layers.map((_, i) => paintLayer(scene, i)), [scene])

  useLayoutEffect(() => {
    const el = root.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const wide = window.matchMedia('(min-width: 768px)').matches
    const ctx = gsap.context(() => {
      const once = { trigger: el, start: 'top 88%', once: true }
      el.querySelectorAll<HTMLElement>('[data-motion]').forEach((layer) => {
        const m = layer.dataset.motion
        if (m === 'rise') gsap.from(layer, { yPercent: 9, opacity: 0, duration: 1.6, ease: 'power3.out', scrollTrigger: once })
        if (m === 'glow') gsap.from(layer, { opacity: 0, duration: 1.2, delay: 0.5, ease: 'power1.out', scrollTrigger: once })
        if (m === 'drift' && wide)
          gsap.fromTo(layer, { xPercent: -0.8 }, { xPercent: 0.8, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 } })
      })
    }, el)
    return () => ctx.revert()
  }, [scene])

  const stage = { aspectRatio: `${scene.width} / ${scene.height}` }
  const frame = { '--full': `${scene.width} / ${scene.height}`, '--crop': `${Math.round(scene.width * crop)} / ${scene.height}` } as CSSProperties

  return (
    <div ref={root} className={`pointer-events-none relative select-none overflow-hidden aspect-[var(--crop)] split:aspect-[var(--full)] ${className}`} style={frame} aria-hidden>
      <div className="absolute right-0 top-0 h-full" style={stage}>
        {urls.map((src, i) => (
          <img key={i} src={src} alt="" draggable={false} data-motion={scene.layers[i].motion} className="absolute inset-0 h-full w-full [image-rendering:pixelated]" />
        ))}
        {scene.overlays?.map((o) => (
          <img
            key={o.src}
            src={o.src}
            alt=""
            draggable={false}
            data-motion={o.motion}
            className={`absolute object-contain ${o.pixelated ? '[image-rendering:pixelated]' : ''}`}
            style={{ left: `${(o.x / scene.width) * 100}%`, top: `${(o.y / scene.height) * 100}%`, width: `${(o.w / scene.width) * 100}%`, height: `${(o.h / scene.height) * 100}%` }}
          />
        ))}
      </div>
    </div>
  )
}
