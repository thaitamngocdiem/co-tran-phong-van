"""Sinh chất liệu mặt đất, sàn gỗ, vật trang trí nhỏ (pixel gốc, không dùng ảnh ngoài).
Dùng: python3 -I tools/tiles.py"""
import os, json
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'assets/tiles')
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47

def noise(w, h, cx, cy, rng):
    g = rng.random((cy, cx)); y = np.arange(h) / h * cy; x = np.arange(w) / w * cx
    yi, xi = y.astype(int), x.astype(int); fy, fx = y - yi, x - xi; fy = (fy * fy * (3 - 2 * fy))[:, None]; fx = (fx * fx * (3 - 2 * fx))[None]
    a = g[np.ix_(yi % cy, xi % cx)]; b = g[np.ix_(yi % cy, (xi + 1) % cx)]; c = g[np.ix_((yi + 1) % cy, xi % cx)]; d = g[np.ix_((yi + 1) % cy, (xi + 1) % cx)]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy

def fbm(w, h, cx, cy, rng, o=4):
    s = 0; a = .5; t = 0
    for i in range(o): s = s + a * noise(w, h, cx * 2 ** i, cy * 2 ** i, rng); t += a; a *= .5
    return s / t

def ramp(v, cols, dither=.6):
    """giá trị 0..1 -> bảng màu bậc thang có dither"""
    n = len(cols); h, w = v.shape; b = np.tile(BAY, (h // 4 + 1, w // 4 + 1))[:h, :w]
    i = np.clip(np.round(v * (n - 1) + b * dither), 0, n - 1).astype(int); return np.array(cols, np.uint8)[i]
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))

def rock(w, h, rng, cells=26, ax=1.0, ay=1.9, crack=2.6):
    """đá nứt: Voronoi lệch trục, mỗi tảng nghiêng một hướng"""
    n = cells; px = rng.random(n) * w; py = rng.random(n) * h; tilt = rng.normal(0, 1, (n, 2)); tone = rng.random(n)
    X, Y = np.meshgrid(np.arange(w), np.arange(h)); wx = (fbm(w, h, 8, 4, rng) - .5) * 34; wy = (fbm(w, h, 8, 4, rng) - .5) * 26
    D = np.full((2, h, w), 1e9); I = np.zeros((h, w), int); DX = np.zeros((h, w)); DY = np.zeros((h, w))
    for k in range(n):
        dx = (X + wx - px[k] + w / 2) % w - w / 2; dy = (Y + wy - py[k] + h / 2) % h - h / 2; d = np.hypot(dx * ax, dy * ay)
        m = d < D[0]; D[1] = np.where(m, D[0], np.minimum(D[1], d)); D[0] = np.where(m, d, D[0]); I[m] = k; DX[m] = dx[m]; DY[m] = dy[m]
    edge = D[1] - D[0]; hgt = (DX * tilt[I, 0] + DY * tilt[I, 1] * 1.3) * .10 + (fbm(w, h, 16, 8, rng, 5) - .5) * 15 + (fbm(w, h, 4, 24, rng, 3) - .5) * 7 + np.minimum(edge, 11) * .85
    gx = np.roll(hgt, -1, 1) - np.roll(hgt, 1, 1); gy = np.roll(hgt, -1, 0) - np.roll(hgt, 1, 0)
    nz = 1 / np.sqrt(gx ** 2 * .22 + gy ** 2 * .22 + 1); L = (gx * .47 * .55 + gy * .47 * -.62 * -1 * -1 + .62) * nz
    L = L + (tone[I] - .5) * .16; L[edge < crack] = -.4; L[(edge < crack + 1.6) & (edge >= crack)] -= .18
    return np.clip(L, 0, 1), edge

