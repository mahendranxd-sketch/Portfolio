import { createCanvasTexture, MONO, seeded } from './canvas'

/** Woven desk mat: deep plum with an orange pixel diamond motif. */
export function createDeskMatTexture() {
  return createCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#2b2236'
    ctx.fillRect(0, 0, w, h)
    const rand = seeded(3)
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)'
      ctx.fillRect(rand() * w, rand() * h, 2, 2)
    }
    const px = 4
    const diamond = (cx: number, cy: number, r: number, color: string) => {
      ctx.fillStyle = color
      for (let y = -r; y <= r; y++) {
        const span = r - Math.abs(y)
        for (let x = -span; x <= span; x++) {
          if (Math.abs(x) === span || (x === 0 && y === 0)) ctx.fillRect(cx + x * px, cy + y * px, px, px)
        }
      }
    }
    for (let y = 24; y < h; y += 56) {
      for (let x = 24; x < w; x += 64) diamond(x + ((y / 56) % 2) * 32, y, 3, '#e8692e')
    }
    ctx.fillStyle = '#e8692e'
    ctx.fillRect(0, 6, w, 3)
    ctx.fillRect(0, h - 9, w, 3)
  })
}

export function createBookSpineTexture(title: string, bg: string, fg: string) {
  return createCanvasTexture(512, 64, (ctx, w, h) => {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = 'rgba(0,0,0,0.18)'
    ctx.fillRect(0, h - 6, w, 6)
    ctx.fillStyle = 'rgba(255,255,255,0.12)'
    ctx.fillRect(0, 0, w, 4)
    ctx.fillStyle = fg
    ctx.font = `600 34px ${MONO}`
    ctx.textBaseline = 'middle'
    ctx.fillText(title, 28, h / 2 + 2)
    ctx.globalAlpha = 0.6
    ctx.fillRect(w - 44, 14, 3, h - 28)
    ctx.fillRect(w - 34, 14, 3, h - 28)
  })
}

export function createChalkboardTexture(lines: [string, string, string] = ['Now', 'Building', 'Next']) {
  return createCanvasTexture(256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#2a2a2c'
    ctx.fillRect(0, 0, w, h)
    const rand = seeded(11)
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `rgba(255,255,255,${rand() * 0.05})`
      ctx.fillRect(rand() * w, rand() * h, 3, 3)
    }
    ctx.fillStyle = '#f2e6d0'
    // 40px unless the words (and the arrow after the last one) would run off the board's edge.
    let size = 40
    const fits = () => {
      ctx.font = `500 ${size}px ${MONO}`
      const widest = Math.max(ctx.measureText(lines[0]).width, ctx.measureText(lines[1]).width, ctx.measureText(lines[2]).width + 16 + 40)
      return 40 + widest <= w - 18
    }
    while (!fits() && size > 26) size -= 1
    ctx.fillText(lines[0], 40, 88)
    ctx.fillText(lines[1], 40, 142)
    ctx.fillText(lines[2], 40, 196)
    // Hand-drawn arrow after the last word.
    const ax = 40 + ctx.measureText(lines[2]).width + 16
    ctx.strokeStyle = '#f2e6d0'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(ax, 182)
    ctx.lineTo(ax + 40, 182)
    ctx.moveTo(ax + 26, 168)
    ctx.lineTo(ax + 40, 182)
    ctx.lineTo(ax + 26, 196)
    ctx.stroke()
    ctx.fillStyle = '#ff692e'
    ctx.fillRect(40, 222, 108, 7)
  })
}

