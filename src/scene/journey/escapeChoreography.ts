import * as THREE from 'three'
import { CELL_H, FEET_ROW, FRONT_HEAD_TOP_ROW, type MahiFrame, BLINK_OF } from '../characters/pixel/mahiAtlas'
import { CRT, DESK_EDGE_X, SILL_Y, keyboardToWorld, screenToWorld } from '../layout'

/**
 * TASK 03 — Character Escape. A pure function of (scroll progress, time):
 * scroll drives where Mahi is and which pose he holds; time only adds blinks and idle bob.
 * Scrubbing backwards therefore replays exactly, and progress 0 is the static hero.
 *
 * Storyboard beats (progress):
 *   01 BOOT       0.00–0.15  inside the CRT, idle, looks around
 *   02 EXIT       0.15–0.36  walks to the screen edge, climbs onto the sill, steps through the glass
 *   03 LAND       0.36–0.50  anticipation, jump arc, landing on the keyboard
 *   04 EXPLORE    0.50–0.80  walks the keyboard, pauses, hops down, walks the desk
 *   05 DESK EDGE  0.80–1.00  reaches the desk edge, stops, looks down
 */

/** Mahi's height at scale 1 in world units — unchanged since v1.1, so every beat keeps its size. */
const FIGURE_WORLD_H = 44 * 0.065
const HEAD_TOP_ROW = FRONT_HEAD_TOP_ROW
/** World units per art pixel at scale 1 (the atlas is drawn at reference-sheet resolution). */
export const PX = FIGURE_WORLD_H / (FEET_ROW + 1 - HEAD_TOP_ROW)

// The boot pose keeps the approved hero framing: same head-top position and overall height as
// the v1.1 bust-era character (whose 24-px-wide head was sized at 0.065 units per pixel).
const OLD_BUST = { centerX: 0.95, headTopY: -CRT.screenH / 2 + 0.02 + 32 * 0.058, headWidthWorld: 27 * 0.058 * CRT.scale }
const BOOT_SCALE = OLD_BUST.headWidthWorld / (24 * 0.065)
/** Room-scale size once he is out of the screen (storyboard: ~0.45 × keyboard width). */
const WORLD_SCALE = 1.2
const headAboveFeet = (scale: number) => (FEET_ROW + 1 - HEAD_TOP_ROW) * PX * scale

const v = () => new THREE.Vector3()
const BOOT_HEAD_TOP_Y = screenToWorld(0, OLD_BUST.headTopY, 0).y
const SILL_WORLD_Y = screenToWorld(0, SILL_Y, 0).y + 0.02
const BOOT_FEET_Y = BOOT_HEAD_TOP_Y - headAboveFeet(BOOT_SCALE)

const EXIT_X = -0.55 // screen-local x where he climbs out (towards the keyboard)
const at = (sx: number, y: number, sz: number) => {
  const p = screenToWorld(sx, 0, sz)
  p.y = y
  return p
}

const P = {
  boot: at(OLD_BUST.centerX, BOOT_FEET_Y, CRT.z.mahiInside),
  edgeInside: at(EXIT_X, BOOT_FEET_Y, CRT.z.mahiInside),
  sillInside: at(EXIT_X, SILL_WORLD_Y, CRT.z.mahiInside),
  lip: at(EXIT_X, SILL_WORLD_Y, CRT.z.mahiOutside),
  kbLand: keyboardToWorld(-2.3, -0.15).add(new THREE.Vector3(0, 0.03, 0)),
  kbEnd: keyboardToWorld(2.95, 0.1).add(new THREE.Vector3(0, 0.03, 0)),
  matLand: new THREE.Vector3(7.5, 0.03, 4.9),
  deskMid: new THREE.Vector3(12.2, 0.03, 5.15),
  edgeStop: new THREE.Vector3(DESK_EDGE_X - 0.75, 0.03, 5.3),
}

