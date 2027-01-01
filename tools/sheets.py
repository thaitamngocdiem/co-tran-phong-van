"""Sprite sheet của người dùng -> atlas trong game.
Mỗi phái xuất: 3 lớp người (áo bậc thấp / giữa / cao) và 5 lớp vũ khí, cùng bố cục khung, vẽ chồng lên nhau.
Dùng: python3 tools/sheets.py [phái...]      (thienvuong duongmon ngami)"""
import sys, os, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from sheetlib import *
from weapons import tiers
OUT = os.path.join(ROOT, 'assets/sprites'); PAD = 46

# ---------- điểm vũ khí: (gốc x, y) -> (mũi x, y) trong từng khung ----------
LINE = {
    'thienvuong': {'1.2': (46, 156, 15, 6), '1.6': (46, 156, 15, 8), '5.5': (23, 117, 153, 112)},
    'ride_thienvuong': {'1.1': (53, 209, 53, 16)},
    # kiếm: (chắn tay) -> (mũi)
    'ngami': {'1.3': (75, 92, 120, 116), '1.4': (79, 92, 121, 116), '1.5': (79, 91, 123, 116), '2.1': (39, 84, 87, 105), '2.2': (36, 83, 84, 108), '2.4': (49, 83, 100, 102), '2.5': (38, 83, 86, 109), '2.6': (47, 84, 96, 109), '2.8': (35, 83, 84, 110),
              '3.3': (39, 42, 3, 5), '3.4': (35, 42, 3, 4), '4.1': (83, 66, 134, 65), '4.2': (79, 60, 114, 23), '4.3': (78, 69, 121, 44), '4.6': (77, 91, 117, 114), '4.7': (50, 73, 93, 89), '4.8': (90, 66, 139, 50), '4.9': (84, 86, 130, 105), '5.7': (34, 44, 3, 6), '5.8': (34, 43, 5, 4), '6.2': (68, 60, 104, 20), '6.3': (32, 69, 3, 40), '3.8': (62, 74, 12, 88), '5.1': (21, 87, -12, 124)},
    # '3.8' và '5.1' vốn không vẽ kiếm: gắn thêm vào tay, không xoá gì
    # nỏ: (báng) -> (mũi tên)
    'duongmon': {'1.7': (43, 72, 91, 102), '1.8': (41, 74, 92, 103), '4.3': (54, 59, 113, 61), '4.4': (64, 71, 104, 84)},
    # sheet ngựa của Nga Mi vẽ thương: toạ độ cán thương để xoá
    'ride_ngami': {'1.1': (53, 209, 53, 16), '1.3': (22, 158, 172, 116), '1.4': (14, 167, 185, 101), '1.5': (9, 150, 184, 155), '1.6': (11, 151, 190, 154), '1.7': (26, 170, 167, 46), '1.8': (34, 167, 170, 39), '2.1': (25, 97, 183, 134), '2.2': (23, 96, 181, 136), '2.3': (23, 97, 180, 134), '2.4': (24, 95, 182, 136), '2.5': (36, 128, 187, 43), '2.6': (34, 131, 184, 42), '2.7': (24, 94, 185, 135), '2.8': (24, 94, 183, 134)},
}
LMAX = {'thienvuong': 154, 'ride_thienvuong': {'1.5': 176, '1.6': 178, '1.7': 184, '1.8': 185, '2.5': 174, '2.6': 174, '1.4': 184}, 'ride_ngami': {'1.5': 176, '1.6': 176, '1.7': 186, '1.8': 186, '2.5': 174, '2.6': 174}}

def ends(name, f):
    """hai đầu vũ khí, đo tự động theo màu cán rồi mới tới bảng tay"""
    k = f"{f['r']}.{f['c']}"
    if name == 'ride_ngami' and k == '1.2': return None # khung này hai tay cầm cương, không có thương
    if name == 'ride_ngami': return refine(f, *[np.array(q, float) for q in (LINE[name][k][:2], LINE[name][k][2:])])
    if k in LINE.get(name, {}): x0, y0, x1, y1 = LINE[name][k]; return np.array([x0, y0], float), np.array([x1, y1], float)
    par = {'thienvuong': ((200, 228), .42, .36, .98), 'ride_thienvuong': ((205, 228), .42, .38, .8), 'ride_ngami': ((188, 212), .5, .3, .66)}.get(name)
    if not par: return None
    q = shaft_line(f, *par)
    if not q or q[2] < 30: return None
    c, u, _ = q; h, w = f['a'].shape; s = [i for i in range(-230, 231) if 0 <= int(c[0] + u[0] * i) < w and 0 <= int(c[1] + u[1] * i) < h and f['a'][int(c[1] + u[1] * i), int(c[0] + u[0] * i)]]
    b = c + u * s[-1]; L = LMAX.get(name); L = (L if isinstance(L, int) else (L or {}).get(k, 166)); a = c + u * s[0]
    if np.hypot(*(b - a)) > L: a = b - u * L
    return a, b

