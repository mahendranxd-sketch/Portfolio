import sprites from './sprites.json'
import type { SpriteRig } from './LayeredSprite'

/**
 * Mahi — official five-view model sheet (docs/reference/mahi-model-sheet-v2.png), cut out by
 * scripts/characters/extract.py and rendered as pixel art (scripts/characters/pixel_characters.py)
 * so he matches the homepage and Professional Work. Layout uses the cut-out's size (`sprites.json`);
 * the pixel image fills it with hard edges. Each view is its own artwork; nothing is mirrored.
 *
 * Rig: legs / torso (jacket, arms, hands, backpack) / head (hair, face). Cuts sit at the neck
 * (under the chin, inside the hood collar) and below the hands, where the silhouette is close to
 * vertical, so the idle lift reads as breathing.
 */
export type MahiView = 'front' | 'three-quarter-front' | 'side' | 'three-quarter-back' | 'back'

/** Turnaround order (front → back) — used to step through real views when turning. */
export const MAHI_VIEWS: MahiView[] = ['front', 'three-quarter-front', 'side', 'three-quarter-back', 'back']

export const MAHI_VIEW_LABEL: Record<MahiView, string> = {
  front: 'Front',
  'three-quarter-front': '3/4 Front',
  side: 'Side',
  'three-quarter-back': '3/4 Back',
  back: 'Back',
}

const NECK = 0.355
const WAIST = 0.715
const OVERLAP = 0.025

export const MAHI_RIG: Record<MahiView, SpriteRig> = Object.fromEntries(
  MAHI_VIEWS.map((v) => [
    v,
    {
      src: `/characters/pixel/mahi/${v}.png`,
      ...sprites.mahi[v],
      layers: [
        { from: WAIST - OVERLAP, to: 1 },
        { from: NECK - OVERLAP, to: WAIST, motion: 'breathe-torso' },
        { from: 0, to: NECK, motion: 'breathe-head' },
      ],
    },
  ]),
) as Record<MahiView, SpriteRig>

/** Tallest view, so a container can reserve the full height whichever view is showing. */
export const MAHI_BOX = {
  w: Math.max(...MAHI_VIEWS.map((v) => sprites.mahi[v].w)),
  h: Math.max(...MAHI_VIEWS.map((v) => sprites.mahi[v].h)),
}
