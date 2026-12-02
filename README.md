# MAHIVERSEE OS — Portfolio of Mahendran S

Milestone **TASK 01: Hero section** (Hero Blueprint v1.0). Approved references live in `docs/reference/`.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Structure

```
src/components/hero/   HTML UI layer (Layer 07): Hero shell, HeroNav, HeroContent, icons
src/scene/
  HeroScene.tsx        <Canvas>, layer assembly, off-screen pause, reduced-motion → frameloop "demand"
  CameraRig.tsx        per-breakpoint framing via lens shift; `cameraRig` handle for future dolly
  Lights.tsx           golden-hour key, sky fill, bounce
  sceneControls.ts     registry of animatable objects + 3D palette
  environment/         SkyBackdrop (L01) · Room/window (L02) · Plants, Lamp, Pinboard, ForegroundFoliage (L03)
  props/               Desk, Keyboard, Books, Robot, DeskAccessories (Mouse/Mug/GameConsole), CRTMonitor (L04–05)
  characters/          MahiCharacter, SleepingCat, SleepZs + pixel/ sprite grids (L06)
  textures/            procedural CanvasTextures (sky, desk mat, spines, terminal, signs)
```

## Character escape (TASK 03)

- `hooks/useEscapeScroll.ts` pins the hero and scrubs `journey.progress` 0→1 over 2.6 viewport heights (native scroll).
  Reduced motion: no pin, no scrub.
- `scene/journey/escapeChoreography.ts` is a pure `(progress, time) → pose` function (beats 01–05). Scroll drives
  position and pose, time only drives blinks and idle bob, so scrubbing backwards replays exactly.
- `scene/journey/EscapeDriver.tsx` applies poses through the actors' APIs (`sceneControls.api('mahi' | 'keyboard')`)
  and moves the camera rig. Mount it before `<CameraRig/>`.
- `scene/layout.ts` is the single source for CRT, keyboard and desk-edge transforms.
- Mahi's homepage frames come from `characters/pixel/mahiAtlas.ts` (17-frame atlas built from the model sheet).
  Preview: http://localhost:5173/dev/sprites.html · all characters: http://localhost:5173/dev/characters
- The CRT bezel is an extruded frame with a real opening. Mahi stands between the phosphor and the bezel face, so
  depth testing masks him; he climbs onto the opening's bottom ledge and steps through the glass.

## Two-path selection (TASK 05)

- The same pinned timeline adds 0.6 viewport heights after the escape: `journey.select` 0→1 (escape timing unchanged).
- `scene/selection/SelectionStage.tsx`: plinths, halos and light on the ledge under the second window. Each frame it
  projects the card planes' corners through the real camera and writes a `matrix3d` onto the HTML cards
  (`components/selection/AnchoredPathCards.tsx`). That's exact under lens shift, unlike drei `<Html transform>`.
- Cards are real links (`/work/professional`, `/work/independent`), inert until revealed. Stacked layouts swap the
  hero copy for `StackedPathCards`. Reduced motion shows them statically in `#choose` below the hero.
- Routes are handled by a tiny pathname switch in `App.tsx`. Production hosting needs an SPA fallback to `index.html`.
  "Back to workstation" → `/#choose` scrolls straight to the selection state.
- Card preview images are placeholder pixel art (`components/selection/previewArt.ts`). Replace with real imagery.

## TASK 05.1 — cards, music, cleanup

- Cards are minimal game-selection panels: numbered chip, pixel corners, framed pixel art and a "View ▸" row. They
  sit still by default; hover lifts them 3px, turns the border orange and nudges the arrow. The stands are slim and
  unlit (no emissive parts).
- Music: `src/audio/backgroundMusic.ts` (a singleton `Audio`, no autoplay, loop, volume 0.22) and
  `components/hero/MusicToggle.tsx`. The asset is `public/audio/portfolio-game.mp3`, a byte-identical copy of
  `~/Downloads/Portfolio Game .mp3`.
- The homepage ends at the two cards: the page's max scroll equals the pin end. The section after the hero exists only
  under reduced motion (static paths).

## TASK 06 — Professional Work environment

Route: `/work/professional` (`src/components/professional/`). References: `docs/reference/professional-work-v2.png`
(v1 cards layout, superseded) and the Rocketium-section mock supplied with the TASK 06 Rocketium brief.

- Layout sizes on split screens are in **reference pixels**: `--px = clamp(0.86px, 100vw/1122, 1.45px)` (the mock is
  1122px wide), set on the page root. Phones use rem sizes.
- `StudioBackdrop` + `studioArt.ts`: the studio is painted **once** to a canvas and shown with a static CSS blur, then
  fades into the page surface. No WebGL on this page. `StudioCharacters`: Mahi (seated still, `public/characters/pixel/mahi/sit.png`)
  on a beanbag + the official cat, rasterised once at 2.5× the v1 scene density.