def refine(f, c, t):
    """dời nhẹ đường thẳng cho khớp cán thương của khung này"""
    h, s, v = hsv(f['rgb']); m = f['a'] & (h > 185) & (h < 215) & (s > .45) & (v > .25) & (v < .72); H, W = m.shape; u = (t - c) / np.hypot(*(t - c)); n = np.array([-u[1], u[0]]); L = np.hypot(*(t - c)); best = (-1, c, t); ts = np.arange(6, L * .68)
    for d0 in np.arange(-9, 9.1, 1):
        for d1 in np.arange(-9, 9.1, 1):
            A, B = c + n * d0, t + n * d1; P = A + np.outer(ts / L, B - A); x, y = np.round(P).astype(int).T; ok = (x >= 0) & (y >= 0) & (x < W) & (y < H); q = m[y[ok], x[ok]].mean() - (abs(d0) + abs(d1)) * .004
            if q > best[0]: best = (q, A, B)
    return best[1], best[2]

def masks(rgb):
    h, s, v = hsv(rgb); skin = (h > 8) & (h < 32) & (s > .16) & (s < .58) & (v > .62)
    return h, s, v, skin

def dil(m, n=1):
    for _ in range(n): q = m.copy(); q[1:] |= m[:-1]; q[:-1] |= m[1:]; q[:, 1:] |= m[:, :-1]; q[:, :-1] |= m[:, 1:]; m = q
    return m

def inpaint(rgb, a, W, perp, reach=11, need=True):
    """tô bù chỗ vũ khí che: nội suy giữa hai bên theo phương vuông góc với cán"""
    h, w = a.shape; out = rgb.copy(); al = a & ~W
    for y, x in np.argwhere(W & a):
        got = []
        for sg in (1, -1):
            for t in range(1, reach + 1):
                X, Y = int(round(x + perp[0] * sg * t)), int(round(y + perp[1] * sg * t))
                if not (0 <= X < w and 0 <= Y < h): break
                if W[Y, X]: continue
                if a[Y, X]: got.append((t, rgb[Y, X]))
                break
        if len(got) == 2: t0, c0 = got[0]; t1, c1 = got[1]; out[y, x] = c0 if t0 <= t1 else c1; al[y, x] = True
        elif got and not need: out[y, x] = got[0][1]; al[y, x] = True
    return out, al

def main_part(a, near=3, keep=.12):
    """bỏ vật thể rời (phi tiêu, tia nước...) khỏi lớp người"""
    lab, sz = label(a); big = max(sz); m = lab == sz.index(big)
    for i in range(1, len(sz)):
        if sz[i] >= big * keep and not m[lab == i].any(): m |= lab == i
    return m

