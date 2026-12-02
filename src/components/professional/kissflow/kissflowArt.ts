import { bush, disc, flag, ground, puff, rect, seeded, type Ctx, type PixelScene } from '../shared/pixelKit'

/**
 * Kissflow environment — a lavender dusk city: skyline, a terrace house with a rooftop
 * billboard carrying the official Kissflow logo (unmodified, as an overlay), steps, a pennant
 * and a cherry-blossom tree. Windows light up as the scene scrolls in.
 */
const W = 560
const H = 160
const GROUND = 146
const INK = '#24142c'
const HOUSE = { x: 398, w: 126, h: 46 }
const BOARD = { x: 404, y: 12, w: 114, h: 46 }
const WINDOWS = [
  [HOUSE.x + 14, GROUND - 34, 18, 15],
  [HOUSE.x + 86, GROUND - 34, 18, 15],
] as const
const SKYLINE: [number, number, number][] = [
  [232, 22, 40], [256, 16, 58], [274, 26, 34], [302, 18, 66], [322, 24, 46], [348, 20, 56], [370, 26, 38],
]

function skyline(ctx: Ctx, lit: boolean) {
  const rand = seeded(7)
  for (const [x, w, h] of SKYLINE) {
    if (!lit) {
      rect(ctx, x, GROUND - h, w, h, '#3a2440')
      rect(ctx, x, GROUND - h, w, 1, '#4e3358')
    }
    for (let wy = GROUND - h + 4; wy < GROUND - 6; wy += 6)
      for (let wx = x + 3; wx < x + w - 3; wx += 5) {
        const on = rand() < 0.22
        if (lit ? on : true) rect(ctx, wx, wy, 2, 3, lit && on ? '#e7a8f0' : '#55386a')
      }
  }
}

function house(ctx: Ctx) {
  const top = GROUND - HOUSE.h
  rect(ctx, HOUSE.x, top, HOUSE.w, HOUSE.h, '#6a3f6e')
  for (let y = top + 6; y < GROUND; y += 5) rect(ctx, HOUSE.x, y, HOUSE.w, 1, '#5a3360')
  rect(ctx, HOUSE.x - 2, top, HOUSE.w + 4, 3, '#8a5a8e')
  for (const [x, y, w, h] of WINDOWS) {
    rect(ctx, x - 1, y - 1, w + 2, h + 2, INK)
    rect(ctx, x, y, w, h, '#3a2440')
  }
  rect(ctx, HOUSE.x + 56, GROUND - 22, 14, 22, INK)
  rect(ctx, HOUSE.x + 57, GROUND - 21, 12, 21, '#3a2440')
  // Steps up to the terrace.
  for (let i = 0; i < 6; i++) {
    rect(ctx, HOUSE.x - 30 + i * 5, GROUND - (i + 1) * 7, 5, (i + 1) * 7, '#7a4a7e')
    rect(ctx, HOUSE.x - 30 + i * 5, GROUND - (i + 1) * 7, 5, 1, '#a57aa8')
  }
}

function billboard(ctx: Ctx) {
  const { x, y, w, h } = BOARD
  rect(ctx, x + 22, y + h, 4, GROUND - HOUSE.h - y - h, INK)
  rect(ctx, x + w - 26, y + h, 4, GROUND - HOUSE.h - y - h, INK)
  rect(ctx, x, y, w, h, INK)
  rect(ctx, x + 2, y + 2, w - 4, h - 4, '#4e3358')
  rect(ctx, x + 4, y + 4, w - 8, h - 8, '#fbefda')
  for (let i = x + 4; i < x + w - 4; i += 6) rect(ctx, i, y, 2, 2, '#c58ad6')
}

function tree(ctx: Ctx) {
  rect(ctx, 538, 70, 7, GROUND - 70, '#5a3020')
  rect(ctx, 532, 82, 7, 3, '#5a3020')
  rect(ctx, 544, 76, 9, 3, '#5a3020')
  for (const [cx, cy, r, c] of [
    [540, 50, 20, '#c96a9a'], [524, 56, 11, '#d97aa8'], [556, 58, 12, '#d97aa8'],
    [528, 40, 14, '#e889b4'], [552, 38, 16, '#e889b4'], [538, 30, 12, '#f3a9cd'],
  ] as const)
    disc(ctx, cx, cy, r, c)
  const rand = seeded(11)
  for (let i = 0; i < 36; i++) rect(ctx, 516 + Math.floor(rand() * 44), 22 + Math.floor(rand() * 44), 2, 2, '#ffc6e0')
}

