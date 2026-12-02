import * as THREE from 'three'
import { MONO, seeded } from './canvas'

export const TERMINAL_TITLE = 'MAHIVERSEE_OS v1.0'
export const TERMINAL_LINES = ['> booting...', '> loading portfolio...', '> ready...']

export interface TerminalState {
  /** Characters revealed across title + lines (Infinity = everything). */
  typed: number
  cursor: boolean
}

/** Phosphor terminal drawn to a canvas; re-rendered only when the boot state changes. */
export function createTerminalScreen(width = 640, height = 500) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4

  const rand = seeded(21)
  const pixels = Array.from({ length: 7 }, () => [rand(), rand(), rand()])

  const render = ({ typed, cursor }: TerminalState) => {
    const bg = ctx.createRadialGradient(width * 0.45, height * 0.45, 40, width * 0.5, height * 0.5, width * 0.75)
    bg.addColorStop(0, '#1d2d1f')
    bg.addColorStop(1, '#0b130d')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, width, height)

    ctx.fillStyle = 'rgba(0,0,0,0.22)'
    for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 2)

    const green = '#c4ec7a'
    ctx.shadowColor = 'rgba(170,230,110,0.55)'
    ctx.shadowBlur = 8
    ctx.fillStyle = green
    ctx.textBaseline = 'alphabetic'

    let budget = typed
    const take = (s: string) => {
      const n = Math.max(0, Math.min(s.length, budget))
      budget -= s.length
      return s.slice(0, n)
    }

    const x = 52
    ctx.font = `700 30px ${MONO}`
    const title = take(TERMINAL_TITLE)
    ctx.fillText(title, x, 92)
    let cursorAt: [number, number] | null = title.length < TERMINAL_TITLE.length ? [x + ctx.measureText(title).width + 4, 92] : null

    if (title.length === TERMINAL_TITLE.length) {
      ctx.fillRect(x, 112, width - 2 * x, 3)
    }

    ctx.font = `500 22px ${MONO}`
    TERMINAL_LINES.forEach((line, i) => {
      const y = 172 + i * 40
      const shown = take(line)
      if (shown) ctx.fillText(shown, x + 6, y)
      if (!cursorAt && shown.length < line.length) cursorAt = [x + 6 + ctx.measureText(shown).width + 4, y]
    })
    if (!cursorAt) {
      const last = TERMINAL_LINES[TERMINAL_LINES.length - 1]
      cursorAt = [x + 6 + ctx.measureText(last).width + 6, 172 + (TERMINAL_LINES.length - 1) * 40]
    }
    if (cursor) ctx.fillRect(cursorAt[0], cursorAt[1] - 20, 13, 24)

    // Stray "data" pixels on the right edge, as in the hero reference.
    ctx.globalAlpha = 0.85
    pixels.forEach(([px, py, s]) => {
      ctx.fillStyle = s > 0.5 ? '#7fbf4a' : '#4f8a32'
      ctx.fillRect(width * (0.86 + px * 0.1), height * (0.45 + py * 0.3), 12, 12)
    })
    ctx.globalAlpha = 1
    ctx.shadowBlur = 0

    const vignette = ctx.createRadialGradient(width / 2, height / 2, width * 0.3, width / 2, height / 2, width * 0.72)
    vignette.addColorStop(0, 'rgba(0,0,0,0)')
    vignette.addColorStop(1, 'rgba(0,0,0,0.55)')
    ctx.fillStyle = vignette
    ctx.fillRect(0, 0, width, height)

    texture.needsUpdate = true
  }

  const totalChars = TERMINAL_TITLE.length + TERMINAL_LINES.reduce((n, l) => n + l.length, 0)
  return { texture, render, totalChars }
}
