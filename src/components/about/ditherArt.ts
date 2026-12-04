/**
 * Dithered dot-art for the "Now I can create" cards. Each craft is a small shaded scene drawn with
 * canvas gradients, then turned into dots with an 8×8 Bayer ordered dither: brightness decides
 * whether a dot is drawn, the source hue decides its colour (orange / cream / violet, the site's
 * palette). Drawn once per card, at device resolution.
 */
export type Craft = 'design' | 'motion' | 'web' | 'three' | 'ai'

const W = 240
const H = 180

const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
]

const ORANGE = '#ff692e'
const AMBER = '#ffb02e'
const CREAM = '#fbefda'
const VIOLET = '#8d6ff0'

const radial = (g: CanvasRenderingContext2D, x: number, y: number, r: number, stops: [number, string][]) => {
  const f = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r)
  stops.forEach(([o, c]) => f.addColorStop(o, c))
  return f
}
const linear = (g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) => {
  const f = g.createLinearGradient(x0, y0, x1, y1)
  stops.forEach(([o, c]) => f.addColorStop(o, c))
  return f
}
const rrect = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
}

/** The shaded source scenes (colour + brightness; black = no dots). */
const SCENES: Record<Craft, (g: CanvasRenderingContext2D) => void> = {
  // A lit sphere in front of a tilted artboard, a pen stroke sweeping across.
  design: (g) => {
    g.save()
    g.translate(150, 78)
    g.rotate(-0.12)
    rrect(g, -52, -50, 104, 100, 6)
    g.fillStyle = linear(g, -52, -50, 52, 50, [[0, 'rgb(150,120,255)'], [1, 'rgb(40,30,80)']])
    g.fill()
    g.restore()
    g.fillStyle = radial(g, 86, 104, 54, [[0, '#fff3dc'], [0.35, ORANGE], [1, 'rgb(40,12,4)']])
    g.beginPath()
    g.arc(86, 104, 54, 0, Math.PI * 2)
    g.fill()
    g.strokeStyle = linear(g, 30, 160, 220, 30, [[0, 'rgba(255,240,220,0)'], [1, CREAM]])
    g.lineWidth = 7
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(26, 160)
    g.bezierCurveTo(90, 120, 150, 170, 222, 34)
    g.stroke()
  },
  // Motion: ribbons of a wave in flight, fading out behind, and a play mark.
  motion: (g) => {
    for (let i = 0; i < 5; i++) {
      g.strokeStyle = linear(g, 0, 0, W, 0, [[0, 'rgba(0,0,0,0)'], [0.5, i % 2 ? VIOLET : ORANGE], [1, i % 2 ? 'rgb(200,185,255)' : AMBER]])
      g.lineWidth = 10 - i * 1.2
      g.beginPath()
      for (let x = 0; x <= W; x += 4) {
        const y = 92 + Math.sin(x / 34 + i * 0.7) * (34 - i * 5) + (i - 2) * 10
        x === 0 ? g.moveTo(x, y) : g.lineTo(x, y)
      }
      g.stroke()
    }
    g.fillStyle = radial(g, 168, 60, 34, [[0, '#ffffff'], [1, 'rgb(150,130,110)']])
    g.beginPath()
    g.moveTo(152, 34)
    g.lineTo(196, 60)
    g.lineTo(152, 86)
    g.closePath()
    g.fill()
  },
  // Web & App: a browser window with gradient panels, a phone leaning on it.
  web: (g) => {
    rrect(g, 18, 24, 172, 128, 8)
    g.fillStyle = linear(g, 18, 24, 190, 152, [[0, 'rgb(70,55,120)'], [1, 'rgb(25,18,40)']])
    g.fill()
    rrect(g, 18, 24, 172, 20, 8)
    g.fillStyle = VIOLET
    g.fill()
    rrect(g, 32, 58, 90, 40, 4)
    g.fillStyle = linear(g, 32, 58, 122, 98, [[0, AMBER], [1, 'rgb(90,30,10)']])
    g.fill()
    rrect(g, 32, 108, 140, 8, 3)
    g.fillStyle = 'rgb(200,190,180)'
    g.fill()
    rrect(g, 32, 124, 100, 8, 3)
    g.fillStyle = 'rgb(130,125,120)'
    g.fill()
    rrect(g, 160, 64, 62, 104, 10)
    g.fillStyle = linear(g, 160, 64, 222, 168, [[0, CREAM], [1, 'rgb(120,90,70)']])
    g.fill()
    rrect(g, 168, 76, 46, 64, 4)
    g.fillStyle = linear(g, 168, 76, 214, 140, [[0, ORANGE], [1, 'rgb(60,15,5)']])
    g.fill()
  },
  // 3D: a lit isometric cube on a glowing floor.
  three: (g) => {
    g.fillStyle = radial(g, 120, 150, 90, [[0, 'rgba(255,105,46,.55)'], [1, 'rgba(0,0,0,0)']])
    g.fillRect(0, 90, W, 90)
    const c = { x: 120, y: 92 }
    const s = 56
    const top = [c.x, c.y - s, c.x + s, c.y - s / 2, c.x, c.y, c.x - s, c.y - s / 2]
    const left = [c.x - s, c.y - s / 2, c.x, c.y, c.x, c.y + s, c.x - s, c.y + s / 2]
    const right = [c.x, c.y, c.x + s, c.y - s / 2, c.x + s, c.y + s / 2, c.x, c.y + s]
    const face = (p: number[], fill: string | CanvasGradient) => {
      g.beginPath()
      g.moveTo(p[0], p[1])
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
      g.closePath()
      g.fillStyle = fill
      g.fill()
    }
    face(top, linear(g, c.x - s, c.y - s, c.x + s, c.y, [[0, '#fff6e6'], [1, CREAM]]))
    face(left, linear(g, c.x - s, c.y - s / 2, c.x, c.y + s, [[0, ORANGE], [1, 'rgb(150,50,15)']]))
    face(right, linear(g, c.x, c.y, c.x + s, c.y + s, [[0, 'rgb(110,40,12)'], [1, 'rgb(35,10,4)']]))
  },
  // AI: a little network — glowing nodes in layers, links between them.
  ai: (g) => {
    const layers = [
      [50, 90, 130],
      [40, 75, 110, 145],
      [70, 115],
    ]
    const xs = [48, 120, 192]
    g.lineWidth = 2.5
    layers.forEach((col, li) => {
      if (li === layers.length - 1) return
      col.forEach((y) =>
        layers[li + 1].forEach((y2) => {
          g.strokeStyle = linear(g, xs[li], y, xs[li + 1], y2, [[0, 'rgba(141,111,240,.9)'], [1, 'rgba(255,105,46,.9)']])
          g.beginPath()
          g.moveTo(xs[li], y)
          g.lineTo(xs[li + 1], y2)
          g.stroke()
        }),
      )
    })
    layers.forEach((col, li) =>
      col.forEach((y) => {
        const r = li === 1 ? 14 : 17
        g.fillStyle = radial(g, xs[li], y, r, [[0, '#ffffff'], [0.5, li === 2 ? ORANGE : li === 1 ? AMBER : VIOLET], [1, 'rgb(30,15,30)']])
        g.beginPath()
        g.arc(xs[li], y, r, 0, Math.PI * 2)
        g.fill()
      }),
    )
  },
}

