import { createCanvasTexture, seeded } from './canvas'

/**
 * Layer 01 — sunset sky + city plate seen through the window.
 * Painted procedurally: lavender zenith → pink → peach horizon, lit cumulus, two skyline depths.
 */
export function createSkyTexture() {
  return createCanvasTexture(2048, 1152, (ctx, w, h) => {
    const rand = seeded(7)

    const sky = ctx.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#4a3f86')
    sky.addColorStop(0.32, '#7d68b6')
    sky.addColorStop(0.5, '#b98ac4')
    sky.addColorStop(0.64, '#ee9fae')
    sky.addColorStop(0.76, '#ffbe94')
    sky.addColorStop(1, '#ffd9a8')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)

    // Sun glow low on the right of the window.
    const sun = ctx.createRadialGradient(w * 0.62, h * 0.78, 10, w * 0.62, h * 0.78, w * 0.5)
    sun.addColorStop(0, 'rgba(255,224,170,0.9)')
    sun.addColorStop(0.35, 'rgba(255,180,140,0.35)')
    sun.addColorStop(1, 'rgba(255,170,150,0)')
    ctx.fillStyle = sun
    ctx.fillRect(0, 0, w, h)

    // Cumulus clusters: crisp painted puffs, lavender underside → peach/pink sunlit crown.
    const cloud = (cx: number, cy: number, scale: number, puffs: number) => {
      const blobs = Array.from({ length: puffs }, () => {
        const spread = rand() - 0.5
        return {
          x: cx + spread * 420 * scale,
          y: cy - (0.5 - Math.abs(spread)) * 90 * scale + (rand() - 0.5) * 40 * scale,
          r: (34 + rand() * 46) * scale * (1.1 - Math.abs(spread)),
        }
      })
      // Shadow body first, then lit caps offset up-right toward the sun.
      blobs.forEach(({ x, y, r }) => {
        ctx.fillStyle = '#a77cb8'
        ctx.beginPath()
        ctx.arc(x, y + r * 0.15, r, 0, Math.PI * 2)
        ctx.fill()
      })
      blobs.forEach(({ x, y, r }) => {
        const g = ctx.createLinearGradient(x, y - r, x, y + r)
        g.addColorStop(0, '#ffd7ae')
        g.addColorStop(0.45, '#f7a5ac')
        g.addColorStop(1, 'rgba(214,140,180,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(x + r * 0.12, y - r * 0.12, r * 0.88, 0, Math.PI * 2)
        ctx.fill()
      })
      // Flat base
      ctx.fillStyle = '#9d76b4'
      ctx.fillRect(cx - 230 * scale, cy + 26 * scale, 460 * scale, 10 * scale)
    }
    cloud(260, 440, 1.0, 22)
    cloud(820, 560, 1.3, 26)
    cloud(1260, 420, 0.9, 18)
    cloud(1700, 580, 1.2, 24)
    cloud(520, 720, 0.7, 14)
    cloud(1460, 740, 0.65, 12)
    cloud(1960, 400, 0.9, 16)

    // Soften to a painted look without losing the silhouette.
    ctx.filter = 'blur(1.5px)'
    ctx.drawImage(ctx.canvas, 0, 0)
    ctx.filter = 'none'

    // Thin streaks near the horizon.
    ctx.globalAlpha = 0.35
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = rand() > 0.5 ? '#ffd0b0' : '#e7a0c0'
      const y = h * (0.6 + rand() * 0.12)
      ctx.fillRect(rand() * w, y, 120 + rand() * 360, 3 + rand() * 4)
    }
    ctx.globalAlpha = 1

    const skyline = (baseY: number, minH: number, maxH: number, color: string, lit: number, windowAlpha: number) => {
      let x = -20
      while (x < w) {
        const bw = 30 + rand() * 90
        const bh = minH + rand() * (maxH - minH)
        ctx.fillStyle = color
        ctx.fillRect(x, baseY - bh, bw, bh + 400)
        if (rand() > 0.7) ctx.fillRect(x + bw * 0.35, baseY - bh - 18, 4, 18)
        for (let wy = baseY - bh + 8; wy < baseY + 200; wy += 11) {
          for (let wx = x + 5; wx < x + bw - 6; wx += 9) {
            if (rand() < lit) {
              ctx.fillStyle = `rgba(255,${190 + Math.floor(rand() * 50)},130,${windowAlpha})`
              ctx.fillRect(wx, wy, 4, 5)
            }
          }
        }
        x += bw + rand() * 6
      }
    }

    // Far skyline in violet haze.
    skyline(h * 0.86, 30, 110, '#9a7fb2', 0.04, 0.35)
    // Landmark tower (left of centre, as in the reference).
    ctx.fillStyle = '#7e6799'
    ctx.fillRect(w * 0.47, h * 0.72, 110, h)
    ctx.fillRect(w * 0.47 + 28, h * 0.70, 54, 30)
    for (let wy = h * 0.735; wy < h; wy += 14) {
      for (let wx = w * 0.47 + 10; wx < w * 0.47 + 112; wx += 12) {
        if (rand() < 0.18) {
          ctx.fillStyle = 'rgba(255,214,150,0.7)'
          ctx.fillRect(wx, wy, 5, 6)
        }
      }
    }
    // Near skyline, darker with lit windows.
    skyline(h * 0.94, 40, 150, '#6c5482', 0.1, 0.75)

    const haze = ctx.createLinearGradient(0, h * 0.6, 0, h)
    haze.addColorStop(0, 'rgba(240,170,170,0)')
    haze.addColorStop(1, 'rgba(150,110,160,0.55)')
    ctx.fillStyle = haze
    ctx.fillRect(0, h * 0.6, w, h * 0.4)
  })
}