def split(name, f):
    """-> (màu người đã tô bù, mặt nạ người, lớp vũ khí gốc RGBA, (gốc, mũi) hoặc None, mặt nạ che)"""
    rgb, a = f['rgb'], f['a'].copy(); k = f"{f['r']}.{f['c']}"; h, s, v, skin = masks(rgb); H, Wd = a.shape; yy, xx = np.mgrid[0:H, 0:Wd]; W = np.zeros_like(a); E = ends(name, f); hide = np.zeros_like(a)
    sect = name.replace('ride_', ''); ride = name.startswith('ride_')
    if E and not (name == 'ngami' and k in ('3.8', '5.1')):
        c, tip = E; u = (tip - c) / np.hypot(*(tip - c)); L = np.hypot(*(tip - c)); al = (xx - c[0]) * u[0] + (yy - c[1]) * u[1]; e = (xx - c[0]) * -u[1] + (yy - c[1]) * u[0]; ae = abs(e)
        if sect == 'thienvuong' or name == 'ride_ngami':
            silver = (s < .24) & (v > .5); gold = (h > 31) & (h < 56) & (s > .32) & (v > .42); blue = (h > 185) & (h < 232) & (s > .3) & (v > .34); ice = (h > 178) & (h < 226) & (v > .72) & (s > .08); red = ((h > 340) | (h < 14)) & (s > .5) & (v > .3)
            on = (blue | gold | silver | ice) & (ae < 3.2); vis = np.array([on[(al >= t - 2.5) & (al <= t + 2.5) & (ae < 2.6)].mean() if ((al >= t - 2.5) & (al <= t + 2.5) & (ae < 2.6)).any() else 1 for t in range(int(L) + 2)]); vis = vis > .34; vis[max(0, int(L) - 74):] = True; vis[:6] = True
            seen = np.zeros_like(a); i = np.clip(np.round(al).astype(int), 0, len(vis) - 1); ins = (al >= -7) & (al <= L + 3); seen[ins] = vis[i[ins]]
            hl, hw = (56, 29) if not ride else (52, 24); head = (al > L - hl) & (ae < hw) & (al < L + 5)
            W |= ins & (ae < 5) & seen & ~skin & a; W |= (al > -16) & (al < 16) & (ae < 7) & gold & a
            col = (silver | gold | ice | (red & (al < L - 26) & (ae < 17))) & head & a & ~skin
            if ride: col &= (ae < 16) | ice # ngựa trắng nằm ngay sau lưỡi kích
            W |= col; W |= dil(col, 2) & head & a & (v < .42) & ~skin & ((ae < 20) if not ride else (ae < 15))
            glow = (h > 185) & (h < 228) & (v > .62) & (s > .16) & a & ~skin
            if name == 'thienvuong' and f['r'] in (1, 4): W |= glow & ((ae < 42) if f['r'] == 1 else True) & ((al > L * .4) if f['r'] == 1 else True)
            if name == 'ride_ngami':
                W = ins & (ae < 4.6) & ~skin & a; W |= (al > L - 50) & (al < L + 5) & (ae < 15) & a & (h > 165) & (h < 212) & (v > .5) & (s > .1); W |= dil(W & (al > L - 50), 1) & a & (v < .45)
                lb, zb = label(a); big = lb == int(np.argmax(zb)); W |= a & ~big & (al > L - 60) & (ae < 26)
            if name == 'thienvuong' and f['r'] == 1: # tia sét phủ lên vai và tóc
                ls, zs = label(skin); face = ls == int(np.argmax(zs)); W |= (v > .55) & (ae < 31) & (al > L * .43) & a & ~face & (yy < 78)
            hide = (skin | (~seen & ins)) & (ae < 10) & a & (al < L - hl + 8)
        elif sect == 'ngami':
            blade = (al > -3) & (al < L + 3) & (ae < 5.2); guard = (abs(al) < 5) & (ae < 9); grip = (al < 0) & (al > -15) & (ae < 3.4); W |= (blade | guard | grip) & a & ~skin; hide = skin & (al < 4) & (ae < 9) & a
        elif sect == 'duongmon' and not ride: # nỏ: xoá phần nằm ngoài thân
            W |= (al > L * .42) & (al < L + 4) & (ae < 20) & a & ~skin & ((xx > 66) if k != '4.3' else (xx > 70)); W |= (al > -2) & (al < L) & (ae < 5) & a & ~skin & (s < .3) & (v > .3); hide = skin & (ae < 9) & (al < L * .5) & a
        orig = np.dstack([rgb, (W * 255).astype(np.uint8)])
        body, ba = inpaint(rgb, a, W, (-u[1], u[0]), 12 if name != 'ride_ngami' else 24)
    else: orig = np.zeros((H, Wd, 4), np.uint8); body, ba = rgb.copy(), a
    if not ride: # lỗ trắng kín giữa người và vũ khí
        lo = rgb.min(2); lw, zw = label((lo > {'thienvuong': 240, 'duongmon': 236, 'ngami': 246}[sect]) & a & ~W)
        for i in range(1, len(zw)):
            if zw[i] >= 9: ba = ba & (lw != i); orig[(lw == i)] = 0
    # vệt nước, khói, tia rời
    fx = np.zeros_like(a)
    if sect == 'ngami' and not ride:
        ice = (h > 175) & (h < 205) & (v > .74) & (s < .5)
        if k == '4.3': fx |= (xx > 80) & (yy < 56) & ~W
        if k == '4.6': fx |= (xx > 86) & ~W
        if k == '5.7': fx |= (yy > 106) & ice & ((xx < 44) | (xx > 76))
        if k == '3.8': fx |= (s < .12) & (v > .7) & (xx < 62)
    if sect == 'duongmon' and not ride:
        gr = (h > 70) & (h < 160) & (v > .66) & (s > .08); lite = (s < .2) & (v > .8)
        if k == '3.7': fx |= (gr | lite) & (xx < 90) | (yy > 114)
        if k in ('5.2', '5.3'): fx |= xx > 95
        if k in ('4.1', '4.2', '4.6', '4.7', '4.9', '4.10', '5.4', '5.6'): fx |= (gr | lite) & (xx > 66)
    if name == 'ride_duongmon' and f['r'] == 2: fx |= (yy > 174) & (v > .5) & (h > 16) & (h < 52) & (s > .1); fx |= (v > .42) & ((yy > 192) | (yy > 166) & (xx < (67 if k == '2.6' else 60))) & (k in ('2.6', '2.7')) # bụi vẽ liền dưới vó
    if fx.any():
        keep = fx & ba; orig[keep & (orig[..., 3] == 0)] = np.dstack([rgb, np.full(a.shape, 255, np.uint8)])[keep & (orig[..., 3] == 0)] if sect == 'ngami' and k in ('4.3', '4.6') else 0; ba = ba & ~fx
    if name != 'ngami' or k not in ('5.6',): ba = ba & main_part(ba, keep=.2 if ride else .12)
    return body, ba, orig, E, hide

# ---------- đổi chất liệu theo bậc áo ----------
def ramp(v, cs):
    cs = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in cs], float); t = np.clip(v, 0, 1) * (len(cs) - 1); i = np.minimum(t.astype(int), len(cs) - 2); q = (t - i)[..., None]; return cs[i] * (1 - q) + cs[i + 1] * q
