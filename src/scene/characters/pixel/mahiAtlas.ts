import * as THREE from 'three'
import meta from './mahiAtlas.json'

/**
 * Homepage Mahi — pixel-art atlas built from the approved model sheet by
 * scripts/characters/pixel_characters.py (front + side art downsampled to 112 px; every other pose
 * re-posed from those pixels). Switching frames is a UV offset change.
 */
export type MahiFrame = keyof typeof meta.frames

export const CELL_W = meta.cellW
export const CELL_H = meta.cellH
/** Row index of the bottom of the shoes inside a cell (feet anchor). */
export const FEET_ROW = meta.feetRow
/** Topmost opaque row (outline included) of the front idle frame. */
export const FRONT_HEAD_TOP_ROW = meta.frontHeadTopRow

/** Blink variant used by the time-based idle layer. */
export const BLINK_OF: Partial<Record<MahiFrame, MahiFrame>> = {
  frontIdle: 'frontBlink',
  frontLookLeft: 'frontBlink',
  frontLookRight: 'frontBlink',
  sideIdle: 'sideBlink',
  lookDown: 'lookDownBlink',
}

export interface MahiAtlas {
  texture: THREE.Texture
  /** UV offset (bottom-left) for each frame; repeat is (1/cols, 1/rows). */
  uv: Record<MahiFrame, [number, number]>
  repeat: [number, number]
}

export function loadMahiAtlas(): MahiAtlas {
  const texture = new THREE.TextureLoader().load('/characters/pixel/mahi-atlas.png')
  texture.colorSpace = THREE.SRGBColorSpace
  texture.magFilter = THREE.NearestFilter
  texture.minFilter = THREE.NearestFilter
  texture.generateMipmaps = false
  const uv = Object.fromEntries(
    Object.entries(meta.frames).map(([name, [col, row]]) => [name, [col / meta.cols, 1 - (row + 1) / meta.rows]]),
  ) as MahiAtlas['uv']
  return { texture, uv, repeat: [1 / meta.cols, 1 / meta.rows] }
}

/** The sleeping cat, downsampled from the official sheet to the same pixel density. */
export const CAT_SLEEP_SPRITE = { src: '/characters/pixel/cat/sleep.png', w: meta.cat.w, h: meta.cat.h }
