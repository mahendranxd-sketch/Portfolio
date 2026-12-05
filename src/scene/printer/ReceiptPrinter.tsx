import { useMemo, useRef } from 'react'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { createCanvasTexture, MONO } from '../textures/canvas'
import { SCENE_COLORS } from '../sceneControls'
import { journey } from '../journey/journeyState'
import { printerStore } from './printerStore'
import { RESUME_PAGE_SMALL } from '../../components/hero/resume'

type GroupProps = ThreeElements['group']

// Body (scene units). Origin: centre of the base, on the desk.
const W = 2.3
const H = 1.05
const D = 1.55
const SLOT_Z = -0.18
const PAPER_W = 1.45
const STUB = 0.32 // paper left sticking out at rest
const FEED = PAPER_W * 1.4142 - STUB // fully fed = one A4 page
const PAPER_TEX_H = STUB + FEED

function createButtonTexture() {
  return createCanvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = '#d7362a'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#ffe9e0'
    g.font = `800 25px ${MONO}`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('PRINT', w / 2, h / 2 + 1)
  })
}

function createBrandTexture() {
  return createCanvasTexture(256, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h)
    g.fillStyle = '#3a2c28'
    g.font = `700 30px ${MONO}`
    g.textBaseline = 'middle'
    g.fillText('mahi_print', 6, h / 2)
  })
}

/**
 * A little cream thermal receipt printer (replaces the handheld console on the desk). A paper stub
 * sticks out of the slot; `printerStore.feed` pushes the résumé out (stepped). Each frame it also
 * pins the HTML "Print résumé" button over its projected bounds.
 */
