import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { loadMahiAtlas, CELL_H, CELL_W, type MahiFrame } from './pixel/mahiAtlas'
import { createCanvasTexture } from '../textures/canvas'
import { sceneControls } from '../sceneControls'
import { PX, SPRITE_FEET_OFFSET } from '../journey/escapeChoreography'

export interface MahiApi {
  /** Feet-anchored root: position = feet, scale = character scale. */
  root: THREE.Group
  sprite: THREE.Mesh
  /** World-space contact shadow (not parented to root). */
  shadow: THREE.Mesh
  setFrame(frame: MahiFrame, flip?: boolean): void
  /** 0 = phosphor-lit (inside the CRT), 1 = warm room light. */
  setLight(amount: number): void
}

const PHOSPHOR = new THREE.Color('#ffffff')
const ROOM = new THREE.Color('#ffe2c4')

/**
 * Mahi.exe — world-space actor driven by a single sprite atlas, built from the approved model sheet.
 * Knows nothing about the scroll journey: anything can drive him through his `MahiApi`.
 */
export default function MahiCharacter() {
  const root = useRef<THREE.Group>(null!)
  const sprite = useRef<THREE.Mesh>(null!)
  const shadow = useRef<THREE.Mesh>(null!)
  const atlas = useMemo(() => loadMahiAtlas(), [])
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ map: atlas.texture, transparent: false, alphaTest: 0.5, toneMapped: false }),
    [atlas],
  )
  const shadowTex = useMemo(
    () =>
      createCanvasTexture(64, 32, (ctx) => {
        const g = ctx.createRadialGradient(32, 16, 2, 32, 16, 30)
        g.addColorStop(0, 'rgba(30,14,10,0.55)')
        g.addColorStop(1, 'rgba(30,14,10,0)')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, 64, 32)
      }),
    [],
  )

  useEffect(() => {
    atlas.texture.repeat.set(...atlas.repeat)
    const api: MahiApi = {
      root: root.current,
      sprite: sprite.current,
      shadow: shadow.current,
      setFrame(frame, flip = false) {
        const [u, v] = atlas.uv[frame]
        const [ru, rv] = atlas.repeat
        atlas.texture.repeat.set(flip ? -ru : ru, rv)
        atlas.texture.offset.set(flip ? u + ru : u, v)
      },
      setLight(amount) {
        material.color.copy(PHOSPHOR).lerp(ROOM, amount)
      },
    }
    api.setFrame('frontIdle')
    const offRoot = sceneControls.register('mahi', root.current)
    const offApi = sceneControls.registerApi('mahi', api)
    return () => {
      offRoot()
      offApi()
    }
  }, [atlas, material])

  useEffect(
    () => () => {
      atlas.texture.dispose()
      material.dispose()
      shadowTex.dispose()
    },
    [atlas, material, shadowTex],
  )

  return (
    <>
      <group ref={root}>
        <mesh ref={sprite} position={[0, -SPRITE_FEET_OFFSET, 0]} material={material}>
          <planeGeometry args={[CELL_W * PX, CELL_H * PX]} />
        </mesh>
      </group>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <planeGeometry args={[1.3, 0.55]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  )
}
