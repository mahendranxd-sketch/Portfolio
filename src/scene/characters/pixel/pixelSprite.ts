import * as THREE from 'three'

export type Palette = Record<string, string>

export interface PixelSprite {
  rows: string[]
  palette: Palette
  /** Auto-drawn 1px outline around opaque pixels (pixel-art "ink" line). */
  outline?: string
}

export function spriteSize(sprite: PixelSprite) {
  const pad = sprite.outline ? 2 : 0
  const width = Math.max(...sprite.rows.map((r) => r.length)) + pad
  return { width, height: sprite.rows.length + pad }
}

/** Rasterises a sprite grid into a nearest-filtered texture (1 texel per art pixel). */
export function createSpriteTexture(sprite: PixelSprite) {
  const { width, height } = spriteSize(sprite)
  const off = sprite.outline ? 1 : 0
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  const solid = (x: number, y: number) => {
    const c = sprite.rows[y]?.[x]
    return c !== undefined && c !== '.' && c !== ' '
  }

  if (sprite.outline) {
    ctx.fillStyle = sprite.outline
    for (let y = -1; y <= sprite.rows.length; y++) {
      for (let x = -1; x <= width; x++) {
        if (solid(x, y)) continue
        if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) {
          ctx.fillRect(x + off, y + off, 1, 1)
        }
      }
    }
  }

  sprite.rows.forEach((row, y) => {
    ;[...row].forEach((c, x) => {
      const color = sprite.palette[c]
      if (!color) return
      ctx.fillStyle = color
      ctx.fillRect(x + off, y + off, 1, 1)
    })
  })

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.magFilter = THREE.NearestFilter
  texture.minFilter = THREE.NearestFilter
  texture.generateMipmaps = false
  return texture
}
