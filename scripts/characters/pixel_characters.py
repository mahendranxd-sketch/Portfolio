"""
MAHIVERSEE pixel characters — built from the approved model sheets.

The homepage scroll story needs 17 poses; the sheet has two (front and side standing). This
script turns those two cut-outs (public/characters/mahi/*.png, from extract.py) into 112-px
pixel art and builds every pose from the sheet's own pixels:

  - eyes: blink / look left-right-down are pixel edits of the real eyes;
  - limbs: arms and legs are cut along their silhouettes and re-posed with RotSprite
    (Scale2x ×3 → rotate → sample back), the standard way to rotate pixel art cleanly;
  - every frame is re-anchored so the shoes sit on FEET_ROW.

Outputs (public/characters/pixel/):
  mahi-atlas.png       homepage scroll-story frames (17)
  mahi/<view>.png      the five turnaround views (Experimental Work rig, QuickApp scene)
  mahi/sit.png         seated still (Professional Work beanbag)
  cat/<pose>.png       sleep / sit / walk / stretch at the same pixel density
and src/scene/characters/pixel/mahiAtlas.json (cell size, feet row, frame cells, still sizes).

  python3 scripts/characters/pixel_characters.py      # from the repo root; needs Pillow only
  python3 scripts/characters/pixel_characters.py --preview out.png
"""
import json, math, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'public/characters')
OUT = os.path.join(SRC, 'pixel')
VIEWS = ['front', 'three-quarter-front', 'side', 'three-quarter-back', 'back']
CAT_POSES = ['sleep', 'sit', 'walk', 'stretch']
FIG_H = 112                 # figure height in art pixels
CELL_W, CELL_H = 64, 124
FEET_ROW = 119              # bottom row of the shoes inside a cell
OUTLINE = (30, 20, 26, 255)
CLEAR = (0, 0, 0, 0)

# ── Source → pixel art ───────────────────────────────────────────────────────────────────

def pixelize(paths, scale, colors):
    """Downsample cut-outs by `scale` and quantise them together on one shared palette."""
    smalls = []
    for path in paths:
        im = Image.open(path).convert('RGBA')
        smalls.append(im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS))
    W, H = sum(i.width for i in smalls), max(i.height for i in smalls)
    strip = Image.new('RGB', (W, H), OUTLINE[:3])  # transparent areas take a colour already in the art
    x = 0
    for i in smalls:
        strip.paste(i.convert('RGB'), (x, 0), i)
        x += i.width
    q = strip.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    out, x = [], 0
    for i in smalls:
        part = q.crop((x, 0, x + i.width, i.height)).convert('RGBA')
        part.putalpha(i.getchannel('A').point(lambda v: 255 if v > 110 else 0))
        out.append(defringe(part))
        x += i.width
    return out

MAHI_SCALE = FIG_H / Image.open(os.path.join(SRC, 'mahi', 'front.png')).height

def load_pixel_art(names):
    """Mahi views at FIG_H, all on one palette."""
    return dict(zip(names, pixelize([os.path.join(SRC, 'mahi', n + '.png') for n in names], MAHI_SCALE, 36)))

lum = lambda p: (p[0] * 3 + p[1] * 6 + p[2]) / 10

def edge_pixels(im):
    W, H = im.size
    px = im.load()
    for y in range(H):
        for x in range(W):
            if px[x, y][3] and any(not (0 <= x + dx < W and 0 <= y + dy < H) or px[x + dx, y + dy][3] == 0 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                yield x, y

def defringe(im, threshold=95):
    """Pale pixels on the silhouette edge (paper fringe, fresh cuts) become outline."""
    px = im.load()
    for x, y in list(edge_pixels(im)):
        if lum(px[x, y]) > threshold:
            px[x, y] = OUTLINE
    return im

def outline(im):
    """Adds a 1-px outline outside the silhouette where a cut left it open."""
    W, H = im.size
    px = im.load()
    add = []
    for y in range(H):
        for x in range(W):
            if px[x, y][3]:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < W and 0 <= ny < H and px[nx, ny][3] and px[nx, ny] != OUTLINE and lum(px[nx, ny]) > 70:
                    add.append((x, y))
                    break
    for x, y in add:
        px[x, y] = OUTLINE
    return im

# ── Geometry helpers ─────────────────────────────────────────────────────────────────────

def blank():
    return Image.new('RGBA', (CELL_W, CELL_H), CLEAR)

def placed(sprite, x0, y0):
    c = blank()
    c.alpha_composite(sprite, (x0, y0))
    return c

def inside_poly(x, y, poly):
    hit = False
    for i in range(len(poly)):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % len(poly)]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            hit = not hit
    return hit

