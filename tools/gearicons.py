#!/usr/bin/env python3
"""Biểu tượng trang bị: assets/sprites/vukhi.webp (4 phái x 5 bậc), phitieu.png, trangbi.webp (áo x 5 bậc: chung, Cái Bang, Võ Đang). Mũ, giày, ngọc, áo choàng: tools/ngoaitrang.mjs. Chạy: python3 tools/gearicons.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from weapons import *
from sheetlib import SRC, matte, label
SECTS = ('thienvuong', 'duongmon', 'ngami', 'caibang', 'vodang') # cùng thứ tự với DATA.sects
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/sprites/'); B = 96; K = B / 40 # ô 96 điểm cho màn hình nét cao
def solid(q): a = np.asarray(q).copy(); a[..., 3] = np.where(a[..., 3] > 100, 255, 0); return Image.fromarray(a)
def weapons():
    o = Image.new('RGBA', (B * 5, B * len(SECTS))); ph = Image.new('RGBA', (26 * 5, 26))
    for r, s in enumerate(SECTS):
        T = tiers(s)
        for t in range(5):
            q = Image.fromarray(T['chinh'][t])
            if s in ('thienvuong', 'caibang'): q = q.crop((0, 0, q.width, 84 * q.height // 170))
            q = q.rotate(-45, expand=True, resample=Image.Resampling.BICUBIC); q = q.crop(q.getbbox()); k = min(36 * K / q.width, 36 * K / q.height); q = q.resize((max(1, round(q.width * k)), max(1, round(q.height * k))), Image.Resampling.LANCZOS); o.paste(q, (t * B + (B - q.width) // 2, r * B + (B - q.height) // 2), q)
            if s == 'duongmon': p = Image.fromarray(T['phu'][t]); p = p.crop((0, 0, p.width, min(p.height, 40))).rotate(-90, expand=True); k = 24 / p.width; p = solid(p.resize((24, max(1, round(p.height * k))), Image.Resampling.BOX)); ph.paste(p, (t * 26 + 1, (26 - p.height) // 2), p)
    o.save(OUT + 'vukhi.webp', quality=92, method=6); ph.save(OUT + 'phitieu.png')
# mỗi bậc: [viền, tối, vừa, sáng, điểm nhấn tối, điểm nhấn sáng]
PAL = [['#1c1410', '#54412e', '#8a7050', '#b99b70', '#3e3129', '#66533f'], ['#1e120b', '#5c3820', '#93603a', '#c08c58', '#6a4a22', '#d0a050'], ['#14181e', '#48525e', '#8492a0', '#d2dce4', '#5e1f1e', '#b04038'], ['#10121a', '#2c3244', '#56607c', '#98a6c2', '#8a6420', '#f0c860'], ['#0e1230', '#22408c', '#4878d0', '#a8d4ff', '#a87818', '#ffe488']]
def draw(kind, t):
    S = 4 * K; im = Image.new('RGBA', (round(B * 4), round(B * 4))); d = ImageDraw.Draw(im); O, D, M, L, AD, AL = PAL[t]; P = lambda c, *q: d.polygon([(x * S, y * S) for x, y in q], fill=c); E = lambda c, x0, y0, x1, y1: d.ellipse((x0 * S, y0 * S, x1 * S, y1 * S), fill=c); R = lambda c, x0, y0, x1, y1: d.rectangle((x0 * S, y0 * S, x1 * S, y1 * S), fill=c)
    if kind == 'ao':
        P(M, (11, 9), (17, 6), (23, 6), (29, 9), (30, 22), (28, 33), (12, 33), (10, 22)); P(D, (11, 9), (15, 7), (15, 33), (12, 33), (10, 22)); P(L, (21, 8), (27, 10), (27, 19), (21, 18))
        E(M if t < 2 else L, 4, 8, 15, 19); E(M if t < 2 else L, 25, 8, 36, 19); E(D, 4, 13, 14, 20); E(D, 26, 13, 36, 20); P(O, (17, 6), (20, 12), (23, 6)); R(AD, 10, 22, 30, 25); R(AL, 18, 21.5, 22, 25.5)
        for x in (13, 18, 23): P(D, (x, 27), (x + 4, 27), (x + 4, 34), (x + 2, 36), (x, 34)); P(M, (x + .8, 27), (x + 3.2, 27), (x + 3.2, 33), (x + 2, 34.5), (x + .8, 33))
        if t >= 2: P(AL, (18, 13), (20, 11), (22, 13), (20, 17))
        if t >= 3: R(AL, 4.5, 11, 14, 12.2); R(AL, 26, 11, 35.5, 12.2)
    elif kind == 'mu':
        if t < 2: E(M, 8, 9, 32, 31); R((0, 0, 0, 0), 6, 24, 34, 34); R(D, 7, 21, 33, 26); R(L, 7, 21, 33, 22.5); P(D, (31, 22), (37, 27), (34, 33), (30, 26)); P(M, (30, 23), (34, 30), (30, 34), (28, 26)); P(L, (13, 13), (21, 11), (19, 16), (12, 19))
        else:
            P(M, (9, 29), (9, 17), (14, 10), (20, 8), (26, 10), (31, 17), (31, 29), (26, 29), (25, 21), (15, 21), (14, 29)); P(D, (9, 29), (9, 17), (14, 10), (14, 29)); P(L, (21, 10), (26, 12), (29, 18), (23, 18)); R(AD, 9, 19, 31, 21.6); P(AL, (17, 20.5), (20, 14), (23, 20.5), (20, 23)); P(AD if t == 2 else AL, (18.6, 9), (20, 1), (21.4, 9)); P(AD, (20, 2), (29, 4), (22, 8))
            if t >= 3: P(AL, (8, 18), (3, 7), (12, 13)); P(AL, (32, 18), (37, 7), (28, 13))
    elif kind == 'giay':
        for ox, oy in ((-1, -2), (11, 3)): P(M, (8 + ox, 6 + oy), (18 + ox, 6 + oy), (18 + ox, 21 + oy), (26 + ox, 25 + oy), (27 + ox, 30 + oy), (8 + ox, 30 + oy)); P(D, (8 + ox, 6 + oy), (11.5 + ox, 6 + oy), (11.5 + ox, 30 + oy), (8 + ox, 30 + oy)); P(L, (14 + ox, 9 + oy), (17 + ox, 9 + oy), (17 + ox, 19 + oy), (14 + ox, 18 + oy)); R(O, 7 + ox, 29 + oy, 27 + ox, 31.5 + oy); R(AD, 7.5 + ox, 6 + oy, 18.5 + ox, 9 + oy); R(AL if t else AD, 7.5 + ox, 20 + oy, 18.5 + ox, 21.6 + oy)
        if t >= 3: P(AL, (17, 17), (24, 9), (22, 18))
    else:
        J = [['#5a564e', '#8c887c', '#b8b4a6'], ['#2c5a44', '#4c9470', '#98d0ac'], ['#a8a294', '#dcd8c8', '#ffffff'], ['#6a1018', '#b82430', '#ff8a80'], ['#14704a', '#30c080', '#c8ffe0']][t]
        R(AD, 19, 1, 21, 9); E(AL if t else AD, 16.5, 5, 23.5, 11); E(J[0], 8, 9, 32, 33); E(J[1], 9.5, 10, 30, 30.5); E(J[2], 12, 12, 21, 19); E(O, 16, 17, 24, 25); E((0, 0, 0, 0), 17.4, 18.4, 22.6, 23.6)
        if t >= 2: [P(J[0], (20 + 9 * np.cos(a) - 1.4, 21 + 9 * np.sin(a)), (20 + 9 * np.cos(a), 21 + 9 * np.sin(a) - 1.4), (20 + 9 * np.cos(a) + 1.4, 21 + 9 * np.sin(a)), (20 + 9 * np.cos(a), 21 + 9 * np.sin(a) + 1.4)) for a in np.linspace(.4, 6.3, 7)[:-1]]
        R(AD, 19, 32, 21, 39); P(AL if t else AD, (17.6, 33), (22.4, 33), (23, 39.5), (17, 39.5))
    im = im.resize((B, B), Image.Resampling.BOX); a = np.asarray(im).copy(); m = a[..., 3] > 110; a[m, 3] = 255; a[~m] = 0; e = m.copy()
    for _ in range(2): q = e.copy(); q[1:] |= e[:-1]; q[:-1] |= e[1:]; q[:, 1:] |= e[:, :-1]; q[:, :-1] |= e[:, 1:]; e = q
    e &= ~m; a[e] = [*bytes.fromhex(O[1:]), 255]; return Image.fromarray(a)
def gear():
    o = Image.new('RGBA', (B * 5, B * 3)); [o.paste(draw('ao', t), (t * B, 0)) for t in range(5)]
    for row, s, X in ((1, 'caibang', [(38, 325), (363, 654), (692, 976), (1020, 1306)]), (2, 'vodang', [(38, 325), (354, 664), (692, 976), (1016, 1306)])): # bốn bộ áo; bậc 3 và 4 dùng chung
      im = np.asarray(Image.open(SRC + f'/ao_{s}.png').convert('RGB')); fg = matte(im) & ~((im.min(2) > 150) & (im.max(2) > 215) & ((im.max(2).astype(int) - im.min(2) > 24) | (s == 'caibang')))
      for t, i in enumerate((0, 1, 2, 2, 3)):
        x0, x1 = X[i]; m = fg[:, x0:x1].copy()
        if s == 'vodang' and i == 3: L = im[:, x0:x1].max(2) > 176; lb, _ = label(L | ~m, False); m &= ~np.isin(lb, list(set(np.unique(lb[~m])) - {0})) # quầng lửa quanh áo bậc 5
        m = m; ys = np.where(m.sum(1) > 6)[0]; q = Image.fromarray(np.dstack([im[ys[0]:ys[-1], x0:x1], m[ys[0]:ys[-1]] * np.uint8(255)])); k = min(38 * K / q.width, 38 * K / q.height); q = q.resize((round(q.width * k), round(q.height * k)), Image.Resampling.LANCZOS); o.paste(q, (t * B + (B - q.width) // 2, row * B + (B - q.height) // 2), q)
    o.save(OUT + 'trangbi.webp', quality=92, method=6)
if __name__ == '__main__': weapons(); gear(); print('xong')
