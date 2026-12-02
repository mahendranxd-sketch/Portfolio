import { cloudOutline, disc, flag, ground, mountain, puff, rect, sprite, type Ctx, type PixelScene } from '../shared/pixelKit'

/**
 * Rocketium environment — a pixel rocket lifting off a brick launch ground: smoke, crates, a
 * pipe, distant mountains, a pennant and line-art clouds. Left ~40% is open sky for the heading.
 */
const W = 560
const H = 160
const GROUND = 146
const OUTLINE = '#2a1610'

const ROCKET = {
  rows: [
    '.......aa.......',
    '......abba......',
    '.....abbbba.....',
    '....abbbbbba....',
    '....awwwwwsa....',
    '....aw0000sa....',
    '....aw0ii0sa....',
    '....aw0ii0sa....',
    '....aw0000sa....',
    '....awwwwwsa....',
    '....awwwwwsa....',
    '...oawbbbbsao...',
    '..ooawwwwwsaoo..',
    '.oooawwwwwsaooo.',
    '.oooaabbbbaaooo.',
    '.oo...abba...oo.',
    '......ffff......',
    '......fggf......',
    '.......gg.......',
  ],
  palette: { a: OUTLINE, b: '#ff692e', w: '#fbefda', s: '#e2c9a6', '0': '#ff692e', i: '#2b2238', o: '#c8501c', f: '#ffd27a', g: '#ff8a3c' },
}

/** Small cream rocket for the pennant / monitor. */
const MINI_ROCKET = ['...x...', '..xxx..', '..xox..', '..xxx..', '.xxxxx.', 'x.xxx.x', '...o...']

function crate(ctx: Ctx, x: number, y: number, s: number) {
  rect(ctx, x, y, s, s - 4, OUTLINE)
  rect(ctx, x + 1, y + 1, s - 2, s - 6, '#8a6040')
  rect(ctx, x + 1, y + 1, s - 2, 1, '#b08458')
  rect(ctx, x + 1, y + 1, 1, s - 6, '#a8794e')
  for (let i = 3; i < s - 6; i++) rect(ctx, x + i, y + s - 4 - i, 1, 1, '#5e3e26')
}

function pipe(ctx: Ctx, x: number) {
  const top = GROUND - 30
  rect(ctx, x - 1, top, 20, 30, OUTLINE)
  rect(ctx, x, top, 18, 30, '#c8501c')
  rect(ctx, x + 2, top, 3, 30, '#ff8a4c')
  rect(ctx, x + 14, top, 4, 30, '#8e3410')
  rect(ctx, x - 4, top - 8, 26, 9, OUTLINE)
  rect(ctx, x - 3, top - 7, 24, 7, '#d65a22')
  rect(ctx, x - 1, top - 7, 3, 7, '#ff9a5c')
  rect(ctx, x + 16, top - 7, 4, 7, '#8e3410')
}

function base(ctx: Ctx) {
  mountain(ctx, 338, GROUND, 22, '#4a3434', '#3a2626')
  mountain(ctx, 498, GROUND, 15, '#4a3434', '#3a2626')
  for (const [x, y] of [[336, 68], [346, 63], [470, 80], [478, 76]]) {
    rect(ctx, x, y, 1, 1, '#a08872')
    rect(ctx, x + 1, y - 1, 1, 1, '#a08872')
    rect(ctx, x + 2, y, 1, 1, '#a08872')
  }
  crate(ctx, 244, GROUND - 16, 20)
  crate(ctx, 262, GROUND - 26, 24)
  pipe(ctx, 300)
  // Launch smoke banking around the pad.
  for (const [x, y, r] of [[372, 140, 8], [388, 136, 12], [408, 131, 15], [432, 132, 14], [452, 137, 11], [468, 141, 7]]) puff(ctx, x, y, r, '#f1b48a', '#d97a45')
  for (const [x, y, r] of [[384, 133, 6], [404, 126, 8], [428, 127, 7], [450, 133, 5]]) disc(ctx, x, y, r, '#f8d2ad')
  const cloth = flag(ctx, 520, 64, GROUND, '#ff692e')
  sprite(ctx, MINI_ROCKET, { x: '#fbefda', o: '#ffd27a' }, cloth.x + 10, cloth.y + 5)
  // Low brick mounds on the open (heading) side keep the ground line alive.
  for (const [x, w, h] of [[18, 30, 5], [150, 44, 7], [200, 16, 4]]) {
    rect(ctx, x, GROUND - h, w, h, '#4e3122')
    rect(ctx, x, GROUND - h, w, 1, '#a07a58')
  }
  ground(ctx, W, GROUND, H, { edge: '#c9a07a', brick: '#4e3122', mortar: '#2e1c14', fleck: '#6a4430' })
}

