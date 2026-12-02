/**
 * Professional Work studio backdrop (Professional Work reference): walnut wall, a plant shelf
 * top-left, hanging vines, a pinned rocket note, a big sunset window top-right and a desk
 * (books, plant, cat mug, laptop) along the intro's lower edge. Painted ONCE on a 1600×900
 * grid and shown softly defocused — no per-frame rendering. `low` (phones) is half-res with
 * fewer small props.
 */
const W = 1600
const H = 900
/** Desk top surface (the intro's lower edge on a ~1440px screen). */
const DESK = 470

type Ctx = CanvasRenderingContext2D

/** Deterministic PRNG (same as the scene's) — kept local so this page doesn't pull in three. */
function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function glow(ctx: Ctx, x: number, y: number, r: number, color: string, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, 'transparent')
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.globalCompositeOperation = 'lighter'
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
  ctx.restore()
}

function leaf(ctx: Ctx, x: number, y: number, len: number, angle: number, color: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(len * 0.5, -len * 0.42, len, 0)
  ctx.quadraticCurveTo(len * 0.5, len * 0.42, 0, 0)
  ctx.fill()
  ctx.restore()
}

function plant(ctx: Ctx, rand: () => number, x: number, y: number, size: number, pot: string) {
  ctx.fillStyle = pot
  ctx.beginPath()
  ctx.moveTo(x - size * 0.5, y - size * 0.7)
  ctx.lineTo(x + size * 0.5, y - size * 0.7)
  ctx.lineTo(x + size * 0.4, y)
  ctx.lineTo(x - size * 0.4, y)
  ctx.fill()
  for (let i = 0; i < 9; i++) leaf(ctx, x, y - size * 0.65, size * (0.7 + rand() * 0.5), -Math.PI / 2 + (rand() - 0.5) * 2.4, i % 2 ? '#4f6d2c' : '#6f8f3a')
}

function wall(ctx: Ctx, rand: () => number) {
  const g = ctx.createLinearGradient(0, 0, W, 0)
  g.addColorStop(0, '#2e1a12')
  g.addColorStop(0.45, '#3e2318')
  g.addColorStop(0.75, '#5c321e')
  g.addColorStop(1, '#3a2016')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  for (let x = 0; x < W; x += 44) {
    ctx.fillStyle = `rgba(${rand() < 0.5 ? '18,9,5' : '96,54,32'},${0.07 + rand() * 0.09})`
    ctx.fillRect(x, 0, 44, DESK)
    ctx.fillStyle = 'rgba(10,5,3,.4)'
    ctx.fillRect(x, 0, 2, DESK)
  }
  const top = ctx.createLinearGradient(0, 0, 0, 200)
  top.addColorStop(0, 'rgba(10,5,4,.7)')
  top.addColorStop(1, 'rgba(10,5,4,0)')
  ctx.fillStyle = top
  ctx.fillRect(0, 0, W, 200)
}

function windowView(ctx: Ctx, rand: () => number) {
  const x0 = 1240
  const y0 = 80
  const x1 = W + 10
  const y1 = DESK - 10
  const sky = ctx.createLinearGradient(0, y0, 0, y1)
  sky.addColorStop(0, '#6e3c5e')
  sky.addColorStop(0.4, '#d8664a')
  sky.addColorStop(0.75, '#ffa552')
  sky.addColorStop(1, '#ffd28a')
  ctx.fillStyle = sky
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0)
  glow(ctx, 1430, 400, 220, '#ffd88f', 0.8)
  for (const [base, tone, maxH] of [
    [y1 - 40, '#a24c4a', 120],
    [y1, '#5a2c3e', 190],
  ] as const) {
    for (let x = x0; x < x1; x += 22 + rand() * 30) {
      const h = 40 + rand() * maxH
      const w = 20 + rand() * 26
      ctx.fillStyle = tone
      ctx.fillRect(x, base - h, w, h + 40)
      if (tone === '#5a2c3e') {
        ctx.fillStyle = 'rgba(255,200,120,.6)'
        for (let wy = base - h + 6; wy < base; wy += 9) for (let wx = x + 4; wx < x + w - 4; wx += 7) if (rand() < 0.18) ctx.fillRect(wx, wy, 3, 4)
      }
    }
  }
  // Mullions: 3 columns × 2 rows.
  ctx.fillStyle = '#1e100a'
  ctx.fillRect(x0 - 22, y0 - 18, 26, y1 - y0 + 26)
  ctx.fillRect(x0 - 22, y0 - 18, x1 - x0 + 22, 20)
  for (const mx of [1360, 1480]) ctx.fillRect(mx, y0, 10, y1 - y0)
  ctx.fillRect(x0, 250, x1 - x0, 10)
}