def take(cell, keep):
    """Splits `cell` into (part where keep(x, y, rgba), rest)."""
    part, rest = blank(), cell.copy()
    pp, rp, cp = part.load(), rest.load(), cell.load()
    for y in range(CELL_H):
        for x in range(CELL_W):
            p = cp[x, y]
            if p[3] and keep(x, y, p):
                pp[x, y] = p
                rp[x, y] = CLEAR
    return part, rest

def shift(im, dx, dy):
    c = blank()
    c.alpha_composite(im, (0, 0)) if (dx, dy) == (0, 0) else c.paste(im, (dx, dy), im)
    return c

def darken(im, k=0.72):
    out = im.copy()
    px = out.load()
    for y in range(CELL_H):
        for x in range(CELL_W):
            r, g, b, a = px[x, y]
            if a:
                px[x, y] = (int(r * k), int(g * k), int(b * k), a)
    return out

def scale2x(im):
    W, H = im.size
    s = im.load()
    out = Image.new('RGBA', (W * 2, H * 2))
    o = out.load()
    for y in range(H):
        for x in range(W):
            P = s[x, y]
            A = s[x, y - 1] if y else P
            B = s[x + 1, y] if x < W - 1 else P
            C = s[x - 1, y] if x else P
            D = s[x, y + 1] if y < H - 1 else P
            o[2 * x, 2 * y] = C if C == A and C != D and A != B else P
            o[2 * x + 1, 2 * y] = B if A == B and A != C and B != D else P
            o[2 * x, 2 * y + 1] = C if D == C and D != B and C != A else P
            o[2 * x + 1, 2 * y + 1] = B if B == D and B != A and D != C else P
    return out

def rotsprite(im, angle, pivot):
    """RotSprite: Scale2x ×3, nearest-neighbour rotation about `pivot` (angle ° CCW), sample back."""
    if not angle:
        return im
    big = scale2x(scale2x(scale2x(im)))
    r = big.rotate(angle, resample=Image.NEAREST, center=(pivot[0] * 8 + 4, pivot[1] * 8 + 4))
    out = blank()
    o, rp = out.load(), r.load()
    for y in range(CELL_H):
        for x in range(CELL_W):
            o[x, y] = rp[x * 8 + 4, y * 8 + 4]
    return out

def rot_point(p, c, angle):
    t = math.radians(angle)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * math.cos(t) + y * math.sin(t), c[1] - x * math.sin(t) + y * math.cos(t))

def stack(*layers):
    c = blank()
    for l in layers:
        c.alpha_composite(l)
    return c

def ground(cell, lift=0):
    """Moves the frame so its lowest opaque row sits on FEET_ROW − lift."""
    bottom = max(y for y in range(CELL_H) for x in range(CELL_W) if cell.getpixel((x, y))[3])
    return shift(cell, 0, FEET_ROW - lift - bottom)

# ── Eyes ─────────────────────────────────────────────────────────────────────────────────

def eye_box(cell, xr, yr):
    px = cell.load()
    pts = [(x, y) for y in range(*yr) for x in range(*xr) if px[x, y][3] and lum(px[x, y]) < 62]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return (min(xs), min(ys), max(xs), max(ys))

