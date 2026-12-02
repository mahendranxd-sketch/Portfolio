import * as THREE from 'three'

/**
 * Shared scene layout: the CRT, keyboard and desk transforms plus the CRT's internal screen
 * geometry. The choreography uses these to convert "screen space" and "keyboard space" points
 * to world space, so the props and Mahi's path can never drift apart.
 */

export const CRT = {
  position: new THREE.Vector3(5.4, 0, 0),
  yaw: -0.3,
  scale: 1.35,
  /** Bezel dimensions (CRT-local units, before scale). */
  W: 5.4,
  H: 4.7,
  D: 1.0,
  standHeight: 0.36,
  screenW: 4.1,
  screenH: 3.25,
  /** Screen centre above the bezel centre. */
  screenY: 0.35,
  /** Opening in the bezel, slightly inside the phosphor so its edges never show. */
  holeW: 4.04,
  holeH: 3.19,
  /** Depths along the bezel normal (bezel front face = D/2 = 0.5). */
  z: {
    phosphor: 0.33,
    mahiInside: 0.43,
    glass: 0.5,
    ringFront: 0.54,
    mahiOutside: 0.8,
  },
} as const

export const CRT_TOP = (CRT.standHeight + CRT.H) * CRT.scale

/** Bottom edge of the screen opening (the "sill" Mahi climbs over), screen-local y. */
export const SILL_Y = -CRT.holeH / 2

const crtMatrix = new THREE.Matrix4().compose(
  CRT.position,
  new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), CRT.yaw),
  new THREE.Vector3(CRT.scale, CRT.scale, CRT.scale),
)

/** Screen space: origin at the screen centre, x right, y up, z = depth along the bezel normal. */
export function screenToWorld(x: number, y: number, z: number, out = new THREE.Vector3()) {
  return out.set(x, CRT.standHeight + CRT.H / 2 + CRT.screenY + y, z).applyMatrix4(crtMatrix)
}

export const KEYBOARD = {
  position: new THREE.Vector3(3.4, 0, 3.0),
  yaw: 0.07,
  scale: 0.88,
  /** Key-top height in keyboard-local units. */
  keyTop: 0.43,
  halfW: 3.75,
  halfD: 1.43,
}

const kbMatrix = new THREE.Matrix4().compose(
  KEYBOARD.position,
  new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), KEYBOARD.yaw),
  new THREE.Vector3(KEYBOARD.scale, KEYBOARD.scale, KEYBOARD.scale),
)
const kbInverse = kbMatrix.clone().invert()

/** Point on the key tops, from keyboard-local x/z. */
export function keyboardToWorld(x: number, z: number, out = new THREE.Vector3()) {
  return out.set(x, KEYBOARD.keyTop, z).applyMatrix4(kbMatrix)
}

const tmp = new THREE.Vector3()
/** Surface height under a world x/z: key tops on the keyboard, otherwise the desk mat. */
export function groundHeight(x: number, z: number) {
  tmp.set(x, 0, z).applyMatrix4(kbInverse)
  const onKeyboard = Math.abs(tmp.x) < KEYBOARD.halfW - 0.2 && Math.abs(tmp.z) < KEYBOARD.halfD - 0.2
  return onKeyboard ? KEYBOARD.keyTop * KEYBOARD.scale : 0.013
}

/** Right-hand end of the desk (the drop Mahi peers over at the end of the hero). */
export const DESK_EDGE_X = 17

// ── TASK 05: two-path selection ──────────────────────────────────────────────────────────

/** Left jamb of the second window, right of the pegboard wall. */
export const SELECT_WINDOW_LEFT = 18.2

/** Ledge under the second window (slightly below the desk), the cards' plinths stand on it. */
export const LEDGE = { x: 30, z: -1.6, width: 24, depth: 6, top: -0.25 }

export interface SelectionCardPlacement {
  /** Card plane centre (world). */
  center: THREE.Vector3
  yaw: number
}

/** Card plane size in world units — matches the DOM card's 420 × 540 aspect. */
export const CARD_SIZE = { width: 5.3, height: (5.3 * 540) / 420 }

export const SELECTION_CARDS: SelectionCardPlacement[] = [
  { center: new THREE.Vector3(21.4, LEDGE.top + 1.15 + CARD_SIZE.height / 2, -0.4), yaw: -0.06 },
  { center: new THREE.Vector3(27.6, LEDGE.top + 1.15 + CARD_SIZE.height / 2, -0.9), yaw: -0.2 },
]
