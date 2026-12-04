import { useLayoutEffect, useRef, type MouseEvent } from 'react'
import { gsap } from 'gsap'
import { latticeHTML } from './LatticeLoader'

const KEY = 'path-switch'
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The curtain shared by both halves of the transition: black, with the destination's name. */
function curtain(label: string) {
  const el = document.createElement('div')
  el.setAttribute('aria-hidden', 'true')
  el.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#050505;display:grid;place-items:center;pointer-events:none'
  el.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:14px">
    <span style="display:inline-flex;align-items:center;gap:10px;font:600 12px/1 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.2em;text-transform:uppercase;color:rgb(251 239 218/.55)">${latticeHTML}Switching path</span>
    <span data-label style="font:700 clamp(28px,4vw,52px)/1 'Space Grotesk',system-ui,sans-serif;letter-spacing:-.03em;color:#fbefda">${label}<span style="color:#ff692e">.</span></span>
    <span data-bar style="display:block;height:4px;width:72px;background:#ff692e;transform-origin:left"></span>
  </div>`
  document.body.appendChild(el)
  return el
}

/**
 * Leave for the other work page: a black curtain grows out of the clicked card (a circle from its
 * centre), the destination's name rises in, then the browser navigates. The next page lifts the
 * curtain (`usePathArrival`). Reduced motion: plain navigation.
 */
function leave(href: string, label: string, from: DOMRect) {
  if (reduceMotion()) {
    window.location.href = href
    return
  }
  const el = curtain(label)
  const cx = from.left + from.width / 2
  const cy = from.top + from.height / 2
  const r = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy))
  const go = () => {
    sessionStorage.setItem(KEY, label)
    window.location.href = href
  }
  gsap
    .timeline({ onComplete: go })
    .fromTo(el, { clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${r}px at ${cx}px ${cy}px)`, duration: 0.75, ease: 'power3.inOut' })
    .from(el.querySelector('[data-label]'), { y: 24, opacity: 0, duration: 0.45, ease: 'power3.out' }, 0.35)
    .from(el.querySelector('[data-bar]'), { scaleX: 0, duration: 0.45, ease: 'power3.out' }, 0.45)
    .to({}, { duration: 0.15 })
}

/** On a work page: if we arrived through a path switch, start covered and lift the curtain. */
export function usePathArrival() {
  useLayoutEffect(() => {
    const label = sessionStorage.getItem(KEY)
    if (!label) return
    sessionStorage.removeItem(KEY)
    if (reduceMotion()) return
    const el = curtain(label)
    const tl = gsap
      .timeline({ delay: 0.2, onComplete: () => el.remove() })
      .to(el.firstElementChild, { y: -30, opacity: 0, duration: 0.4, ease: 'power2.in' })
      .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.85, ease: 'power4.inOut' }, 0.15)
    return () => {
      tl.kill()
      el.remove()
    }
  }, [])
}

/**
 * Small glass CTA card that switches between the two work pages — same glass + viewfinder corner
 * strokes as the company selector (smoked, so it reads over the bright scenery), with a peek of the
 * other page's work.
 */
export default function PathSwitchCard({ href, kicker, title, label, preview, className = '' }: { href: string; kicker: string; title: string; label: string; preview: string; className?: string }) {
  const card = useRef<HTMLAnchorElement>(null)
  const onClick = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    leave(href, label, card.current!.getBoundingClientRect())
  }
  return (
    <a
      ref={card}
      href={href}
      onClick={onClick}
      className={`group relative flex w-max max-w-full items-center gap-3.5 rounded-[5px] border border-white/15 bg-[linear-gradient(180deg,rgb(24_14_12/.62),rgb(10_6_6/.72))] p-2.5 pr-4 text-left shadow-[inset_0_1px_0_rgb(255_255_255/.14),0_14px_36px_-16px_rgb(0_0_0/.7)] backdrop-blur-xl backdrop-saturate-150 transition-[transform,border-color,background-color] duration-300 ease-out hover:-translate-y-[2px] hover:border-white/30 hover:bg-[linear-gradient(180deg,rgb(30_18_14/.7),rgb(12_8_8/.8))] focus-visible:-translate-y-[2px] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${className}`}
    >
      <span className="pointer-events-none absolute inset-0 text-white/30 transition-colors duration-300 group-hover:text-primary group-focus-visible:text-primary" aria-hidden>
        {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
          <span key={c} className={`tab-corner tab-corner-${c}`} />
        ))}
      </span>
      <span className="relative h-11 w-[3.8rem] shrink-0 sm:h-12 sm:w-[4.6rem] overflow-hidden rounded-[3px] border border-white/15 bg-black">
        <img src={preview} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.08] motion-reduce:transition-none" />
      </span>
      <span className="min-w-0">
        <span className="block font-mono text-[0.66rem] uppercase tracking-[0.16em] text-primary">{kicker}</span>
        <span className="mt-1 block font-display text-[0.98rem] font-bold leading-tight text-cream sm:whitespace-nowrap">
          {title}
          <span className="btn-arrow ml-1.5 inline-block transition-transform duration-300 group-hover:translate-x-1" aria-hidden>
            →
          </span>
        </span>
      </span>
    </a>
  )
}
