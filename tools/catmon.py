"""Cắt mũ, giày, hào quang từ chính ảnh quái và boss của chủ dự án (tools/anh-goc) làm hình trang bị: tools/ngoaitrang-goc/<món>.png + neo.json, rồi chạy node tools/ngoaitrang.mjs.
Chạy: python3 -B tools/catmon.py. Ảnh trang bị riêng nhập bằng nhapanh.py thì được ưu tiên, công cụ này không đè lên."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
import nhapanh as N, sheets as S
RA = N.DO; kho = {}
def o(k, i):
    if k not in kho: im = np.asarray(Image.open(f'{N.GOC}/{k}.webp').convert('RGB')); kho[k] = N.o_luoi(N.bo_sao(im), 4, 3)[0]
    return kho[k][i][0].astype(float), kho[k][i][1]
def vung(hinh, L): im = Image.new('L', (hinh[1], hinh[0]), 0); ImageDraw.Draw(im).polygon(L, fill=255); return np.asarray(im) > 0
def nhuom(rgb, cs, chon=None, a=.08, b=.86): l = rgb @ np.array([.3, .59, .11]) / 255; r = S.ramp(np.clip((l - a) / (b - a), 0, 1), cs); return r if chon is None else np.where(chon[..., None], r, rgb)
THO = ['#241c14', '#5c5040', '#94866c', '#c4b698', '#e6dcc4']; LAM = ['#0c1430', '#20386c', '#3c64a8', '#7099d4', '#b4d0f4']; BAC = ['#1c222c', '#5c6878', '#98a6b6', '#d4dee8', '#ffffff']; NGOC = ['#062a1c', '#14684a', '#34a878', '#84dcb0', '#e0ffee']; LUA = ['#3a0a04', '#a82c0c', '#f07018', '#ffc040', '#fff6b4']; ROM = ['#2c1e0e', '#70522c', '#ac8448', '#d8b474', '#f2dca8']
MU = {
    'daokhach': (0, [(0, 82), (4, 96), (24, 104), (60, 110), (110, 114), (170, 114), (222, 109), (262, 101), (276, 92), (276, 80), (200, 28), (150, 0), (128, 0), (78, 28)], None),
    'cungthu': (0, [(76, 92), (81, 126), (90, 127), (100, 123), (115, 118), (130, 115.5), (150, 115.5), (170, 117), (186, 119.5), (203, 121.5), (214, 120), (226, 119), (236, 113), (236, 80), (222, 80), (219, 40), (200, 0), (182, 0), (190, 30), (206, 64), (190, 48), (150, 36), (110, 50), (92, 84)], None),
    'camve': (2, [(90, 160), (135, 192), (147, 166), (153, 141), (163, 125), (200, 122), (222, 139), (240, 127), (252, 133), (245, 170), (226, 197), (252, 207), (268, 130), (252, 80), (218, 45), (219, 5), (180, 0), (130, 22), (96, 68), (150, 52), (120, 88), (106, 130)], None),
    'tuongquan': (6, [(46, 110), (64, 50), (90, 22), (150, 2), (162, 0), (204, 20), (206, 44), (190, 54), (214, 64), (234, 36), (256, 78), (248, 106), (242, 130), (236, 186), (208, 186), (152, 186), (142, 172), (96, 157), (112, 108), (122, 84), (92, 100)], [(147, 133), (168, 138), (200, 152), (226, 138), (233, 131), (232, 146), (213, 166), (209, 188), (163, 188), (158, 168), (147, 157)]),
    'tuyetvuong': (6, [(50, 98), (84, 34), (124, 34), (132, 0), (142, 30), (170, 12), (198, 36), (196, 52), (226, 74), (254, 14), (266, 60), (242, 104), (260, 112), (246, 146), (236, 190), (206, 188), (150, 188), (142, 184), (100, 170), (108, 96), (126, 74), (100, 90)], [(157, 133), (180, 141), (205, 153), (228, 139), (235, 131), (234, 152), (226, 192), (166, 192), (159, 166), (154, 151)]),
    'thophi': (0, [(0, 102), (18, 76), (48, 78), (44, 50), (90, 6), (150, 0), (198, 18), (216, 74), (211, 81), (200, 79), (185, 75), (165, 72), (145, 71), (125, 73), (105, 78), (88, 84), (70, 91), (53, 100), (51, 112), (40, 130), (18, 144), (22, 112)], None),
    'kimcang': (6, [(104, 143), (105, 135), (112, 132), (128, 126), (126, 118), (130, 86), (134, 82), (138, 84), (151, 112), (147, 121), (158, 120), (156, 110), (161, 79), (165, 76), (169, 80), (175, 110), (170, 121), (182, 122), (180, 112), (189, 77), (193, 74), (197, 77), (203, 100), (211, 85), (215, 83), (218, 88), (220, 109), (229, 94), (233, 92), (237, 97), (237, 130), (233, 139), (226, 140), (214, 133), (203, 131), (200, 136), (192, 139), (184, 134), (170, 131), (150, 132), (130, 136), (110, 143)], None)}
def mu(k):
    i, ngoai, trong = MU[k]; rgb, m = o(k, i); v = vung(m.shape, ngoai) & m
    if trong: v &= ~vung(m.shape, trong)
    if k in ('tuongquan', 'camve'): h, s, l = S.hsv(rgb.astype(np.uint8)); v &= ~S.dil((s < .08) & (l > .9) & (np.mgrid[0:m.shape[0], 0:m.shape[1]][0] < 68), 1) # khe nền trắng giữa chùm lông và mũ
    lb, z = N.label(v); return rgb, np.isin(lb, [q for q in range(1, len(z)) if z[q] > max(z) * .03])
def hao_quang(): # vòng lửa sau đầu Kim Cang: góc trên bên trái còn nguyên, lật ra bốn phía
    rgb, m = o('kimcang', 6); cx, cy, R = 157, 143, 146; yy, xx = np.mgrid[0:m.shape[0], 0:m.shape[1]]; d = np.hypot(xx - cx, yy - cy); v = m & (d > 69) & (d < R); A = np.dstack([rgb, v * 255.]); A = np.pad(A, ((max(0, R - cy), 0), (0, 0), (0, 0))); cy += max(0, R - cy); a = A[cy - R:cy, cx - R:cx]; t = np.concatenate([a, a[:, ::-1]], 1); return np.concatenate([t, t[::-1]], 0)
def tam_choang(k):
    """vải áo choàng bên trái của boss (phần không bị thân và cán đao che), trải thành nửa tấm áo rồi lật đối xứng. 4 điểm ảnh một đơn vị, rộng 36, dài 44"""
    rgb, m = o(k, 0); y0, y1 = 300, 361; xl0, xl1, xr = {'tuongquan': (47, 11, 60), 'tuyetvuong': (46, 12, 61)}[k]; n, w = 176, 76; v, u = np.mgrid[0:n, 0:w]; v = v / (n - 1); u = u / w * 19; rong = 7.6 + 10.4 * v ** .92; t = u / rong; ys = y0 + np.clip(v / .97, 0, 1) * (y1 - y0); xl = xl0 + (xl1 - xl0) * np.clip((ys - y0) / 66, 0, 1) ** .8
    c = np.abs(((1 - t) * 1.62) % 2 - 1); c = 1 - c; xs = xl + c * (xr - xl); i, j = ys.astype(int), xs.astype(int); fi, fj = (ys - i)[..., None], (xs - j)[..., None]; G = (rgb[i, j] * (1 - fj) + rgb[i, j + 1] * fj) * (1 - fi) + (rgb[i + 1, j] * (1 - fj) + rgb[i + 1, j + 1] * fj) * fi
    return G * (1 - .22 * np.clip(1 - t / .55, 0, 1))[..., None], t, v, u
def choang(k, cs=None, rach=0, vien=None, a=.1, b=.62):
    G, t, v, u = tam_choang(k); G = nhuom(G, cs, None, a, b) if cs else G; day = .94 - .03 * np.cos(u * .95) if not rach else .9 + .06 * np.cos(u * 1.15 + .4) - .1 * np.abs(((u * .36) % 1) * 2 - 1) ** 2.2 - .05 * np.abs(((u * .83 + .3) % 1) * 2 - 1) ** 3; q = (t < 1) & (v < day)
    if vien: V = S.ramp(np.clip(.45 + .4 * np.sin(u * 1.75 + 1.2) + .1, 0, 1), vien); b1 = q & ((day - v < .05) & (day - v > .014) | (1 - t < .1) & (1 - t > .02)); G = np.where(b1[..., None], V, G); net = q & ((np.abs(day - v - .056) < .006) | (np.abs(1 - t - .115) < .018) & (v < day - .05)); G = np.where(net[..., None], G * .35, G)
    A = np.dstack([G, q * 255.]); A = np.concatenate([A[:, ::-1], A], 1); A = np.pad(A, ((3, 4), (4, 4), (0, 0))); d = A[..., 3] > 127; ngoai = S.dil(d, 2) & ~d; A[ngoai] = [26, 14, 18, 255]; return A[..., :3], A[..., 3] > 127, (A.shape[1] / 2, 3)
VANGM = ['#4a2808', '#a86c14', '#e8ac34', '#ffdc78', '#fff8d4']; DO = ['#2c0810', '#7c1c24', '#c03c3c', '#e87868', '#ffc4b0']; GO = ['#1e1008', '#56341a', '#8c5c34', '#c08c58', '#e4bc8c']; TRANG = ['#3c4844', '#8ca098', '#c8d8d0', '#eef6f2', '#ffffff']
# đai: (ảnh, ô, đường cắt, điểm giữa, tỉ lệ); ống giáp: điểm neo là gan bàn chân, mép dưới ống cao hơn 4,4 đơn vị
TQ, TV = [(104, 294), (128, 297), (138, 303), (143, 300), (149, 298), (155, 300), (160, 303), (167, 294), (172, 294), (170, 303), (173, 316), (162, 323), (157, 320), (149, 326), (141, 320), (136, 325), (101, 317), (104, 306)], [(96, 291), (120, 294), (130, 303), (135, 298), (142, 296), (149, 299), (152, 303), (158, 292), (163, 292), (162, 303), (164, 316), (154, 322), (149, 318), (142, 324), (135, 318), (130, 323), (92, 316), (96, 305)]
DAI = {1: ('thophi', [(92, 281), (120, 284), (150, 285), (157, 281), (164, 281), (168, 284), (187, 278), (187, 291), (168, 296), (164, 303), (158, 303), (152, 298), (120, 297), (92, 292)], (140, 289), .212), 2: ('camve', [(90, 268), (122, 267), (134, 279), (146, 276), (156, 279), (162, 268), (171, 268), (171, 300), (160, 300), (155, 295), (146, 297), (136, 295), (130, 301), (88, 298)], (131, 285), .243), 3: ('tuyetvuong', TV, (129, 308), .285), 4: ('tuongquan', TQ, (138, 309), .285), 5: ('tuyetvuong', TV, (129, 308), .29)}
LT = [(90, 380), (95, 374), (105, 366), (112, 370), (117, 380), (118, 386), (113, 404), (100, 401), (90, 404)]; ONG = {1: ('bonloi', 4, [(303, 353), (341, 353), (339, 377), (303, 377)], 320, 377, .24), 2: ('camve', 0, [(84, 378), (92, 374), (100, 372), (108, 374), (113, 380), (118, 382), (113, 412), (84, 412)], 99, 412, .27), 3: ('tuongquan', 0, [(93, 376), (108, 363), (122, 377), (117, 387), (114, 393), (112, 404), (100, 401), (91, 405), (91, 384)], 104, 404, .28), 4: ('tuyetvuong', 0, LT, 103, 404, .29), 5: ('tuyetvuong', 0, LT, 103, 404, .3)}
def xanhlam(rgb): h, s, l = S.hsv(rgb.astype(np.uint8)); return (h > 185) & (h < 235)
def ngoc(mat, mau, tua): # ngọc bội: mặt khóa đai làm mặt ngọc, tua chuôi đao của Đao Khách làm tua
    k, (x0, y0, x1, y1) = {'camve': ('camve', (133, 276, 156, 297)), 'tuongquan': ('tuongquan', (136, 298, 161, 326)), 'tuyetvuong': ('tuyetvuong', (130, 296, 153, 323))}[mat]; rgb, m = o(k, 0); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; yy, xx = np.mgrid[y0:y1, x0:x1]; a, b = rgb[y0:y1, x0:x1], np.abs((xx - cx) / ((x1 - x0) / 2)) ** 1.7 + np.abs((yy - cy) / ((y1 - y0) / 2)) ** 1.7 < 1; a = nhuom(a, mau, None, .08, .8) if mau else a
    rgb, m = o('daokhach', 0); t, tm = nhuom(rgb[318:361, 21:41], tua, None, .08, .74), m[318:361, 21:41]; H, W = 6 + a.shape[0] + 38, 30; C = np.zeros((H, W, 3)); M = np.zeros((H, W), bool); C[:7, 14:17] = [40, 24, 20]; C[:7, 15] = tua_s(tua); M[:7, 14:17] = True
    y = 6 + a.shape[0] - 5; x = 15 - t.shape[1] // 2; q = C[y:y + 43, x:x + 20]; q[tm[:q.shape[0]]] = t[:q.shape[0]][tm[:q.shape[0]]]; M[y:y + 43, x:x + 20] |= tm[:q.shape[0]]; x = 15 - a.shape[1] // 2; q = C[6:6 + a.shape[0], x:x + a.shape[1]]; q[b] = a[b]; M[6:6 + a.shape[0], x:x + a.shape[1]] |= b; return C, M
def tua_s(cs): return [int(cs[2][i:i + 2], 16) for i in (1, 3, 5)]
def luu(ten, rgb, m, neo, s, J):
    if any(os.path.exists(f'{N.GOC}/{k}.webp') and ten in [q.format(t) for q in L for t in range(1, 6)] for k, L in N.TB.items()): print('giữ ảnh riêng:', ten); return
    m = m if ten.startswith('choang') else ~S.dil(~m, 1); ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; a = np.dstack([rgb, m * 255.])[y0:y1, x0:x1].clip(0, 255).astype(np.uint8); Image.fromarray(a).save(f'{RA}/{ten}.png'); J[ten] = [round(float(neo[0] - x0), 1), round(float(neo[1] - y0), 1), s]
def main():
    os.makedirs(RA, exist_ok=True); p = f'{RA}/neo.json'; J = json.load(open(p)) if os.path.exists(p) else {}
    rgb, m = mu('thophi'); luu('mu_nam_1_1', nhuom(rgb, THO), m, (132, 106), .178, J); rgb, m = mu('cungthu'); luu('mu_nam_1_2', rgb, m, (154, 141), .2, J); luu('mu_nam_2_2', nhuom(rgb, LAM, S.hsv(rgb.astype(np.uint8))[0] < 300), m, (154, 141), .2, J)
    rgb, m = mu('kimcang'); luu('mu_nam_1_5', rgb, m, (172, 160), .215, J); luu('mu_nu_2_5', rgb, m, (172, 160), .2, J); luu('mu_nu_1_4', nhuom(rgb, ['#4a1a14', '#a85438', '#e49a6c', '#ffd4a4', '#fff6e0'], S.hsv(rgb.astype(np.uint8))[0] < 80), m, (172, 160), .195, J); luu('mu_nam_1_3', nhuom(rgb, BAC, S.hsv(rgb.astype(np.uint8))[0] < 80), m, (172, 161), .195, J); luu('mu_nam_2_4', nhuom(rgb, NGOC, S.hsv(rgb.astype(np.uint8))[0] < 80), m, (172, 160), .205, J)
    rgb, m = mu('tuongquan'); luu('mu_nam_1_4', rgb, m, (178, 141), .235, J); rgb, m = mu('daokhach'); luu('mu_nam_2_1', rgb, m, (136, 117), .165, J); rgb, m = mu('camve'); luu('mu_nam_2_3', rgb, m, (190, 142), .19, J)
    rgb, m = mu('tuyetvuong'); h, s, v = S.hsv(rgb.astype(np.uint8)); lua = (v > .62); luu('mu_nam_2_5', nhuom(nhuom(rgb, LUA, lua, .3, .95), ['#0e0a10', '#2c222c', '#54444c', '#8c7468', '#c8a888'], ~lua, .05, .62), m, (191, 141), .225, J)
    for ten, *x in (('choang_1', 'tuongquan', ['#1c120a', '#4a321e', '#7c5a3a', '#a8845c', '#d0b088'], 1), ('choang_2', 'tuongquan', ['#0a1c14', '#1e4434', '#3c7658', '#6fa888', '#b4dcc4']), ('choang_3', 'tuyetvuong'), ('choang_4', 'tuongquan', None, 0, ['#5c3408', '#b87818', '#f0b838', '#ffe890', '#fffbe0']), ('choang_5', 'tuongquan', ['#06040e', '#16122a', '#2c2648', '#504878', '#8880b4'], 0, ['#5c3408', '#b87818', '#f0b838', '#ffe890', '#fffbe0'])): r, m_, n_ = choang(*x); luu(ten, r, m_, n_, .25, J)
    for ten, *x in (('choangq_1', 'tuongquan', ['#1c120a', '#4a321e', '#7c5a3a', '#a8845c', '#d0b088'], 0, ['#5c4a30', '#a08c64', '#d8c8a0', '#f0e6cc', '#ffffff']), ('choangq_2', 'tuongquan', ['#0a1c14', '#1a3c2c', '#2f6449', '#5f9c7c', '#b4dcc4'], 0, ['#2c4c1c', '#5c8c3c', '#9ccc68', '#d4f0a4', '#ffffff']), ('choangq_3', 'tuyetvuong', None, 0, ['#3c485c', '#8494a8', '#ccd8e4', '#f4f8fc', '#ffffff']), ('choangq_4', 'tuongquan', None, 0, ['#5c3408', '#b87818', '#f0b838', '#ffe890', '#fffbe0']), ('choangq_5', 'tuongquan', ['#06040e', '#16122a', '#2c2648', '#504878', '#8880b4'], 0, ['#5c3408', '#b87818', '#f0b838', '#ffe890', '#fffbe0'])): r, m_, n_ = choang(*x); luu(ten, r, m_, n_, .28, J)
    a = hao_quang(); luu('hao_5', a[..., :3], a[..., 3] > 127, (a.shape[1] / 2, a.shape[0] / 2), .155, J)
    for ten, k, i, (x0, y0, x1, y1), s, cs in (('giay_1', 'bonloi', 4, (303, 356, 358, 393), .225, ROM), ('giay_2', 'cungthu', 0, (167, 380, 219, 426), .235, None), ('giay_3', 'camve', 0, (139, 374, 191, 431), .235, None), ('giay_4', 'tuongquan', 0, (145, 374, 189, 421), .27, None), ('giay_5', 'tuyetvuong', 0, (136, 376, 179, 419), .28, None)):
        rgb, m = o(k, i); v = np.zeros_like(m); v[y0:y1, x0:x1] = m[y0:y1, x0:x1]
        if k == 'tuongquan': h, s_, l = S.hsv(rgb.astype(np.uint8)); v &= ~((h > 340) & (s_ > .35) | (h < 12) & (s_ > .4))
        if k == 'tuyetvuong': v &= vung(m.shape, [(139, 381), (150, 380), (153, 371), (164, 366), (170, 374), (168, 385), (165, 391), (163, 401), (171, 405), (174, 402), (180, 403), (180, 415), (170, 421), (143, 419), (139, 405), (141, 395)])
        lb, z = N.label(v); v = lb == int(np.argmax(z)); ys, xs = np.where(v); luu(ten, nhuom(rgb, cs) if cs else rgb, v, ((xs.min() + xs.max()) / 2 - 2, ys.max() + 1), s, J)
    for b, (k, L, neo, t) in DAI.items():
        rgb, m = o(k, 0); v = vung(m.shape, L) & m; q = xanhlam(rgb) & ~((np.hypot(np.mgrid[0:m.shape[0], 0:m.shape[1]][1] - 142, np.mgrid[0:m.shape[0], 0:m.shape[1]][0] - 309) < 11)); luu(f'dai_{b}', nhuom(rgb, VANGM, q, .1, .86) if b == 5 else rgb, v, neo, t, J)
    for b, (k, i, L, x, y, t) in ONG.items():
        rgb, m = o(k, i); v = vung(m.shape, L) & m; luu(f'ong_{b}', nhuom(rgb, {1: THO, 4: BAC, 5: VANGM}[b], None, .1, .84 if b > 1 else .6) if b in (1, 4, 5) else rgb, v, (x, y + 4.4 / t), t, J)
    for b, x in enumerate((('camve', GO, THO), ('camve', TRANG, NGOC), ('tuongquan', NGOC, LAM), ('tuongquan', None, DO), ('tuyetvuong', None, VANGM)), 1): C, M = ngoc(*x); luu(f'ngoc_{b}', C, M, (15, 0), .3, J)
    json.dump(J, open(p, 'w'), indent=0); print(len(J), 'món cắt từ ảnh của chủ dự án')
if __name__ == '__main__': main()
