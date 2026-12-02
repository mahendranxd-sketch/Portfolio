# Mahi & cat: pose art brief

**Goal.** Every animated pose drawn in the exact style of the approved model sheets
(`docs/reference/mahi-model-sheet-v2.png`, `docs/reference/cat-model-sheet-v2.png`). Once these
exist, the homepage and Experimental Work characters are cut straight from your art. No pixel is
re-posed in code.

**Already done (no new art needed):** Mahi front, 3/4 front, side, 3/4 back and back standing. Cat
sleep, sit, walk (one key pose) and stretch.

## How to make the sheets

- Attach both model sheets as the reference every time and ask for the **same character, same
  rendering, same proportions and outfit**: curly black hair, light beard, orange hooded jacket,
  white tee, charcoal joggers, white sneakers, black backpack.
- **Same scale as the five-view sheet:** standing Mahi about 470 px tall, the cat at its sheet size.
- **Plain flat background** (cream `#FBEFDA` like the sheet) or transparent PNG. Use a soft ground
  shadow like the sheet, or no shadow at all, but be consistent.
- **One figure per cell**, cells evenly spaced, feet resting on one shared ground line. Labels go
  under the cells, never touching a figure.
- **Side poses face right.** Mahi walks left on the homepage too, so left-facing walk frames are
  optional. Without them, the right-facing art is mirrored.

## Homepage scroll story — 13 poses

| # | View | Pose | What it's for |
|---|------|------|---------------|
| 1 | Front | Blink: eyes closed, everything else = front idle | Idle blinking |
| 2 | Front | Look left: eyes to his right/our left, head still | Glancing around in the monitor |
| 3 | Front | Look right | Same |
| 4 | Front | Push: both hands up at shoulder height, palms forward, as if pressing on a glass pane | Stepping out through the screen |
| 5 | Front | Crouch: knees bent, body ~15% lower, arms slightly out | Climbing down |
| 6 | Side | Blink | Idle blinking |
| 7 | Side | Look down: head tipped down ~10°, eyes down | Looking over the desk edge |
| 8–11 | Side | Walk cycle, 4 frames: right foot forward (contact) → passing → left foot forward (contact) → passing; arms swing opposite to the legs | Walking the keyboard and desk |
| 12 | Side | Crouch: knees bent, body low, arms back (jump anticipation / landing) | Jump prep and landing |
| 13 | Side | Jump: airborne, knees tucked up, arms raised | Jump |
| 14 | Side | Fall: legs reaching down for the landing, arms out for balance | Landing |

Optional: frames 8–11 facing left.

## Experimental Work states still missing

| View | Pose |
|------|------|
| Side + 3/4 front | Seated with laptop on the lap (can share a beanbag with the existing studio scene) |
| Seated side | Typing loop, 3 frames (hands on keys, small hand changes) |
| Side | Stand → sit transition, 3 in-between frames |
| Cat, side | Walk cycle, 4–6 frames, in the style of the existing walk pose |

## What happens when you send them

Drop the PNG sheets in `docs/reference/` and tell me which file holds which poses. I add their
cell boxes to `scripts/characters/sheets.json`, re-run the cut-out script, and the homepage atlas
then uses your frames instead of the re-posed ones. The Experimental Work state machine also turns
on walk, seated and typing.