function clouds(ctx: Ctx) {
  cloudOutline(ctx, 292, 16, '#d9b994', 2)
  cloudOutline(ctx, 476, 6, '#d9b994', 2)
}

function rocket(ctx: Ctx) {
  // Exhaust trail from nozzle to the smoke bank.
  for (const [x, y, r] of [[420, 86, 4], [421, 94, 5], [419, 103, 6], [420, 113, 8]]) puff(ctx, x, y, r, '#f6cfa6', '#e39a66')
  sprite(ctx, ROCKET.rows, ROCKET.palette, 396, 22, 3)
}

export const rocketiumScene: PixelScene = {
  id: 'rocketium',
  width: W,
  height: H,
  layers: [{ paint: base }, { paint: clouds, motion: 'drift' }, { paint: rocket, motion: 'rise' }],
}

/** Role-section vignette: bookshelf, monitor with the rocket, crate and plant on a desk. */
export const rocketiumDesk: PixelScene = {
  id: 'rocketium-desk',
  width: 160,
  height: 72,
  layers: [
    {
      paint: (ctx) => {
        const colors = ['#7a3f2a', '#a8613a', '#5a3a2a', '#c8803a', '#8e4a2e', '#6a4a3a']
        ;[30, 24, 34, 28, 22, 32].forEach((h, i) => {
          rect(ctx, 4 + i * 6, 66 - h, 5, h, colors[i])
          rect(ctx, 4 + i * 6, 66 - h + 3, 5, 1, 'rgba(255,230,200,.25)')
        })
        // Mug
        rect(ctx, 46, 58, 7, 8, '#e8d6bc')
        rect(ctx, 53, 60, 2, 4, '#e8d6bc')
        // Monitor
        rect(ctx, 64, 22, 48, 36, OUTLINE)
        rect(ctx, 65, 23, 46, 34, '#d8c2a0')
        rect(ctx, 69, 27, 38, 26, '#ff692e')
        sprite(ctx, MINI_ROCKET, { x: '#2a1610', o: '#fbefda' }, 84, 33, 1)
        rect(ctx, 84, 58, 8, 5, '#a8906e')
        rect(ctx, 78, 63, 20, 3, '#8a7058')
        // Crate + plant
        rect(ctx, 118, 50, 20, 16, OUTLINE)
        rect(ctx, 119, 51, 18, 14, '#8a6040')
        rect(ctx, 119, 51, 18, 1, '#b08458')
        rect(ctx, 122, 40, 12, 10, '#c8501c')
        rect(ctx, 122, 40, 12, 2, '#e0773a')
        for (const [x, y, w] of [[126, 26, 2], [120, 30, 6], [130, 28, 7], [123, 34, 10], [118, 36, 5], [131, 35, 6]]) rect(ctx, x, y, w, 4, y % 4 ? '#6f8f3a' : '#4f6d2c')
        rect(ctx, 0, 66, 160, 2, '#6a4430')
        rect(ctx, 0, 68, 160, 4, '#3a2418')
      },
    },
  ],
}