/** Paint `craft` as dithered dots into `canvas` (sized by CSS; drawn at device resolution). */
export function paintDither(canvas: HTMLCanvasElement, craft: Craft) {
  const src = document.createElement('canvas')
  src.width = W
  src.height = H
  const sg = src.getContext('2d', { willReadFrequently: true })
  if (!sg) return
  SCENES[craft](sg)
  const data = sg.getImageData(0, 0, W, H).data

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = W * dpr
  canvas.height = H * dpr
  const g = canvas.getContext('2d')
  if (!g) return
  g.scale(dpr, dpr)
  g.clearRect(0, 0, W, H)
  const STEP = 3.6 // dot pitch, source px
  for (let y = STEP / 2, row = 0; y < H; y += STEP, row++) {
    for (let x = STEP / 2, col = 0; x < W; x += STEP, col++) {
      const i = (Math.floor(y) * W + Math.floor(x)) * 4
      const a = data[i + 3] / 255
      if (a < 0.02) continue
      const r = data[i]
      const gr = data[i + 1]
      const b = data[i + 2]
      const max = Math.max(r, gr, b)
      const lum = ((0.3 * r + 0.59 * gr + 0.11 * b) / 255) * a
      if (lum <= (BAYER[row % 8][col % 8] + 0.5) / 64) continue
      // Hue kept, brightness pushed up: the dither carries the shading.
      const k = 255 / Math.max(1, max)
      g.fillStyle = `rgb(${Math.round(r * k)},${Math.round(gr * k)},${Math.round(b * k)})`
      g.beginPath()
      g.arc(x, y, 1.25, 0, Math.PI * 2)
      g.fill()
    }
  }
}

export const DITHER_ASPECT = W / H