HEMP = ['#1c1410', '#4a3a2b', '#7d6549', '#ab8f68', '#d2ba90']; ROUGH = ['#1a1310', '#3e3129', '#66533f', '#8d7557', '#b39a78']; LEATHER = ['#1a100b', '#452d1e', '#704b30', '#9a6e48', '#bd9468']; IRON = ['#14151a', '#383b44', '#646a76', '#939aa6', '#c2c8d0']
def hairzone(rgb, skin, v):
    """vùng tóc: mảng tối lớn liền với mặt, để không nhuộm tóc theo màu áo"""
    d = v < .33; ys, xs = np.where(skin); H, W = v.shape; z = np.zeros((H, W), bool)
    if len(ys) < 20: return z
    lab, sz = label(skin); b = int(np.argmax(sz)); fy, fx = np.where(lab == b); cx, cy = np.median(fx), np.median(fy); yy, xx = np.mgrid[0:H, 0:W]; z = (np.hypot((xx - cx + 9) / 1.15, yy - cy + 7) < 37) | ((xx < cx) & (yy < cy + 12) & (xx > cx - 62) & (yy > cy - 46)); return z

def dress(name, rgb, look):
    """look 1 = vải mộc, 2 = trầm màu phái, 3 = nguyên bản"""
    if look == 3: return rgb.astype(float)
    h, s, v, skin = masks(rgb); out = rgb.astype(float).copy(); lum = (rgb @ np.array([.3, .59, .11])) / 255; sect = name.replace('ride_', ''); ride = name.startswith('ride_')
    def put(m, cs, lo=0., hi=1.): m = m & ~skin; out[m] = ramp((lum[m] - lo) / (hi - lo), cs)
    if sect == 'thienvuong':
        red = ((h > 335) | (h < 17)) & (s > .38); gold = (h >= 17) & (h < 58) & (s > .34) & (v > .34) & ~skin; navy = (h > 205) & (h < 300) & (s > .2) & (v > np.where(hairzone(rgb, skin, v), .46, .2)); silver = (s < .22) & (v > .42)
        if ride: silver &= np.indices(s.shape)[0] < 118; silver &= np.indices(s.shape)[1] < 118 # chỉ giáp người, không phải lông ngựa
        if look == 1: put(red, ROUGH, .03, .42); put(navy, HEMP, .03, .36); put(silver, LEATHER, .15, .9); put(gold, LEATHER, .15, .95)
        else: put(red, ['#1c0d0c', '#472321', '#6e3a33', '#8f5647', '#b07c62'], .05, .6); put(navy, ['#14161e', '#2b3040', '#454d62', '#68728a', '#949eb2'], .06, .55); put(silver, IRON, .2, 1); put(gold, ['#2a1a10', '#5e4226', '#8d6a3c', '#b08c58', '#ceb082'], .15, .95)
    elif sect == 'ngami':
        cy = (h > 160) & (h < 235) & (s > .13) & (v > .2); gr = (h > 120) & (h <= 160) & (s > .2); pale = (s <= .13) & (v > .6)
        if look == 1: put(cy, HEMP, .1, .78); put(gr, LEATHER, .1, .7); put(pale & ~(ride & (np.indices(s.shape)[0] > 130)), ['#3a2f26', '#6e5c48', '#a08a6c', '#c9b594', '#e6d8ba'], .3, 1)
        else: put(cy, ['#171c22', '#34424e', '#597080', '#869cab', '#b6c6ce'], .1, .9); put(gr, ['#14201c', '#2e463c', '#4c6c5c', '#749484', '#a4beb0'], .1, .8)
    else:
        gr = (h > 95) & (h < 200) & (s > .14) & (v > .14); blue = (h >= 200) & (h < 250) & (s > .12) & (v > .16)
        if ride: yy, xx = np.indices(s.shape); blue &= (yy < 104) & (xx < 112) # lông ngựa đen ánh xanh: để nguyên
        if look == 1: put(gr, ROUGH, .04, .4); put(blue, HEMP, .05, .4)
        else: put(gr, ['#10160f', '#283424', '#46543c', '#687856', '#919e78'], .06, .52); put(blue, ['#15171b', '#2e3238', '#4c525a', '#70767e', '#989ea4'], .08, .5)
    return out

