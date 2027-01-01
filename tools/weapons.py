"""Hình 5 bậc vũ khí, mũi chỉ lên trên, nền trong suốt.
Có ảnh Nano Banana trong tools/sheets-goc/vukhi_<phái>.png thì cắt từ đó; chưa có thì vẽ tạm bằng code."""
import os
import numpy as np
from PIL import Image, ImageDraw
from sheetlib import SRC, matte, label
S = 6  # siêu mẫu khi vẽ
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))

class Pen:
    def __init__(self, w, h): self.w, self.h = w, h; self.im = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)
    def poly(self, pts, c): self.d.polygon([(x * S, y * S) for x, y in pts], fill=(*hx(c), 255))
    def bar(self, x0, y0, x1, y1, cols):
        """thanh dọc có khối: sáng trái, tối phải"""
        n = len(cols); w = (x1 - x0) / n
        for i, c in enumerate(cols): self.d.rectangle([(x0 + i * w) * S, y0 * S, (x0 + (i + 1) * w) * S - 1, y1 * S - 1], fill=(*hx(c), 255))
    def moon(self, cx, cy, r, t, side, c, c2):
        """lưỡi liềm của họa kích"""
        im = Image.new('L', self.im.size, 0); d = ImageDraw.Draw(im); q = lambda x, y, R: [(x - R) * S, (y - R) * S, (x + R) * S, (y + R) * S]
        d.ellipse(q(cx, cy, r), fill=255); d.ellipse(q(cx - side * t, cy, r * .97), fill=0); self.im.paste(Image.new('RGBA', self.im.size, (*hx(c), 255)), (0, 0), im)
        im2 = Image.new('L', self.im.size, 0); d = ImageDraw.Draw(im2); d.ellipse(q(cx, cy, r), fill=255); d.ellipse(q(cx - side * t * .45, cy, r * .99), fill=0); self.im.paste(Image.new('RGBA', self.im.size, (*hx(c2), 255)), (0, 0), im2); self.d = ImageDraw.Draw(self.im)
    def done(self, line='#1a0f12'):
        a = np.asarray(self.im.resize((self.w, self.h), Image.Resampling.BOX)).astype(np.float32); m = a[..., 3] > 110; out = np.zeros((self.h, self.w, 4), np.uint8)
        rgb = a[..., :3]; out[m, :3] = np.clip(rgb[m] * 1.0, 0, 255); out[m, 3] = 255; e = np.zeros_like(m); e[1:] |= m[:-1]; e[:-1] |= m[1:]; e[:, 1:] |= m[:, :-1]; e[:, :-1] |= m[:, 1:]; e &= ~m; out[e] = (*hx(line), 255); return out

