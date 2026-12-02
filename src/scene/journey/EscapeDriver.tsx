import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { sceneControls } from '../sceneControls'
import type { MahiApi } from '../characters/MahiCharacter'
import type { KeyboardApi } from '../props/Keyboard'
import type { CameraRigObject } from '../CameraRig'
import { CRT, SILL_Y, groundHeight, screenToWorld } from '../layout'
import { journey } from './journeyState'
import { cameraOffset, lensShiftBlend, mahiPose, selectionBlend, type MahiPose } from './escapeChoreography'
import type { PinboardApi } from '../environment/Pinboard'

/** Camera move for the selection beat: [x, y, z] added to the escape's end offset (16:9 values). */
const SELECT_CAMERA = { split: new THREE.Vector3(2.8, 1.2, 2.3), stacked: new THREE.Vector3(3.2, 0, 0) }
/**
 * Narrower split viewports keep the full horizontal extent (see CameraRig), which shrinks the
 * cards vertically. Dolly in toward the cards in proportion so their text stays readable.
 */
const NARROW_DOLLY = new THREE.Vector3(7.5, -0.9, -17)

const SILL_WORLD_Y = screenToWorld(0, SILL_Y, 0).y

/**
 * Applies the escape choreography to the independently controllable scene actors
 * (Mahi, keyboard, camera rig). Mount BEFORE <CameraRig/> so the camera reads this
 * frame's offsets (useFrame runs in mount order) — avoids a one-frame lag / jitter.
 */
export default function EscapeDriver({ animate, stacked }: { animate: boolean; stacked: boolean }) {
  const invalidate = useThree((s) => s.invalidate)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const scratch = useMemo(() => ({ pose: undefined as MahiPose | undefined, cam: new THREE.Vector3() }), [])

  useEffect(() => {
    journey.invalidate = invalidate
    invalidate()
    return () => {
      journey.invalidate = () => {}
    }
  }, [invalidate])

  useFrame(({ clock }) => {
    const mahi = sceneControls.api<MahiApi>('mahi')
    if (!mahi) return
    const p = journey.enabled ? journey.progress : 0
    const select = journey.enabled ? journey.select : 0
    const pose = (scratch.pose = mahiPose(p, animate ? clock.elapsedTime : null, scratch.pose, select))

    // CRT boot intro: materialise upward from the sill, in steps.
    const reveal = journey.bootReveal
    const { root } = mahi
    root.position.copy(pose.position)
    if (reveal < 1) root.position.y = SILL_WORLD_Y + (pose.position.y - SILL_WORLD_Y) * reveal

    // Inside the tube the sprite stays parallel to the glass; outside it faces the camera.
    const faceCamera = Math.atan2(camera.position.x - root.position.x, camera.position.z - root.position.z)
    root.rotation.y = THREE.MathUtils.lerp(CRT.yaw, faceCamera, pose.billboard)
    root.scale.set(pose.scale * (1 + pose.squash * 0.6), pose.scale * (1 - pose.squash) * reveal, pose.scale)
    mahi.setFrame(pose.frame, pose.flip)
    mahi.setLight(pose.worldLight)

    const ground = groundHeight(pose.position.x, pose.position.z)
    const height = Math.max(0, pose.position.y - ground)
    const shadow = mahi.shadow
    shadow.visible = pose.shadow > 0.01
    if (shadow.visible) {
      shadow.position.set(pose.position.x, ground + 0.012, pose.position.z)
      const s = 1 / (1 + height * 0.45)
      shadow.scale.set(s, s, 1)
      ;(shadow.material as THREE.MeshBasicMaterial).opacity = pose.shadow * Math.max(0.25, 1 - height * 0.3)
    }

    sceneControls.api<KeyboardApi>('keyboard')?.press(pose.position, pose.press)

    const rig = sceneControls.get('cameraRig') as CameraRigObject | undefined
    if (rig) {
      cameraOffset(journey.enabled ? p : 0, rig.position)
      if (stacked) {
        // Short stacked canvas: no dolly-in, and tilt the frame down as he reaches the desk
        // front so his feet never leave the bottom of the scene.
        rig.position.z = 0
        rig.position.y -= 1.3 * THREE.MathUtils.smoothstep(p, 0.4, 0.75)
      }
      const s = selectionBlend(select)
      rig.position.addScaledVector(stacked ? SELECT_CAMERA.stacked : SELECT_CAMERA.split, s)
      if (!stacked) rig.position.addScaledVector(NARROW_DOLLY, s * Math.max(0, 16 / 9 / (size.width / size.height) - 1))
      rig.userData.selectLens = s
      rig.userData.lens = journey.enabled ? lensShiftBlend(p) : 0
    }
    sceneControls.api<PinboardApi>('pinboard')?.setChoose(THREE.MathUtils.smoothstep(select, 0.15, 0.5))
  })

  return null
}