- **Pixel Editorial** (TASK 09): every company renders in one dark panel built from `shared/`; per-company folders
  (`rocketium/`, `kissflow/`, `quickapp/`) hold only their pixel art (`*Art.ts`) and a thin `*Section.tsx`.
  `sections.ts` maps company id → section component.
- `shared/CompanySelector` (TASK 07): one cream card design for all three companies (hard offset shadow, pixel
  corners, numbered chip); active = #FF692E border, filled chip, pixel pointer. Logos are the official files,
  unmodified (`public/logos/`).
  - ARIA tablist: ←/→/Home/End move between tabs; the hash (`#rocketium` etc.) mirrors the selection.
  - Sticks to the top once scrolled past and shrinks to a compact height. Its `margin-bottom` gives back the lost
    height so the page doesn't jump — that's why the spacing above the panel is padding (a margin would collapse
    into it). On phones it scrolls horizontally and keeps the active card in view.
- `shared/CompanySection`: the tabpanel — heading over the company's `PixelEnvironment`, `MetricCounter`,
  `ContributionLayout` (vignette + optional aside), then children (`WorkShowcase` or QuickApp's
  `FeaturedCaseStudy`). GSAP eases it in on company switch.
- `shared/pixelKit.ts` + `PixelEnvironment`: scenes are small canvases (560×160 art px) painted **once** per layer
  and shown pixelated — no WebGL. Layer `motion`: `rise` / `glow` play once on scroll-in, `drift` sways a few px with
  scroll (≥768px only). Logos on the art (Kissflow billboard, QuickApp pennant) are unmodified `<img>` overlays.
  Narrow layouts show the right 60% of the scene (`crop`). Mahi's standing pose = `MAHI_STILLS.stand` (the rig's
  front idle frame).
- `MetricCounter`: large figures on hairlines, no cards. Real values count up from 0 on scroll-in (staggered, once
  per visit to the company); `XX` placeholders never animate; reduced motion shows final values.
- **Content** lives only in `companies.ts`: metrics, role rows, categories (+ placeholder pictogram `kind`),
  projects, thumbnail paths, the case study. `XX` = metric placeholder, `TBA` = copy not supplied yet (muted mono).
  Empty categories show 3 placeholder cards. Add work by pushing `{ title, thumbnail: '/work/<company>/…', objective,
  goal, impact }` into a category's `projects`.
- **Motion** (`src/hooks/useReveal.ts`): ScrollTrigger `batch` fade-ups for `[data-reveal]` and `[data-reveal-card]`
  (re-run per category switch), plus word reveals for `[data-reveal-split]` headings via GSAP SplitText (bundled in
  gsap ≥3.13; un-split after). Opacity only, so hidden items stay focusable; all off under reduced motion. In-page
  jumps (case-study index, featured-work card) use buttons, not `#` links — the hash is reserved for the company.
- Not used, deliberately: Three.js on this page (flat pixel art gains nothing from WebGL), shadcn/ui (its `init`
  rewrites the global stylesheet the homepage shares; the only primitive needed, tabs, is hand-rolled ARIA) and React
  Bits components (its text reveal is the same SplitText technique, used directly).
- Logo sources: Rocketium from the user's `~/Documents/01_Rocketium Logos/SVGs`. Kissflow from kissflow.com
  (`/hubfs/kissflow_logo_web.svg`). QuickApp Studio from quickappstudio.com (header `light_logo` PNG, mark only).

## TASK 08 — Experimental Work (Dreamworld + character system)

Route: `/work/independent` (`src/components/experimental/`, lazy-loaded). Character review page: `/dev/characters`.

- **Characters** (`experimental/characters/`): layered-sprite rigs cut from the approved, flattened sheets
  (`docs/reference/mahi-model-sheet-v2.png`, `cat-model-sheet-v2.png`) by `scripts/characters/extract.py`
  (Pillow only; re-run after replacing a sheet). Outputs `public/characters/{mahi,cat}/*.png` + `sprites.json`.
  - No pixel is redrawn: the script flood-fills the paper, removes ground shadows and trapped paper, drops the baked
    "zzZ", and mattes a 3px edge band so sprites sit cleanly on dark backgrounds.
  - `LayeredSprite` stacks clipped copies of one PNG (Mahi: legs / torso / head; cat: base / body). Lower layers
    overlap upward, so the breathing lift (`rig-breathe-*` in index.css) uncovers the sheet's own pixels — no gaps,
    no stretching. Paused off screen (`data-rig-paused`), off under reduced motion.
  - `--sprite-scale` = display length per source pixel, so every pose keeps the sheet's relative scale.
  - `useMahiStateMachine`: five real views (never mirrored), LOOK_AROUND turns through the in-between views and back.
    walk / seated / typing / stand↔sit exist as states but are `available: false` (artwork missing) — requesting
    them keeps the approved idle and reports `blocked`. `useCatStateMachine`: sleep / sit / walk / stretch.
  - Rive was evaluated (Dec 2026): its CLI/RML can build files and state machines from text, but bones/meshes/IK are
    rigged by hand in the Rive Editor, and free exports carry a splash screen (Cadet plan removes it). So the brief's
    fallback — a layered sprite system — is used; the state-machine API is ready to back a `.riv` later.