SETS = {
    'town':  dict(body=['#0e0706', '#1d1210', '#2e2220', '#40322d', '#54433b', '#6a564b', '#80695a', '#977d6a'], top=['#1a0f0c', '#3a2a22', '#5c4a3c', '#7d6750', '#9a8265', '#b59c79', '#cbb48f'], grass=['#5a4a30', '#8a7446', '#b09a62']),
    'cave':  dict(body=['#0a0504', '#170d0b', '#251814', '#35241e', '#472f27', '#5b3d31', '#70503f', '#86634d'], top=['#120907', '#2c1d18', '#46322a', '#62483b', '#7c5d4b', '#97755d', '#ae8a6e'], grass=['#3a3a2a', '#5a5a3c', '#7a784e']),
    'oasis': dict(body=['#140b06', '#2a1b11', '#40301f', '#59432c', '#735839', '#8d6f49', '#a6865b', '#bd9d70'], top=['#22140b', '#4a3520', '#755a36', '#9c7d4e', '#bd9c66', '#d6b980', '#e8d19c'], grass=['#46502c', '#6a7440', '#94995a']),
    'balang': dict(body=['#15100a', '#2a2014', '#40321f', '#5a472c', '#745d3a', '#8e744a', '#a88c5c', '#c0a672'], top=['#16220e', '#2c4419', '#476a26', '#638c34', '#82ab48', '#a5c864', '#c8e088'], grass=['#4a7a2a', '#74a63c', '#a8d05c']),
    'truongbach': dict(body=['#0b0f16', '#172029', '#26323e', '#384856', '#4e6070', '#677b8b', '#8499a8', '#a5b8c4'], top=['#4a6076', '#7e98b0', '#a9c0d4', '#c6d8e6', '#dce9f2', '#eef6fb', '#ffffff'], grass=['#6a6258', '#8a8478', '#b4b0a8']),
    'congthanh': dict(body=['#0a0908', '#171412', '#25201c', '#363029', '#494137', '#5e5446', '#756957', '#8c7f6a'], top=['#15110d', '#2c251d', '#443a2c', '#5e5040', '#786752', '#927f66', '#ab987c'], grass=['#4a4428', '#66603a', '#867c50']),
    'hall':  dict(body=['#080403', '#140a08', '#22120e', '#321c15', '#45281d', '#5a3626', '#704832', '#875b40'], top=['#160a07', '#33190f', '#552c1c', '#77432a', '#96603c', '#b57e52', '#cf9d6c'], grass=['#4a2a1a', '#6a4028', '#8a5a3a']),
}
META = {}
def save(a, name, colors=40): Image.fromarray(a, 'RGBA' if a.shape[2] == 4 else 'RGB').save(f'{OUT}/{name}.png', optimize=True)

for si, (name, S) in enumerate(SETS.items()):
    si = {'town': 0, 'cave': 1, 'oasis': 2, 'hall': 3}.get(name, 10 + si); rng = np.random.default_rng(71 + si); W, H = 512, 256
    L, edge = rock(W, H, rng); save(ramp(L * .92 + .03, [hx(c) for c in S['body']]), name + '_body')
    # lớp mặt: mép trên gồ ghề, mép dưới chảy xuống
    ch = 34; L2, e2 = rock(W, 64, np.random.default_rng(5 + si), cells=34, ax=.9, ay=2.3, crack=1.2); L2 = np.vstack([L2])[:ch]
    tn = fbm(W, 1, 64, 1, rng, 3)[0]; bn = fbm(W, 1, 22, 1, rng, 4)[0]
    y = np.arange(ch)[:, None]; topy = (tn * 5).round()[None]; boty = (13 + bn * 19).round()[None]
    if name == 'hall': topy = np.full((1, W), 2.); boty = np.full((1, W), 17.); L2 = np.full((ch, W), .62); L2[:, ::64] = .05; L2[:, 1::64] = .85; L2 += (fbm(W, ch, 64, 8, rng) - .5) * .25; L2[11:13] = .12
    a = (y >= topy) & (y < boty); d = y - topy; lit = L2 * .8 + .14 + np.where(d < 2, .30, np.where(d < 5, .12, 0)) - np.clip((d - 7) / 16, 0, .5); lit[(boty - y <= 2)] -= .3
    rgb = ramp(np.clip(lit, 0, 1), [hx(c) for c in S['top']]); rgb[(d == 0)] = hx(S['top'][0]); rgb[(boty - y == 1)] = hx(S['body'][0])
    save(np.dstack([rgb, (a * 255).astype(np.uint8)]), name + '_top')