def kich(t):
    p = Pen(64, 170); cx = 32
    wood = {1: ['#a07a4e', '#7c5a38', '#5a3f26'], 2: ['#94603a', '#6f4428', '#4c2d1a'], 3: ['#8e3f38', '#6a2a28', '#451a1a'], 4: ['#54607c', '#39435e', '#252c42'], 5: ['#6fa8f0', '#3f74c8', '#274d90']}[t]
    met = {1: ('#8d8279', '#6a5f57', '#a89d92'), 2: ('#c49a5a', '#8f6a34', '#e6c68a'), 3: ('#c4ccd6', '#8b95a4', '#f2f6fa'), 4: ('#d6dce6', '#98a2b4', '#ffffff'), 5: ('#e2ecf8', '#a6b8d4', '#ffffff')}[t]; gold = {1: '#6a5f57', 2: '#8f6a34', 3: '#a9b2be', 4: '#d9a944', 5: '#f2bd48'}[t]
    p.bar(cx - 2.4, 40, cx + 2.4, 168, wood)
    if t == 1:
        for y in (70, 104, 138): p.bar(cx - 2.8, y, cx + 2.8, y + 3, ['#b8a888', '#8a7a5c'])
    if t >= 2: p.bar(cx - 3, 160, cx + 3, 169, [met[2] if t < 4 else '#ffe08a', gold, met[1] if t < 4 else '#9a6a1e'])
    if t >= 4:
        for y in (62, 120): p.bar(cx - 3.2, y, cx + 3.2, y + 6, ['#ffe08a', gold, '#9a6a1e'])
    if t >= 3: p.poly([(cx - 1, 52), (cx - 10, 62), (cx - 7, 76), (cx - 2, 62)], '#b3242e'); p.poly([(cx - 2, 54), (cx - 6, 62), (cx - 4, 70)], '#e04a48')
    R = {1: 7, 2: 9, 3: 11, 4: 12.5, 5: 13.5}[t]
    for s in ((1,) if t == 1 else (-1, 1)): p.moon(cx + s * R * .78, 32, R, R * .62, s, met[0], met[2])
    if t >= 2: p.bar(cx - 13 if t > 2 else cx - 9, 30.5, cx + 13 if t > 2 else cx + 9, 33.5, [gold])
    p.bar(cx - 3.6, 26, cx + 3.6, 46, [met[2] if t < 4 else '#ffe08a', gold, met[1] if t < 4 else '#9a6a1e'])
    w = {1: 3.6, 2: 4.4, 3: 5, 4: 5.6, 5: 6}[t]; top = {1: 10, 2: 6, 3: 4, 4: 3, 5: 2}[t]; p.poly([(cx, top), (cx - w, 20), (cx - 2.4, 27), (cx, 27)], met[2]); p.poly([(cx, top), (cx + w, 20), (cx + 2.4, 27), (cx, 27)], met[1]); p.poly([(cx, top + 3), (cx - 1.2, 25), (cx + 1.2, 25)], met[0])
    if t >= 4: p.poly([(cx, 33), (cx - 2.6, 36), (cx, 39), (cx + 2.6, 36)], '#4aa0f0' if t == 5 else '#c83a3a')
    return p.done()

def kiem(t):
    p = Pen(40, 86); cx = 20; bl = {1: ('#b98e5c', '#8a6238', '#d9b684'), 2: ('#98a0a8', '#6c747e', '#c4cad0'), 3: ('#c8d2de', '#8e9aac', '#ffffff'), 4: ('#a8dcf0', '#6aa8cc', '#eefcff'), 5: ('#7fe4ee', '#35a5bc', '#e6ffff')}[t]
    g = {1: ('#7a5634', '#5a3c22'), 2: ('#7c7468', '#58524a'), 3: ('#d4dae2', '#98a2b0'), 4: ('#dfe8f0', '#8fb0c8'), 5: ('#c4dce8', '#7aa6ba')}[t]; w = {1: 3, 2: 2.8, 3: 3, 4: 3.3, 5: 3.6}[t]
    p.poly([(cx, 1), (cx - w, 9), (cx - w, 57), (cx, 57)], bl[2]); p.poly([(cx, 1), (cx + w, 9), (cx + w, 57), (cx, 57)], bl[1]); p.poly([(cx - .9, 7), (cx + .9, 7), (cx + .9, 57), (cx - .9, 57)], bl[0])
    gw = {1: 5, 2: 6.4, 3: 8, 4: 9, 5: 9.6}[t]; p.poly([(cx - gw, 57), (cx - gw + 2, 61), (cx + gw - 2, 61), (cx + gw, 57), (cx + 3, 55.4), (cx - 3, 55.4)], g[0]); p.poly([(cx - gw + 2, 61), (cx + gw - 2, 61), (cx + gw - 1, 59), (cx - gw + 1, 59)], g[1])
    p.bar(cx - 1.9, 61, cx + 1.9, 72, {1: ['#8a6238', '#5a3c22'], 2: ['#6e4a30', '#4a2e1c'], 3: ['#3f5f9a', '#2a3f6c'], 4: ['#4a7aa8', '#2f5274'], 5: ['#3a8a8c', '#256062']}[t]); p.poly([(cx, 71), (cx - 3, 74), (cx, 77), (cx + 3, 74)], g[0])
    if t >= 3: c = {3: '#4a78c8', 4: '#4fb88c', 5: '#35c49a'}[t]; p.bar(cx - .8, 76, cx + .8, 79, ['#d8c48a']); p.poly([(cx - 1.8, 79), (cx + 1.8, 79), (cx + 2.6, 85), (cx - 2.6, 85)], c)
    return p.done()

