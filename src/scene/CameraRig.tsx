import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Breakpoint } from '../hooks/useBreakpoint'
import { sceneControls } from './sceneControls'

type V3 = [number, number, number]

interface Framing {
  position: V3
  target: V3
  fov: number
  /** Where the target lands horizontally in NDC (-1 left … 1 right), via lens shift. */
  screenX: number
  /** Lens shift once the hero copy has faded (scroll journey). */
  screenXJourney: number
  /** Lens shift in the two-path selection state. */
  screenXSelect: number
  /**
   * Stacked layouts: instead of a fixed FOV, fit this world-space box (width × height,
   * centred on target) into whatever canvas aspect the layout leaves for the scene.
   */
  fit?: { width: number; height: number }
}

/**
 * Per-breakpoint framing. Lens shift (filmOffset) moves the composition sideways without
 * changing perspective, so the workstation reads identically at every size.
 */
export const FRAMING: Record<Breakpoint, Framing> = {
  desktop: { position: [4, 8.1, 31.5], target: [5.4, 2.6, 0], fov: 26, screenX: 0.48, screenXJourney: 0.16, screenXSelect: 0 },
  tablet: { position: [5, 9.6, 31], target: [5.9, 4.0, 0], fov: 26, screenX: 0.47, screenXJourney: 0.16, screenXSelect: 0 },
  // Workstation crop: books → mug, desk → sleeping cat. Window and pinboard become context.
  mobile: { position: [5.2, 8.4, 30], target: [5.4, 4.0, 0], fov: 30, screenX: 0, screenXJourney: 0, screenXSelect: 0, fit: { width: 14.6, height: 12 } },
}

const DESIGN_ASPECT = 16 / 9

/** Written by the scroll journey: rig.position = dolly offset, userData.lens = 0..1 lens blend. */
export interface CameraRigObject extends THREE.Object3D {
  userData: { lens: number; selectLens: number }
}

interface Props {
  breakpoint: Breakpoint
  parallax: boolean
}

export default function CameraRig({ breakpoint, parallax }: Props) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  const rig = useRef<CameraRigObject>(Object.assign(new THREE.Object3D(), { userData: { lens: 0, selectLens: 0 } }) as CameraRigObject)
  const pointer = useRef(new THREE.Vector2())
  const smoothed = useRef(new THREE.Vector2())
  const framing = FRAMING[breakpoint]
  const tmp = useRef({ pos: new THREE.Vector3(), target: new THREE.Vector3(), base: new THREE.Vector3(), lastKey: '' })

  useEffect(() => sceneControls.register('cameraRig', rig.current), [])
  useEffect(() => invalidate(), [framing, size.width, size.height, invalidate])

  useEffect(() => {
    if (!parallax) return
    const onMove = (e: PointerEvent) => {
      pointer.current.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
      invalidate()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [parallax, invalidate])

  useFrame((_, dt) => {
    const { pos, target, base } = tmp.current
    const offset = rig.current.position
    const { lens, selectLens } = rig.current.userData

    // Projection: only recomputed when size, framing or lens blend actually change.
    const key = `${size.width}x${size.height}|${breakpoint}|${lens.toFixed(4)}|${selectLens.toFixed(4)}`
    if (key !== tmp.current.lastKey) {
      tmp.current.lastKey = key
      const aspect = size.width / size.height
      let halfTan: number
      if (framing.fit) {
        const distance = base.set(...framing.position).distanceTo(target.set(...framing.target))
        halfTan = Math.max(framing.fit.height / 2 / distance, framing.fit.width / 2 / distance / aspect)
      } else {
        // FOV values are authored for 16:9. Narrower viewports widen the vertical FOV so the
        // horizontal extent (CRT → pinboard) is preserved instead of cropping the right side.
        halfTan = Math.tan(THREE.MathUtils.degToRad(framing.fov / 2)) * Math.max(1, DESIGN_ASPECT / aspect)
      }
      const screenX = THREE.MathUtils.lerp(THREE.MathUtils.lerp(framing.screenX, framing.screenXJourney, lens), framing.screenXSelect, selectLens)
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(halfTan))
      camera.aspect = aspect
      camera.filmOffset = -screenX * aspect * halfTan * camera.getFilmWidth()
      camera.updateProjectionMatrix()
    }

    if (parallax) {
      // Frames are on-demand: keep requesting them only until the easing settles.
      smoothed.current.lerp(pointer.current, 1 - Math.exp(-Math.min(dt, 1 / 30) * 3))
      if (smoothed.current.distanceToSquared(pointer.current) > 1e-5) invalidate()
    }
    pos.set(...framing.position).add(offset)
    pos.x += smoothed.current.x * 0.5
    pos.y -= smoothed.current.y * 0.3
    target.set(...framing.target).add(offset)
    camera.position.copy(pos)
    camera.lookAt(target)
  })

  return null
}
