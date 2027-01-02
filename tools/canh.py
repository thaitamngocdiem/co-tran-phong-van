"""Ba tranh cảnh của chủ dự án (tools/bg-goc) -> lớp nền: trời trôi, toàn cảnh đã khoét trời, vật lớp giữa, cành lá gần. Xuất .webp không mất nét.
Dùng: python3 tools/canh.py [balang truongbach congthanh]"""
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = os.path.join(ROOT, 'tools/bg-goc'); OUT = os.path.join(ROOT, 'assets/bg')
# troi: đường chân trời (trên là trời); cat: (dòng đáy dùng trong tranh, tỉ lệ); noi: nối liền mép trái phải; vat: vật cắt theo đa giác, kèm tỉ lệ
CANH = {
    'balang': dict(
        troi=[(0, 100), (60, 95), (110, 105), (150, 112), (230, 105), (262, 106), (300, 125), (330, 140), (352, 138), (360, 122), (382, 96), (404, 122), (412, 138), (470, 118), (510, 112), (560, 130), (620, 158), (672, 142), (710, 163), (750, 166), (800, 181), (850, 160), (890, 142), (930, 150), (968, 165), (985, 140), (1030, 104), (1060, 84), (1110, 79), (1150, 99), (1172, 118), (1225, 108), (1270, 125), (1310, 143), (1350, 138), (1400, 130), (1493, 128)],
        cat=(436, .74), noi=0, sao=(1365, 517, 24, 30),
        vat={
            'lieu': (1., [(762, 210), (728, 222), (712, 258), (706, 298), (716, 318), (728, 306), (742, 308), (752, 336), (742, 352), (728, 364), (794, 364), (778, 346), (784, 312), (800, 316), (806, 352), (818, 320), (835, 302), (832, 262), (818, 232), (792, 213)]),
            'lieu2': (1., [(1086, 218), (1064, 236), (1050, 278), (1046, 318), (1058, 322), (1074, 300), (1096, 306), (1110, 332), (1106, 357), (1158, 360), (1138, 338), (1132, 304), (1146, 300), (1161, 288), (1157, 250), (1134, 224), (1108, 217)]),
            'dao': (1.1, [(1195, 223), (1180, 258), (1166, 280), (1174, 294), (1196, 292), (1216, 302), (1222, 318), (1247, 317), (1241, 302), (1264, 300), (1280, 284), (1276, 254), (1247, 233), (1222, 220)]),
            'dinh': (.95, [(1352, 194), (1344, 206), (1310, 220), (1310, 236), (1334, 241), (1336, 292), (1320, 304), (1326, 321), (1372, 319), (1434, 313), (1442, 300), (1430, 290), (1426, 241), (1448, 225), (1412, 206), (1406, 193)]),
            'bang': (1., [(53, 464), (62, 453), (112, 448), (124, 460), (117, 476), (118, 522), (109, 522), (107, 510), (72, 510), (71, 532), (61, 532), (59, 478)]),
            'gieng': (1., [(353, 466), (411, 459), (413, 470), (405, 480), (406, 495), (413, 501), (411, 522), (385, 529), (357, 524), (355, 496), (359, 481)]),
            'thuyen': (.42, [(846, 565), (888, 556), (904, 530), (930, 524), (962, 524), (975, 541), (984, 507), (988, 508), (989, 536), (1009, 530), (1013, 538), (990, 571), (950, 583), (890, 588), (858, 580)]),
            'guong': (1., [(512 + 41 * np.cos(t), 455 + 47 * np.sin(t)) for t in np.linspace(0, 6.283, 40)])}),
    'truongbach': dict(
        troi=[(0, 0), (310, 0), (316, 40), (345, 54), (386, 54), (398, 84), (410, 120), (428, 112), (441, 62), (447, 58), (456, 90), (470, 118), (490, 112), (521, 95), (545, 118), (562, 132), (600, 160), (625, 153), (655, 180), (700, 166), (722, 149), (770, 167), (800, 166), (835, 133), (880, 150), (905, 130), (918, 112), (940, 116), (982, 62), (1020, 85), (1050, 118), (1090, 104), (1130, 126), (1165, 110), (1176, 88), (1190, 120), (1206, 104), (1215, 86), (1226, 110), (1236, 112), (1250, 70), (1290, 14), (1300, 0), (1493, 0)],
        cat=(430, .74), noi=0,
        vat={
            'thong': (1., None), # dựng đối xứng từ nửa phải cây thông mép trái
            'thapcanh': (1.05, [(1050, 178), (1088, 176), (1096, 194), (1123, 205), (1118, 213), (1105, 216), (1105, 245), (1098, 252), (1110, 310), (1098, 312), (1085, 302), (1081, 314), (1071, 314), (1062, 292), (1042, 308), (1030, 308), (1040, 250), (1031, 245), (1031, 216), (1014, 208), (1030, 198)]),
            'lolua': (.9, [(1012, 424), (1000, 440), (990, 448), (991, 460), (998, 470), (992, 491), (1001, 493), (1011, 482), (1021, 493), (1031, 491), (1025, 470), (1031, 460), (1032, 448), (1022, 438)]),
            'coc': (.95, [(1043, 424), (1060, 428), (1086, 420), (1116, 416), (1120, 474), (1080, 480), (1036, 484)])}),
    'congthanh': dict(
        troi=[(0, 236), (20, 250), (36, 262), (60, 250), (88, 262), (98, 255), (125, 200), (130, 190), (172, 170), (205, 184), (215, 163), (224, 163), (244, 218), (240, 250), (262, 262), (300, 268), (309, 252), (330, 236), (346, 236), (364, 262), (360, 288), (420, 284), (470, 300), (500, 286), (516, 282), (540, 294), (546, 274), (560, 268), (576, 284), (594, 282), (597, 256), (625, 246), (643, 260), (650, 276), (690, 266), (695, 238), (730, 206), (770, 199), (809, 230), (811, 258), (830, 248), (834, 232), (872, 215), (897, 242), (903, 200), (945, 178), (981, 200), (985, 232), (1000, 224), (1003, 166), (1024, 106), (1096, 58), (1194, 26), (1216, 50), (1282, 90), (1288, 108), (1310, 95), (1357, 131), (1360, 168), (1380, 166), (1400, 150), (1434, 116), (1493, 110)],
        cat=(452, .78), noi=0, lien=1, # trời liền tranh, không tách: khói tối trôi sau chòi canh sẽ lộ viền
        sao=(1373, 519, 30, 34),
        vat={
            'thapgo': (1., [(172, 169), (126, 196), (128, 206), (136, 210), (134, 244), (138, 252), (126, 384), (216, 388), (222, 384), (214, 252), (219, 244), (214, 208), (222, 204), (206, 184)]),
            'xehuc': (.95, [(178, 468), (318, 470), (326, 506), (312, 520), (312, 530), (332, 528), (352, 540), (334, 554), (306, 552), (308, 580), (292, 590), (154, 590), (152, 562), (160, 548), (154, 540), (154, 528), (168, 522), (158, 510)]),
            'nemda': (1., [(276, 411), (330, 388), (348, 388), (352, 430), (382, 444), (382, 458), (366, 474), (262, 468), (258, 450), (292, 444), (318, 412), (282, 424)]),
            'lolua': (.85, [(377, 566), (368, 582), (358, 590), (360, 600), (366, 606), (361, 621), (371, 622), (380, 616), (390, 622), (397, 619), (392, 606), (399, 598), (399, 588), (388, 578)]),
            'cong': (.9, [(864, 282), (1074, 282), (1074, 300), (1066, 312), (1066, 448), (1000, 452), (864, 452), (868, 318), (864, 300)]),
            'congtrong': (1., [(1256, 306), (1338, 306), (1338, 332), (1400, 332), (1402, 306), (1450, 306), (1450, 528), (1256, 528)]),
            'thapda': (.95, [(1310, 95), (1236, 132), (1236, 142), (1250, 150), (1236, 172), (1236, 310), (1348, 310), (1348, 174), (1338, 150), (1358, 138), (1356, 130)])}),
}