def phitieu(t):
    p = Pen(22, 40); cx = 11; c = {1: ('#6e6a66', '#4a4644', '#918b84'), 2: ('#c09656', '#8a6430', '#e8c88c'), 3: ('#c2ccd6', '#8490a0', '#f6fafc'), 4: ('#b8d8c8', '#4a9a78', '#f0fff8'), 5: ('#86f0b4', '#1f9a62', '#e8fff2')}[t]; w = {1: 2.6, 2: 3.8, 3: 2.8, 4: 3.6, 5: 4.2}[t]
    p.poly([(cx, 1), (cx - w, 12), (cx - 1.6, 24), (cx, 24)], c[2]); p.poly([(cx, 1), (cx + w, 12), (cx + 1.6, 24), (cx, 24)], c[1]); p.poly([(cx, 6), (cx - 1, 22), (cx + 1, 22)], c[0]); p.bar(cx - 1.5, 24, cx + 1.5, 32, {1: ['#7a5a3a', '#553c24'], 2: ['#7a3a2a', '#522418'], 3: ['#3c4450', '#272d38'], 4: ['#2f6a54', '#1e4636'], 5: ['#d2b25a', '#927428']}[t]); p.poly([(cx, 31), (cx - 2.4, 34), (cx, 37), (cx + 2.4, 34)], c[1]); return p.done()

def no(t):
    """nỏ, mũi chỉ lên trên"""
    p = Pen(44, 62); cx = 22; wd = {1: ['#94704a', '#6e4e30', '#4c341e'], 2: ['#8c5a34', '#683f22', '#452814'], 3: ['#6e4634', '#4e3024', '#331e16'], 4: ['#3f6a58', '#2b4a3c', '#1c3228'], 5: ['#4a8a6c', '#2f6048', '#1e4030']}[t]; m = {1: ('#7c746c', '#57504a'), 2: ('#c69a58', '#8c6632'), 3: ('#c4ccd4', '#848e9c'), 4: ('#cfe4da', '#6aa088'), 5: ('#9af4c0', '#2aa46c')}[t]; W = {1: 13, 2: 15, 3: 16.5, 4: 17.5, 5: 19}[t]
    p.poly([(cx - W, 27), (cx - W + 2.5, 24), (cx - W * .5, 14.5), (cx, 11), (cx + W * .5, 14.5), (cx + W - 2.5, 24), (cx + W, 27), (cx + W * .45, 18.5), (cx, 15.4), (cx - W * .45, 18.5)], m[0]); p.poly([(cx, 15.4), (cx + W * .45, 18.5), (cx + W, 27), (cx + W * .5, 17), (cx, 13.6)], m[1]); p.poly([(cx - W + 1, 26.4), (cx, 31), (cx + W - 1, 26.4), (cx, 32)], '#e8e0cc')
    p.bar(cx - 3, 12, cx + 3, 48, wd); p.poly([(cx - 3, 46), (cx + 3, 46), (cx + 5, 60), (cx - 2, 60)], wd[1]); p.poly([(cx, 1), (cx - 3, 8), (cx - 1, 12), (cx + 1, 12), (cx + 3, 8)], m[0]); p.bar(cx - .8, 10, cx + .8, 30, [m[0]])
    if t >= 4: p.bar(cx - 3.4, 20, cx + 3.4, 24, ['#f0cc6a', '#b98a30']); p.poly([(cx, 36), (cx - 2.4, 39), (cx, 42), (cx + 2.4, 39)], '#5ff0a0' if t == 5 else '#3fae7a')
    return p.done()

