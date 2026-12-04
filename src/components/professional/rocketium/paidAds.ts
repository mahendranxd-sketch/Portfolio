const B = '/work/professional/rocketium/ads'

/** Rocketium paid ads. Impact analytics for some of these will be added later — nothing invented here. */

export const CA_SLIDES = Array.from({ length: 8 }, (_, i) => {
  const n = String(i + 1).padStart(2, '0')
  return { src: `${B}/ca/page-${n}.webp`, small: `${B}/ca/page-${n}-480.webp` }
})

export const Q4_AD = `${B}/q4.webp`

export const NIVEA_LEADERBOARDS = [`${B}/nivea/leaderboard-01.webp`, `${B}/nivea/leaderboard-02.webp`]
export const NIVEA_RATIO = 1813 / 169

export type AdSize = { id: string; platform: 'Cross-platform' | 'Desktop' | 'Mobile'; w: number; h: number; src: string }
const size = (platform: AdSize['platform'], w: number, h: number): AdSize => {
  const id = `${platform === 'Cross-platform' ? 'cross' : platform.toLowerCase()}-${w}x${h}`
  return { id, platform, w, h, src: `${B}/pr/${id}.webp` }
}

/** The PR ad's size set, in the rows the expanded board lays them out in (largest first). */
export const PR_ROWS: AdSize[][] = [
  [size('Desktop', 1440, 706), size('Desktop', 300, 600), size('Mobile', 320, 640)],
  [size('Desktop', 970, 250), size('Cross-platform', 300, 250), size('Desktop', 300, 250)],
  [size('Desktop', 728, 90), size('Mobile', 320, 50), size('Mobile', 300, 50)],
]
export const PR_HERO = PR_ROWS[1][1] // the cross-platform 300×250 is the card's face
export const PR_COUNT = PR_ROWS.flat().length