# sàn gỗ: đầu trái, giữa (64px lặp), đầu phải; dưới sàn có cột chống
def wood(w, h, rng, cols, grain=1):
    g = noise(w, h, max(2, w // 26), h, rng) * .5 + noise(w, h, max(2, w // 7), h, rng) * .3 + noise(w, h, w, h, rng) * .2; return g
WC = [hx(c) for c in ['#0f0706', '#1f130f', '#33211a', '#4a3328', '#614538', '#7a5a48', '#94735b']]
rng = np.random.default_rng(9); bw, bh = 64, 20
def beam(seg):
    g = wood(bw, bh, rng, WC); v = .42 + (g - .5) * .55; v[0:2] = .86; v[2:4] += .16; v[9] = .04; v[10:12] += .1; v[bh - 3:] -= .22
    v[:, ::32] = .05; v[:, 1::32] += .14; v[0] = 0; v[bh - 1] = 0
    c = ramp(np.clip(v, 0, 1), WC)
    if seg: # đầu sàn bọc sắt có vân chéo
        x0 = 6 if seg < 0 else bw - 24
        for yy in range(2, 18):
            for xx in range(x0, x0 + 18): c[yy, xx] = hx('#c2b6a4') if (xx + yy) % 4 == 0 else hx('#5a4e44') if (xx + yy) % 4 == 1 else hx('#241a16')
        c[1:19, [x0, x0 + 17]] = hx('#0f0706'); c[[1, 18], x0:x0 + 18] = hx('#0f0706')
        c[:, 0 if seg < 0 else bw - 1] = hx('#0f0706')
    return np.dstack([c, np.full((bh, bw), 255, np.uint8)])
save(np.hstack([beam(-1), beam(0), beam(0), beam(1)]), 'plank')
pw, ph = 14, 128; g = noise(pw, ph, 4, 6, rng) * .5 + noise(pw, ph, 14, 12, rng) * .5; x = np.linspace(-1, 1, pw)[None]; v = .62 - np.abs(x + .35) * .42 + (g - .5) * .35; v[:, [0, -1]] = 0; save(np.dstack([ramp(np.clip(v, 0, 1), WC), np.full((ph, pw), 255, np.uint8)]), 'post')

# vật nhỏ: cỏ, đá, sọ, chum
items = {}; tiles = []
def put(n, a): tiles.append((n, a))
for name, S in SETS.items():
    if name == 'hall': continue
    for k in range(3):
        r = np.random.default_rng(100 + k); w, h = 34, 20; a = np.zeros((h, w, 4), np.uint8); C = [hx(c) for c in S['grass']]
        for i in range(17):
            x = r.uniform(5, w - 5); L = r.uniform(7, 18) * (1 - abs(x - w / 2) / w); bend = r.normal(0, .5) + (x - w / 2) * .03; c = C[r.integers(3)]
            for t in np.linspace(0, 1, 30):
                X = int(round(x + bend * t * t * 7)); Y = int(h - 1 - L * t)
                if 0 <= X < w and 0 <= Y < h: a[Y, X] = (*[int(q * (.6 + .5 * t)) if q * (.6 + .5 * t) < 255 else 255 for q in c], 255)
        put(f'co_{name}{k}', a)
def blob(w, h, cols, seed, cut=.55, squash=1):
    r = np.random.default_rng(seed); X, Y = np.meshgrid(np.linspace(-1, 1, w), np.linspace(-1, 1, h)); ang = np.arctan2(Y, X); R = 1 - .16 * np.sin(ang * 3 + seed) - .1 * np.sin(ang * 5 + seed * 2)
    d = np.hypot(X, Y * squash) / R; m = (d < .93) & (Y < cut); nz = np.sqrt(np.clip(1 - d ** 2, 0, 1)); v = np.clip(.18 + nz * .3 - X * .32 - Y * .42 + (noise(w, h, 6, 5, r) - .5) * .35, 0.02, 1); c = ramp(v, cols)
    a = np.dstack([c, (m * 255).astype(np.uint8)]); e = m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)); a[e, :3] = cols[0]; return a
for name in ('town', 'cave', 'oasis', 'balang', 'truongbach', 'congthanh'):
    C = [hx(c) for c in SETS[name]['top']]
    for k, (w, h) in enumerate([(26, 18), (40, 26), (18, 12)]): put(f'da_{name}{k}', blob(w, h, C, 3 + k * 5))
sk = np.array([list(r) for r in ['......KKKKKK........', '....KKwwwwwwKK......', '...KwWWWWWWWwwK.....', '..KwWWWWWWWWWwwK....', '..KWWWWWWWWWWWwK....', '.KwWWWWWWWWWWWwsK...', '.KWWWKKKWWWKKKWsK...', '.KWWKKKKWWKKKKWsK...', '.KwWKKKKWWKKKKwsK...', '..KwwKKwKKwKKwsK....', '..KKwwwwKKwwwwKK....', '....KwWwWwWwwK......', '....KwKwKwKwsK......', '....KKKKKKKKKK......']]); a = np.zeros((*sk.shape, 4), np.uint8)
for ch, c in dict(K='#1a0f0c', w='#b7a98e', W='#d8ccb2', s='#8a7a62').items(): a[sk == ch] = (*hx(c), 255)
put('so', a)
# Ba Lăng: bụi hoa; Trường Bạch: ụ tuyết, cành khô; Công Thành: cọc nhọn, mũi tên cắm
for k in range(3):
    r = np.random.default_rng(300 + k); w, h = 38, 20; a = tiles[[n for n, _ in tiles].index(f'co_balang{k}')][1].copy(); a = np.pad(a, ((0, 0), (2, 2), (0, 0)))
    for i in range(9): x, y = r.integers(5, w - 5), r.integers(3, 13); c = [(255, 190, 214), (255, 240, 170), (255, 255, 255), (244, 140, 176)][r.integers(4)]; a[y - 1:y + 2, x] = (*c, 255); a[y, x - 1:x + 2] = (*c, 255); a[y, x] = (240, 190, 70, 255)
    put(f'hoa{k}', a)
