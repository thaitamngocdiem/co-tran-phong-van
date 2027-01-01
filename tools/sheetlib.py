"""Cắt sprite sheet nền trắng thành từng khung RGBA (độ phân giải gốc)."""
import os
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = os.path.join(ROOT, 'tools/sheets-goc')
# hàng: (y trên, y dưới, số khung); khung tách theo khoảng trống dọc
ROWS = {
    'thienvuong': [(0, 166, 8), (168, 316, 8), (318, 466, 8), (466, 612, 8), (612, 756, 8)],
    'duongmon': [(0, 133, 8), (133, 255, 8), (255, 381, 7), (381, 511, 10), (511, 638, 8), (638, 756, 8)],
    'ngami': [(0, 130, 8), (130, 252, 8), (252, 384, 8), (384, 505, 9), (505, 638, 8), (638, 756, 7)],
    'ride_thienvuong': [(40, 300, 8), (355, 575, 8)], 'ride_duongmon': [(40, 300, 8), (355, 575, 8)],
    # Nga Mi: hàng 1 là tám khung đi bộ cầm kiếm (ô thứ chín trống), hàng 2 đứng, hàng 3 phi
    'ride_ngami': [(0, 130, 9), (126, 276, 9), (382, 540, 9)],
    'vodang': [(0, 168, 8), (170, 316, 8), (316, 462, 8), (462, 614, 8), (614, 756, 8)], 'ride_vodang': [(40, 300, 8), (355, 575, 8)],
    'vodang_nu': [(0, 131, 8), (131, 254, 8), (254, 380, 8), (380, 506, 8), (506, 640, 9), (640, 756, 7)], 'ride_vodang_nu': [(80, 300, 8), (370, 570, 10)],
    'thienvuong_nu': [(0, 131, 8), (131, 256, 8), (256, 383, 8), (383, 508, 8), (508, 640, 9), (640, 756, 7)], 'ride_thienvuong_nu': [(60, 312, 8), (362, 575, 8)],
    'caibang': [(0, 172, 8), (172, 312, 8), (312, 460, 8), (460, 622, 8), (622, 756, 8)], 'ride_caibang': [(40, 300, 8), (355, 575, 8)],
}
def label(m, conn8=True):
    """thành phần liên thông (không cần scipy)"""
    h, w = m.shape; lab = np.zeros((h, w), np.int32); n = 0; sizes = [0]; nb = [(0, 1), (1, 0), (0, -1), (-1, 0)] + ([(1, 1), (1, -1), (-1, 1), (-1, -1)] if conn8 else [])
    for sy, sx in zip(*np.where(m)):
        if lab[sy, sx]: continue
        n += 1; st = [(sy, sx)]; lab[sy, sx] = n; c = 0
        while st:
            y, x = st.pop(); c += 1
            for dy, dx in nb:
                Y, X = y + dy, x + dx
                if 0 <= Y < h and 0 <= X < w and m[Y, X] and not lab[Y, X]: lab[Y, X] = n; st.append((Y, X))
        sizes.append(c)
    return lab, sizes
def matte(rgb):
    """nền trắng -> trong suốt: loang từ mép, rồi các lỗ trắng kín thật sự phẳng"""
    a = rgb.astype(np.int32); lo = a.min(2); sat = a.max(2) - lo; white = (lo >= 236) & (sat < 14)
    lab, sz = label(white, False); h, w = white.shape; bg = np.zeros((h, w), bool); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    for i in range(1, len(sz)):
        if i in edge: bg |= lab == i
        elif sz[i] >= 14:
            q = lab == i
            if lo[q].mean() > 249 and lo[q].std() < 5.5: bg |= q
    return ~bg
# hai khung dính nhau trong sheet: cắt thẳng ở cột này (hàng: [x...])
CAT = {'thienvuong_nu': {}, 'ride_thienvuong_nu': {2: [748]}}
def pieces(im, fg, name):
    """sheet có khung lấn cột nhau: tách theo khối liền thay vì theo cột"""
    out = []
    for r, (y0, y1, n) in enumerate(ROWS[name]):
        a = fg[y0:y1].copy()
        for x in CAT.get(name, {}).get(r + 1, []): a[:, x] = False
        lab, sz = label(a); big = sorted(sorted(range(1, len(sz)), key=lambda i: -sz[i])[:n], key=lambda i: np.where(lab == i)[1].mean()); cx = [np.where(lab == i)[1].mean() for i in big]; own = {i: [i] for i in big}
        for i in range(1, len(sz)):
            if i not in own and sz[i] > 5: own[big[int(np.argmin([abs(np.where(lab == i)[1].mean() - c) for c in cx]))]].append(i)
        for c, i in enumerate(big):
            m = np.isin(lab, own[i]); xs = np.where(lab == i)[1]; x0, x1 = max(0, xs.min() - 4), min(im.shape[1], xs.max() + 5); out.append(dict(r=r + 1, c=c + 1, x0=int(x0), y0=y0, rgb=im[y0:y1, x0:x1].copy(), a=m[:, x0:x1].copy()))
    return out