# nền tranh còn dính quanh vật: xoá phần liền mép đa giác có màu nền (r, g, b, độ sáng) -> True là nền
NEN = {
    'lieu': lambda r, g, b, l: ~((g - b > 26) & (g > r - 14) | (l < 104)), 'lieu2': lambda r, g, b, l: ~((g - b > 34) & (g > r - 14) & (l > 84) | (l < 92) & (r > b + 4)),
    'dao': lambda r, g, b, l: ~((r - g > 16) | (l < 110) & (r > g - 2)), 'dinh': lambda r, g, b, l: (g > r + 5) & (g > b + 8) | (l > 170) & (b > r - 12),
    'bang': lambda r, g, b, l: (g > r - 6) & (g > b + 12), 'gieng': lambda r, g, b, l: (g > r + 2) & (g > b + 16), 'thuyen': lambda r, g, b, l: b > r + 6,
    'co': lambda r, g, b, l: b > r + 9, 'coc': lambda r, g, b, l: (b > r + 13) & (l > 96), 'thapcanh': lambda r, g, b, l: (b > r + 22) & (l > 92) & (l < 214), 'lolua': lambda r, g, b, l: (b > r + 10) & (l > 70),
    'thapgo': lambda r, g, b, l: (l > 112) & (r - b < 46), 'nemda': lambda r, g, b, l: (g > r - 12) & (l > 66) & (l < 118) & (r - b < 34)}