def steel(rgb, a, t, box=None):
    """dao, vuốt nhỏ trong tay Đường Môn: đổi kim loại theo bậc"""
    h, s, v, skin = masks(rgb); m = a & (((s < .2) & (v > .36)) | ((h > 95) & (h < 160) & (v > .55) & (s > .3))) & ~skin
    if box: q = np.zeros_like(m); q[box[1]:box[3], box[0]:box[2]] = 1; m &= q
    R = {1: ['#1c1a19', '#4a4643', '#76706a', '#a09890'], 2: ['#2a1a0c', '#7a5628', '#b88e50', '#ecd09a'], 3: ['#1b2028', '#67727f', '#aab5c2', '#f4f8fc'], 4: ['#10261c', '#3c7a5e', '#8cc8ac', '#f0fff8'], 5: ['#0c3a22', '#22a464', '#76eeae', '#eafff4']}[t]; lum = (rgb @ np.array([.3, .59, .11])) / 255; out = np.zeros((*a.shape, 4), np.uint8); out[m, :3] = ramp((lum[m] - .12) / .85, R); out[m, 3] = 255; return out
# khung Đường Môn có kim loại cầm tay: hộp (x0, y0, x1, y1)
BLADES = {'4.8': [(0, 36, 22, 66), (78, 72, 95, 98)], '5.7': [(0, 76, 24, 100), (74, 62, 103, 90)], '5.8': [(0, 50, 32, 70), (40, 42, 66, 66)], '5.6': [(70, 36, 103, 62), (74, 78, 103, 104)], '2.8': [(86, 58, 108, 92)]}
RBLADES = {(1, 1): (60, 70, 110, 130)}

# ---------- thu nhỏ, xoay, lật ----------
def warp(rgba, sc, rot, flip, ax, ay, size, org, lift=0, breath=0, waist=0):
    """đặt điểm (ax, ay) của ảnh gốc vào org trong khung đích, tỉ lệ sc, xoay rot độ quanh giữa thân"""
    K = 4; im = rgba.astype(np.float32); im[..., :3] *= im[..., 3:] / 255; W, H = size; th = np.radians(-rot); c, s = np.cos(th), np.sin(th); px, py = org[0], org[1] - 34 * (rot != 0)
    m = Image.fromarray(im[..., 0]); chans = []; fx = -1 if flip else 1; pv = (ax, ay - (34 / sc if rot else 0))
    # đích -> nguồn
    A = c / sc / K * fx; B = -s / sc / K * fx; D = s / sc / K; Ee = c / sc / K; oy = py - lift
    C = pv[0] - (A * px * K + B * oy * K); F = pv[1] - (D * px * K + Ee * oy * K)
    for i in range(4): chans.append(np.asarray(Image.fromarray(im[..., i]).transform((W * K, H * K), Image.Transform.AFFINE, (A, B, C, D, Ee, F), Image.Resampling.BILINEAR)).reshape(H, K, W, K).mean((1, 3)))
    out = np.stack(chans, -1)
    if breath: y = int(org[1] - waist); out[1:y + 1] = out[:y].copy()
    return out

def harden(f, edge=True, soft=False):
    al = f[..., 3]; m = al > 118; rgb = f[..., :3] / np.maximum(al, 1)[..., None] * 255; out = np.zeros((*m.shape, 4), np.uint8); out[m, :3] = np.clip(rgb[m], 0, 255); out[m, 3] = 255
    if edge: e = np.zeros_like(m); e[1:] |= ~m[:-1]; e[:-1] |= ~m[1:]; e[:, 1:] |= ~m[:, :-1]; e[:, :-1] |= ~m[:, 1:]; e &= m; L = out[..., :3] @ np.array([.3, .59, .11]); k = np.where(L > 46, np.maximum(.2, 46 / np.maximum(L, 1)), 1); out[e, :3] = (out[e, :3] * k[e][:, None]).astype(np.uint8)
    return out

