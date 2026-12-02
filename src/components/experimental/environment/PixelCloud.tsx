import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { DREAM, seeded, useDream } from './dreamContext'

const cache = new Map<number, { texture: THREE.Texture; aspect: number }>()

/**
 * Paints a pixel-art cloud once: overlapping puffs snapped to a coarse grid (flat base, bumpy
 * top), shaded in three bands with a bright rim on top and a darker underside edge.
 */
function paint(seed: number) {
  const hit = cache.get(seed)
  if (hit) return hit
  const rand = seeded(seed)
  const W = 64
  const H = 26
  const base = H - 3
  const puffs = Array.from({ length: 5 }, (_, i) => {
    const r = 6 + rand() * 6 + (i === 1 || i === 2 ? 3 : 0)
    return { x: 8 + (i / 4) * (W - 16) + (rand() - 0.5) * 4, y: base - r * 0.55, r }
  })
  const inside = (x: number, y: number) => y <= base && puffs.some((p) => (x - p.x) ** 2 + ((y - p.y) * 1.15) ** 2 <= p.r * p.r)
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  for (let x = 0; x < W; x++) {
    let top = -1
    for (let y = 0; y < H; y++) {
      if (!inside(x, y)) continue
      if (top < 0) top = y
      const depth = (y - top) / Math.max(1, base - top)
      ctx.fillStyle = !inside(x, y - 1) ? '#fff6f2' : y === base || !inside(x, y + 1) ? '#b47b9f' : depth < 0.35 ? DREAM.cloudTop : depth < 0.72 ? DREAM.cloudMid : DREAM.cloudLow
      ctx.fillRect(x, y, 1, 1)
    }
  }
  const texture = new THREE.CanvasTexture(c)
  texture.magFilter = THREE.NearestFilter
  texture.minFilter = THREE.NearestFilter
  texture.colorSpace = THREE.SRGBColorSpace
  const out = { texture, aspect: W / H }
  cache.set(seed, out)
  return out
}

/**
 * Large pixel-art cloud: a painted sprite on a plane (one draw call, no per-frame cost beyond
 * its drift). Drifts slowly along x and wraps at ±`wrap`. `width` is in world units.
 */
export default function PixelCloud({ position, width = 10, seed = 1, speed = 0.15, wrap = 30, opacity = 1 }: { position: [number, number, number]; width?: number; seed?: number; speed?: number; wrap?: number; opacity?: number }) {
  const { animate } = useDream()
  const mesh = useRef<THREE.Mesh>(null)
  const { texture, aspect } = useMemo(() => paint(seed), [seed])

  useFrame((_, dt) => {
    const m = mesh.current
    if (!m || !animate) return
    m.position.x += speed * Math.min(dt, 0.1)
    if (m.position.x > wrap) m.position.x = -wrap
  })

  return (
    <mesh ref={mesh} position={position}>
      <planeGeometry args={[width, width / aspect]} />
      <meshBasicMaterial map={texture} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  )
}