def _unglow(rgb, fg, bolt=False, solid=True):
    """quầng sáng vẽ trên nền trắng: loang từ nền qua vùng sáng tới khi gặp nét viền tối, trong vùng đó đổi độ trắng thành độ trong"""
    lo = rgb.min(2).astype(int); lum = rgb @ np.array([.3, .59, .11]); light = (lum > 128) | ~fg; lab, _ = label(light, False); ids = set(np.unique(lab[~fg])) - {0}; G = np.isin(lab, list(ids)) & fg
    a = np.where(fg, 255., 0.); q = np.clip((250 - lo) / 120, 0, 1); strong = G & (q > .62); core = strong.copy()
    for _ in range(3): c = core.copy(); c[1:] |= core[:-1]; c[:-1] |= core[1:]; c[:, 1:] |= core[:, :-1]; c[:, :-1] |= core[:, 1:]; core = c
    a[G] = np.where(strong[G], 255, np.where(core[G] & (lo[G] > 225) & bolt, 255, q[G] * 150)) # lõi trắng của tia sét nằm sát viền đậm thì giữ
    if not solid: return np.dstack([out_(rgb, a, G, strong, q), a]).astype(np.uint8)
    hl, hz = label(a < 200, False); edge = set(np.unique(np.concatenate([hl[0], hl[-1], hl[:, 0], hl[:, -1]])))
    for i in range(1, len(hz)): # lỗ kín trong lưỡi sáng: trả lại màu gốc
        if i not in edge and hz[i] < 900: m = (hl == i) & fg; a[m] = 255; G[m] = False
    return np.dstack([out_(rgb, a, G, strong, q), a]).astype(np.uint8)
def out_(rgb, a, G, strong, q): out = rgb.astype(np.float32).copy(); k = np.maximum(q, .35)[..., None]; d = np.clip((out - (1 - k) * 255) / k, 0, 255); out[G & strong] = d[G & strong]; return out

def _cut(path, rows, bolt=False, blade=False):
    """cắt ảnh Nano Banana: mỗi hàng 5 vật xếp đều; hàng tách ở dòng trống nhất gần giữa (tua dài có thể quá nửa ảnh)"""
    im = np.asarray(Image.open(path).convert('RGB')); fg = matte(im); H = im.shape[0]; cs = fg.sum(1); cut = [0]
    for r in range(1, rows): m = H * r // rows; k = np.arange(m - 20, min(H, m + H // 4)); cut.append(int(k[np.argmin(cs[k] + abs(k - m) * .001)]))
    cut.append(H); out = []
    for r in range(rows):
        y0, y1 = cut[r], cut[r + 1]; band = fg[y0:y1]; col = band.sum(0) > 1; runs = []; s = None
        for x, v in enumerate(list(col) + [False]):
            if v and s is None: s = x
            if not v and s is not None: runs.append([s, x]); s = None
        runs = [q for q in runs if band[:, q[0]:q[1]].sum() > 30]
        while len(runs) > 5: i = min(range(len(runs) - 1), key=lambda i: runs[i + 1][0] - runs[i][1]); runs[i][1] = runs.pop(i + 1)[1]
        assert len(runs) == 5, f'{path}: hàng {r + 1} tìm thấy {len(runs)} vật, cần 5'
        for x0, x1 in runs:
            q = np.dstack([im[y0:y1, x0:x1], band[:, x0:x1] * np.uint8(255)]) if x1 <= runs[3][1] else _unglow(im[y0:y1, x0:x1], band[:, x0:x1], bolt, bolt or blade)
            if x1 > runs[3][1] and blade: # lưỡi kiếm sáng không có viền tối: lấp kín giữa hai mép
                m = q[..., 3] > 200
                for y in range(int(.02 * len(m)), int(.52 * len(m))):
                    z = np.where(m[y])[0]
                    if len(z) > 3: z0, z1 = z[0], z[-1]; q[y, z0:z1 + 1, :3] = im[y0 + y, x0 + z0:x0 + z1 + 1]; q[y, z0:z1 + 1, 3] = 255
            ys = np.where((q[..., 3] > 200).sum(1) > 1)[0]; xs = np.where((q[..., 3] > 200).sum(0) > 1)[0]; out.append(q[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1])
    return out

def _fit(q, w, h): # thu nhỏ có nhân alpha trước để mép không bị ám trắng
    a = np.asarray(q, np.float32).copy(); a[..., :3] *= a[..., 3:] / 255; r = np.stack([np.asarray(Image.fromarray(a[..., i]).resize((max(1, w), max(1, h)), Image.Resampling.BOX)) for i in range(4)], -1); r[..., :3] = r[..., :3] / np.maximum(r[..., 3:], 1) * 255; return np.clip(r, 0, 255).astype(np.uint8)