# ---------- bảng động tác ---------- "khung", F = lật, @độ = xoay, ~ = nhịp thở, ^n = nhấc n px, b = đổi khung khi áo thấp
ANIM = {
    'thienvuong': {'idle': '1.2 1.6 1.2 1.6~ 1.2~ 1.6~', 'run': '3.1 3.2^1 3.5^2 3.6^1 3.4 3.8^1 3.7^2 3.3^1', 'dash': '3.1@12 3.8@13', 'jump': '3.1@-10 3.8@-6', 'fall': '3.5 3.6', 'flip': '3.6@0 3.6@60 3.6@120 3.6@180 3.6@240 3.6@300', 'hurt': '5.2@-4 5.2@-14', 'tumble': '5.6', 'down': '5.5',
        'a1': '4.2@-8 4.6 4.5 4.3 4.3', 'a2': '4.1@-4 3.4@18 3.8@18 3.8@16 4.1@4', 'a3': '5.2@-10 5.2@-26^5 5.2@-30^8 4.5 4.5 4.3', 's1': '4.1 F4.1 4.3 F4.3 4.1 F4.1 4.3 4.5', 's2': '3.1@19 3.4@19 3.8@19', 's3': '5.1 5.3 5.8 1.2 1.6 1.2~', 's4a': '4.1^4 F4.1^5 2.7^6 F2.7^6 4.1^5 F4.1^4 2.7^4 F2.7^4', 's4b': '5.2@-30^9 4.5 4.5 4.3 4.3'},
    'duongmon': {'idle': '1.7 1.7 1.7 1.7~ 1.7~ 1.7~', 'run': '2.1 2.1^1 2.2^2 2.2^1 2.3 2.3^1 2.4^2 2.4^1', 'dash': '3.7 2.1@8', 'jump': '3.2 3.2', 'fall': '3.5 3.5^1', 'flip': '3.3 3.3@60 3.3@120 3.4 3.3@240 3.3@300', 'hurt': '6.1 6.2', 'tumble': '6.4', 'down': '6.6',
        'a1': '4.8 4.1 4.1 4.1 5.7', 'a2': '1.7 4.3 4.3@-3 4.3 1.7', 'a3': '4.8 5.8 4.6 4.6 4.6 5.7', 's1': '5.8 quat quat 4.7^3 4.7^4 4.6', 's2': '5.1 5.2 5.2 5.1', 's3': '5.8 5.8 5.8 5.8', 's4a': '4.7^4 3.3^5 F4.7^6 F3.3^6 4.6^5 F4.6^4', 's4b': '4.6 4.6 5.7 5.7'},
    'ngami': {'idle': '1.4 1.4 1.4 1.4~ 1.4~ 1.4~', 'run': '2.1 2.4^1 2.6^2 2.6^1 2.5 2.2^1 2.6^2 2.6^1', 'dash': '3.8 3.8^1', 'jump': '3.4 3.4@4', 'fall': '3.3 3.3^1', 'flip': '3.3 3.3@60 3.3@120 3.3@180 3.3@240 3.3@300', 'hurt': '6.2 6.3', 'tumble': '6.4', 'down': '6.6',
        'a1': '4.2 4.3 4.6 4.9 4.9', 'a2': '4.9 4.8 4.2 4.2 4.2', 'a3': '4.7 4.7@-4 4.1@4 4.1@4 4.1 4.8', 's1': '4.2@-10 4.2 4.3 4.1 4.1 4.8', 's2': '4.1@10 4.1@11 4.1@10', 's3': '5.1 5.1 5.1^1 5.1^2 5.1^2 5.1^1', 's4a': '5.7 5.7^2 5.7^4 5.7^5 5.7^6 5.7^6', 's4b': '5.7^4 4.6 4.9 4.9'},
}
RIDE = {'thienvuong': {'idle': '1.1 1.1 1.1~ 1.1~', 'run': '2.1 2.2 2.3 2.4 2.5 2.6 2.7 2.8', 'atk': '1.7 1.5 1.6 1.6 1.4', 'hit': '1.8 1.8'},
        'duongmon': {'idle': '1.1 1.2 1.1~ 1.2~', 'run': '2.1 2.2 2.6 2.7 2.1 2.2 2.6 2.8', 'atk': '1.7 1.5 1.5 1.5 1.3', 'hit': '1.8 1.8'},
        'ngami': {'idle': '1.2 1.2 1.2~ 1.2~', 'run': '2.1 2.2 2.3 2.4 2.7 2.8', 'atk': '1.7 1.7 1.3 1.3 1.3', 'hit': '1.8 1.8'}}
SC = {'thienvuong': .595, 'duongmon': .655, 'ngami': .655, 'ride': .625}
HEADDX = {'thienvuong': {1: 7, 2: 4, 3: 8, 4: 3, 5: 3}, 'ngami': {1: 1, 2: 8, 3: 6, 4: -2, 5: 0, 6: 0}, 'duongmon': {1: 3, 2: 14, 3: 5, 4: 0, 5: 2, 6: 0}}
NGUA_KIEM = {} # điền khi có sheet Nga Mi cưỡi ngựa cầm kiếm

def anchor(name, f, ba):
    """điểm chân: x theo đầu (ổn định giữa các khung), y = đáy chân"""
    ys, xs = np.where(ba); y1 = np.percentile(ys, 99.8); k = f"{f['r']}.{f['c']}"
    if name.startswith('ride_'): W = 1493 / 8; return (f['c'] - .5) * W - f['x0'] + (2 if name != 'ride_x' else 0), (280 if f['r'] == 1 else 555) - f['y0']
    if k in ('5.5', '5.6') and name == 'thienvuong' or k in ('6.4', '6.5', '6.6', '6.7') and name != 'thienvuong': return (xs.min() + xs.max()) / 2, y1
    y0 = ys.min(); top = ys < y0 + (y1 - y0) * .42; h, s, v, sk = masks(f['rgb'])
    hair = ba & (((v < .34) if name != 'duongmon' else ((h > 110) & (h < 175) & (s > .2)))); hy, hx_ = np.where(hair & (np.indices(ba.shape)[0] < y0 + (y1 - y0) * .5)); sk2 = np.where(ba & sk & (np.indices(ba.shape)[0] < y0 + (y1 - y0) * .55))[1]
    return float(np.median(sk2)) - 6 - HEADDX[name].get(f['r'], 0), y1

