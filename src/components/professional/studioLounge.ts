import meta from '../../scene/characters/pixel/mahiAtlas.json'

/**
 * The studio's character corner, rasterised once and shown pixelated: Mahi (seated still from
 * the model-sheet atlas, scripts/characters/pixel_characters.py) on a beanbag with a laptop, and
 * the official sleeping cat beside him — the same character art as the homepage. Drawn at
 * 2.5 px per v1 scene pixel so the props match the characters' pixel density.
 */
const K = 2.5
export const LOUNGE = { width: Math.round(82 * K), height: Math.round(68 * K), floor: Math.round(66 * K) }

const SEAT = { x: Math.round(25 * K), y: Math.round(49 * K) }
const CAT_AT = { x: 124, y: LOUNGE.floor - meta.cat.h }
/** Where the cat's head sits (art px) — the sleep Z's rise from here. */
export const CAT_HEAD = { x: CAT_AT.x + 10, y: CAT_AT.y + 8 }

const INK = '#2a1610'
const BAG = { light: '#e0773a', mid: '#c45a24', dark: '#97421a', deep: '#6e2e12' }

function inBag(x: number, y: number) {
  const body = ((x - 20 * K) / (20 * K)) ** 2 + ((y - 56 * K) / (10 * K)) ** 2 <= 1
  const back = ((x - 11 * K) / (11 * K)) ** 2 + ((y - 44 * K) / (15 * K)) ** 2 <= 1
  return (body || back) && y <= LOUNGE.floor
}

function beanbag(ctx: CanvasRenderingContext2D) {
  for (let y = 0; y < LOUNGE.height; y++)
    for (let x = 0; x < 44 * K; x++) {
      if (inBag(x, y)) {
        // Lit from the window (right/up): bands step from light to deep.
        const shade = (x - 20 * K) / (26 * K) - (y - 46 * K) / (22 * K)
        ctx.fillStyle = shade > 0.25 ? BAG.light : shade > -0.35 ? BAG.mid : shade > -0.8 ? BAG.dark : BAG.deep
        ctx.fillRect(x, y, 1, 1)
      } else if (inBag(x - 1, y) || inBag(x + 1, y) || inBag(x, y - 1) || inBag(x, y + 1)) {
        ctx.fillStyle = INK
        ctx.fillRect(x, y, 1, 1)
      }
    }
  // Seam where the backrest folds into the seat.
  ctx.fillStyle = BAG.dark
  for (let x = 14 * K; x < 22 * K; x++) ctx.fillRect(x, 50 * K + Math.round((x - 14 * K) / 3), 1, 2)
}

/** Laptop resting on his thighs: base slab, lid tilted up toward him, screen glow on its inner face. */
function laptop(ctx: CanvasRenderingContext2D) {
  const base = { x: SEAT.x + 4, y: SEAT.y - 6, w: 34, h: 5 }
  ctx.fillStyle = INK
  ctx.fillRect(base.x - 1, base.y - 1, base.w + 2, base.h + 2)
  ctx.fillStyle = '#b9b3bd'
  ctx.fillRect(base.x, base.y, base.w, base.h)
  ctx.fillStyle = '#8d8794'
  ctx.fillRect(base.x, base.y + base.h - 2, base.w, 2)
  // Lid: a slanted slab rising from the far edge, screen (warm glow) facing him.
  for (let i = 0; i < 26; i++) {
    const x = base.x + base.w - 2 + Math.floor(i / 3)
    const y = base.y - 1 - i
    ctx.fillStyle = INK
    ctx.fillRect(x - 2, y, 6, 1)
    ctx.fillStyle = '#4a4450'
    ctx.fillRect(x, y, 3, 1)
    ctx.fillStyle = i > 2 && i < 24 ? '#ffd9a8' : '#4a4450'
    ctx.fillRect(x - 1, y, 1, 1)
  }
  ctx.fillStyle = '#ff692e'
  ctx.fillRect(base.x + base.w + 4, base.y - 14, 2, 2)
}

function shadow(ctx: CanvasRenderingContext2D, cx: number, rx: number) {
  ctx.fillStyle = 'rgba(10,4,2,.28)'
  for (let x = -rx; x <= rx; x++) {
    const h = Math.round(5 * Math.sqrt(1 - (x / (rx + 1)) ** 2))
    ctx.fillRect(cx + x, LOUNGE.floor - h + 2, 1, h + 1)
  }
}

const image = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

let cached: Promise<string> | null = null

export function studioLounge() {
  cached ??= Promise.all([image('/characters/pixel/mahi/sit.png'), image('/characters/pixel/cat/sleep.png')]).then(([mahi, cat]) => {
    const c = document.createElement('canvas')
    c.width = LOUNGE.width
    c.height = LOUNGE.height
    const ctx = c.getContext('2d')!
    ctx.imageSmoothingEnabled = false
    shadow(ctx, 22 * K, 24 * K)
    shadow(ctx, CAT_AT.x + meta.cat.w / 2, meta.cat.w / 2 + 4)
    beanbag(ctx)
    const [hx, hy] = meta.stills.sit.hip
    ctx.drawImage(mahi, SEAT.x - hx, SEAT.y - hy)
    laptop(ctx)
    ctx.drawImage(cat, CAT_AT.x, CAT_AT.y)
    return c.toDataURL('image/png')
  })
  return cached
}
