import { useEffect, useRef } from 'react'

/**
 * The viewfinder cursor (brackets + plus) over anything with `.cursor-view`, drawn as an element so
 * it can use a difference blend: it inverts whatever is under it and stays visible on white, black
 * or photos (a CSS `cursor: url()` image can't blend). Mouse / fine pointers only; until this mounts,
 * and on touch, the CSS cursor in index.css is the fallback.
 */
export default function ViewCursor() {
  const el = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const c = el.current
    if (!c || !window.matchMedia('(pointer: fine)').matches) return
    const html = document.documentElement
    html.classList.add('view-cursor-on')
    let x = -100
    let y = -100
    let on = false
    let raf = 0
    const place = () => {
      raf = 0
      c.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }
    const show = (v: boolean) => {
      if (v === on) return
      on = v
      c.dataset.on = v ? '1' : '0'
    }
    const check = (t: EventTarget | null) => show(t instanceof Element && !!t.closest('.cursor-view'))
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return show(false)
      x = e.clientX
      y = e.clientY
      check(e.target)
      if (!raf) raf = requestAnimationFrame(place)
    }
    // Scrolling moves things under a still cursor.
    const onScroll = () => x >= 0 && check(document.elementFromPoint(x, y))
    const hide = () => show(false)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true, capture: true })
    html.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    return () => {
      html.classList.remove('view-cursor-on')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll, { capture: true })
      html.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={el} className="view-cursor" data-on="0" aria-hidden>
      <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="square">
        <path d="M5 11V5h6M27 11V5h-6M5 21v6h6M27 21v6h-6M16 11v10M11 16h10" />
      </svg>
    </div>
  )
}