export function createPostcardTexture() {
  return createCanvasTexture(256, 180, (ctx, w, h) => {
    ctx.fillStyle = '#f5ead6'
    ctx.fillRect(0, 0, w, h)
    const sky = ctx.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#8fb2d8')
    sky.addColorStop(1, '#f2c79a')
    ctx.fillStyle = sky
    ctx.fillRect(10, 10, w - 20, h - 20)
    ctx.fillStyle = '#6a6f9a'
    ctx.beginPath()
    ctx.moveTo(10, 130)
    ctx.lineTo(90, 50)
    ctx.lineTo(130, 90)
    ctx.lineTo(170, 40)
    ctx.lineTo(w - 10, 120)
    ctx.lineTo(w - 10, h - 10)
    ctx.lineTo(10, h - 10)
    ctx.fill()
    ctx.fillStyle = '#f7f1ea'
    ctx.beginPath()
    ctx.moveTo(170, 40)
    ctx.lineTo(186, 56)
    ctx.lineTo(160, 54)
    ctx.fill()
    ctx.fillStyle = '#6f9a5a'
    ctx.fillRect(10, 135, w - 20, h - 145)
    ctx.fillStyle = '#c6a46a'
    ctx.beginPath()
    ctx.moveTo(110, h - 10)
    ctx.quadraticCurveTo(140, 140, 120, 134)
    ctx.lineTo(126, 134)
    ctx.quadraticCurveTo(160, 150, 150, h - 10)
    ctx.fill()
  })
}

export function createPegboardTexture() {
  return createCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#4a3530'
    ctx.fillRect(0, 0, w, h)
    for (let y = 16; y < h; y += 32) {
      for (let x = 16; x < w; x += 32) {
        ctx.fillStyle = '#2a1c1a'
        ctx.beginPath()
        ctx.arc(x, y, 4, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  })
}

export function createWoodTexture(base: string, grain: string, seed = 5) {
  return createCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = base
    ctx.fillRect(0, 0, w, h)
    const rand = seeded(seed)
    ctx.strokeStyle = grain
    for (let i = 0; i < 60; i++) {
      ctx.globalAlpha = 0.15 + rand() * 0.25
      ctx.lineWidth = 1 + rand() * 2
      const y = rand() * h
      ctx.beginPath()
      ctx.moveTo(0, y)
      for (let x = 0; x <= w; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.01 + i) * 6 + (rand() - 0.5) * 3)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  })
}

/** Mug decal: little cream cat face. */
export function createMugFaceTexture() {
  return createCanvasTexture(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#ff6a2c'
    ctx.fillRect(0, 0, w, h)
    const px = 6
    const face = [
      '.X.....X.',
      '.XX...XX.',
      'XXXXXXXXX',
      'XX.XXX.XX',
      'XXXXXXXXX',
      'XXXX.XXXX',
      '.XXXXXXX.',
    ]
    const ox = w / 2 - (9 * px) / 2
    const oy = h / 2 - (7 * px) / 2
    face.forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (c === 'X') {
          ctx.fillStyle = '#fbefda'
          ctx.fillRect(ox + x * px, oy + y * px, px, px)
        }
      }),
    )
    ctx.fillStyle = '#3a221c'
    ctx.fillRect(ox + 2 * px, oy + 3 * px, px, px)
    ctx.fillRect(ox + 6 * px, oy + 3 * px, px, px)
    ctx.fillStyle = '#f09a9a'
    ctx.fillRect(ox + 4 * px, oy + 5 * px, px, px)
  })
}

export function createLabelTexture(text: string, color = '#6b5a4a', bg = '#e9d5b8') {
  return createCanvasTexture(256, 48, (ctx, w, h) => {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = color
    ctx.font = `600 26px ${MONO}`
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 6, h / 2 + 1)
  })
}

export function createStickyNoteTexture() {
  return createCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#ffd84d'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = 'rgba(0,0,0,0.06)'
    ctx.fillRect(0, h - 14, w, 14)
    ctx.strokeStyle = '#2a1f14'
    ctx.lineWidth = 7
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(44, 40)
    ctx.lineTo(44, 56)
    ctx.moveTo(84, 40)
    ctx.lineTo(84, 56)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(64, 66, 28, 0.15 * Math.PI, 0.85 * Math.PI)
    ctx.stroke()
  })
}