def bake(sect):
    T = tiers(sect)
    for name, acts, size, org in ((sect, ANIM[sect], (210, 170), (105, 128)), ('ride_' + sect, RIDE[sect], (220, 190), (110, 160))):
        ride = name.startswith('ride_'); F = {f"{f['r']}.{f['c']}": f for f in frames(name)}
        if name == 'duongmon': F['quat'] = {**F['4.6'], 'quat': True}
        sc = SC['ride'] if ride else SC[sect]; cache = {}; layers = {f'ao{i}': [] for i in (1, 2, 3)} | {f'vk{i}': [] for i in range(1, 6)}
        for an, seq in acts.items():
            for n, tok in enumerate(seq.split()):
                flip = tok[0] == 'F'; tok = tok.lstrip('F'); breath = '~' in tok; tok = tok.replace('~', ''); lift = 0
                if '^' in tok: tok, l = tok.split('^'); lift = float(l)
                rot = 0
                if '@' in tok: tok, r = tok.split('@'); rot = float(r)
                low = tok
                for kk in {tok, low}:
                    if kk not in cache: cache[kk] = (F[kk], *split(name, F[kk]))
                for look in (1, 2, 3):
                    f, body, ba, orig, E, hide = cache[tok if look == 3 else low]; ax, ay = anchor(name, f, ba)
                    col = dress(name, body, look); al = ba.copy()
                    if ride and sect == 'ngami' and look < 3: h, s, v, _ = masks(f['rgb']); ns = (v > .28) & (h > 160) & (h < 222) & (s > .1); thin = al & ns & ~dil(~dil(~al, 3), 4) & (np.indices(al.shape)[0] > al.shape[0] - 70); al &= ~thin; lb, zb = label(al); al &= np.isin(lb, [i for i in range(1, len(zb)) if zb[i] > 150]) # bỏ dải nước mảnh quanh vó
                    im = np.dstack([col, al * 255.]); layers[f'ao{look}'].append((an, n, harden(warp(im, sc, rot, flip, ax, ay, size, org, lift, breath, 30 if not ride else 66))))
                f, body, ba, orig, E, hide = cache[tok]; ax, ay = anchor(name, f, ba)
                for t in range(1, 6): layers[f'vk{t}'].append((an, n, harden(warp(weapon(sect, name, tok, f, T, t, orig, E, hide), sc, rot, flip, ax, ay, size, org, lift, breath, 30 if not ride else 66), edge=True)))
        for key, fr in layers.items(): pack(f'{name}_{key}', fr, org)

def weapon(sect, name, k, f, T, t, orig, E, hide):
    H, W = f['a'].shape; P = PAD; out = np.zeros((H + 2 * P, W + 2 * P, 4), np.float32)
    ride = name.startswith('ride_')
    if sect == 'duongmon' and not ride and k in BLADES:
        for b in BLADES[k]: q = steel(f['rgb'], f['a'], t, b); m = q[..., 3] > 0; out[P:P + H, P:P + W][m] = q[m]
        return crop(out)
    if sect == 'duongmon' and ride:
        h, s, v, sk = masks(f['rgb']); g = f['a'] & (h > 95) & (h < 165) & (s > .28) & (v > .5) ; yy, xx = np.indices(g.shape); g &= (yy > 62) & (yy < 150) & (xx > 20) & (xx < 120); q = np.zeros((H, W, 4), np.uint8); lab, sz = label(g)
        keep = np.isin(lab, [i for i in range(1, len(sz)) if sz[i] > 24]); st = steel(f['rgb'], keep | (dil(keep, 2) & f['a'] & (v > .75) & (s < .25)), t); m = st[..., 3] > 0; out[P:P + H, P:P + W][m] = st[m]; return crop(out)
    if sect == 'duongmon' and f.get('quat'): # xoè quạt năm phi tiêu trong tay
        for an in (-58, -29, 0, 29, 58):
            sp = T['phu'][t - 1]; th = np.radians(an); place(out, sp, np.array([92 + np.cos(th) * 5, 72 + np.sin(th) * 5.]), np.array([np.cos(th), np.sin(th)]), 1.0)
        return crop(out)
    if E is None and not (sect == 'ngami' and ride): return crop(out)
    if t == 5 and orig[..., 3].any() and T.get('goc') != 'ảnh5' and not (sect == 'ngami' and ride) and sect != 'duongmon': out[P:P + H, P:P + W] = orig; return crop(out)
    sp = T['chinh'][t - 1]; sh, sw = sp.shape[:2]
    if sect == 'ngami' and ride: c, tip = sword_on_horse(k, f, E); L0 = 57.
    else: c, tip = E; L0 = {'thienvuong': sh, 'ngami': sh * 57 / 86, 'duongmon': sh}[sect]
    u = (tip - c); L = np.hypot(*u); u = u / L; z = L / L0
    if sect == 'ngami': z = max(z, .84)
    # ảnh vũ khí: điểm neo (giữa, đáy) -> c, hướng lên -> u
    ay = sh if sect != 'ngami' else sh * 58 / 86; im = sp.astype(np.float32).copy(); im[..., :3] *= im[..., 3:] / 255; wx = z if sect != 'thienvuong' else min(1.05, max(.86, z))
    nx, ny = -u[1], u[0]; A = nx / wx; B = ny / wx; D = -u[0] / z; Ee = -u[1] / z; ox, oy = c[0] + P, c[1] + P; C = sw / 2 - (A * ox + B * oy); Ff = ay - (D * ox + Ee * oy)
    lay = np.stack([np.asarray(Image.fromarray(im[..., i]).transform((W + 2 * P, H + 2 * P), Image.Transform.AFFINE, (A, B, C, D, Ee, Ff), Image.Resampling.BILINEAR)) for i in range(4)], -1)
    al = lay[..., 3]; lay[..., :3] = lay[..., :3] / np.maximum(al, 1)[..., None] * 255; lay[..., 3] = np.where(al > 120, 255, 0); hd = np.zeros(al.shape, bool); hd[P:P + H, P:P + W] = hide; lay[hd, 3] = 0; return crop(lay)
