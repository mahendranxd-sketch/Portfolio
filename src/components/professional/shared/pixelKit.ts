/**
 * Tiny pixel-art painting kit for the company environments. Everything is drawn in whole art
 * pixels on a small canvas, painted once and shown with `image-rendering: pixelated`.
 */
export type Ctx = CanvasRenderingContext2D

export interface SceneLayer {
  paint: (ctx: Ctx) => void
  /** rise: lifts into place once · glow: fades in once · drift: tiny scroll-linked sway. */
  motion?: 'rise' | 'glow' | 'drift'
}

/** An unmodified image (an official logo, a character still) placed on the art, in art-pixel coordinates. */
export interface SceneOverlay {
  src: string
  x: number
  y: number
  w: number
  h: number
  motion?: SceneLayer['motion']
  /** Pixel art: keep hard edges when scaled. */
  pixelated?: boolean
}

export interface PixelScene {
  id: string
  width: number
  height: number
  layers: SceneLayer[]
  overlays?: SceneOverlay[]
}

export const rect = (ctx: Ctx, x: number, y: number, w: number, h: number, color: string) => {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}

/** Deterministic PRNG so scenes paint identically every time. */
export function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** String-grid sprite; `.` is empty. `scale` draws each cell as a scale×scale block. */
export function sprite(ctx: Ctx, rows: string[], palette: Record<string, string>, ox: number, oy: number, scale = 1) {
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      const color = palette[c]
      if (color) rect(ctx, ox + x * scale, oy + y * scale, scale, scale, color)
    }),
  )
}

/** Filled pixel disc. */
export function disc(ctx: Ctx, cx: number, cy: number, r: number, color: string) {
  for (let y = -r; y <= r; y++) {
    const half = Math.floor(Math.sqrt(r * r - y * y))
    rect(ctx, cx - half, cy + y, half * 2 + 1, 1, color)
  }
}

/** Puffy cloud / smoke ball: a disc with a darker lower rim. */
export function puff(ctx: Ctx, cx: number, cy: number, r: number, fill: string, rim: string) {
  disc(ctx, cx, cy + 1, r, rim)
  disc(ctx, cx, cy, r, fill)
}

/** Line-art cloud (outline only), like the reference skies. */
export function cloudOutline(ctx: Ctx, x: number, y: number, color: string, scale = 1) {
  sprite(
    ctx,
    [
      '.......xxxx.........',
      '..xxx.x....x.xxx....',
      '.x...x......x...x...',
      'x...............xxx.',
      'x..................x',
      '.xxxxxxxxxxxxxxxxxx.',
    ],
    { x: color },
    x,
    y,
    scale,
  )
}

/** Stepped mountain with a shaded right flank. */
export function mountain(ctx: Ctx, cx: number, baseY: number, h: number, color: string, shade: string) {
  for (let i = 0; i < h; i++) {
    const half = Math.round(i * 1.4)
    rect(ctx, cx - half, baseY - h + i, half + 1, 1, color)
    rect(ctx, cx + 1, baseY - h + i, half, 1, shade)
  }
}

/** Ground band: a highlight edge, then running-bond bricks to the bottom. */
export function ground(ctx: Ctx, width: number, top: number, height: number, c: { edge: string; brick: string; mortar: string; fleck: string }, from = 0) {
  rect(ctx, from, top, width - from, height - top, c.mortar)
  rect(ctx, from, top, width - from, 1, c.edge)
  const rand = seeded(top * 31 + from)
  for (let y = top + 2, row = 0; y < height; y += 5, row++)
    for (let x = from - (row % 2 ? 6 : 0); x < width; x += 12) {
      rect(ctx, Math.max(from, x), y, Math.min(11, x + 11 - from), 4, c.brick)
      if (rand() < 0.35) rect(ctx, x + 2 + Math.floor(rand() * 7), y + 1, 2, 1, c.fleck)
    }
}

/** Small round bush. */
export function bush(ctx: Ctx, x: number, baseY: number, r: number, light = '#6f8f3a', dark = '#4f6d2c') {
  disc(ctx, x, baseY - r, r, dark)
  disc(ctx, x - 1, baseY - r - 1, r - 1, light)
  rect(ctx, x - r, baseY - 1, r * 2 + 1, 1, dark)
}

/** Flag on a pole (pole base at baseY). Returns the cloth box for overlays. */
export function flag(ctx: Ctx, x: number, top: number, baseY: number, cloth: string, w = 26, h = 17) {
  rect(ctx, x, top, 2, baseY - top, '#c9b49a')
  rect(ctx, x + 1, top, 1, baseY - top, '#8a7660')
  disc(ctx, x + 1, top - 1, 2, '#e8d6bc')
  rect(ctx, x - 3, baseY - 3, 8, 3, '#5a4434')
  rect(ctx, x + 2, top + 2, w, h, cloth)
  rect(ctx, x + 2, top + 2 + h - 2, w, 2, 'rgba(0,0,0,.18)')
  return { x: x + 2, y: top + 2, w, h }
}

const cache = new Map<string, string>()

/** Paints a layer once (per scene + index) and returns it as a data URL. */
export function paintLayer(scene: PixelScene, index: number) {
  const key = `${scene.id}:${index}`
  const hit = cache.get(key)
  if (hit) return hit
  const c = document.createElement('canvas')
  c.width = scene.width
  c.height = scene.height
  scene.layers[index].paint(c.getContext('2d')!)
  const url = c.toDataURL('image/png')
  cache.set(key, url)
  return url
}