function base(ctx: Ctx) {
  skyline(ctx, false)
  house(ctx)
  billboard(ctx)
  flag(ctx, 352, 70, GROUND, '#b98ad0')
  tree(ctx)
  bush(ctx, 236, GROUND, 4)
  bush(ctx, 300, GROUND, 5)
  bush(ctx, 382, GROUND, 4)
  ground(ctx, W, GROUND, H, { edge: '#c56aa0', brick: '#6a2f55', mortar: '#3a1830', fleck: '#8a4a73' })
}

function lights(ctx: Ctx) {
  skyline(ctx, true)
  for (const [x, y, w, h] of WINDOWS) {
    rect(ctx, x, y, w, h, '#ffcf7a')
    rect(ctx, x + w / 2 - 1, y, 2, h, '#c98a3a')
    rect(ctx, x, y + 7, w, 1, '#c98a3a')
  }
  for (let i = BOARD.x + 4; i < BOARD.x + BOARD.w - 4; i += 6) rect(ctx, i, BOARD.y, 2, 2, '#ffe6fa')
}

function cloud(ctx: Ctx) {
  for (const [x, y, r] of [[296, 28, 7], [307, 24, 9], [319, 28, 7], [312, 30, 6]]) puff(ctx, x, y, r, '#5a3a6a', '#45294f')
}

export const kissflowScene: PixelScene = {
  id: 'kissflow',
  width: W,
  height: H,
  layers: [{ paint: base }, { paint: cloud, motion: 'drift' }, { paint: lights, motion: 'glow' }],
  // Logo sits on the billboard's cream face.
  overlays: [{ src: '/logos/kissflow.svg', x: BOARD.x + 12, y: BOARD.y + 12, w: BOARD.w - 24, h: BOARD.h - 24 }],
}

/** Role-section vignette: dusk window with the city, hanging lamps, bookshelf and a plant. */
export const kissflowWindow: PixelScene = {
  id: 'kissflow-window',
  width: 160,
  height: 72,
  layers: [
    {
      paint: (ctx) => {
        // Bookshelf
        rect(ctx, 4, 18, 30, 48, '#4a2a2a')
        const books = ['#c96a9a', '#8a5a8e', '#e889b4', '#6a3f6e', '#ffcf7a']
        for (const sy of [22, 37, 52]) {
          rect(ctx, 5, sy + 12, 28, 2, '#2a1618')
          for (let i = 0; i < 5; i++) rect(ctx, 7 + i * 5, sy + 2 + (i % 2), 4, 10 - (i % 2), books[(i + sy) % 5])
        }
        // Window: dusk bands, skyline, mullions
        const bands = ['#5a3a7e', '#7a4a8e', '#a45a98', '#d4708e', '#f08a6a', '#ffa860']
        bands.forEach((c, i) => rect(ctx, 42, 10 + i * 8, 112, 8, c))
        const rand = seeded(5)
        for (let x = 42; x < 154; x += 9) {
          const h = 12 + Math.floor(rand() * 18)
          rect(ctx, x, 58 - h, 8, h, '#3a2148')
          for (let wy = 60 - h; wy < 56; wy += 4) if (rand() < 0.4) rect(ctx, x + 2 + Math.floor(rand() * 4), wy, 1, 2, '#ffcf7a')
        }
        rect(ctx, 40, 8, 116, 2, INK)
        rect(ctx, 40, 56, 116, 4, INK)
        for (const x of [40, 77, 115, 154]) rect(ctx, x, 8, 2, 50, INK)
        rect(ctx, 40, 32, 116, 2, INK)
        // Hanging lamps
        for (const x of [62, 98, 134]) {
          rect(ctx, x, 0, 1, 10, '#2a1618')
          rect(ctx, x - 2, 10, 5, 3, '#ffcf7a')
          rect(ctx, x - 1, 13, 3, 1, '#ffe6a8')
        }
        // Plant on the sill
        rect(ctx, 140, 50, 10, 6, '#c8501c')
        for (const [x, y] of [[141, 44], [144, 41], [147, 45], [138, 47]]) rect(ctx, x, y, 4, 4, '#6f8f3a')
        rect(ctx, 0, 66, 160, 2, '#5a3360')
        rect(ctx, 0, 68, 160, 4, '#2a1830')
      },
    },
  ],
}