def frames(name):
    im = np.asarray(Image.open(f'{SRC}/{name}.png').convert('RGB')); out = []
    fg = matte(im)
    if name.endswith('_nu'): return pieces(im, fg, name)
    for r, (y0, y1, n) in enumerate(ROWS[name]):
        if name.startswith('ride_'): # khung sát nhau: cắt ở cột thưa nhất quanh ranh giới ô
            cs = fg[y0:y1].sum(0); P = im.shape[1] / n; cut = [0]
            for i in range(1, n): b = round(i * P); k = np.arange(b - 9, b + 10); cut.append(int(k[np.argmin(cs[k] * 10 + abs(k - b))]))
            cut.append(im.shape[1])
            for c in range(n): x0, x1 = cut[c], cut[c + 1]; out.append(dict(r=r + 1, c=c + 1, x0=x0, y0=y0, rgb=im[y0:y1, x0:x1].copy(), a=fg[y0:y1, x0:x1].copy()))
            continue
        col = fg[y0:y1].sum(0) > 0; runs = []; s = None
        for x, v in enumerate(list(col) + [False]):
            if v and s is None: s = x
            if not v and s is not None: runs.append([s, x]); s = None
        runs = [q for q in runs if fg[y0:y1, q[0]:q[1]].sum() > 3]
        while len(runs) > n: # gộp các mảnh gần nhau nhất
            i = min(range(len(runs) - 1), key=lambda i: runs[i + 1][0] - runs[i][1]); runs[i][1] = runs.pop(i + 1)[1]
        for c, (x0, x1) in enumerate(runs):
            x0 = max(0, x0 - 2); x1 = min(im.shape[1], x1 + 2); q = im[y0:y1, x0:x1]; out.append(dict(r=r + 1, c=c + 1, x0=x0, y0=y0, rgb=q.copy(), a=fg[y0:y1, x0:x1].copy()))
    return [unstar(name, f) for f in out]

def unstar(name, f):
    """gỡ dấu sao mờ (lớp trắng phủ đều): màu gốc = (màu - a*255) / (1 - a)"""
    k = (f['r'], f['c']); H, W = f['a'].shape; yy, xx = np.mgrid[0:H, 0:W]; rgb = f['rgb'].astype(np.float32); lum = rgb @ np.array([.3, .59, .11], np.float32)
    if name.startswith('ride_') and name != 'ride_ngami' and k == (2, 8):
        q = (np.abs(xx - 65.5) ** .66 + np.abs(yy - 165) ** .66) ** (1 / .66); m = (q < 25.5) & f['a']; a = .34
        if name == 'ride_duongmon': m &= lum > 84
    elif name == 'thienvuong' and k == (5, 8): m = f['a'] & (xx > 28) & (xx < 51) & (yy > 14) & (yy < 33) & (lum > 62) & (lum < 150) & (rgb.max(2) - rgb.min(2) < 26); a = .33
    else: return f
    rgb[m] = np.clip((rgb[m] - a * 255) / (1 - a), 14, 255); f['rgb'] = rgb.astype(np.uint8); return f

def hsv(rgb):
    a = rgb.astype(np.float32) / 255; mx = a.max(2); mn = a.min(2); d = np.maximum(mx - mn, 1e-6); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60; return h, (mx - mn) / np.maximum(mx, 1e-6), mx
def shaft_line(f, hue, smin, v0, v1, tol=1.8):
    """RANSAC trục cán: trả (gốc, hướng) với nhiều điểm màu cán nhất"""
    h, s, v = hsv(f['rgb']); m = f['a'] & (h > hue[0]) & (h < hue[1]) & (s > smin) & (v > v0) & (v < v1); P = np.argwhere(m)[:, ::-1].astype(float)
    if len(P) < 40: return None
    rng = np.random.default_rng(1); best = (0, None)
    for _ in range(900):
        a, b = P[rng.integers(len(P), size=2)]; d = b - a; L = np.hypot(*d)
        if L < 18: continue
        d /= L; q = P - a; e = abs(q[:, 0] * d[1] - q[:, 1] * d[0]) < tol; t = np.sort(q[e] @ d)
        n = len(np.unique(np.round(t))) # đếm độ dài phủ, không đếm mảng vải
        if n > best[0]: best = (n, e)
    Q = P[best[1]]; c = Q.mean(0); u = np.linalg.svd(Q - c, full_matrices=False)[2][0]; return c, (u if u[0] > 0 else -u), best[0]