export interface MahiPose {
  position: THREE.Vector3
  scale: number
  squash: number
  frame: MahiFrame
  /** true = facing left (sprite mirrored). */
  flip: boolean
  /** 0 = aligned with the CRT glass, 1 = billboarded to the camera. */
  billboard: number
  /** 0 = inside the CRT (phosphor tint), 1 = in the warm room light. */
  worldLight: number
  shadow: number
  /** Key press under his feet (0–1). */
  press: number
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
const smooth = (t: number) => t * t * (3 - 2 * t)
const easeOut = (t: number) => 1 - (1 - t) * (1 - t)
const lerp = THREE.MathUtils.lerp

const WALK: MahiFrame[] = ['walk1', 'walk2', 'walk3', 'walk4']
/** Distance covered per walk frame — frames advance with distance, so feet never slide. */
const STRIDE = 0.42 * 1.2

function walkFrame(distance: number): { frame: MahiFrame; contact: number } {
  const i = Math.floor(distance / STRIDE) % 4
  return { frame: WALK[(i + 4) % 4], contact: i === 0 || i === 2 ? 1 : 0 }
}

const pose = (): MahiPose => ({
  position: v(),
  scale: 1,
  squash: 0,
  frame: 'frontIdle',
  flip: false,
  billboard: 1,
  worldLight: 1,
  shadow: 1,
  press: 0,
})

/** Blink ~every 3.6s for 130ms, plus a 1px breathing bob (both skipped when `time` is null). */
function idleLayer(out: MahiPose, time: number | null, bob = true) {
  if (time === null) return out
  const blink = time % 3.6 < 0.13
  const variant = BLINK_OF[out.frame]
  if (blink && variant) out.frame = variant
  if (bob && Math.floor(time * 1.6) % 2) out.position.y += FIGURE_WORLD_H * 0.011 * out.scale
  return out
}

export function mahiPose(p: number, time: number | null, out = pose(), select = 0): MahiPose {
  const o = out
  o.squash = 0
  o.press = 0

  // TASK 05 — at the desk edge he lifts his gaze from the drop to the path cards on his right.
  if (p >= 1 && select > 0.08) {
    o.position.copy(P.edgeStop)
    o.scale = WORLD_SCALE
    o.flip = false
    o.billboard = 1
    o.worldLight = 1
    o.shadow = 1
    o.frame = 'sideIdle'
    return idleLayer(o, time, false)
  }

  // 01 BOOT — exact hero position; scroll-driven glance left, then right.
  if (p < 0.15) {
    o.position.copy(P.boot)
    o.scale = BOOT_SCALE
    o.frame = p < 0.05 ? 'frontIdle' : p < 0.09 ? 'frontLookLeft' : p < 0.125 ? 'frontLookRight' : 'frontIdle'
    o.flip = false
    o.billboard = 0
    o.worldLight = 0
    o.shadow = 0
    return idleLayer(o, time)
  }

  // 02 EXIT
  if (p < 0.36) {
    o.billboard = 0
    o.worldLight = 0
    o.shadow = 0
    if (p < 0.22) {
      // Walk inside the tube to the lower-left edge of the screen (legs masked by the bezel).
      const t = smooth(seg(p, 0.15, 0.22))
      o.position.lerpVectors(P.boot, P.edgeInside, t)
      o.scale = BOOT_SCALE
      o.flip = true
      o.frame = t > 0 && t < 1 ? walkFrame(P.boot.distanceTo(o.position) / BOOT_SCALE).frame : 'sideIdle'
      return t >= 1 ? idleLayer(o, time, false) : o
    }
    if (p < 0.25) {
      // Hands on the sill, pushing up. Scale eases from screen-magnified to room size.
      const t = smooth(seg(p, 0.22, 0.25))
      o.position.lerpVectors(P.edgeInside, P.sillInside, t * 0.82)
      o.scale = lerp(BOOT_SCALE, 1.28, t)
      o.flip = false
      o.frame = 'frontPush'
      return o
    }
    if (p < 0.28) {
      // Knees up onto the ledge.
      const t = easeOut(seg(p, 0.25, 0.28))
      o.position.lerpVectors(P.edgeInside, P.sillInside, 0.82 + 0.18 * t)
      o.scale = lerp(1.28, WORLD_SCALE, t)
      o.frame = 'frontCrouch'
      return o
    }
    if (p < 0.3) {
      o.position.copy(P.sillInside)
      o.scale = WORLD_SCALE
      o.frame = 'frontIdle'
      return idleLayer(o, time, false)
    }
    if (p < 0.33) {
      // Step forward through the glass. His whole body is above the sill and inside the
      // opening here, so the depth switch from "behind bezel" to "in front" is invisible.
      const t = smooth(seg(p, 0.3, 0.33))
      o.position.lerpVectors(P.sillInside, P.lip, t)
      o.scale = WORLD_SCALE
      o.frame = Math.floor(t * 4) % 2 ? 'frontCrouch' : 'frontIdle'
      if (t > 0.92) o.frame = 'frontIdle'
      o.billboard = t
      o.worldLight = t
      return o
    }
    // Turn towards the keyboard and crouch (anticipation).
    o.position.copy(P.lip)
    o.scale = WORLD_SCALE
    o.flip = true
    o.billboard = 1
    o.worldLight = 1
    o.frame = p < 0.345 ? 'sideIdle' : 'crouch'
    o.squash = p < 0.345 ? 0 : 0.08 * seg(p, 0.345, 0.36)
    return o
  }

  // 03 LAND
  o.scale = WORLD_SCALE
  o.billboard = 1
  o.worldLight = 1
  if (p < 0.5) {
    o.flip = true
    if (p < 0.44) {
      const t = seg(p, 0.36, 0.44)
      o.position.lerpVectors(P.lip, P.kbLand, t)
      o.position.y += Math.sin(Math.PI * t) * 1.5 // arc
      o.frame = t < 0.45 ? 'jump' : 'fall'
      o.shadow = 0.35 + 0.65 * t
      return o
    }
    o.position.copy(P.kbLand)
    if (p < 0.47) {
      // Landing: squash + keys depress, both recovering.
      const t = seg(p, 0.44, 0.47)
      o.frame = 'crouch'
      o.squash = 0.14 * (1 - t)
      o.press = 1 - t * 0.6
      return o
    }
    o.frame = 'sideIdle'
    o.flip = p < 0.49
    o.press = 0.4 * (1 - seg(p, 0.47, 0.5))
    return idleLayer(o, time, false)
  }

  // 04 EXPLORE
  if (p < 0.8) {
    if (p < 0.62) {
      const t = seg(p, 0.5, 0.62)
      o.position.lerpVectors(P.kbLand, P.kbEnd, t)
      const w = walkFrame(P.kbLand.distanceTo(o.position))
      o.frame = w.frame
      o.press = w.contact * 0.6
      return o
    }
    if (p < 0.68) {
      // Pause: turn to camera, glance around.
      o.position.copy(P.kbEnd)
      o.frame = p < 0.64 ? 'frontIdle' : p < 0.655 ? 'frontLookLeft' : p < 0.67 ? 'frontLookRight' : 'frontIdle'
      o.press = 0.3
      return idleLayer(o, time)
    }
    if (p < 0.72) {
      // Hop down from the keyboard onto the desk mat.
      const t = seg(p, 0.68, 0.72)
      if (t < 0.2) {
        o.position.copy(P.kbEnd)
        o.frame = 'crouch'
        o.squash = 0.06
        return o
      }
      const h = (t - 0.2) / 0.8
      o.position.lerpVectors(P.kbEnd, P.matLand, h)
      o.position.y += Math.sin(Math.PI * h) * 0.7
      o.frame = h < 0.5 ? 'jump' : h < 0.9 ? 'fall' : 'crouch'
      o.squash = h > 0.9 ? 0.08 : 0
      return o
    }
    const t = seg(p, 0.72, 0.8)
    o.position.lerpVectors(P.matLand, P.deskMid, t)
    o.frame = walkFrame(P.matLand.distanceTo(o.position)).frame
    return o
  }

  // 05 DESK EDGE
  if (p < 0.9) {
    const t = seg(p, 0.8, 0.9)
    o.position.lerpVectors(P.deskMid, P.edgeStop, easeOut(t))
    o.frame = t < 1 ? walkFrame(P.matLand.distanceTo(P.deskMid) + P.deskMid.distanceTo(o.position)).frame : 'sideIdle'
    return o
  }
  o.position.copy(P.edgeStop)
  o.frame = p < 0.93 ? 'sideIdle' : 'lookDown'
  return idleLayer(o, time, false)
}

/** Sprite plane offset so the feet (not the cell centre) sit at the group origin. */
export const SPRITE_FEET_OFFSET = (CELL_H / 2 - (FEET_ROW + 1)) * PX

// ── Camera ───────────────────────────────────────────────────────────────────────────────
// Piecewise-linear dolly; ScrollTrigger's scrub smoothing removes the velocity corners.
const CAM_KEYS: [number, number, number, number][] = [
  // progress, x, y, z (offsets added to the breakpoint framing)
  [0, 0, 0, 0],
  [0.15, 0, 0, 0],
  [0.36, -0.5, -0.1, -1.4],
  [0.5, -0.9, -0.2, -1.8],
  [0.62, 1.6, -0.2, -1.8],
  [0.68, 2.0, -0.2, -1.8],
  [0.8, 6.4, -0.25, -1.8],
  [0.92, 9.4, -0.35, -1.8],
  [1, 9.8, -0.4, -1.8],
]

export function cameraOffset(p: number, out = new THREE.Vector3()) {
  for (let i = 1; i < CAM_KEYS.length; i++) {
    const [p1, ...b] = CAM_KEYS[i]
    if (p <= p1 || i === CAM_KEYS.length - 1) {
      const [p0, ...a] = CAM_KEYS[i - 1]
      const t = clamp01((p - p0) / (p1 - p0))
      return out.set(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t))
    }
  }
  return out.set(0, 0, 0)
}

/** Selection reveal: the camera eases right and pulls back to frame CRT → Mahi → both cards. */
export const selectionBlend = (s: number) => smooth(seg(s, 0, 0.75))
/** Per-card reveal (staggered), 0..1. */
export const cardReveal = (s: number, index: number) => smooth(seg(s, 0.22 + index * 0.1, 0.72 + index * 0.1))

/** Lens shift toward centre as the hero copy fades (split layouts only). */
export const lensShiftBlend = (p: number) => smooth(seg(p, 0.12, 0.4))