- **Dreamworld** (`experimental/environment/`, `shared/DreamworldScene.tsx`): R3F scene laid out in screen fractions
  per depth (separate landscape / portrait compositions). Components: `FloatingIsland`, `DreamBuilding` (towers,
  observatory, arch, trees, instanced skyline), `FloatingBridge`, `FlyingCar` (+ light trail), `PixelCloud`
  (painted pixel-art sprite), `SkyElements` (shader stars, moon, planets), `ParallaxLayer` (pointer + scroll).
  - Demand rendering: ~30 fps ticker only while on screen, tab visible and motion allowed; `frameloop="never"` off
    screen (0 draw calls). Reduced motion = one static frame. `low` tier on phones / ≤4-core devices. `flat` (no tone
    mapping) so the pastel palette renders as authored. CSS dusk sky underneath is the loading state and the no-WebGL
    fallback (error boundary).
  - `DreamworldBackground` measures the characters' DOM anchor; the foreground island is placed under their feet at
    every size and is excluded from parallax and bob.
- **Featured carousel** (`shared/FeaturedCarousel.tsx`, data `data/featured.ts`, max 5): the progress bar's CSS
  animation is the 6.5 s timer (`animationend` advances), so pausing — hover, keyboard focus, hidden tab, off screen,
  pause button — freezes it exactly. Whole card opens the project (stretched link); controls sit above it.
- **Case studies**: a project with `caseStudy` (panels in reading order, with intrinsic sizes) gets a "Read case
  study" button — `shared/CaseStudyReader.tsx` opens a native modal `<dialog>` (focus trap, Esc, backdrop click,
  page scroll locked, focus returned) with the panels stacked edge to edge in a browser frame and a scroll-progress
  bar. Openclaw (Brand Identity) is the first: panels from its Behance case study in
  `public/work/experimental/openclaw/` (01–09.webp, 1920 px) and a 2:1 hero crop (`thumb.webp` / `thumb-800.webp`).
- **Categories + gallery** (`data/collections.ts`): six cards jump to `#collection-id` sections (smooth, hash
  recorded); 12-column dense editorial grid (wide / regular / tall). Placeholders are labelled and carry no invented
  tools or results. Add real work by filling a project's title, description, `cover`, `href` or `details`.

## Hooks for the scroll journey

`sceneControls.get('mahi' | 'cat' | 'crt' | 'keyboard' | 'desk' | 'cameraRig')` returns the live Object3D.
Mahi's group origin is at his feet; he is mounted inside the CRT between the phosphor and glass layers,
so a ScrollTrigger timeline can tween him forward out of the tube.

**Homepage character art** (since TASK 08): Mahi is a 17-frame pixel atlas built from the approved model
sheet by `scripts/characters/pixel_characters.py` → `public/characters/pixel/mahi-atlas.png` +
`src/scene/characters/pixel/mahiAtlas.json` (loaded by `mahiAtlas.ts`). Front/side art is downsampled to 112 px;
blinks/glances are eye edits, the other poses re-pose cut limbs with RotSprite. The cat on the CRT is the sheet's
sleep pose at the same density (`cat/sleep.png`). His world height is unchanged (`FIGURE_WORLD_H` in
escapeChoreography.ts), so every beat keeps its framing. The same script writes every character still
used elsewhere — `public/characters/pixel/mahi/<view>.png` (Experimental Work rig, QuickApp scene), `mahi/sit.png`
(Professional Work beanbag) and `cat/<pose>.png` — so Mahi and the cat are one design, one pixel density, on every
page. When drawn pose art arrives (see `docs/character-pose-brief.md`), cut it with extract.py and replace the
re-posed frames.

## Rendering rules (read before animating)

- The canvas is `frameloop="demand"`. `AmbientTicker` requests 30fps only while motion is allowed and the hero is
  on screen. Reduced motion renders one static frame. Off-screen renders nothing.
- Shadow maps render **once** (`gl.shadowMap.autoUpdate = false`). Anything that moves a shadow caster must set
  `gl.shadowMap.needsUpdate = true`, or turn autoUpdate back on for the duration.
- Canvas text textures wait for JetBrains Mono (`useFontsReady`) so the fallback font never gets baked in.
- Layout: `split:` variant (≥768px, aspect ≥1.2) = copy over full-bleed scene. Otherwise stacked, with the camera
  fitting a world-space box (`FRAMING.mobile.fit`) to whatever canvas size the copy leaves.

## Placeholder assets to replace

- Mahi + cat sprites are hand-authored code grids derived from Character Design Bible v1.0 — swap for production sprite sheets.
- Sky/city, desk mat, chalkboard, postcard are procedural canvas paintings.
- All 3D props are primitive geometry; GLBs from the asset list can drop into the same components.