function shelf(ctx: Ctx, rand: () => number, detail: boolean) {
  // Wall shelf, top-left, with plants and books.
  for (const y of [180, 330]) {
    ctx.fillStyle = '#5a321e'
    ctx.fillRect(0, y, 150, 10)
    ctx.fillStyle = 'rgba(0,0,0,.35)'
    ctx.fillRect(0, y + 10, 150, 8)
  }
  plant(ctx, rand, 60, 180, 46, '#b8643a')
  const books = ['#7d3f2a', '#c0723e', '#3e2a3a', '#a85a2e', '#d8a066']
  for (let x = 14, i = 0; x < 110; i++) {
    const w = 10 + rand() * 10
    const h = 40 + rand() * 24
    ctx.fillStyle = books[i % books.length]
    ctx.fillRect(x, 330 - h, w, h)
    x += w + 2
  }
  if (detail) plant(ctx, rand, 125, 330, 32, '#8a4a2a')
}

function vines(ctx: Ctx, rand: () => number) {
  for (const [vx, len] of [
    [1010, 470],
    [1060, 380],
    [1100, 240],
  ] as const) {
    for (let y = 0; y < len; y += 18) {
      const x = vx + Math.sin(y / 55 + vx) * 14
      leaf(ctx, x, y, 22 + rand() * 12, (rand() < 0.5 ? Math.PI : 0) + (rand() - 0.5) * 0.8 + 0.4, rand() < 0.5 ? '#4d6a2a' : '#7a9a40')
    }
  }
}

