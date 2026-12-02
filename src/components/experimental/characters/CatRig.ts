import sprites from './sprites.json'
import type { SpriteRig } from './LayeredSprite'

/**
 * The sidekick — official four-pose cat sheet (docs/reference/cat-model-sheet-v2.png), rendered
 * as pixel art at Mahi's density. The baked-in "zzZ" is removed at extraction; CatCharacter
 * animates live Z's instead.
 * Rig: a fixed base (paws, belly line) and a body slice that rises and falls.
 */
export type CatPose = 'sleep' | 'sit' | 'walk' | 'stretch'

export const CAT_POSES: CatPose[] = ['sleep', 'sit', 'walk', 'stretch']

export const CAT_POSE_LABEL: Record<CatPose, string> = { sleep: 'Sleep', sit: 'Sit', walk: 'Walk', stretch: 'Stretch' }

/** Where the body slice ends, per pose (fraction of sprite height). */
const BODY_CUT: Record<CatPose, number> = { sleep: 0.62, sit: 0.66, walk: 0.6, stretch: 0.58 }
const OVERLAP = 0.04

export const CAT_RIG: Record<CatPose, SpriteRig> = Object.fromEntries(
  CAT_POSES.map((p) => [
    p,
    {
      src: `/characters/pixel/cat/${p}.png`,
      ...sprites.cat[p],
      layers: [
        { from: BODY_CUT[p] - OVERLAP, to: 1 },
        { from: 0, to: BODY_CUT[p], motion: 'breathe-body' },
      ],
    },
  ]),
) as Record<CatPose, SpriteRig>

/** Anchor of the sleep Z's, as fractions of the sleep sprite (above the curled back). */
export const CAT_Z_ANCHOR = { x: 0.6, y: 0.12 }
