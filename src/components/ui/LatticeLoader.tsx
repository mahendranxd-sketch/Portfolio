import { useEffect, useState } from 'react'

/**
 * Lattice loader: a 3×3 lattice whose outer cells brighten one after another around the ring
 * (orbit), a label, and a live stopwatch. Pure CSS animation (`.lattice` in index.css); the
 * stopwatch is the only JS, ticking every 100ms. Reduced motion: still lattice, timer still runs.
 */
export default function LatticeLoader({ label = 'Loading', timer = true, className = '' }: { label?: string; timer?: boolean; className?: string }) {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!timer) return
    const start = performance.now()
    const id = window.setInterval(() => setT((performance.now() - start) / 1000), 100)
    return () => window.clearInterval(id)
  }, [timer])
  return (
    <span role="status" aria-live="polite" className={`inline-flex items-center gap-3 text-cream ${className}`}>
      <span className="lattice" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
      <span className="text-[0.95rem] font-medium">{label}</span>
      {timer && (
        <span className="font-mono text-[0.85rem] tabular-nums text-cream/55" aria-hidden>
          {t.toFixed(1)}s
        </span>
      )}
    </span>
  )
}

/** The same lattice as plain HTML, for overlays built outside React (the path-switch curtain). */
export const latticeHTML = `<span class="lattice" aria-hidden="true">${'<i></i>'.repeat(9)}</span>`

/**
 * Overlay for a 3D scene that is still loading: the lattice in a small smoked pill, centred in
 * the scene. Fades out once `ready`; gives up quietly after `timeout` (e.g. no WebGL), so it
 * never hangs over the page.
 */
export function SceneLoader({ ready, label = 'Loading scene', className = '', timeout = 15000 }: { ready: boolean; label?: string; className?: string; timeout?: number }) {
  const [gone, setGone] = useState(false)
  const [expired, setExpired] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setExpired(true), timeout)
    return () => window.clearTimeout(id)
  }, [timeout])
  const done = ready || expired
  useEffect(() => {
    if (!done) return
    const id = window.setTimeout(() => setGone(true), 600)
    return () => window.clearTimeout(id)
  }, [done])
  if (gone) return null
  return (
    <div
      className={`pointer-events-none absolute z-[5] grid place-items-center transition-opacity duration-500 ${done ? 'opacity-0' : 'opacity-100'} ${className}`}
      aria-hidden={done || undefined}
    >
      <LatticeLoader label={label} className="rounded-full border border-white/10 bg-black/45 px-4 py-2.5 backdrop-blur-md" />
    </div>
  )
}