function rocketNote(ctx: Ctx) {
  ctx.save()
  ctx.translate(1180, 205)
  ctx.rotate(0.08)
  ctx.fillStyle = 'rgba(0,0,0,.3)'
  ctx.fillRect(-46, -50, 100, 110)
  ctx.fillStyle = '#f2b77e'
  ctx.fillRect(-50, -56, 100, 110)
  ctx.fillStyle = '#c0541f'
  ctx.beginPath()
  ctx.arc(0, -56, 6, 0, Math.PI * 2)
  ctx.fill()
  // Rocket doodle.
  ctx.strokeStyle = '#7a3418'
  ctx.lineWidth = 4
  ctx.lineJoin = 'round'
  ctx.rotate(0.75)
  ctx.beginPath()
  ctx.moveTo(0, -30)
  ctx.quadraticCurveTo(16, -10, 10, 22)
  ctx.lineTo(-10, 22)
  ctx.quadraticCurveTo(-16, -10, 0, -30)
  ctx.moveTo(-10, 12)
  ctx.lineTo(-20, 28)
  ctx.lineTo(-10, 22)
  ctx.moveTo(10, 12)
  ctx.lineTo(20, 28)
  ctx.lineTo(10, 22)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, -8, 5, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

function desk(ctx: Ctx, rand: () => number, detail: boolean) {
  // Desk spans the right two-thirds; floor below everything.
  const floor = ctx.createLinearGradient(0, DESK, 0, H)
  floor.addColorStop(0, '#2a150e')
  floor.addColorStop(1, '#140a07')
  ctx.fillStyle = floor
  ctx.fillRect(0, DESK + 30, W, H - DESK)
  const top = ctx.createLinearGradient(0, DESK, 0, DESK + 30)
  top.addColorStop(0, '#8a4a28')
  top.addColorStop(1, '#4a2616')
  ctx.fillStyle = top
  ctx.fillRect(780, DESK, W - 780, 30)
  ctx.fillStyle = '#24120b'
  ctx.fillRect(780, DESK + 30, W - 780, 70)
  glow(ctx, 1200, DESK + 10, 420, '#ff8a3c', 0.35)

  // Small pot, book stack, plant, cat mug, laptop.
  ctx.fillStyle = '#c4683c'
  ctx.fillRect(985, DESK - 34, 36, 34)
  for (let i = 0; i < 6; i++) leaf(ctx, 1003, DESK - 32, 26 + rand() * 12, -Math.PI / 2 + (rand() - 0.5) * 2, '#5b7a32')
  ;['#7a3c26', '#b0623a', '#3c2a2e', '#d39a5e'].forEach((c, i) => {
    ctx.fillStyle = c
    ctx.fillRect(1090 + i * 4, DESK - 16 - i * 16, 150 - i * 10, 16)
  })
  plant(ctx, rand, 1320, DESK, 64, '#c4683c')
  if (detail) {
    ctx.fillStyle = '#f4dcc0'
    ctx.fillRect(1380, DESK - 66, 70, 66)
    ctx.strokeStyle = '#f4dcc0'
    ctx.lineWidth = 10
    ctx.beginPath()
    ctx.arc(1452, DESK - 34, 18, -Math.PI / 2, Math.PI / 2)
    ctx.stroke()
    ctx.fillStyle = '#e08a4c'
    ctx.beginPath()
    ctx.moveTo(1398, DESK - 40)
    ctx.lineTo(1404, DESK - 56)
    ctx.lineTo(1412, DESK - 44)
    ctx.lineTo(1420, DESK - 44)
    ctx.lineTo(1428, DESK - 56)
    ctx.lineTo(1432, DESK - 40)
    ctx.lineTo(1430, DESK - 24)
    ctx.lineTo(1400, DESK - 24)
    ctx.fill()
  }
  // Laptop, lid towards the viewer at the right edge.
  ctx.fillStyle = '#1a1214'
  ctx.beginPath()
  ctx.moveTo(1500, DESK - 4)
  ctx.lineTo(1520, DESK - 170)
  ctx.lineTo(W + 20, DESK - 180)
  ctx.lineTo(W + 20, DESK - 4)
  ctx.fill()
  ctx.fillStyle = '#5a5058'
  ctx.fillRect(1480, DESK - 6, W, 8)
}

function vignette(ctx: Ctx) {
  const g = ctx.createRadialGradient(W * 0.6, H * 0.35, H * 0.3, W * 0.6, H * 0.35, W * 0.8)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(1, 'rgba(8,4,3,.45)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
}

const cache = new Map<string, string>()

export function studioBackdrop(detail: 'full' | 'low'): Promise<string> {
  const hit = cache.get(detail)
  if (hit) return Promise.resolve(hit)
  const scale = detail === 'full' ? 1 : 0.5
  const c = document.createElement('canvas')
  c.width = W * scale
  c.height = H * scale
  const ctx = c.getContext('2d')!
  ctx.scale(scale, scale)
  const rand = seeded(11)
  const full = detail === 'full'
  wall(ctx, rand)
  windowView(ctx, rand)
  shelf(ctx, rand, full)
  if (full) vines(ctx, rand)
  rocketNote(ctx)
  desk(ctx, rand, full)
  // Warm pool around the character corner (left, at desk height).
  glow(ctx, 150, DESK, 300, '#ff8a3a', 0.45)
  vignette(ctx)
  return new Promise((resolve) =>
    c.toBlob((blob) => {
      const url = blob ? URL.createObjectURL(blob) : c.toDataURL('image/jpeg', 0.9)
      cache.set(detail, url)
      resolve(url)
    }, 'image/jpeg', 0.9),
  )
}
