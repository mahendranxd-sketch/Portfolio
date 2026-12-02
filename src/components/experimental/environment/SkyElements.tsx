import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { DREAM, seeded, useDream } from './dreamContext'

/** Square "pixel" stars that twinkle in the shader (one draw call, no per-star JS). */
export function Stars({ count, width, height, y, z }: { count: number; width: number; height: number; y: number; z: number }) {
  const { animate } = useDream()
  const material = useRef<THREE.ShaderMaterial>(null)
  const geometry = useMemo(() => {
    const rand = seeded(42)
    const pos = new Float32Array(count * 3)
    const phase = new Float32Array(count)
    const size = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * width
      pos[i * 3 + 1] = y + rand() ** 0.7 * height
      pos[i * 3 + 2] = z
      phase[i] = rand()
      size[i] = rand() < 0.12 ? 3 : rand() < 0.5 ? 2 : 1.4
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    return g
  }, [count, width, height, y, z])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPx: { value: 1 }, uColor: { value: new THREE.Color(DREAM.star) } }), [])

  useFrame((state, dt) => {
    uniforms.uPx.value = state.viewport.dpr
    if (animate) uniforms.uTime.value += Math.min(dt, 0.1)
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        fog={false}
        vertexShader={`
          attribute float aPhase; attribute float aSize;
          uniform float uTime; uniform float uPx;
          varying float vAlpha;
          void main() {
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * uPx;
            vAlpha = 0.5 + 0.5 * sin(uTime * (0.6 + aPhase * 0.9) + aPhase * 6.2832);
          }`}
        fragmentShader={`
          uniform vec3 uColor; varying float vAlpha;
          void main() { gl_FragColor = vec4(uColor, 0.35 + 0.65 * vAlpha); }`}
      />
    </points>
  )
}

function glowTexture(color: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, color)
  g.addColorStop(0.35, `${color}88`)
  g.addColorStop(1, `${color}00`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Moon: flat cream disc with soft crater marks and an additive halo. */
export function Moon({ position, radius }: { position: [number, number, number]; radius: number }) {
  const glow = useMemo(() => glowTexture(DREAM.moonGlow), [])
  return (
    <group position={position}>
      <sprite scale={radius * 5.2}>
        <spriteMaterial map={glow} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </sprite>
      <mesh>
        <circleGeometry args={[radius, 48]} />
        <meshBasicMaterial color={DREAM.moon} fog={false} />
      </mesh>
      {[
        [-0.32, 0.25, 0.2],
        [0.28, -0.18, 0.15],
        [0.05, 0.45, 0.09],
        [-0.12, -0.42, 0.11],
      ].map(([x, y, r], i) => (
        <mesh key={i} position={[x * radius, y * radius, 0.01]}>
          <circleGeometry args={[r * radius, 20]} />
          <meshBasicMaterial color="#f1d6c2" fog={false} />
        </mesh>
      ))}
    </group>
  )
}

/** Small planet, optionally ringed. */
export function Planet({ position, radius, color, ring }: { position: [number, number, number]; radius: number; color: string; ring?: string }) {
  return (
    <group position={position} rotation={[0.35, 0, -0.25]}>
      <mesh>
        <sphereGeometry args={[radius, 14, 10]} />
        <meshLambertMaterial color={color} flatShading fog={false} />
      </mesh>
      {ring && (
        <mesh rotation={[Math.PI / 2.3, 0, 0]}>
          <ringGeometry args={[radius * 1.4, radius * 1.85, 40]} />
          <meshBasicMaterial color={ring} side={THREE.DoubleSide} transparent opacity={0.8} fog={false} />
        </mesh>
      )}
    </group>
  )
}