def skin_below(cell, box):
    return cell.getpixel(((box[0] + box[2]) // 2, box[3] + 2))

def eyes(cell, boxes, mode):
    out = cell.copy()
    px = out.load()
    for b in boxes:
        x0, y0, x1, y1 = b
        orig = {(x, y): px[x, y] for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)}
        skin = skin_below(cell, b)
        if mode == 'blink':
            for (x, y) in orig:
                px[x, y] = skin
            for x in range(x0, x1 + 1):
                px[x, y1 - 1] = OUTLINE
            continue
        dx, dy = {'left': (-1, 0), 'right': (1, 0), 'down': (0, 1)}[mode]
        for (x, y) in orig:
            px[x, y] = skin
        for (x, y), p in orig.items():
            if lum(p) < 62 and (x0 <= x + dx <= x1 + 1) and (y0 <= y + dy <= y1 + 1):
                px[x + dx, y + dy] = p
            elif lum(p) >= 62 and (x0 <= x + dx <= x1 + 1):
                if px[x + dx, y + dy] == skin:
                    px[x + dx, y + dy] = p
    return out

# ── Build ────────────────────────────────────────────────────────────────────────────────

def build():
    art = load_pixel_art(VIEWS)
    F, S = art['front'], art['side']
    fx0, sx0 = (CELL_W - F.width) // 2, (CELL_W - S.width) // 2 - 2
    y0 = FEET_ROW + 1 - FIG_H
    front, side = placed(F, fx0, y0), placed(S, sx0, y0)
    fy = lambda y: y0 + y              # sprite row → cell row
    fxf = lambda x: fx0 + x
    fxs = lambda x: sx0 + x

    frames = {}
    f_eyes = [eye_box(front, (fxf(18), fxf(27)), (fy(23), fy(30))), eye_box(front, (fxf(28), fxf(37)), (fy(23), fy(30)))]
    s_eyes = [eye_box(side, (fxs(28), fxs(36)), (fy(23), fy(30)))]

    # FRONT
    frames['frontIdle'] = front
    frames['frontBlink'] = eyes(front, f_eyes, 'blink')
    frames['frontLookLeft'] = eyes(front, f_eyes, 'left')
    frames['frontLookRight'] = eyes(front, f_eyes, 'right')

    # Push: both arms cut along their silhouettes and swung out, bracing against the glass.
    # Cut below the shoulder caps so the shoulders stay on the torso.
    arm_l = [(fxf(x), fy(y)) for x, y in [(0, 50), (14, 50), (14, 84), (3, 84), (0, 72)]]
    arm_r = [(fxf(x), fy(y)) for x, y in [(46, 50), (32, 50), (32, 84), (43, 84), (46, 72)]]
    left, rest = take(front, lambda x, y, p: inside_poly(x + 0.5, y + 0.5, arm_l))
    right, torso = take(rest, lambda x, y, p: inside_poly(x + 0.5, y + 0.5, arm_r))
    up_l = rotsprite(left, -34, (fxf(9), fy(51)))
    up_r = rotsprite(right, 34, (fxf(37), fy(51)))
    frames['frontPush'] = outline(stack(outline(torso), up_l, up_r))

    # Crouch: knees bend — the trouser block compresses, shoes stay put.
    legs_top, shoes_top = fy(76), fy(101)
    crouch = blank()
    cp, fp = crouch.load(), front.load()
    drop = [r for r in range(legs_top, shoes_top) if (r - legs_top) % 4 == 3]
    ty = CELL_H - 1
    for r in range(CELL_H - 1, -1, -1):
        if r in drop:
            continue
        for x in range(CELL_W):
            cp[x, ty] = fp[x, r]
        ty -= 1
    frames['frontCrouch'] = ground(crouch)

    # SIDE
    frames['sideIdle'] = side
    frames['sideBlink'] = eyes(side, s_eyes, 'blink')
    hand = lambda x, y, p: fxs(17) <= x <= fxs(29) and y <= fy(82) and p[0] - p[2] > 35 and lum(p) > 70
    legs, upper = take(side, lambda x, y, p: y >= fy(77) and not hand(x, y, p))
    hip, knee = (fxs(21), fy(78)), (fxs(21), fy(90))
    thigh, shin = take(legs, lambda x, y, p: y < knee[1])

    def leg(t_angle, s_angle, far=False):
        th = rotsprite(thigh, t_angle, hip)
        k2 = rot_point(knee, hip, t_angle)
        sh = rotsprite(shin, s_angle, knee)
        sh = shift(sh, round(k2[0] - knee[0]), round(k2[1] - knee[1]))
        l = stack(sh, th)
        return darken(l) if far else l

    def pose(near, far, lift=0, bob=0):
        body = upper
        f = stack(leg(*far, far=True), leg(*near), body)
        return ground(outline(f), lift) if not bob else shift(ground(outline(f), lift), 0, -bob)

    frames['walk1'] = pose(near=(24, 14), far=(-22, -30), bob=1)
    frames['walk2'] = pose(near=(2, 0), far=(-4, -8))
    frames['walk3'] = pose(near=(-22, -30), far=(24, 14), bob=1)
    frames['walk4'] = pose(near=(-4, -8), far=(2, 0), bob=-1)
    frames['crouch'] = pose(near=(48, -22), far=(40, -28))
    frames['jump'] = pose(near=(72, -38), far=(62, -46), lift=3)
    frames['fall'] = pose(near=(16, 6), far=(-26, -30))
    # Look down: eyes lowered, head tipped forward a touch (drawn over the untilted head so no gap opens at the neck).
    def look_down(src):
        h, _ = take(src, lambda x, y, p: y < fy(40))
        return ground(stack(src, rotsprite(h, -7, (fxs(27), fy(40)))))
    frames['lookDown'] = look_down(eyes(side, s_eyes, 'down'))
    frames['lookDownBlink'] = look_down(eyes(side, s_eyes, 'blink'))

    # Seated still (Professional Work beanbag): thighs forward, shins down, eyes and head lowered to
    # the laptop. Built 10 px further left so the forward legs stay inside the cell.
    dx = -10
    l_down = eyes(side, s_eyes, 'down')
    l_legs, l_upper = take(l_down, lambda x, y, p: y >= fy(77) and not hand(x, y, p))
    l_head, _ = take(l_upper, lambda x, y, p: y < fy(40))
    upper_down = shift(stack(l_upper, rotsprite(l_head, -9, (fxs(27), fy(40)))), dx, 0)
    s_hip, s_knee = (hip[0] + dx, fy(75)), (hip[0] + dx, fy(97))
    s_thigh, s_shin = take(shift(l_legs, dx, 0), lambda x, y, p: y < s_knee[1])

    def seated_leg(t_angle, s_angle, far=False):
        th = rotsprite(s_thigh, t_angle, s_hip)
        k2 = rot_point(s_knee, s_hip, t_angle)
        sh = shift(rotsprite(s_shin, s_angle, s_knee), round(k2[0] - s_knee[0]), round(k2[1] - s_knee[1]))
        l = stack(sh, th)
        return darken(l) if far else l

    frames['sit'] = outline(stack(seated_leg(82, 4, far=True), seated_leg(88, 8), upper_down))
    return frames, art, y0, s_hip

ORDER = ['frontIdle', 'frontBlink', 'frontLookLeft', 'frontLookRight', 'frontPush', 'frontCrouch', 'sideIdle', 'sideBlink',
         'walk1', 'walk2', 'walk3', 'walk4', 'crouch', 'jump', 'fall', 'lookDown', 'lookDownBlink']

if __name__ == '__main__':
    frames, art, y0, sit_hip = build()
    cols = 9
    rows = math.ceil(len(ORDER) / cols)
    atlas = Image.new('RGBA', (cols * CELL_W, rows * CELL_H), CLEAR)
    cells = {}
    for i, name in enumerate(ORDER):
        c, r = i % cols, i // cols
        atlas.alpha_composite(frames[name], (c * CELL_W, r * CELL_H))
        cells[name] = [c, r]
    if '--preview' in sys.argv:
        out = sys.argv[sys.argv.index('--preview') + 1]
        bg = Image.new('RGBA', (atlas.width + CELL_W, atlas.height), (23, 16, 21, 255))
        bg.alpha_composite(atlas)
        bg.alpha_composite(frames['sit'], (atlas.width, 0))
        bg.resize((bg.width * 4, bg.height * 4), Image.NEAREST).save(out)
        print('preview →', out)
        sys.exit()
    for d in ('mahi', 'cat'):
        os.makedirs(os.path.join(OUT, d), exist_ok=True)
    atlas.save(os.path.join(OUT, 'mahi-atlas.png'), optimize=True)
    stills = {}
    for v in VIEWS:
        art[v].crop(art[v].getbbox()).save(os.path.join(OUT, 'mahi', v + '.png'), optimize=True)
    stills['front'] = {'w': art['front'].getbbox()[2] - art['front'].getbbox()[0], 'h': art['front'].getbbox()[3] - art['front'].getbbox()[1]}
    box = frames['sit'].getbbox()
    frames['sit'].crop(box).save(os.path.join(OUT, 'mahi', 'sit.png'), optimize=True)
    stills['sit'] = {'w': box[2] - box[0], 'h': box[3] - box[1], 'hip': [sit_hip[0] - box[0], sit_hip[1] - box[1]]}
    # The cat at Mahi's pixel density (both sheets show their figures at a similar scale).
    cats = pixelize([os.path.join(SRC, 'cat', p + '.png') for p in CAT_POSES], MAHI_SCALE, 24)
    for p, im in zip(CAT_POSES, cats):
        im.crop(im.getbbox()).save(os.path.join(OUT, 'cat', p + '.png'), optimize=True)
    cat = cats[0].crop(cats[0].getbbox())
    head_top = min(y for y in range(CELL_H) for x in range(CELL_W) if frames['frontIdle'].getpixel((x, y))[3])
    meta = {'cellW': CELL_W, 'cellH': CELL_H, 'feetRow': FEET_ROW, 'cols': cols, 'rows': rows, 'frontHeadTopRow': head_top,
            'frames': cells, 'cat': {'w': cat.width, 'h': cat.height}, 'stills': stills}
    with open(os.path.join(ROOT, 'src/scene/characters/pixel/mahiAtlas.json'), 'w') as fh:
        json.dump(meta, fh, indent=2)
        fh.write('\n')
    print('atlas', atlas.size, 'cat sleep', cat.size, 'head top', head_top, 'stills', stills)
