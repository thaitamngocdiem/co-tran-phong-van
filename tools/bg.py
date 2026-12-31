"""Ảnh AI -> lớp nền 360px: thu nhỏ đúng lưới pixel, ép bảng màu, nối mép liền mạch, cắt công trình.
Dùng: python3 -I tools/bg.py <thư mục ảnh gốc>"""
import sys, os, json
import numpy as np
from PIL import Image, ImageEnhance
SRC = sys.argv[1]; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'assets/bg')
META = {}

def quant(im, n):
    return im.convert('RGB').quantize(n, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')

def far(name, h=400, colors=64, blend=90, bright=1.0, contrast=1.0, crop=None):
    im = Image.open(f'{SRC}/{name}.png').convert('RGB')
    if crop: im = im.crop(crop)
    im = im.resize((round(im.width * h / im.height), h), Image.Resampling.BOX)
    im = ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(bright)).enhance(contrast)
    a = np.asarray(im).astype(np.float32); w = a.shape[1]; t = np.linspace(0, 1, blend)[None, :, None]; t = t * t * (3 - 2 * t)
    out = a[:, :w - blend].copy(); out[:, :blend] = a[:, w - blend:] * (1 - t) + a[:, :blend] * t
    im = quant(Image.fromarray(out.clip(0, 255).astype(np.uint8)), colors)
    im.quantize(colors).save(f'{OUT}/{name}.png', optimize=True); META[name] = {'w': im.width, 'h': im.height}; print(name, im.size)

def solid(p, keep=.03):
    """bỏ các mẩu rời (cành cây, ngói của công trình bên cạnh dính vào khi cắt)"""
    m = p[..., 3] > 0; h, w = m.shape; lab = np.zeros((h, w), int); sizes = [0]; n = 0
    for sy, sx in zip(*np.where(m)):
        if lab[sy, sx]: continue
        n += 1; st = [(sy, sx)]; lab[sy, sx] = n; c = 0
        while st:
            y, x = st.pop(); c += 1
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    Y, X = y + dy, x + dx
                    if 0 <= Y < h and 0 <= X < w and m[Y, X] and not lab[Y, X]: lab[Y, X] = n; st.append((Y, X))
        sizes.append(c)
    big = max(sizes); q = p.copy(); q[np.isin(lab, [i for i, c in enumerate(sizes) if c < big * keep])] = 0; return q

def mid(name, cuts, scale=0.5, colors=72, fog=None, fogk=0.1, trim={}):
    im = Image.open(f'{SRC}/{name}.png').convert('RGBA'); a = np.asarray(im).astype(np.float32)
    r, g, b, al = [a[..., i] for i in range(4)]
    pink = (r > g * 1.35) & (b > g * 1.25) & (r > 110) & (al > 0)          # vệt hồng còn sót
    for i, v in enumerate((70, 58, 48)): a[..., i][pink] = v
    pm = a.copy(); pm[..., :3] *= al[..., None] / 255
    sz = (round(im.width * scale), round(im.height * scale))
    ch = [np.asarray(Image.fromarray(pm[..., i]).resize(sz, Image.Resampling.BOX)) for i in range(4)]
    A = ch[3]; m = A > 118; rgb = np.stack(ch[:3], -1) / np.maximum(A, 1)[..., None] * 255
    if fog is not None: rgb = rgb * (1 - fogk) + np.array(fog) * fogk
    rgb = np.asarray(quant(Image.fromarray(rgb.clip(0, 255).astype(np.uint8)), colors)).copy()
    # viền tối 1px bên trong mép để tách khỏi nền
    e = np.zeros_like(m); e[1:] |= ~m[:-1]; e[:-1] |= ~m[1:]; e[:, 1:] |= ~m[:, :-1]; e[:, :-1] |= ~m[:, 1:]
    rgb[e & m] = (rgb[e & m] * .45).astype(np.uint8)
    # mép ảnh cắt thẳng -> tường đổ lởm chởm
    H0 = m.shape[0]; rg = np.random.default_rng(3); bot = np.where(m.any(1))[0].max()
    for side in (0, 1):
        if m[:, 0 if side == 0 else -1].sum() < 40: continue
        hgt = 0
        for i in range(74):
            if i % 7 == 0: hgt = int(12 + (i / 74) ** 1.5 * 190 + rg.integers(-9, 10))
            c = i if side == 0 else m.shape[1] - 1 - i; cut = max(0, bot - hgt); m[:cut, c] = False
            if cut < H0 - 2: rgb[cut:cut + 2, c] = (24, 13, 9)
    full = np.dstack([rgb, np.where(m, 255, 0).astype(np.uint8)]); full[~m] = 0
    base = np.where(m.any(1))[0].max() + 1
    items, x = {}, 0; H = 0; parts = []
    for k, (x0, x1) in cuts.items():
        p = full[:base, x0:x1].copy()
        for xa, xb, ya, yb in trim.get(k, []): p[ya:yb, xa:xb] = 0
        p = solid(p); ys = np.where(p[..., 3].any(1))[0]; xs = np.where(p[..., 3].any(0))[0]; p = p[ys.min():, xs.min():xs.max() + 1]; parts.append((k, p)); H = max(H, p.shape[0])
    W = sum(p.shape[1] + 2 for _, p in parts); at = np.zeros((H, W, 4), np.uint8)
    for k, p in parts: at[H - p.shape[0]:, x:x + p.shape[1]] = p; items[k] = [x, H - p.shape[0], p.shape[1], p.shape[0]]; x += p.shape[1] + 2
    Image.fromarray(at).save(f'{OUT}/{name}.png', optimize=True); META[name] = items; print(name, at.shape, list(items))

far('town_far'); far('cave_far', bright=1.5, contrast=.92); far('oasis_far', bright=.94)
mid('town_mid', {'nha': (0, 264), 'cong': (250, 490), 'thap': (488, 582), 'cay': (580, 768)}, fog=(141, 129, 120), fogk=.17)
mid('cave_mid', {'phat': (22, 233), 'lo': (4, 48), 'tranh': (266, 402), 'tru': (426, 488), 'gian': (486, 768)}, fog=(92, 75, 67), fogk=.12)
mid('oasis_mid', {'baothap': (3, 114), 'nhadat': (117, 289), 'cay': (291, 349), 'gieng': (354, 428), 'quan': (476, 768)}, fog=(206, 188, 152), fogk=.16, trim={'quan': [(0, 17, 0, 239), (0, 15, 262, 324), (0, 5, 239, 262)]})
for f in ('hall_far',):
    if os.path.exists(f'{SRC}/{f}.png'): far(f, h=336, crop=(0, 0, 1920, 944), bright=1.35, blend=60)
p = f'{OUT}/bg.json'; old = json.load(open(p)) if os.path.exists(p) else {}; old.update(META); json.dump(old, open(p, 'w'), separators=(',', ':'))