for k, (w, h) in enumerate([(44, 14), (30, 10)]): put(f'tuyet{k}', blob(w, h * 2, [hx(c) for c in ['#8ea6bc', '#b4c8d8', '#d0dfea', '#e6f0f6', '#f8fcff', '#ffffff']], 21 + k * 4, cut=0., squash=1.))
for k in range(2):
    r = np.random.default_rng(410 + k); w, h = 40, 30; a = np.zeros((h, w, 4), np.uint8)
    def go(x, y, an, L, d):
        for t in range(int(L)): X, Y = int(x + np.cos(an) * t), int(y - np.sin(an) * t); (0 <= X < w and 0 <= Y < h) and a.__setitem__((Y, X), (*hx('#4a3c34' if t % 3 else '#6a5a4e'), 255))
        if d: [go(x + np.cos(an) * L * q, y - np.sin(an) * L * q, an + s * r.uniform(.4, .9), L * .6, d - 1) for q, s in ((.5, 1), (.75, -1), (1, r.choice([-1, 1])))]
    go(w / 2, h - 1, 1.5 + r.normal(0, .1), 13, 2); put(f'canhkho{k}', a)
w, h = 46, 30; a = np.zeros((h, w, 4), np.uint8)
for i in range(4):
    x0 = 4 + i * 11
    for t in range(28): X, Y = int(x0 + t * .32), h - 1 - t; ww = 4 if t < 22 else max(1, (28 - t) // 2 + 1); a[max(0, Y), X:X + ww] = (*hx('#5a4230'), 255); a[max(0, Y), X] = (*hx('#8a6a4a'), 255); a[max(0, Y), min(w - 1, X + ww - 1)] = (*hx('#1c120c'), 255)
a[17:20, 2:44] = (*hx('#3e2c20'), 255); a[17, 2:44] = (*hx('#7a5c40'), 255); put('coc', a)
w, h = 16, 24; a = np.zeros((h, w, 4), np.uint8)
for t in range(22): X, Y = int(3 + t * .45), h - 1 - t; a[Y, X] = (*hx('#8a6a48'), 255)
for t in range(5): a[1 + t, 11 + t % 2:15] = (*hx('#b43a2c'), 255)
put('ten', a)
for n, c in (('chum', ['#170c08', '#3a2116', '#5e3825', '#844f33', '#a86a45', '#c98a5e']),):
    w, h = 24, 30; Y, X = np.mgrid[0:h, 0:w]; yn = Y / h; r = np.where(yn < .12, 6, np.where(yn < .2, 4.8, 5 + 6.4 * np.sin(np.clip((yn - .18) / .82, 0, 1) * 2.55 + .25))); d = (X - w / 2 + .5) / np.maximum(r, 1); m = np.abs(d) < 1; v = .72 - np.abs(d + .35) * .5 + (noise(w, h, 6, 8, rng) - .5) * .2; v[(Y == 10) | (Y == 13)] -= .2; a = np.dstack([ramp(np.clip(v, .05, 1), [hx(q) for q in c]), (m * 255).astype(np.uint8)]); a[m & (np.abs(d) > .86), :3] = hx(c[0]); put(n, a)
W = sum(a.shape[1] + 1 for _, a in tiles); H = max(a.shape[0] for _, a in tiles); at = np.zeros((H, W, 4), np.uint8); x = 0
for n, a in tiles: at[:a.shape[0], x:x + a.shape[1]] = a; items[n] = [x, 0, a.shape[1], a.shape[0]]; x += a.shape[1] + 1
save(at, 'deco'); json.dump(items, open(f'{OUT}/deco.json', 'w'), separators=(',', ':')); print('ok', at.shape)
