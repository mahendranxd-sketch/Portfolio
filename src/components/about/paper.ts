import * as THREE from 'three'

export type Box = { left: number; top: number; width: number; height: number }

/**
 * The photo as a sheet of paper (three.js, one overlay canvas). `p` 0 → 1 flies it from the monitor
 * screen (`from`, showing the screen's crop of the photo) to the preview box (`to`, the full photo):
 * the far corner peels off first, the sheet bows and flutters with a travelling wave, tilts, and
 * settles perfectly flat — so the first and last frames line up exactly with the DOM screen button
 * and the DOM preview image. Paper shading (soft diffuse + a faint sheen) comes from the bend.
 */
const VERT = /* glsl */ `
uniform vec4 uFrom;   // left, top, width, height (CSS px, viewport)
uniform vec4 uTo;
uniform vec2 uView;   // viewport size
uniform float uP;
uniform float uTime;
uniform float uDir;   // 1 opening, -1 closing
varying vec2 vUv;
varying vec3 vNormal;
varying float vPv;
varying float vBend;

const float STAGGER = 0.38;

float progressAt(vec2 uv) {
  // Opening: the top-right corner (nearest the centre of the page) leaves first.
  float lead = mix(uv.x * 0.65 + uv.y * 0.35, 1.0 - (uv.x * 0.65 + uv.y * 0.35), step(uDir, 0.0));
  float pv = clamp(uP * (1.0 + STAGGER) - STAGGER * (1.0 - lead), 0.0, 1.0);
  return pv * pv * (3.0 - 2.0 * pv);
}

vec3 place(vec2 uv) {
  float pv = progressAt(uv);
  vec4 r = mix(uFrom, uTo, pv);
  float lift = sin(pv * 3.14159265);             // 0 on the screen, 0 when landed
  float size = min(r.z, r.w);
  vec2 local = (uv - 0.5) * r.zw;
  // A gentle twist while airborne
  float a = lift * 0.14 * uDir;
  local = mat2(cos(a), sin(a), -sin(a), cos(a)) * local;
  vec2 c = r.xy + r.zw * 0.5;
  vec3 pos = vec3(c.x - uView.x * 0.5 + local.x, uView.y * 0.5 - c.y + local.y, 0.0);
  // Paper: bow toward the viewer, a travelling flutter, and a curled leading edge.
  float wave = sin(uv.x * 5.2 + uv.y * 1.6 - uTime * 7.5) * 0.16;
  float bow = (1.0 - pow(abs(uv.x - 0.5) * 2.0, 2.0)) * 0.22;
  float curl = pow(uv.x * 0.7 + uv.y * 0.3, 3.0) * 0.32;
  pos.z = lift * size * (wave + bow + curl + 0.25);
  return pos;
}

void main() {
  vUv = uv;
  vPv = progressAt(uv);
  vec3 p = place(uv);
  vec3 px = place(uv + vec2(0.01, 0.0));
  vec3 py = place(uv + vec2(0.0, 0.01));
  vNormal = normalize(cross(px - p, py - p));
  vBend = sin(vPv * 3.14159265);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`

const FRAG = /* glsl */ `
uniform sampler2D uTex;
uniform vec2 uCrop;    // the screen's crop of the photo: (repeat.y, offset.y)
uniform vec2 uSize;    // current box size, CSS px (for the rounded corners)
uniform float uRadius;
uniform float uAlpha;
varying vec2 vUv;
varying vec3 vNormal;
varying float vPv;
varying float vBend;

void main() {
  vec2 t = vec2(vUv.x, vUv.y * mix(uCrop.x, 1.0, vPv) + mix(uCrop.y, 0.0, vPv));
  vec3 col = texture2D(uTex, t).rgb;
  vec3 n = normalize(gl_FrontFacing ? vNormal : -vNormal);
  vec3 l = normalize(vec3(-0.35, 0.55, 1.0));
  float diff = dot(n, l);
  float shade = mix(1.0, 0.8 + 0.28 * diff, vBend);
  float sheen = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 28.0) * 0.22 * vBend;
  col = col * shade + sheen;
  // Rounded corners
  vec2 q = abs(vUv - 0.5) * uSize - (uSize * 0.5 - uRadius);
  float d = length(max(q, 0.0)) - uRadius;
  float a = 1.0 - smoothstep(-1.0, 0.5, d);
  gl_FragColor = vec4(col * a * uAlpha, a * uAlpha);
}
`

class Paper {
  readonly canvas: HTMLCanvasElement
  readonly ready: Promise<void>
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(30, 1, 1, 20000)
  private uniforms = {
    uTex: { value: null as THREE.Texture | null },
    uFrom: { value: new THREE.Vector4() },
    uTo: { value: new THREE.Vector4() },
    uView: { value: new THREE.Vector2() },
    uP: { value: 0 },
    uTime: { value: 0 },
    uDir: { value: 1 },
    uCrop: { value: new THREE.Vector2(1, 0) },
    uSize: { value: new THREE.Vector2(1, 1) },
    uRadius: { value: 6 },
    uAlpha: { value: 1 },
  }

  constructor(src: string, crop: { repeatY: number; offsetY: number }) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true })
    // The photo's sRGB values pass straight through, so the sheet matches the <img> exactly.
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    this.renderer.setClearColor(0x000000, 0)
    this.canvas = this.renderer.domElement
    this.canvas.setAttribute('aria-hidden', 'true')
    this.canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;'
    this.uniforms.uCrop.value.set(crop.repeatY, crop.offsetY)
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: this.uniforms,
      transparent: true,
      side: THREE.DoubleSide,
      depthTest: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 64, 64), mat)
    mesh.frustumCulled = false
    this.scene.add(mesh)
    this.resize()
    this.ready = new THREE.TextureLoader().loadAsync(src).then((tex) => {
      tex.colorSpace = THREE.NoColorSpace
      tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy())
      this.uniforms.uTex.value = tex
      // Upload + compile now, so the first animated frame doesn't hitch.
      this.renderer.initTexture(tex)
      this.renderer.compile(this.scene, this.camera)
    })
  }

  resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    // 1 world unit = 1 CSS px on the z = 0 plane
    this.camera.position.set(0, 0, h / 2 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)))
    this.camera.updateProjectionMatrix()
    this.uniforms.uView.value.set(w, h)
  }

  /** Draw one frame. */
  draw(from: Box, to: Box, p: number, time: number, dir: 1 | -1, alpha = 1) {
    const u = this.uniforms
    u.uFrom.value.set(from.left, from.top, from.width, from.height)
    u.uTo.value.set(to.left, to.top, to.width, to.height)
    u.uP.value = p
    u.uTime.value = time
    u.uDir.value = dir
    u.uAlpha.value = alpha
    u.uSize.value.set(from.width + (to.width - from.width) * p, from.height + (to.height - from.height) * p)
    u.uRadius.value = 6 + 12 * p
    this.renderer.render(this.scene, this.camera)
  }

  clear() {
    this.renderer.clear()
  }
}

let paper: Paper | null = null
let failed = false

/** Creates the sheet once (on hover / focus of the screen), resolving when its texture is on the GPU. Null if WebGL is unavailable. */
export function preparePaper(src: string, crop: { repeatY: number; offsetY: number }): Promise<Paper | null> {
  if (failed) return Promise.resolve(null)
  try {
    paper ??= new Paper(src, crop)
  } catch {
    failed = true
    return Promise.resolve(null)
  }
  return paper.ready.then(
    () => paper,
    () => null,
  )
}

export type { Paper }
