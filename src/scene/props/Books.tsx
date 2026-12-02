import { useEffect, useMemo } from 'react'
import type { ThreeElements } from '@react-three/fiber'
import * as THREE from 'three'
import { createBookSpineTexture } from '../textures/propTextures'

const BOOKS = [
  { title: 'Campaigns', cover: '#efe0c6', ink: '#3a2a22', offset: 0.0 },
  { title: 'AI Workflows', cover: '#ff6a2c', ink: '#2a1610', offset: 0.18 },
  { title: 'Creative Tech', cover: '#5a3a2e', ink: '#f3e2c8', offset: 0.05 },
  { title: 'Design Systems', cover: '#4b302a', ink: '#f3e2c8', offset: 0.22 },
] as const

const BOOK_W = 3.4
const BOOK_H = 0.52
const BOOK_D = 2.3

/** Stack of labelled books (spines face the camera). Order is bottom → top. */
export default function Books(props: ThreeElements['group']) {
  const books = useMemo(
    () =>
      BOOKS.map((b) => {
        const spine = createBookSpineTexture(b.title, b.cover, b.ink)
        const cover = new THREE.MeshStandardMaterial({ color: b.cover, roughness: 0.75 })
        const pages = new THREE.MeshStandardMaterial({ color: '#f1e4cc', roughness: 0.9 })
        // BoxGeometry face order: +x, -x, +y, -y, +z (spine), -z
        const materials = [pages, cover, cover, cover, new THREE.MeshStandardMaterial({ map: spine, roughness: 0.7 }), pages]
        return { ...b, materials, spine }
      }),
    [],
  )
  useEffect(() => () => books.forEach((b) => b.spine.dispose()), [books])

  return (
    <group {...props}>
      {books.map((b, i) => (
        <mesh
          key={b.title}
          position={[b.offset - 0.1, BOOK_H / 2 + i * (BOOK_H + 0.02), 0.08 * i]}
          rotation={[0, (i % 2 ? 1 : -1) * 0.03, 0]}
          material={b.materials}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[BOOK_W, BOOK_H, BOOK_D]} />
        </mesh>
      ))}
    </group>
  )
}

export const BOOK_STACK_HEIGHT = BOOKS.length * (BOOK_H + 0.02)