export default function ReceiptPrinter(props: GroupProps) {
  const group = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const pull = useRef({ a: 0, l: 0 })
  const paper = useRef<THREE.Mesh>(null)
  const led = useRef<THREE.MeshStandardMaterial>(null)
  const tex = useMemo(() => {
    // The résumé page itself (loads in the background; the paper is plain white until then).
    const p = new THREE.TextureLoader().load(RESUME_PAGE_SMALL, () => journey.invalidate())
    p.colorSpace = THREE.SRGBColorSpace
    p.anisotropy = 4
    return {
      paper: p,
      button: createButtonTexture(),
      brand: createBrandTexture(),
    }
  }, [])
  const scratch = useMemo(() => ({ box: new THREE.Box3(), v: new THREE.Vector3(), last: '', framedOut: false }), [])

  useFrame(({ camera, size, invalidate }) => {
    // Cursor gravity: the printer perks up and turns toward the pointer as it's drawn in.
    const g = pull.current
    g.a += (printerStore.attract - g.a) * 0.18
    g.l += (printerStore.lean - g.l) * 0.18
    if (body.current) {
      body.current.position.y = g.a * 0.12
      body.current.rotation.y = g.l * 0.22 * g.a
      body.current.rotation.x = -g.a * 0.05
    }
    if (Math.abs(printerStore.attract - g.a) > 0.002 || Math.abs(printerStore.lean - g.l) > 0.002) invalidate()
    const f = printerStore.feed
    // Paper: the top of the receipt comes out first, so show the top `len` of the texture.
    const len = STUB + f * FEED
    if (paper.current) {
      paper.current.scale.y = len
      paper.current.position.y = H + len / 2
      tex.paper.repeat.set(1, len / PAPER_TEX_H)
      tex.paper.offset.set(0, 1 - len / PAPER_TEX_H)
    }
    if (led.current) led.current.emissiveIntensity = f > 0 && f < 1 ? 2.2 : 1

    // HTML button over the printer's screen-space bounds.
    const el = printerStore.anchor
    if (!el || !group.current) return
    // Clickable for as long as the printer is in frame — through the start of the scroll journey too —
    // until the path cards take over (select).
    const show = printerStore.visible && journey.select < 0.01
    let key = 'hidden'
    let rect: number[] = []
    let offscreen = false
    if (show) {
      scratch.box.setFromObject(group.current)
      const { min, max } = scratch.box
      let x0 = Infinity
      let y0 = Infinity
      let x1 = -Infinity
      let y1 = -Infinity
      for (let i = 0; i < 8; i++) {
        scratch.v.set(i & 1 ? max.x : min.x, i & 2 ? Math.min(max.y, H + STUB) : min.y, i & 4 ? max.z : min.z).project(camera)
        const x = ((scratch.v.x + 1) / 2) * size.width
        const y = ((1 - scratch.v.y) / 2) * size.height
        x0 = Math.min(x0, x)
        x1 = Math.max(x1, x)
        y0 = Math.min(y0, y)
        y1 = Math.max(y1, y)
      }
      rect = [x0, y0, x1 - x0, y1 - y0].map(Math.round)
      // Out of frame (phone framing crops the left of the desk, or the journey's camera has moved on).
      const cx = (x0 + x1) / 2
      offscreen = cx < 24 || cx > size.width - 24 || y1 > size.height || y0 < 0
      // Phones frame the printer out from the start: the corner chip stands in for it through the
      // journey. If it only leaves the frame mid-journey (desktop camera move), nothing is shown.
      if (journey.progress < 0.02) scratch.framedOut = offscreen
      key = offscreen ? (scratch.framedOut ? 'chip' : 'gone') : rect.join(',')
    }
    if (key === scratch.last) return
    scratch.last = key
    const fb = printerStore.fallback
    if (fb) fb.style.visibility = key === 'chip' ? 'visible' : 'hidden'
    if (!show || offscreen) {
      el.style.visibility = 'hidden'
      return
    }
    el.style.visibility = 'visible'
    el.style.left = `${rect[0]}px`
    el.style.top = `${rect[1]}px`
    el.style.width = `${rect[2]}px`
    el.style.height = `${rect[3]}px`
  })

  return (
    <group ref={group} {...props}>
      <group ref={body}>
        {/* Body */}
        <RoundedBox args={[W, H, D]} radius={0.22} smoothness={4} position={[0, H / 2, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#efe6d8" roughness={0.55} />
        </RoundedBox>
        {/* Seam between lid and base */}
        <mesh position={[0, H * 0.55, D / 2 + 0.002]}>
          <planeGeometry args={[W - 0.36, 0.018]} />
          <meshStandardMaterial color="#cdbfa9" roughness={0.8} />
        </mesh>
        {/* Paper slot */}
        <mesh position={[0, H + 0.004, SLOT_Z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[PAPER_W + 0.18, 0.12]} />
          <meshStandardMaterial color="#1f1918" roughness={0.9} />
        </mesh>
        {/* Paper (unit plane, scaled by the feed) */}
        <mesh ref={paper} position={[0, H + STUB / 2, SLOT_Z]} rotation={[-0.06, 0, 0]}>
          <planeGeometry args={[PAPER_W, 1]} />
          <meshStandardMaterial map={tex.paper} roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
        {/* PRINT button */}
        <group position={[0.62, H, 0.38]}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.06, 40]} />
            <meshStandardMaterial color="#2a2020" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.24, 0.25, 0.1, 40]} />
            <meshStandardMaterial color="#d7362a" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.151, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.24, 40]} />
            <meshStandardMaterial map={tex.button} roughness={0.35} />
          </mesh>
        </group>
        {/* Status light */}
        <mesh position={[0.08, H + 0.02, 0.42]}>
          <sphereGeometry args={[0.05, 16, 12]} />
          <meshStandardMaterial ref={led} color={SCENE_COLORS.primary} emissive="#ff8a3d" emissiveIntensity={1} />
        </mesh>
        {/* Brand on the front */}
        <mesh position={[-0.5, H * 0.28, D / 2 + 0.003]}>
          <planeGeometry args={[0.9, 0.225]} />
          <meshStandardMaterial map={tex.brand} transparent roughness={0.8} />
        </mesh>
      </group>
    </group>
  )
}
