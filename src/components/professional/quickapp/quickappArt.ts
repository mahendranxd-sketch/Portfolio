import meta from '../../../scene/characters/pixel/mahiAtlas.json'
import { bush, cloudOutline, flag, ground, rect, sprite, type Ctx, type PixelScene } from '../shared/pixelKit'

/**
 * QuickApp Studio environment — a product studio at dusk: a two-storey building with lit
 * windows, a pennant carrying the official QuickApp mark (overlay, unmodified) and Mahi (the
 * model-sheet front still, same art as the homepage) standing out front. Dashed path on the open side.
 */
const W = 560
const H = 160
const GROUND = 146
const INK = '#1e130e'
const B = { x: 404, w: 144 }
const PANES: [number, number, number, number][] = [
  [B.x + 10, GROUND - 32, 13, 22], [B.x + 25, GROUND - 32, 13, 22], [B.x + 40, GROUND - 32, 13, 22],
  [B.x + 100, GROUND - 30, 30, 14],
  [B.x + 28, GROUND - 66, 12, 10], [B.x + 48, GROUND - 66, 12, 10], [B.x + 68, GROUND - 66, 12, 10], [B.x + 88, GROUND - 66, 12, 10],
]
const CLOTH = { x: 352, top: 58, w: 26, h: 21 }

function building(ctx: Ctx) {
  // Upper storey
  rect(ctx, B.x + 18, GROUND - 76, 100, 34, INK)
  rect(ctx, B.x + 19, GROUND - 75, 98, 33, '#3a2a22')
  rect(ctx, B.x + 16, GROUND - 78, 104, 3, '#6a5444')
  rect(ctx, B.x + 34, GROUND - 90, 2, 12, '#6a5444')
  rect(ctx, B.x + 30, GROUND - 92, 10, 2, '#8a7058')
  // Ground storey
  rect(ctx, B.x, GROUND - 42, B.w, 42, INK)
  rect(ctx, B.x + 1, GROUND - 41, B.w - 2, 41, '#46342a')
  rect(ctx, B.x - 2, GROUND - 44, B.w + 4, 3, '#7a6250')
  for (let y = GROUND - 36; y < GROUND; y += 6) rect(ctx, B.x + 1, y, B.w - 2, 1, '#3a2a22')
  for (const [x, y, w, h] of PANES) {
    rect(ctx, x - 1, y - 1, w + 2, h + 2, INK)
    rect(ctx, x, y, w, h, '#2a1c16')
  }
  // Door
  rect(ctx, B.x + 64, GROUND - 26, 16, 26, INK)
  rect(ctx, B.x + 65, GROUND - 25, 14, 25, '#5a4434')
  rect(ctx, B.x + 76, GROUND - 13, 2, 2, '#ffb35c')
}

function lights(ctx: Ctx) {
  for (const [x, y, w, h] of PANES) {
    rect(ctx, x, y, w, h, '#ffb35c')
    rect(ctx, x, y, w, 2, '#ffe0a0')
    if (w > 20) rect(ctx, x + Math.floor(w / 2), y, 1, h, '#8e5a2a')
  }
}

function base(ctx: Ctx) {
  building(ctx)
  const cloth = flag(ctx, CLOTH.x, CLOTH.top, GROUND, '#fbefda', CLOTH.w, CLOTH.h)
  rect(ctx, cloth.x, cloth.y, cloth.w, 1, '#e2c9a6')
  rect(ctx, MAHI.cx - 8, GROUND - 1, 16, 2, 'rgba(10,4,2,.35)')
  bush(ctx, 250, GROUND, 5)
  bush(ctx, 330, GROUND, 4)
  bush(ctx, 396, GROUND, 6)
  bush(ctx, 552, GROUND, 5)
  // Dashed path on the open side, block ground under the studio.
  for (let x = 6; x < 236; x += 9) rect(ctx, x, GROUND + 2, 6, 1, '#6a5444')
  ground(ctx, W, GROUND, H, { edge: '#a88a6a', brick: '#3e2e24', mortar: '#241812', fleck: '#5a4434' }, 238)
}

function clouds(ctx: Ctx) {
  cloudOutline(ctx, 286, 12, '#d9b994', 2)
}

/** Mahi stands here (art px): feet on GROUND, ~46 px tall like the v1 figure. */
const MAHI = { cx: 300, h: 46 }

export const quickappScene: PixelScene = {
  id: 'quickapp',
  width: W,
  height: H,
  layers: [{ paint: base }, { paint: clouds, motion: 'drift' }, { paint: lights, motion: 'glow' }],
  overlays: [
    { src: '/logos/quickapp-studio.png', x: CLOTH.x + 2 + 6, y: CLOTH.top + 2 + 3, w: CLOTH.w - 12, h: CLOTH.h - 6 },
    {
      src: '/characters/pixel/mahi/front.png',
      x: MAHI.cx - (MAHI.h * meta.stills.front.w) / meta.stills.front.h / 2,
      y: GROUND - MAHI.h,
      w: (MAHI.h * meta.stills.front.w) / meta.stills.front.h,
      h: MAHI.h,
      motion: 'rise',
      pixelated: true,
    },
  ],
}

/** `</>` glyph for the monitor. */
const LT = ['..x', '.x.', 'x..', '.x.', '..x']
const SL = ['..x', '..x', '.x.', 'x..', 'x..']
const GT = ['x..', '.x.', '..x', '.x.', 'x..']
const CODE = LT.map((r, i) => `${r}.${SL[i]}.${GT[i]}`)

/** Role-section vignette: desk with a code monitor, keyboard, plant and a steaming mug. */
export const quickappDesk: PixelScene = {
  id: 'quickapp-desk',
  width: 160,
  height: 72,
  layers: [
    {
      paint: (ctx) => {
        rect(ctx, 8, 48, 144, 4, '#a8613a')
        rect(ctx, 8, 48, 144, 1, '#c8803a')
        rect(ctx, 14, 52, 4, 16, '#7a4428')
        rect(ctx, 142, 52, 4, 16, '#7a4428')
        rect(ctx, 56, 12, 50, 32, INK)
        rect(ctx, 57, 13, 48, 30, '#cfc0a8')
        rect(ctx, 60, 16, 42, 24, '#2a1c16')
        sprite(ctx, CODE, { x: '#fbefda' }, 70, 22, 2)
        rect(ctx, 76, 44, 10, 4, '#a8906e')
        rect(ctx, 60, 46, 40, 2, '#6a5444')
        // Plant
        rect(ctx, 24, 38, 12, 10, '#c8501c')
        rect(ctx, 24, 38, 12, 2, '#e0773a')
        for (const [x, y, w] of [[28, 24, 3], [22, 28, 7], [31, 27, 7], [25, 32, 10]]) rect(ctx, x, y, w, 4, y % 8 ? '#6f8f3a' : '#4f6d2c')
        // Mug + steam
        rect(ctx, 118, 38, 9, 10, '#e8d6bc')
        rect(ctx, 127, 40, 3, 5, '#e8d6bc')
        rect(ctx, 118, 38, 9, 2, '#8a5a3a')
        for (const [x, y] of [[120, 32], [121, 30], [123, 33], [124, 29], [122, 27]]) rect(ctx, x, y, 1, 2, '#8a7660')
        rect(ctx, 0, 68, 160, 4, '#2a1c16')
      },
    },
  ],
}