def _centre(q):
    """trục thẳng đứng của vật (thân, không tính tua và quầng) về giữa ảnh"""
    m = q[..., 3] > 200; w = m.sum(1); H = len(w); rows = [y for y in range(int(H * .05), int(H * .95)) if w[y]]; dark = (q[..., :3].max(2) < 120) | m; cx = np.median([np.where(m[y])[0].mean() for y in rows if w[y] <= np.percentile(w[w > 0], 45)]); W = q.shape[1]; d = int(round(2 * cx - W)); pad = ((0, 0), (0, d) if d > 0 else (-d, 0), (0, 0)); return np.pad(q, pad)
def _scaled(L, unit, px): k = px / unit; return [_fit(q, round(q.shape[1] * k), round(q.shape[0] * k)) for q in map(_centre, L)]
def _guard(q): # chắn tay: hàng rộng nhất ở khoảng 50-85% chiều dài lưỡi
    w = (q[..., 3] > 200).sum(1); a, b = int(360), int(min(len(w), 430)); return a + int(np.argmax(w[a:b]))

def tiers(sect):
    """-> chinh: [5 ảnh] (kích / nỏ / kiếm / bổng), phu: [5 dao] hoặc None, moc: [(hàng neo, chiều dài neo tới mũi)] cho chinh, moc2 cho phu.
    Năm bậc trong một ảnh vẽ cùng tỉ lệ nên thu nhỏ chung một hệ số: tua dài không làm lưỡi lùn đi."""
    f = f'{SRC}/vukhi_{sect}.png'
    if os.path.exists(f):
        c = _cut(f, 2 if sect == 'duongmon' else 1, sect == 'thienvuong', sect in ('ngami', 'vodang'))
        if sect == 'duongmon':
            ring = c[0].shape[0]; phu = _scaled(c[:5], ring, 40); no_ = [np.rot90(q) for q in c[5:]]; ch = [_fit(q, round(q.shape[1] * 62 / q.shape[0]), 62) for q in no_]; return {'phu': phu, 'chinh': ch, 'moc': [(62, 62)] * 5, 'moc2': [(40, 40)] * 5, 'goc': 'ảnh'}
        if sect == 'vodang': # bậc 5: cắt quầng sáng ngoài bề rộng lưỡi, nếu không mép kiếm bị lởm chởm khi thu nhỏ
            q = _centre(c[4]); m = np.abs(np.arange(q.shape[1]) - q.shape[1] / 2 + .5) > 21; top = int(_guard(q) * .84); q[:top, m] = 0; c[4] = q
        if sect in ('ngami', 'vodang'): g = [_guard(q) for q in c]; k = 57 / g[0]; return {'chinh': _scaled(c, g[0], 57), 'phu': None, 'moc': [(round(x * k) + 1, round(x * k)) for x in g], 'goc': 'ảnh'}
        H = 170; ch = [(lambda q: _fit(q, round(q.shape[1] * H / q.shape[0]), H))(_centre(q)) for q in c]; return {'chinh': ch, 'phu': None, 'moc': [(H, H)] * 5, 'goc': 'ảnh'}
    R = range(1, 6)
    return {'thienvuong': lambda: {'chinh': [kich(t) for t in R], 'phu': None, 'moc': [(170, 170)] * 5}, 'ngami': lambda: {'chinh': [kiem(t) for t in R], 'phu': None, 'moc': [(58, 57)] * 5}, 'duongmon': lambda: {'chinh': [no(t) for t in R], 'phu': [phitieu(t) for t in R], 'moc': [(62, 62)] * 5, 'moc2': [(40, 40)] * 5}}[sect]()

if __name__ == '__main__':
    o = Image.new('RGB', (1500, 560), (118, 104, 94)); x = 10
    for s in ('thienvuong', 'duongmon', 'ngami'):
        T = tiers(s)
        for k in ('chinh', 'phu'):
            for q in T[k] or []:
                im = Image.fromarray(q); im = im.resize((im.width * 3, im.height * 3), 0)
                if x + im.width > 1500: break
                o.paste(im, (x, 10 if k == 'chinh' else 330), im); x += im.width - (70 if s == 'thienvuong' else 20)
    o.save(f'{SRC}/../../.shots/vk.png')