def place(out, sp, c, u, z):
    sh, sw = sp.shape[:2]; im = sp.astype(np.float32).copy(); im[..., :3] *= im[..., 3:] / 255; H, W = out.shape[:2]; A, B, D, Ee = -u[1] / z, u[0] / z, -u[0] / z, -u[1] / z; ox, oy = c + PAD; C = sw / 2 - (A * ox + B * oy); F = sh - (D * ox + Ee * oy)
    lay = np.stack([np.asarray(Image.fromarray(im[..., i]).transform((W, H), Image.Transform.AFFINE, (A, B, C, D, Ee, F), Image.Resampling.BILINEAR)) for i in range(4)], -1); m = lay[..., 3] > 120; out[m, :3] = (lay[m, :3].T / lay[m, 3] * 255).T; out[m, 3] = 255
def crop(o): o = o[PAD:, PAD:].copy() if False else o; return Pad(o)
class Pad(np.ndarray):
    def __new__(cls, a): return np.asarray(a, np.float32).view(cls)
_w = warp
def warp(rgba, sc, rot, flip, ax, ay, *r): # lớp vũ khí có lề PAD
    if isinstance(rgba, Pad): return _w(np.asarray(rgba), sc, rot, flip, ax + PAD, ay + PAD, *r)
    return _w(rgba, sc, rot, flip, ax, ay, *r)

def sword_on_horse(k, f, E):
    """tay phải trên ngựa: điểm chắn tay -> mũi kiếm; tay = mảng da nằm trên cán thương cũ"""
    if k == '1.2': return np.array([86., 141.]), np.array([134., 118.])
    c, t = E; u = (t - c) / np.hypot(*(t - c)); _, _, _, sk = masks(f['rgb']); lab, sz = label(sk & f['a']); best = None
    for i in range(1, len(sz)):
        if sz[i] < 14: continue
        y, x = np.argwhere(lab == i).mean(0); al = (x - c[0]) * u[0] + (y - c[1]) * u[1]; e = abs((x - c[0]) * -u[1] + (y - c[1]) * u[0])
        if 24 < al < 120 and e < 9 and (best is None or al < best): best = al
    g = c + u * ((best or 62) + 5); return g, g + u * 54

def pack(key, fr, org, maxw=1024):
    it = []
    for an, n, im in fr:
        m = im[..., 3] > 0
        if m.any(): ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]; y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
        else: y0 = x0 = 0; y1 = x1 = 1
        it.append([an, n, im[y0:y1, x0:x1], org[0] - x0, org[1] - y0])
    uniq = {}; place = {}; x = y = row = 0
    for i in sorted(range(len(it)), key=lambda i: -it[i][2].shape[0]):
        b = it[i][2].tobytes() + str(it[i][2].shape).encode()
        if b in uniq: place[i] = place[uniq[b]]; continue
        uniq[b] = i; h, w = it[i][2].shape[:2]
        if x + w + 1 > maxw: x = 0; y += row + 1; row = 0
        place[i] = (x, y); x += w + 1; row = max(row, h)
    at = np.zeros((y + row + 1, maxw, 4), np.uint8); meta = {}
    for i, (an, n, im, ox, oy) in enumerate(it): X, Y = place[i]; h, w = im.shape[:2]; at[Y:Y + h, X:X + w] = im; meta.setdefault(an, []).append([int(X), int(Y), int(w), int(h), int(ox), int(oy)])
    im = Image.fromarray(at); q = im.convert('RGB').quantize(128, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB'); r = np.dstack([np.asarray(q), at[..., 3]]); r[at[..., 3] == 0] = 0; Image.fromarray(r).save(f'{OUT}/{key}.png', optimize=True); json.dump(meta, open(f'{OUT}/{key}.json', 'w'), separators=(',', ':'))

if __name__ == '__main__':
    for s in sys.argv[1:] or ('thienvuong', 'duongmon', 'ngami'): bake(s); print(s, 'xong')
