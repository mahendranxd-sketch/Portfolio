"""
MAHIVERSEE character sprite pipeline.

Cuts every pose out of the approved, flattened model sheets (docs/reference/*-model-sheet-v2.png)
into transparent PNGs under public/characters/, and writes their sizes to
src/components/experimental/characters/sprites.json.

  python3 scripts/characters/extract.py          # from the repo root; needs Pillow only

How a pose is cut (nothing is redrawn — every opaque pixel is the sheet's own):
  1. flood-fill the paper from the crop border;
  2. remove the soft ground shadow (low-saturation greys connected to the paper near the feet);
  3. remove paper trapped between curls / between the legs, only inside configured height bands;
  4. keep the main figure, drop specks and (optionally) a region such as the baked-in "zzZ";
  5. matte a 3px edge band: alpha from colour distance to the paper, colour un-mixed, so the
     sprites sit cleanly on dark backgrounds.
"""
import sys, json
from collections import deque
from PIL import Image

def dist(a, b): return abs(a[0]-b[0]) + abs(a[1]-b[1]) + abs(a[2]-b[2])

def cut(im, box, thresh=42, band=3, shadow=0.16, pockets=(), drop=None):
    crop = im.crop(box).convert('RGB'); W, H = crop.size; px = crop.load()
    bg = [0, 0, 0]; n = 0
    for x in range(W):
        for y in (0, H - 1):
            p = px[x, y]; bg = [bg[i] + p[i] for i in range(3)]; n += 1
    bg = tuple(v // n for v in bg)
    # Flood fill paper from every border pixel (paper colour drifts across the sheet, so compare to the neighbour too).
    out = [[False] * H for _ in range(W)]
    q = deque()
    for x in range(W):
        for y in (0, H - 1): q.append((x, y)); out[x][y] = True
    for y in range(H):
        for x in (0, W - 1): q.append((x, y)); out[x][y] = True
    while q:
        x, y = q.popleft(); p = px[x, y]
        for nx, ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if 0 <= nx < W and 0 <= ny < H and not out[nx][ny]:
                c = px[nx, ny]
                if dist(c, bg) < thresh or dist(c, p) < 10 and dist(c, bg) < thresh * 2:
                    out[nx][ny] = True; q.append((nx, ny))
    # Ground shadow: soft, low-saturation greys connected to the paper near the bottom.
    lum = lambda c: (c[0] + c[1] + c[2]) / 3
    sat = lambda c: max(c) - min(c)
    def shadowy(c): return sat(c) < 46 and 75 < lum(c) < 250 and dist(c, bg) < 360
    q = deque((x, y) for x in range(W) for y in range(int(H * (1 - shadow)), H) if out[x][y])
    while q:
        x, y = q.popleft()
        for nx, ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if 0 <= nx < W and int(H * (1 - shadow)) <= ny < H and not out[nx][ny] and shadowy(px[nx, ny]):
                out[nx][ny] = True; q.append((nx, ny))
    # Paper trapped between hair curls / between the legs — only inside the given height bands,
    # so eye whites, the T-shirt and the sneakers are never touched.
    for y0, y1 in pockets:
        for x in range(W):
            for y in range(int(H * y0), int(H * y1)):
                if not out[x][y] and dist(px[x, y], bg) < 40: out[x][y] = True
    # Keep the largest solid component (drops stray specks, labels, Z's when asked).
    solid = [[not out[x][y] for y in range(H)] for x in range(W)]
    comp = [[-1] * H for _ in range(W)]; sizes = []
    for sx in range(W):
        for sy in range(H):
            if solid[sx][sy] and comp[sx][sy] < 0:
                cid = len(sizes); cnt = 0; dq = deque([(sx, sy)]); comp[sx][sy] = cid
                while dq:
                    x, y = dq.popleft(); cnt += 1
                    for nx in (x-1, x, x+1):
                        for ny in (y-1, y, y+1):
                            if 0 <= nx < W and 0 <= ny < H and solid[nx][ny] and comp[nx][ny] < 0:
                                comp[nx][ny] = cid; dq.append((nx, ny))
                sizes.append(cnt)
    big = max(range(len(sizes)), key=lambda i: sizes[i])
    # Component boxes, to drop specks and (optionally) everything inside a region, e.g. baked-in Z's.
    boxes = [[W, H, 0, 0] for _ in sizes]
    for x in range(W):
        for y in range(H):
            c = comp[x][y]
            if c >= 0:
                b = boxes[c]; b[0] = min(b[0], x); b[1] = min(b[1], y); b[2] = max(b[2], x); b[3] = max(b[3], y)
    def keep(c):
        if c == big: return True
        if sizes[c] < 12: return False
        if drop:
            b = boxes[c]
            if b[0] >= drop[0] * W and b[1] >= drop[1] * H and b[2] <= drop[2] * W and b[3] <= drop[3] * H: return False
        return True
    kept = [keep(c) for c in range(len(sizes))]
    res = Image.new('RGBA', (W, H)); rp = res.load()
    for x in range(W):
        for y in range(H):
            if solid[x][y] and kept[comp[x][y]]:
                rp[x, y] = px[x, y] + (255,)
    # Edge band matting.
    edge = set()
    for x in range(W):
        for y in range(H):
            if rp[x, y][3] and any(0 <= x+dx < W and 0 <= y+dy < H and rp[x+dx, y+dy][3] == 0 for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))):
                edge.add((x, y))
    for _ in range(band - 1):
        nxt = set(edge)
        for x, y in edge:
            for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                if 0 <= x+dx < W and 0 <= y+dy < H and rp[x+dx, y+dy][3]: nxt.add((x+dx, y+dy))
        edge = nxt
    for x, y in edge:
        p = rp[x, y]; a = min(1.0, dist(p, bg) / 190.0)
        if a < 0.06: rp[x, y] = (0, 0, 0, 0); continue
        c = tuple(max(0, min(255, round((p[i] - (1 - a) * bg[i]) / a))) for i in range(3))
        rp[x, y] = c + (round(a * 255),)
    bb = res.getbbox()
    return res.crop(bb), bb

if __name__ == '__main__':
    import os
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    cfg = json.load(open(os.path.join(root, 'scripts/characters/sheets.json')))
    sizes = {}
    for sheet in cfg:
        im = Image.open(os.path.join(root, sheet['src']))
        for f in sheet['figures']:
            img, _ = cut(im, tuple(f['box']), f.get('thresh', 42), shadow=f.get('shadow', 0.16), pockets=f.get('pockets', []), drop=f.get('drop'))
            out = os.path.join(root, 'public/characters', sheet['character'], f['name'] + '.png')
            img.save(out, optimize=True)
            sizes.setdefault(sheet['character'], {})[f['name']] = {'w': img.width, 'h': img.height}
            print(f"{sheet['character']}/{f['name']}.png", img.size)
    with open(os.path.join(root, 'src/components/experimental/characters/sprites.json'), 'w') as fh:
        json.dump(sizes, fh, indent=2)
        fh.write('\n')
