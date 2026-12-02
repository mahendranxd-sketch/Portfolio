import { useEffect, useMemo, useRef } from 'react'
import type * as THREE from 'three'
import { sceneControls } from '../sceneControls'
import type { ThreeElements } from '@react-three/fiber'
import { createChalkboardTexture, createPegboardTexture, createPostcardTexture } from '../textures/propTextures'
import { createSpriteTexture } from '../characters/pixel/pixelSprite'

const INVADER = {
  palette: { X: '#ff7a2e', e: '#2a1a14' },
  outline: '#3a2018',
  rows: ['..X.....X..', '...X...X...', '..XXXXXXX..', '.XXeXXXeXX.', 'XXXXXXXXXXX', 'X.XXXXXXX.X', 'X.X.....X.X', '...XX.XX...'],
}

/** Pegboard on the right wall: mountain postcard, pixel invader, "Now Building Next" board. */
export interface PinboardApi {
  setChoose(amount: number): void
}

export default function Pinboard(props: ThreeElements['group']) {
  const tex = useMemo(
    () => ({
      peg: createPegboardTexture(),
      card: createPostcardTexture(),
      chalk: createChalkboardTexture(),
      choose: createChalkboardTexture(['Choose', 'Your', 'Journey']),
      invader: createSpriteTexture(INVADER),
    }),
    [],
  )
  useEffect(() => () => Object.values(tex).forEach((t) => t.dispose()), [tex])

  // Selection beat: the board crossfades from "Now Building Next" to "Choose Your Journey".
  const choose = useRef<THREE.MeshStandardMaterial>(null!)
  useEffect(
    () =>
      sceneControls.registerApi<PinboardApi>('pinboard', {
        setChoose(amount) {
          choose.current.opacity = amount
          choose.current.visible = amount > 0.001
        },
      }),
    [],
  )

  return (
    <group {...props}>
      <mesh receiveShadow>
        <planeGeometry args={[6.4, 7.6]} />
        <meshStandardMaterial map={tex.peg} roughness={0.9} />
      </mesh>
      <mesh position={[-0.9, 2.1, 0.03]} rotation={[0, 0, 0.04]} castShadow>
        <planeGeometry args={[2.9, 2.05]} />
        <meshStandardMaterial map={tex.card} roughness={0.8} />
      </mesh>
      <mesh position={[-0.95, 3.05, 0.06]}>
        <sphereGeometry args={[0.09, 12, 8]} />
        <meshStandardMaterial color="#ff692e" />
      </mesh>
      <mesh position={[1.7, 1.3, 0.04]}>
        <planeGeometry args={[1.3, 0.95]} />
        <meshStandardMaterial map={tex.invader} transparent alphaTest={0.5} roughness={0.8} />
      </mesh>
      <mesh position={[0.4, -1.75, 0.12]} castShadow>
        <boxGeometry args={[2.7, 3.3, 0.18]} />
        <meshStandardMaterial color="#3d2b22" roughness={0.8} />
      </mesh>
      <mesh position={[0.4, -1.75, 0.22]}>
        <planeGeometry args={[2.4, 3.0]} />
        <meshStandardMaterial map={tex.chalk} roughness={0.95} />
      </mesh>
      <mesh position={[0.4, -1.75, 0.23]}>
        <planeGeometry args={[2.4, 3.0]} />
        <meshStandardMaterial ref={choose} map={tex.choose} roughness={0.95} transparent opacity={0} visible={false} />
      </mesh>
    </group>
  )
}