def quant(a, n): return np.asarray(Image.fromarray(a.clip(0, 255).astype(np.uint8)).quantize(n, Image.Quantize.MEDIANCUT, kmeans=1, dither=Image.Dither.NONE).convert('RGB'))
def shrink(rgb, m, k):
    """thu nhỏ có nhân mặt nạ để mép không ám màu nền"""
    H, W = m.shape; w, h = max(1, round(W * k)), max(1, round(H * k)); f = Image.Resampling.BOX if k <= 1 else Image.Resampling.BICUBIC; A = np.asarray(Image.fromarray(m.astype(np.float32)).resize((w, h), f)); C = np.stack([np.asarray(Image.fromarray((rgb[..., i] * m).astype(np.float32)).resize((w, h), f)) for i in range(3)], -1)
    return C / np.maximum(A, .01)[..., None], A
def poly(pts, shape): im = Image.new('L', (shape[1] * 3, shape[0] * 3)); ImageDraw.Draw(im).polygon([(x * 3, y * 3) for x, y in pts], fill=255); return np.asarray(im.resize((shape[1], shape[0]), Image.Resampling.BOX)) / 255.
def fill(a, ok):
    """lấp lỗ bằng trung bình có trọng số, thu nhỏ rồi phóng lại nhiều bậc nên không để lại sọc"""
    L = [(a * ok[..., None], ok.astype(np.float32))]; rs = lambda x, wh, f: np.asarray(Image.fromarray(x.astype(np.float32)).resize(wh, f))
    while max(L[-1][1].shape) > 1: c, w = L[-1]; wh = (max(1, w.shape[1] // 2), max(1, w.shape[0] // 2)); L.append((np.stack([rs(c[..., i], wh, Image.Resampling.BOX) for i in range(3)], -1), rs(w, wh, Image.Resampling.BOX)))
    o = L[-1][0] / np.maximum(L[-1][1], 1e-4)[..., None]
    for c, w in L[-2::-1]: up = np.stack([rs(o[..., i], (w.shape[1], w.shape[0]), Image.Resampling.BICUBIC) for i in range(3)], -1); t = np.clip(w * 1.6, 0, 1)[..., None]; o = up * (1 - t) + c / np.maximum(w, 1e-4)[..., None] * t
    return o
def unstar(a, q):
    """dấu sao của công cụ tạo ảnh: tô lại bằng mảng ngay bên cạnh"""
    cx, cy, rx, ry = q; yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; m = (abs(xx - cx) / rx) ** .62 + (abs(yy - cy) / ry) ** .62 < 1.02; m3 = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    b = a.copy(); d = rx * 2 + 4; src = np.roll(a, d, 1); b[m3] = src[m3]; blur = np.asarray(Image.fromarray(b.astype(np.uint8)).filter(ImageFilter.GaussianBlur(1))); e = m3 & ~m; b[e] = blur[e]; return b
def save(rgb, m, name, n):
    q = quant(rgb, n); o = np.dstack([q, np.where(m, 255, 0).astype(np.uint8)]); o[~m] = 0; Image.fromarray(o).save(f'{OUT}/{name}.webp', lossless=True, quality=100, method=6); print(name, o.shape[1], 'x', o.shape[0], os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB')

def bake(n):
    C = CANH[n]; a = np.asarray(Image.open(f'{SRC}/{n}.png').convert('RGB')).astype(np.float32).copy(); H, W = a.shape[:2]
    if 'sao' in C: a = unstar(a, C['sao']).astype(np.float32)
    xs = np.arange(W); line = np.interp(xs, *zip(*C['troi'])); yy = np.arange(H)[:, None]; r, g, b = a[..., 0], a[..., 1], a[..., 2]; lum = a @ np.array([.3, .59, .11]); sky = yy < line[None]
    if n == 'balang': # cành đào và tre vươn lên trời thuộc về lớp đất
        branch = ((r - g > 26) & (r - b > 6)) | (lum < 138) | ((g - r > 10) & (g - b > 14) & (lum < 172)); near = (xs[None] < 356) | (xs[None] > 1210); sky &= ~(branch & near)
    # trời: bỏ viền sát đất, chỗ bị che lấp loang dần từ vùng trời thật (kim tự tháp push-pull)
    bot, k = C['cat']; cover = ~sky; pad = Image.fromarray((cover * 255).astype(np.uint8))
    for _ in range(5): pad = pad.filter(ImageFilter.MaxFilter(5))
    bad = np.asarray(pad) > 0
    if n == 'balang': bad = bad | ((xs[None] < 372) & (yy < 168) & ((r - g > 7) | (g - r > 2) & (g - b > 12) | (lum < 186)))
    s = fill(a[:bot], ~bad[:bot]); soft = np.asarray(Image.fromarray((bad[:bot] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7)))[..., None] / 255.; soft = np.maximum(soft, bad[:bot, :, None] * 1.); s = a[:bot] * (1 - soft) + s * soft
    sh = min(bot, int(line.max()) + 30); q, _ = shrink(s[:sh], np.ones((sh, W)), k); B = 120; w = q.shape[1]; t = np.linspace(0, 1, B)[None, :, None]; t = t * t * (3 - 2 * t); o = q[:, :w - B].copy(); o[:, :B] = q[:, w - B:] * (1 - t) + q[:, :B] * t
    if not C.get('lien'): save(o, np.ones(o.shape[:2], bool), n + '_troi', 72)
    # toàn cảnh đã khoét trời
    q, A = shrink(a[:bot], np.ones((bot, W), np.float32) if C.get('lien') else (~sky[:bot]).astype(np.float32), k); m = A > .5
    if C['noi']:
        B = round(C['noi'] * k); w = q.shape[1]; t = np.linspace(0, 1, B)[None, :]; t = t * t * (3 - 2 * t); dth = (np.indices((q.shape[0], B)).sum(0) % 2 * .5 + np.indices((q.shape[0], B))[0] % 2 * .25 + .12); o = q[:, :w - B].copy(); mo = m[:, :w - B].copy(); L, R = q[:, w - B:], q[:, :B]; mL, mR = m[:, w - B:], m[:, :B]; both = mL & mR; o[:, :B] = np.where(both[..., None], L * (1 - t[..., None]) + R * t[..., None], np.where(mL[..., None], L, R)); mo[:, :B] = both | (mL & (t < dth)) | (mR & (t > dth)); q, m = o, mo
    save(q, m, n + '_canh', 128); META = {'w': q.shape[1], 'h': q.shape[0], 'k': k, 'sky': round(sh * k), 'dat': round(bot * k)}
    # vật lớp giữa
    items, parts, x = {}, [], 0
    for name, (z, pts) in C['vat'].items():
        if name == 'thong': c = a[56:293, 44:106]; rr, gg, bb = c[..., 0], c[..., 1], c[..., 2]; h, w = c.shape[:2]; yy2, xx2 = np.mgrid[0:h, 0:w]; lim = np.interp(yy2[:, 0], [0, 12, 30, 80, 150, 200, 222, 236], [-.4, 2.5, 9, 30, 48, 56, 10, 8]); rag = (5 * np.sin(yy2[:, 0] * .9) + 4 * np.sin(yy2[:, 0] * .37 + 1)) * np.clip(lim / 20, .3, 1); M = (xx2 <= (lim + rag * (lim > 12))[:, None]).astype(np.float32); c = np.concatenate([c[:, ::-1], c], 1); M = np.concatenate([M[:, ::-1], M], 1)
        else: P = np.array(pts); x0, y0 = np.floor(P.min(0)).astype(int) - 1; x1, y1 = np.ceil(P.max(0)).astype(int) + 2; x0, y0 = max(0, x0), max(0, y0); M = poly([(px - x0, py - y0) for px, py in pts], (y1 - y0, x1 - x0)); c = a[y0:y1, x0:x1][:M.shape[0], :M.shape[1]]; M = M[:c.shape[0], :c.shape[1]]
        if name in NEN:
            from sheetlib import label
            c0 = c[..., 0], c[..., 1], c[..., 2]; bg = NEN[name](*c0, c @ np.array([.3, .59, .11])) & (M > .5); lb, zb = label(bg | (M <= .5), False); edge = set(np.unique(lb[M <= .5])) - {0}; kill = np.isin(lb, list(edge)) & bg
            if name in ('coc', 'thapcanh', 'co', 'lieu', 'dao'): kill |= bg & np.isin(lb, [i for i in range(1, len(zb)) if zb[i] > 22])
            M = M * ~kill; lb, zb = label(M > .5); M = M * np.isin(lb, [i for i in range(1, len(zb)) if zb[i] > max(zb) * .04])
        q, A = shrink(c, M, z); m = A > .5; q = quant(q, 64).astype(np.float32); e = np.zeros_like(m); e[1:] |= ~m[:-1]; e[:-1] |= ~m[1:]; e[:, 1:] |= ~m[:, :-1]; e[:, :-1] |= ~m[:, 1:]; q[e & m] *= .5; o = np.dstack([q.clip(0, 255).astype(np.uint8), np.where(m, 255, 0).astype(np.uint8)]); o[~m] = 0; ys = np.where(m.any(1))[0]; xs2 = np.where(m.any(0))[0]; parts.append((name, o[ys[0]:ys[-1] + 1, xs2[0]:xs2[-1] + 1]))
    if n == 'balang': # cành đào trên cao làm lớp gần
        c = a[0:152, 0:352]; M = (((c[..., 0] - c[..., 1] > 26) & (c[..., 0] - c[..., 2] > 6)) | (c @ np.array([.3, .59, .11]) < 128) | ((c[..., 1] - c[..., 0] > 6) & (c[..., 1] - c[..., 2] > 30))); lim = np.interp(np.arange(352), [0, 60, 110, 150, 240, 352], [152, 140, 152, 128, 148, 90]); M &= np.arange(152)[:, None] < lim[None]; M &= ~((c[..., 1] > c[..., 0] + 3) & (np.arange(152)[:, None] > 104) & (np.arange(352)[None] < 92))
        from sheetlib import label
        # mép cắt thẳng của tranh đổi thành viền tròn như chùm hoa; lật dọc để thân mọc từ mép trên màn hình xuống
        Y, X = np.mgrid[0:152, 0:352]; rr = np.random.default_rng(5); keep = (X > 15) & (Y > 15) | (Y > 96)
        for q in range(0, 352, 11): keep |= (X - q - 12) ** 2 + (Y - 16 - rr.integers(0, 5)) ** 2 < rr.integers(7, 13) ** 2
        for q in range(12, 100, 11): keep |= (X - 17 - rr.integers(0, 4)) ** 2 + (Y - q) ** 2 < rr.integers(7, 13) ** 2
        M &= keep; lb, zb = label(M); M = np.isin(lb, [i for i in range(1, len(zb)) if zb[i] > 90]); c = c[::-1]; M = M[::-1]; parts.append(('canh', np.dstack([quant(c, 48), np.where(M, 255, 0).astype(np.uint8)]) * (M[..., None] > 0)))
    HH = max(p.shape[0] for _, p in parts); at = np.zeros((HH, sum(p.shape[1] + 2 for _, p in parts), 4), np.uint8)
    for name, p in parts: at[HH - p.shape[0]:, x:x + p.shape[1]] = p; items[name] = [x, HH - p.shape[0], p.shape[1], p.shape[0]]; x += p.shape[1] + 2
    Image.fromarray(at.astype(np.uint8)).save(f'{OUT}/{n}_vat.webp', lossless=True, quality=100, method=6); print(n + '_vat', at.shape[1], 'x', at.shape[0], os.path.getsize(f'{OUT}/{n}_vat.webp') // 1024, 'KB', list(items)); return n, META, items

def chay(n): return bake(n) if n in CANH else bake_tranh(n)
def bake_hall(k=.5):
    """đại điện cho cách vẽ nhẹ: tượng Phật lớn rồi hành lang gập lại, hai đầu nối liền nhau"""
    import tranhcanh as T
    a = 255 * (1 - (1 - T.tranh('cave') / 255) ** 1.22); z = a.shape[1] / 2000; d = lambda p, q: a[:round(756 * z), round(min(p, q) * z):round(max(p, q) * z)][:, ::1 if q > p else -1]; c = np.concatenate([d(1170, 1965), d(1482, 1170), d(1170, 1482), d(1482, 1170)], 1).copy(); cr, cm = T.thu(T.cat('cave', 'cot')[0], 1.22); cr = 255 * (1 - (1 - cr / 255) ** 1.22); y0, x0 = round(708 * z) - cm.shape[0], round(795 * z) - cm.shape[1] // 2; y1 = max(0, -y0); v = c[y0 + y1:y0 + cm.shape[0], x0:x0 + cm.shape[1]]; v[cm[y1:]] = cr[y1:][cm[y1:]] # cột che mối nối
    q, _ = shrink(c, np.ones(c.shape[:2], np.float32), k / z); save(q, np.ones(q.shape[:2], bool), 'hall_canh', 160); return {'w': q.shape[1], 'h': q.shape[0]}
def bake_tranh(n):
    """tranh 21:9 của chủ dự án (tools/tranhcanh.py): toàn cảnh liền trời và vật gần"""
    import tranhcanh as T
    a = T.tranh(n); z = a.shape[1] / 2000; bot, k, V = T.NHE[n]; tang = 1.22 if n == 'cave' else 1.; a = 255 * (1 - (1 - a / 255) ** tang) if tang > 1 else a; q, _ = shrink(a[:round(bot * z)], np.ones((round(bot * z), a.shape[1]), np.float32), k / z); save(q, np.ones(q.shape[:2], bool), n + '_canh', 160); META = {'w': q.shape[1], 'h': q.shape[0], 'k': k, 'sky': 0, 'dat': q.shape[0]}; parts = []
    for ten, s in V.items():
        c, m = T.thu(T.cat(n, ten)[0], s / z); c = quant(c, 64).astype(np.float32); e = np.zeros_like(m); e[1:] |= ~m[:-1]; e[:-1] |= ~m[1:]; e[:, 1:] |= ~m[:, :-1]; e[:, :-1] |= ~m[:, 1:]; c[e & m] *= .6; o = np.dstack([c, m * 255.]).astype(np.uint8); o[~m] = 0; ys, xs = np.where(m.any(1))[0], np.where(m.any(0))[0]; parts.append((ten, o[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]))
    HH = max(p.shape[0] for _, p in parts); at = np.zeros((HH, sum(p.shape[1] + 2 for _, p in parts), 4), np.uint8); x = 0; it = {}
    for ten, p in parts: at[HH - p.shape[0]:, x:x + p.shape[1]] = p; it[ten] = [x, HH - p.shape[0], p.shape[1], p.shape[0]]; x += p.shape[1] + 2
    Image.fromarray(at).save(f'{OUT}/{n}_vat.webp', lossless=True, quality=100, method=6); print(n + '_vat', at.shape[1], 'x', HH, os.path.getsize(f'{OUT}/{n}_vat.webp') // 1024, 'KB', list(it)); return n, META, it

if __name__ == '__main__':
    import tranhcanh
    from concurrent.futures import ProcessPoolExecutor
    L = sys.argv[1:] or [*CANH, *tranhcanh.NHE]; p = f'{OUT}/bg.json'; J = json.load(open(p))
    with ProcessPoolExecutor(3) as ex:
        for n, m, it in ex.map(chay, L): J[n + '_canh'] = m; J[n + '_vat'] = it
    if 'cave' in L: J['hall_canh'] = bake_hall()
    J = {k: v for k, v in J.items() if not k.endswith(('_far', '_mid'))}
    json.dump(J, open(p, 'w'), separators=(',', ':'))
