import type { PathId } from './paths'

/**
 * Placeholder preview illustrations, painted at pixel scale (140×80) and shown with
 * `image-rendering: pixelated` to match the MAHIVERSEE pixel 2.5D identity.
 * Replace with real project imagery when it is supplied.
 */
const W = 140
const H = 80

function seeded(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Dusk studio interior: big window grid onto a sunset city, desks, pendant lights. */
function studio(ctx: CanvasRenderingContext2D) {
  const rand = seeded(5)
  ctx.fillStyle = '#1c120f'
  ctx.fillRect(0, 0, W, H)
  // Window wall
  const sky = ctx.createLinearGradient(0, 6, 0, 58)
  sky.addColorStop(0, '#6c4a8e')
  sky.addColorStop(0.55, '#e9837a')
  sky.addColorStop(1, '#ffc184')
  ctx.fillStyle = sky
  ctx.fillRect(34, 6, 100, 52)
  ctx.fillStyle = '#5b3f6e'
  for (let x = 34; x < 134; x += 5 + Math.floor(rand() * 6)) {
    const h = 6 + Math.floor(rand() * 18)
    ctx.fillRect(x, 58 - h, 5, h)
    for (let y = 58 - h + 2; y < 57; y += 3) if (rand() < 0.35) {
      ctx.fillStyle = '#ffd08a'
      ctx.fillRect(x + 1 + Math.floor(rand() * 3), y, 1, 1)
      ctx.fillStyle = '#5b3f6e'
    }
  }
  ctx.fillStyle = '#24160f'
  for (let x = 34; x <= 134; x += 20) ctx.fillRect(x, 6, 2, 52)
  ctx.fillRect(34, 6, 102, 2)
  ctx.fillRect(34, 30, 102, 1)
  // Floor + desks with people and lamps
  ctx.fillStyle = '#2b1a13'
  ctx.fillRect(0, 58, W, 22)
  const desk = (x: number, y: number, w: number) => {
    ctx.fillStyle = '#4a2e20'
    ctx.fillRect(x, y, w, 3)
    ctx.fillStyle = '#1a0f0b'
    ctx.fillRect(x + 1, y + 3, 1, 6)
    ctx.fillRect(x + w - 2, y + 3, 1, 6)
    ctx.fillStyle = '#120a08'
    ctx.fillRect(x + 4, y - 6, 4, 6)
    ctx.fillRect(x + 5, y - 9, 3, 3)
    ctx.fillStyle = '#ffb566'
    ctx.fillRect(x + w - 6, y - 3, 3, 3)
  }
  desk(46, 62, 22)
  desk(76, 61, 24)
  desk(106, 63, 20)
  // Pendant lights with glow
  for (const x of [56, 88, 118]) {
    ctx.fillStyle = '#120a08'
    ctx.fillRect(x, 0, 1, 14)
    const g = ctx.createRadialGradient(x, 16, 0, x, 16, 12)
    g.addColorStop(0, 'rgba(255,190,110,0.9)')
    g.addColorStop(1, 'rgba(255,150,80,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 12, 4, 25, 25)
    ctx.fillStyle = '#ffd59a'
    ctx.fillRect(x - 1, 14, 3, 2)
  }
  // Left wall: bookshelf with spines + a pinned poster, lit by the nearest pendant.
  ctx.fillStyle = '#2a1a13'
  ctx.fillRect(4, 22, 26, 36)
  ctx.fillStyle = '#3a2418'
  for (const y of [32, 44, 56]) ctx.fillRect(4, y, 26, 2)
  const spines = ['#ff692e', '#fbefda', '#8a7fa8', '#c9573a', '#e6d6c3', '#a6c46c']
  for (const [row, y] of [[0, 24], [1, 36], [2, 48]] as const)
    for (let x = 6; x < 28; x += 3) {
      if (rand() < 0.18) continue
      ctx.fillStyle = spines[(x + row * 2) % spines.length]
      ctx.fillRect(x, y + Math.floor(rand() * 2), 2, 8 - Math.floor(rand() * 2))
    }
  ctx.fillStyle = '#fbefda'
  ctx.fillRect(8, 8, 16, 11)
  ctx.fillStyle = '#ff692e'
  ctx.fillRect(10, 10, 12, 4)
  ctx.fillStyle = '#1c120f'
  ctx.fillRect(10, 15, 8, 1)
  ctx.fillRect(10, 17, 5, 1)
  // Plant
  ctx.fillStyle = '#3f6d2a'
  for (let i = 0; i < 18; i++) ctx.fillRect(122 + Math.floor(rand() * 12), 44 + Math.floor(rand() * 14), 3, 2)
  ctx.fillStyle = '#7a4a30'
  ctx.fillRect(124, 58, 8, 6)
}

/** Imaginative architecture: lavender sky, a big pink arch over a terrace, floating forms. */
function arch(ctx: CanvasRenderingContext2D) {
  const rand = seeded(9)
  const sky = ctx.createLinearGradient(0, 0, 0, H)
  sky.addColorStop(0, '#9d8ad8')
  sky.addColorStop(0.55, '#f0b2c6')
  sky.addColorStop(1, '#ffd9b4')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#fff1e4'
  for (let i = 0; i < 5; i++) {
    const x = Math.floor(rand() * W), y = 6 + Math.floor(rand() * 26)
    ctx.fillRect(x, y, 14, 3)
    ctx.fillRect(x + 3, y - 2, 8, 2)
  }
  // Arch ring
  ctx.lineWidth = 8
  ctx.strokeStyle = '#d9627b'
  ctx.beginPath()
  ctx.arc(92, 54, 30, Math.PI, 0)
  ctx.stroke()
  ctx.lineWidth = 3
  ctx.strokeStyle = '#f39aa9'
  ctx.beginPath()
  ctx.arc(92, 54, 33, Math.PI * 1.05, Math.PI * 1.6)
  ctx.stroke()
  // Terrace + columns
  ctx.fillStyle = '#f4e3d2'
  ctx.fillRect(52, 54, 86, 6)
  ctx.fillStyle = '#d8b9b0'
  ctx.fillRect(52, 60, 86, 3)
  ctx.fillStyle = '#efd8c6'
  for (let x = 58; x < 134; x += 9) ctx.fillRect(x, 60, 3, 10)
  ctx.fillStyle = '#b996c8'
  ctx.fillRect(0, 68, W, 12)
  ctx.fillStyle = '#cdb0dc'
  for (let x = 0; x < W; x += 6) ctx.fillRect(x, 68 + ((x / 6) % 2), 4, 1)
  // Little pavilion + floating forms
  ctx.fillStyle = '#fbefda'
  ctx.fillRect(74, 44, 18, 10)
  ctx.fillStyle = '#e07a5f'
  ctx.fillRect(72, 42, 22, 2)
  ctx.fillStyle = '#8a7fa8'
  ctx.fillRect(80, 48, 3, 6)
  ctx.fillStyle = '#ff8a4c'
  ctx.fillRect(24, 22, 6, 6)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(34, 34, 4, 4)
  ctx.fillStyle = '#7d6ac2'
  ctx.fillRect(16, 44, 5, 5)
}

const cache = new Map<PathId, string>()

export function previewArt(id: PathId) {
  const hit = cache.get(id)
  if (hit) return hit
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  ;(id === 'professional' ? studio : arch)(ctx)
  const url = c.toDataURL('image/png')
  cache.set(id, url)
  return url
}
