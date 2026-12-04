import { useEffect, useRef } from 'react'

const P = 4 // CSS px per art pixel

/** Seeded 0–1 noise. */
const rnd = (i: number, n: number) => (((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1) + 1) % 1

/**
 * Closing scene: a pixel-art city at sunset — dusk gradient, a banded sun on the horizon, rooftop
 * silhouettes with a few lit windows, an antenna and a dish. Painted once per width on a small
 * canvas and scaled up crisp; no animation, no images.
 */
export default function Skyline() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = canvas.current!
    const paint = () => {
      const W = Math.max(80, Math.ceil(c.clientWidth / P))
      const H = Math.ceil(c.clientHeight / P)
      if (c.width === W && c.height === H) return
      c.width = W
      c.height = H
      const g = c.getContext('2d')!
      // Sky: page colour at the top → plum → ember at the horizon.
      const sky = g.createLinearGradient(0, 0, 0, H)
      sky.addColorStop(0, '#1c1418')
      sky.addColorStop(0.45, '#2b1a2a')
      sky.addColorStop(0.8, '#5a2a34')
      sky.addColorStop(1, '#8a3a2a')
      g.fillStyle = sky
      g.fillRect(0, 0, W, H)
      // Sun: banded disc sitting on the skyline.
      const cx = Math.round(W * 0.5)
      const cy = H - 6
      const r = Math.min(26, Math.round(H * 0.42))
      for (let y = -r; y <= 0; y++)
        for (let x = -r; x <= r; x++) {
          if (x * x + y * y > r * r) continue
          if (y > -r * 0.55 && (y + r) % 4 === 0) continue // horizontal bands
          g.fillStyle = y < -r * 0.5 ? '#ff9a3d' : '#ff6a2e'
          g.fillRect(cx + x, cy + y, 1, 1)
        }
      const glow = g.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 3)
      glow.addColorStop(0, 'rgba(255,120,50,0.25)')
      glow.addColorStop(1, 'rgba(255,120,50,0)')
      g.fillStyle = glow
      g.fillRect(0, 0, W, H)
      // Buildings: two rows, back row lighter.
      const row = (seed: number, base: number, minH: number, maxH: number, color: string, lit: number) => {
        let x = -2
        let i = 0
        while (x < W) {
          const bw = 6 + Math.floor(rnd(i, seed) * 12)
          // Keep the sun's middle open in the back row.
          const nearSun = Math.abs(x + bw / 2 - cx) < r * 0.9
          const bh = Math.floor(minH + rnd(i, seed + 1) * (maxH - minH)) * (nearSun && seed === 1 ? 0.35 : 1)
          g.fillStyle = color
          g.fillRect(x, H - base - bh, bw, bh + base)
          for (let wy = H - base - bh + 3; wy < H - 3; wy += 3)
            for (let wx = x + 2; wx < x + bw - 2; wx += 3)
              if (rnd(wx * 7 + wy, seed + 3) < lit) {
                g.fillStyle = rnd(wx + wy * 5, seed + 4) < 0.7 ? '#ffb45e' : '#ff7a3d'
                g.fillRect(wx, wy, 1, 1)
              }
          x += bw + (rnd(i, seed + 2) < 0.3 ? 2 : 0)
          i++
        }
      }
      row(1, 0, Math.round(H * 0.18), Math.round(H * 0.42), '#2a1820', 0.05)
      row(2, 0, Math.round(H * 0.08), Math.round(H * 0.28), '#140c10', 0.09)
      // Antenna (left) and dish (right) on the front row.
      const ax = Math.round(W * 0.06)
      g.fillStyle = '#140c10'
      g.fillRect(ax, H - Math.round(H * 0.62), 1, Math.round(H * 0.62))
      g.fillRect(ax - 4, H - Math.round(H * 0.58), 9, 1)
      g.fillRect(ax - 3, H - Math.round(H * 0.52), 7, 1)
      const dx = Math.round(W * 0.92)
      const dy = H - Math.round(H * 0.5)
      g.fillRect(dx, dy, 1, Math.round(H * 0.5))
      for (let k = 0; k < 6; k++) g.fillRect(dx - 3 + k, dy - 6 + k, 1, 1 + (k < 3 ? k : 5 - k) * 2)
    }
    paint()
    const ro = new ResizeObserver(paint)
    ro.observe(c)
    return () => ro.disconnect()
  }, [])

  return <canvas ref={canvas} className="mt-20 block h-[200px] w-full [image-rendering:pixelated] lg:mt-28 lg:h-[260px]" aria-hidden />
}
