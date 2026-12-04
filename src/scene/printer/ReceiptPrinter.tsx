import { useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { createCanvasTexture, MONO } from "../textures/canvas";
import { SCENE_COLORS } from "../sceneControls";
import { journey } from "../journey/journeyState";
import { printerStore } from "./printerStore";

type GroupProps = ThreeElements["group"];

// Body (scene units). Origin: centre of the base, on the desk.
const W = 2.3;
const H = 1.05;
const D = 1.55;
const SLOT_Z = -0.18;
const PAPER_W = 1.45;
const STUB = 0.32; // paper left sticking out at rest
const FEED = 2.3; // extra paper when fully fed
const PAPER_TEX_H = STUB + FEED;

/** Receipt-ish paper: faint printed rows (the readable résumé is the HTML dialog). */
function createPaperTexture() {
  return createCanvasTexture(256, 512, (g, w, h) => {
    g.fillStyle = "#fbf8f2";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#2a2224";
    g.font = `700 22px ${MONO}`;
    g.textAlign = "center";
    g.fillText("MAHENDRAN S", w / 2, 40);
    g.font = `500 11px ${MONO}`;
    g.fillText("VISUAL DESIGNER", w / 2, 60);
    g.globalAlpha = 0.55;
    let y = 84;
    const dash = () => {
      g.fillRect(22, y, w - 44, 1.5);
      y += 16;
    };
    dash();
    for (let i = 0; i < 22; i++) {
      if (i % 6 === 5) {
        dash();
        continue;
      }
      const len = 60 + ((i * 53) % 110);
      g.fillRect(24, y, len, 6);
      g.fillRect(w - 24 - 30, y, 30, 6);
      y += 17;
    }
    dash();
    g.globalAlpha = 0.8;
    for (let x = 40; x < w - 40; x += 3 + ((x * 7) % 4))
      g.fillRect(x, y + 4, (x * 13) % 3 === 0 ? 3 : 1.5, 34);
  });
}

function createButtonTexture() {
  return createCanvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = "#d7362a";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffe9e0";
    g.font = `800 25px ${MONO}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("PRINT", w / 2, h / 2 + 1);
  });
}

function createBrandTexture() {
  return createCanvasTexture(256, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#3a2c28";
    g.font = `700 30px ${MONO}`;
    g.textBaseline = "middle";
    g.fillText("mahi_print", 6, h / 2);
  });
}

/**
 * A little cream thermal receipt printer (replaces the handheld console on the desk). A paper stub
 * sticks out of the slot; `printerStore.feed` pushes the résumé out (stepped). Each frame it also
 * pins the HTML "Print résumé" button over its projected bounds.
 */
export default function ReceiptPrinter(props: GroupProps) {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const pull = useRef({ a: 0, l: 0 });
  const paper = useRef<THREE.Mesh>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const tex = useMemo(() => {
    const p = createPaperTexture();
    p.wrapS = p.wrapT = THREE.ClampToEdgeWrapping;
    return {
      paper: p,
      button: createButtonTexture(),
      brand: createBrandTexture(),
    };
  }, []);
  const scratch = useMemo(
    () => ({ box: new THREE.Box3(), v: new THREE.Vector3(), last: "" }),
    [],
  );

  useFrame(({ camera, size, invalidate }) => {
    // Cursor gravity: the printer perks up and turns toward the pointer as it's drawn in.
    const g = pull.current;
    g.a += (printerStore.attract - g.a) * 0.18;
    g.l += (printerStore.lean - g.l) * 0.18;
    if (body.current) {
      body.current.position.y = g.a * 0.12;
      body.current.rotation.y = g.l * 0.22 * g.a;
      body.current.rotation.x = -g.a * 0.05;
    }
    if (
      Math.abs(printerStore.attract - g.a) > 0.002 ||
      Math.abs(printerStore.lean - g.l) > 0.002
    )
      invalidate();
    const f = printerStore.feed;
    // Paper: the top of the receipt comes out first, so show the top `len` of the texture.
    const len = STUB + f * FEED;
    if (paper.current) {
      paper.current.scale.y = len;
      paper.current.position.y = H + len / 2;
      tex.paper.repeat.set(1, len / PAPER_TEX_H);
      tex.paper.offset.set(0, 1 - len / PAPER_TEX_H);
    }
    if (led.current) led.current.emissiveIntensity = f > 0 && f < 1 ? 2.2 : 1;

    // HTML button over the printer's screen-space bounds.
    const el = printerStore.anchor;
    if (!el || !group.current) return;
    const show =
      printerStore.visible && journey.progress < 0.02 && journey.select < 0.01;
    let key = "hidden";
    let rect: number[] = [];
    let offscreen = false;
    if (show) {
      scratch.box.setFromObject(group.current);
      const { min, max } = scratch.box;
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (let i = 0; i < 8; i++) {
        scratch.v
          .set(
            i & 1 ? max.x : min.x,
            i & 2 ? Math.min(max.y, H + STUB) : min.y,
            i & 4 ? max.z : min.z,
          )
          .project(camera);
        const x = ((scratch.v.x + 1) / 2) * size.width;
        const y = ((1 - scratch.v.y) / 2) * size.height;
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
      rect = [x0, y0, x1 - x0, y1 - y0].map(Math.round);
      // Mostly out of frame (phone framing crops the left of the desk): use the fallback chip.
      const cx = (x0 + x1) / 2;
      offscreen = cx < 24 || cx > size.width - 24 || y1 > size.height;
      key = offscreen ? "offscreen" : rect.join(",");
    }
    if (key === scratch.last) return;
    scratch.last = key;
    const fb = printerStore.fallback;
    if (fb) fb.style.visibility = show && offscreen ? "visible" : "hidden";
    if (!show || offscreen) {
      el.style.visibility = "hidden";
      return;
    }
    el.style.visibility = "visible";
    el.style.left = `${rect[0]}px`;
    el.style.top = `${rect[1]}px`;
    el.style.width = `${rect[2]}px`;
    el.style.height = `${rect[3]}px`;
  });

  return (
    <group ref={group} {...props}>
      <group ref={body}>
        {/* Body */}
        <RoundedBox
          args={[W, H, D]}
          radius={0.22}
          smoothness={4}
          position={[0, H / 2, 0]}
          castShadow
          receiveShadow
        >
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
        <mesh
          ref={paper}
          position={[0, H + STUB / 2, SLOT_Z]}
          rotation={[-0.06, 0, 0]}
        >
          <planeGeometry args={[PAPER_W, 1]} />
          <meshStandardMaterial
            map={tex.paper}
            roughness={0.85}
            side={THREE.DoubleSide}
          />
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
          <meshStandardMaterial
            ref={led}
            color={SCENE_COLORS.primary}
            emissive="#ff8a3d"
            emissiveIntensity={1}
          />
        </mesh>
        {/* Brand on the front */}
        <mesh position={[-0.5, H * 0.28, D / 2 + 0.003]}>
          <planeGeometry args={[0.9, 0.225]} />
          <meshStandardMaterial map={tex.brand} transparent roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}
