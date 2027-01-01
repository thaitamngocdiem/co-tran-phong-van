"""Tách tranh cảnh (tools/bg-goc) thành vật rời và lớp núi xa ở cỡ gốc, cho máy vẽ WebGL đặt ở nhiều độ sâu. Xuất assets/hd/<bản đồ>_vat.webp, _xa.webp và canh3d.json
Dùng: python3 tools/vat3d.py [balang ...]"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from canh import CANH, NEN, fill, poly, unstar
from sheetlib import label
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = f'{ROOT}/assets/hd'
la_truc = lambda r, g, b, l: ~((g - b > 24) & (g > r - 6) | (l < 92) & (g > b + 4))
VAT = {'balang': {
    'nhatranh': ([(31, 290), (36, 282), (53, 274), (69, 265), (57, 264), (53, 261), (94, 216), (94, 199), (97, 197), (107, 202), (239, 206), (242, 200), (246, 206), (243, 213), (254, 227), (273, 245), (292, 262), (290, 266), (273, 268), (274, 314), (302, 313), (303, 332), (306, 334), (306, 338), (302, 341), (302, 347), (298, 347), (298, 341), (272, 344), (270, 358), (267, 359), (254, 348), (236, 352), (234, 364), (228, 364), (215, 347), (212, 348), (211, 360), (207, 360), (207, 349), (181, 352), (180, 367), (175, 367), (175, 351), (160, 349), (153, 352), (152, 365), (145, 369), (136, 368), (130, 361), (126, 363), (118, 363), (113, 357), (112, 346), (104, 351), (104, 364), (98, 364), (98, 354), (84, 356), (75, 352), (52, 347), (47, 342), (46, 349), (41, 349), (41, 297)], None),
    'nhangoi': ([(448, 297), (465, 292), (480, 281), (497, 266), (496, 255), (499, 252), (502, 256), (508, 261), (560, 261), (600, 256), (603, 253), (606, 247), (611, 248), (612, 262), (625, 280), (640, 290), (658, 292), (660, 297), (655, 305), (637, 311), (637, 355), (641, 358), (640, 366), (655, 365), (660, 369), (660, 379), (630, 385), (628, 388), (606, 392), (598, 393), (583, 386), (575, 390), (558, 397), (545, 398), (530, 391), (524, 395), (519, 396), (509, 393), (508, 385), (502, 385), (501, 392), (496, 392), (495, 386), (478, 384), (453, 384), (449, 383), (449, 332), (441, 332), (441, 327), (470, 313), (470, 307), (454, 309), (452, 303)], None),
    'cau': ([(789, 388), (798, 373), (801, 371), (806, 372), (816, 366), (816, 357), (820, 357), (821, 364), (837, 359), (838, 348), (843, 348), (843, 355), (863, 348), (864, 339), (869, 339), (870, 346), (890, 339), (890, 332), (896, 332), (897, 336), (926, 336), (927, 332), (932, 332), (933, 339), (955, 345), (955, 339), (960, 339), (961, 346), (979, 353), (979, 349), (984, 349), (986, 355), (1004, 363), (1004, 359), (1009, 359), (1010, 366), (1021, 380), (1019, 395), (990, 394), (975, 391), (966, 401), (958, 413), (956, 427), (947, 427), (944, 410), (935, 394), (920, 381), (905, 375), (890, 377), (880, 385), (873, 397), (871, 417), (856, 426), (848, 427), (846, 413), (830, 406), (815, 396), (800, 393)], None),
    'truc': ([(1204, 130), (1240, 124), (1256, 100), (1280, 96), (1302, 118), (1340, 112), (1342, 150), (1362, 152), (1358, 180), (1345, 190), (1348, 212), (1310, 216), (1310, 312), (1262, 314), (1268, 262), (1246, 250), (1244, 210), (1208, 200)], la_truc),
    'dinh': ([(1354, 196), (1360, 196), (1361, 202), (1401, 202), (1402, 196), (1408, 196), (1410, 209), (1420, 221), (1436, 228), (1446, 220), (1450, 215), (1450, 222), (1440, 235), (1428, 244), (1424, 250), (1424, 296), (1434, 298), (1434, 306), (1424, 311), (1400, 318), (1373, 320), (1368, 322), (1329, 320), (1334, 311), (1322, 312), (1322, 300), (1335, 298), (1335, 248), (1326, 240), (1312, 229), (1310, 218), (1318, 223), (1332, 224), (1345, 216), (1352, 205)], None),
    'dao2': ([(1368, 400), (1392, 382), (1408, 358), (1440, 352), (1492, 358), (1492, 470), (1480, 500), (1462, 502), (1456, 482), (1440, 470), (1420, 492), (1400, 492), (1404, 470), (1376, 440)], lambda r, g, b, l: ~((r - g > 22) | (l < 104) & (r > g - 2)))}}
GIU = {'balang': ['lieu', 'lieu2', 'dao', 'bang', 'gieng', 'thuyen', 'guong']} # vật đã có đa giác trong canh.py
# núi xa: (cột trái, cột phải, dòng trên, dòng dưới); trong game lật gương để nối vô tận
XA = {'balang': (262, 1182, 52, 338)}

def cat(a, P, nen):
    P = np.array(P, float); x0, y0 = np.maximum(0, np.floor(P.min(0)).astype(int) - 1); x1, y1 = np.ceil(P.max(0)).astype(int) + 2; M = poly([(px - x0, py - y0) for px, py in P], (y1 - y0, x1 - x0)); c = a[y0:y1, x0:x1]; M = M[:c.shape[0], :c.shape[1]]; m = M > .5
    if nen: bg = nen(*(c[..., i] for i in range(3)), c @ np.array([.3, .59, .11])) & m; lb, zb = label(bg); m &= ~np.isin(lb, [i for i in range(1, len(zb)) if zb[i] > 5]); lb, zb = label(m); m &= np.isin(lb, [i for i in range(1, len(zb)) if zb[i] > max(zb[1:]) * .012])
    # mép: lấy màu từ bên trong một điểm để không ám màu nền
    e = np.zeros_like(m); e[1:] |= ~m[:-1]; e[:-1] |= ~m[1:]; e[:, 1:] |= ~m[:, :-1]; e[:, :-1] |= ~m[:, 1:]; e &= m; q = c.copy(); q[e] *= .55; o = np.dstack([q, m * 255.]); ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]; return o[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1].clip(0, 255).astype(np.uint8), m, (x0, y0)
def bake(n):
    a = np.asarray(Image.open(f'{ROOT}/tools/bg-goc/{n}.png').convert('RGB')).astype(np.float32).copy(); C = CANH[n]; H, W = a.shape[:2]
    if 'sao' in C: a = unstar(a, C['sao']).astype(np.float32)
    L = [(k, *VAT[n][k]) for k in VAT.get(n, {})] + [(k, C['vat'][k][1], NEN.get(k)) for k in GIU.get(n, []) if C['vat'][k][1]]; che = np.zeros((H, W), bool); parts = []
    for k, P, nen in L: o, m, (x0, y0) = cat(a, P, nen); parts.append((k, o)); che[y0:y0 + m.shape[0], x0:x0 + m.shape[1]] |= m
    parts += den_long(); parts.sort(key=lambda q: -q[1].shape[0]); MW = 1024; x = y = row = 0; pos = {}
    for k, o in parts:
        h, w = o.shape[:2]
        if x + w + 2 > MW: x = 0; y += row + 2; row = 0
        pos[k] = [x, y, w, h]; x += w + 2; row = max(row, h)
    at = np.zeros((y + row + 2, MW, 4), np.uint8)
    for k, o in parts: X, Y, w, h = pos[k]; at[Y:Y + h, X:X + w] = o
    os.makedirs(OUT, exist_ok=True); Image.fromarray(at).save(f'{OUT}/{n}_vat.webp', lossless=True, quality=100, method=6)
    # núi xa: bỏ trời, lấp chỗ nhà và cây gần đã tách
    cx0, cx1, y0, y1 = XA[n]; line = np.interp(np.arange(W), *zip(*C['troi'])); yy = np.arange(H)[:, None]; r, g, b = (a[..., i] for i in range(3)); lum = a @ np.array([.3, .59, .11]); sky = yy < line[None]; pad = np.asarray(Image.fromarray((che * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0; bad = pad | sky | (yy >= y1)
    f = fill(a, ~bad); s = np.where(pad[..., None] & ~sky[..., None], f, a); soft = np.asarray(Image.fromarray((pad * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)))[..., None] / 255.; s = s * (1 - soft) + f * soft; al = (~sky).astype(float); al = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))) / 255.
    o, ao, w = s[y0:y1, cx0:cx1], al[y0:y1, cx0:cx1], cx1 - cx0
    Image.fromarray(np.dstack([o, ao * 255]).clip(0, 255).astype(np.uint8)).save(f'{OUT}/{n}_xa.webp', quality=92, method=6, exact=True); print(n, 'vật', at.shape[1::-1], os.path.getsize(f'{OUT}/{n}_vat.webp') // 1024, 'KB, xa', o.shape[1::-1], os.path.getsize(f'{OUT}/{n}_xa.webp') // 1024, 'KB'); return {'vat': pos, 'xa': [w, y1 - y0]}
# ---- bản đồ cũ: tranh gốc nét gấp đôi hình trong assets/bg. (dx, dy): chỗ của hình cũ trong tranh gốc đã thu nửa; (trên, dưới): chỉ lấy phần này của hình
CU = {'town': {'nha': (0, 125), 'cong': (250, 112), 'thap': (488, 103), 'cay': (580, 132)}, 'cave': {'phat': (22, 106), 'lo': (4, 163), 'tranh': (266, 132), 'tru': (426, 68), 'gian': (486, 90)}, 'oasis': {'baothap': (3, 40), 'nhadat': (117, 267), 'cay': (291, 146), 'gieng': (354, 285), 'quan': (476, 197)}}
CAT = {'lo': (128, 218)}
# đường chân trời của tranh xa (toạ độ trong khung 770 x 433), dưới đường là giữ; (trên, dưới) là dòng cắt
XA2 = {'town': ([(0, 158), (38, 153), (70, 163), (82, 184), (160, 188), (172, 206), (228, 212), (236, 186), (262, 182), (292, 196), (312, 226), (322, 246), (345, 240), (400, 256), (414, 246), (434, 241), (462, 257), (474, 250), (564, 250), (580, 258), (596, 244), (640, 226), (676, 205), (690, 168), (722, 160), (770, 160)], 150, 432),
       'oasis': ([(0, 226), (100, 221), (150, 213), (228, 226), (236, 214), (241, 198), (246, 198), (251, 214), (258, 227), (410, 226), (416, 222), (560, 222), (600, 228), (650, 220), (684, 222), (700, 228), (770, 226)], 196, 400)}
HALL = {'nen': [(30, 262), (50, 262), (58, 288), (82, 290), (86, 316), (106, 316), (110, 334), (130, 336), (131, 352), (122, 396), (3, 396), (3, 330), (10, 312), (28, 290)], 'tuong': [(180, 156), (196, 156), (207, 180), (205, 200), (215, 222), (212, 262), (216, 300), (212, 326), (222, 338), (222, 392), (162, 392), (162, 338), (172, 326), (166, 300), (170, 262), (162, 222), (172, 200), (170, 180)], 'cot': [(97, 78), (152, 78), (152, 100), (146, 112), (146, 378), (152, 394), (98, 394), (102, 378), (102, 112), (97, 100)]}
def raw(f): return np.asarray(Image.open(f'{ROOT}/tools/bg-goc/{f}').convert('RGB')).astype(np.float32)
def to(m, k): return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((m.shape[1] * k, m.shape[0] * k), Image.Resampling.BICUBIC)) / 255.
def vien(c, m):
    """viền tối một điểm cho vật nổi khỏi nền, lấy màu từ bên trong nên không ám nền cũ"""
    f = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5))) > 0; lap = fill(c, f); e = m & ~f; c = np.where(e[..., None], c * .45 + lap * .55, c); b = m & ~(np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))) > 0); c = np.where(b[..., None], c * .5, c); o = np.dstack([c, m * 255.]); o[~m] = 0; return o.clip(0, 255).astype(np.uint8)
def den_long():
    """đèn lồng đỏ và cột treo, vẽ bằng phép tính: rộng 40, cao 62; cột rộng 46, cao 190"""
    Y, X = np.mgrid[0:62, 0:40]; u = (X - 19.5) / 17.; v = (Y - 27.) / 17.; r = u * u + v * v; o = np.zeros((62, 40, 4)); than = r < 1; gan = .5 + .5 * np.cos(np.arcsin(np.clip(u / np.sqrt(np.maximum(1 - v * v, .02)), -1, 1)) * 9); L = (.62 + .38 * gan) * (1.12 - .5 * r) + .18 * (v > 0); o[than] = np.dstack([236 * L, 58 * L + 46 * np.clip(1 - r * 1.7, 0, 1), 34 * L + 12, np.full_like(L, 255)])[than].clip(0, 255)
    for y0, y1, w in [(8, 12, 9), (43, 47, 9), (5, 8, 5)]: q = (Y >= y0) & (Y < y1) & (abs(X - 19.5) < w); o[q] = (238, 190, 86, 255); o[q & (Y == y1 - 1)] = (140, 92, 30, 255)
    o[(Y < 5) & (abs(X - 19.5) < 1)] = (60, 36, 20, 255)
    for dx in range(-5, 6, 2): q = (Y >= 47) & (Y < 60 - abs(dx) * .5) & (X == 19 + dx); o[q] = (214, 52, 34, 255)
    Y, X = np.mgrid[0:190, 0:46]; c = np.zeros((190, 46, 4)); g = np.random.default_rng(3).normal(0, 9, (190, 46)); cot = (abs(X - 9.5) < 4) & (Y > 6); xa = (abs(Y - 15.5) < 3) & (X > 3) & (X < 42); ch = (abs((X - 13) - (40 - Y)) < 2.2) & (X >= 13) & (Y > 18); de = (Y > 180) & (abs(X - 9.5) < 8)
    for q, k in [(ch, 78), (cot, 104), (xa, 112), (de, 96)]: L = k + g + np.where(q & (X < 9), 22, 0) + np.where(q & (Y < 14), 14, 0); c[q] = np.dstack([L * 1.02, L * .68, L * .42, np.full_like(L, 255)])[q].clip(0, 255)
    return [('longden', vien(o[..., :3], o[..., 3] > 0)), ('cotden', vien(c[..., :3], c[..., 3] > 0))]
def xep(parts, MW=1024):
    parts.sort(key=lambda q: -q[1].shape[0]); x = y = row = 0; pos = {}
    for k, o in parts:
        h, w = o.shape[:2]
        if x + w + 2 > MW: x = 0; y += row + 2; row = 0
        pos[k] = [x, y, w, h]; x += w + 2; row = max(row, h)
    at = np.zeros((y + row + 2, MW, 4), np.uint8)
    for k, o in parts: X, Y, w, h = pos[k]; at[Y:Y + h, X:X + w] = o
    return at, pos
def ghi(n, parts, xa=None, MW=1024):
    at, pos = xep(parts, MW); Image.fromarray(at).save(f'{OUT}/{n}_vat.webp', quality=93, alpha_quality=100, method=6, exact=True); r = {'vat': pos}; s = f'{n} vật {at.shape[1]}x{at.shape[0]} {os.path.getsize(f"{OUT}/{n}_vat.webp") // 1024} KB'
    if xa is not None: Image.fromarray(xa.clip(0, 255).astype(np.uint8)).save(f'{OUT}/{n}_xa.webp', quality=90, method=6, exact=True); r['xa'] = [xa.shape[1], xa.shape[0]]; s += f', xa {xa.shape[1]}x{xa.shape[0]} {os.path.getsize(f"{OUT}/{n}_xa.webp") // 1024} KB'
    print(s); return r
def xa_mem(a, line, y0, y1, k=1.):
    """tranh xa với trời khoét theo đường chân trời, mép mềm"""
    H, W = a.shape[:2]; al = np.clip((np.arange(H)[:, None] - line[None]) / 3. + .5, 0, 1); f = fill(a, al > .9); c = a * al[..., None] + f * (1 - al[..., None]); o = np.dstack([c, al * 255])[y0:y1]; return o if k == 1. else np.asarray(Image.fromarray(o.clip(0, 255).astype(np.uint8)).resize((round(o.shape[1] * k), round(o.shape[0] * k)), Image.Resampling.LANCZOS)).astype(float)
def bake2(n):
    """Phế Trấn, Thạch Động, Ốc Đảo, đại điện từ tranh gốc nét; Trường Bạch, Công Thành dùng vật đã tách ở assets/bg"""
    B = json.load(open(f'{ROOT}/assets/bg/bg.json')); den = den_long()
    if n in CU:
        a = raw(n + '_mid.webp'); old = np.asarray(Image.open(f'{ROOT}/assets/bg/{n}_mid.png').convert('RGBA')); L = []
        for k, (dx, dy) in CU[n].items():
            x, y, w, h = B[n + '_mid'][k]; t, b = CAT.get(k, (0, h)); m = to(old[y + t:y + b, x:x + w, 3] > 128, 2) > .5; X, Y = dx * 2, (dy + t) * 2; c = a[Y:Y + m.shape[0], X:X + m.shape[1]]; m = m[:c.shape[0], :c.shape[1]]; L.append((k, vien(c, m)))
        f = raw(n + '_far.webp'); z = f.shape[1] / 770
        if n == 'cave': xa = np.dstack([f, np.full(f.shape[:2], 255.)])[:, :]
        else: P, t, b = XA2[n]; line = np.interp(np.arange(f.shape[1]) / z, *zip(*P)) * z; xa = xa_mem(f, line, int(t * z), int(b * z))
        return ghi(n, L + den, xa, 1536)
    if n == 'hall':
        f = raw('hall_far.webp'); z = f.shape[1] / 770; L = []
        for k, P in HALL.items(): P = np.array(P) * z; x0, y0 = P.min(0).astype(int); x1, y1 = np.ceil(P.max(0)).astype(int); m = poly([(px - x0, py - y0) for px, py in P], (y1 - y0, x1 - x0)) > .5; L.append((k, vien(f[y0:y1, x0:x1], m)))
        g = np.asarray(Image.fromarray(f.astype(np.uint8)).resize((1280, 720), Image.Resampling.LANCZOS)).astype(float); return ghi(n, L, np.dstack([g, np.full(g.shape[:2], 255.)]))
    at = np.asarray(Image.open(f'{ROOT}/assets/bg/{n}_vat.webp').convert('RGBA')); L = [(k, at[y:y + h, x:x + w].copy()) for k, (x, y, w, h) in B[n + '_vat'].items()]; a = raw(n + '.png'); C = CANH[n]; line = np.interp(np.arange(a.shape[1]), *zip(*C['troi'])); x0, x1, y0, y1 = {'truongbach': (430, 1076, 50, 300), 'congthanh': (236, 1216, 16, 330)}[n]
    xa = xa_mem(a, line, y0, y1)
    if n == 'congthanh': # mảng trời xám còn kẹt giữa các mái lầu: cùng độ sáng với trời và liền với trời
        r, g, b = (a[..., i] for i in range(3)); lum = a @ np.array([.3, .59, .11]); yy = np.arange(a.shape[0])[:, None]; t = (yy < line[None]) | (lum > 74) & (r - b < 46) & (yy < line[None] + 150) & (yy < 250); lb, zb = label(t, False); ok = np.isin(lb, list(set(np.unique(lb[yy[:, 0] < 12])) - {0})); m = Image.fromarray((~ok * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7)); xa[..., 3] = np.minimum(xa[..., 3], np.asarray(m)[y0:y1])
    return ghi(n, L + (den if n != 'truongbach' else []), xa[:, x0:x1])
if __name__ == '__main__':
    p = f'{OUT}/canh3d.json'; J = json.load(open(p)) if os.path.exists(p) else {}
    for n in sys.argv[1:] or [*XA, *CU, 'hall', 'truongbach', 'congthanh']: J[n] = bake(n) if n in XA else bake2(n)
    json.dump(J, open(p, 'w'), separators=(',', ':'))
