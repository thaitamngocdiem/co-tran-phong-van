"""Nhập ảnh của chủ dự án (tạo theo docs/cau-lenh-anh.md): quái, boss, NPC lưới 4 x 3; trang bị lưới 5 x 2.
Tự cắt ô, khử nền trắng hoặc xám, khử dấu sao, canh chân, giữ nguyên cỡ và điểm đứng như hình cũ nên máu, đòn, tầm đánh không đổi. Xuất bản nét (assets/hd) và bản thường (assets/sprites).
Dùng: python3 -B tools/nhapanh.py <ảnh...> [--thu]     tên file quyết định ảnh là gì: mangxa.png, kimcang.png, npc-1.png, mu-nam.png...
--thu: chỉ kiểm tra và vẽ bản xem trước ở .shots/nhap, không ghi vào game. Ảnh gốc được cất ở tools/anh-goc/."""
import json, os, re, shutil, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
from sheetlib import label
import sheets as S
from khunganh import QUAI, BOSS
ROOT = S.ROOT; XEM = f'{ROOT}/.shots/nhap'; GOC = f'{ROOT}/tools/anh-goc'; DO = f'{ROOT}/tools/ngoaitrang-goc'
# động tác -> các ô (0-11); ^n: nhấc n điểm cho có nhịp
AQ = {'idle': '0 0 1 1', 'run': '2 3^1 3 4 5^1 5', 'wind': '6', 'a1': '6 7 8 8', 'a2': '6 9 9 9 9', 'hurt': '10', 'down': '11'}
AB = {'idle': '0 0 1 1', 'run': '2 2^2 2^1 3 3^2 3^1', 'wind': '4', 'a1': '4 5 6 6', 'a2': '7 7^6 8 8 8', 'hurt': '10', 'down': '11'}
CUNG = {**AQ, 'wind': '6 6 7', 'a1': '8 8', 'a2': '9 9'}; RAN = {**AQ, 'idle': '0 0 0 1 1 1', 'a2': '6 9 9 9', 'down': '10 11'}; RANB = {**AB, 'idle': '0 0 0 1 1 1', 'a2': '7 7^6 8 8', 'down': '10 11'}; BON = {**AQ, 'a2': '6 9 9 9'}
# ~: co thân 1,5% cho có nhịp thở (ảnh chỉ có một ô đứng yên)
RIENG = {'cungthu': CUNG, 'mangxa': {'idle': '0 0 0 6 6 6', 'run': '2 2^1 2^1 3 3^1 3^1', 'wind': '1', 'a1': '4 10 5 5', 'a2': '8 7 7 7', 'hurt': '9', 'down': '9 11'}, 'bangtang': {'idle': '0 0 0~ 0~', 'run': '1 2 2^1 3 3^1 1', 'wind': '4', 'a1': '4 5 7 7', 'a2': '8 6 6 6 6', 'hurt': '9', 'down': '10 11'}, 'mangvuong': RANB, 'bocap': BON, 'nganlang': BON, 'tuyetlang': BON}
# ảnh có tư thế riêng, không theo khung mẫu: hoành độ điểm đứng trong từng ô, tính theo ảnh rộng 1344
DUNG = {'mangxa': [126, 126, 146, 150, 126, 126, 126, 126, 126, 126, 126, 142], 'tuyetlang': [143, 143, 148, 148, 148, 148, 148, 150, 143, 150, 150, 138], 'bangtang': [101, 76, 75, 69, 158, 112, 78, 78, 131, 142, 142, 150]}
# khói, băng, vệt chém vẽ liền vào hình: (ô, ngưỡng sáng, vùng). Phần nhạt thông với nền trong vùng bị gỡ, gặp viền đậm thì dừng. ngưỡng 0: cắt hết vùng
h_ = lambda a, b, c, d: [(a, b), (c, b), (c, d), (a, d)]
KHOI = {
    'mangxa': [(5, .55, [(256, 40), (324, 40), (324, 100), (292, 100), (282, 76), (258, 72)]), (7, .5, [(126, 217), (148, 205), (185, 193), (222, 180), (246, 160), (262, 164), (262, 217)]), (7, .6, [(167, 160), (180, 140), (206, 134), (216, 118), (223, 118), (222, 140), (210, 148), (190, 154)]), (7, .9, h_(52, 160, 90, 178)), (1, .9, h_(90, 110, 125, 140)), (5, .9, h_(92, 124, 120, 138)), (7, 0, [(128, 217), (150, 210), (185, 200), (205, 190), (225, 180), (246, 165), (262, 165), (262, 217)])],
    'tuyetlang': [(0, 0, [(287, 60), (312, 60), (312, 94), (279, 94), (279, 71)]), (5, .7, [(56, 112), (97, 116), (100, 128), (106, 140), (56, 140)]), (5, .9, h_(100, 112, 116, 128)), (8, .74, [(286, 15), (318, 15), (318, 130), (252, 132), (224, 128), (200, 142), (196, 132), (226, 116), (244, 100), (262, 90), (266, 70), (283, 56)]), (8, .9, h_(196, 116, 218, 136))],
    'bangtang': [(0, 0, h_(0, 178, 55, 234)), (0, .8, h_(80, 192, 174, 228)), (8, .8, h_(100, 192, 228, 226)), (5, .8, h_(60, 166, 94, 190)), (0, 0, h_(160, 184, 210, 234)), (0, 0, [(84, 207), (109, 209), (108, 222), (84, 223)]), (0, 0, h_(0, 228, 210, 234)), (5, 0, h_(0, 148, 61, 190)), (5, 0, h_(91, 172, 132, 190)), (8, 0, h_(22, 178, 69, 232)), (8, 0, [(109, 209), (155, 211), (155, 224), (109, 224)]), (8, 0, h_(194, 182, 230, 232)), (8, 0, h_(22, 224, 230, 232)), (0, .6, [(18, 38), (78, 50), (80, 62), (87, 72), (86, 84), (18, 84)]), (0, .6, h_(129, 60, 154, 86)), (0, .9, [(62, 112), (74, 120), (76, 156), (64, 158)]), (0, .6, h_(0, 176, 56, 234)), (0, .6, [(82, 201), (112, 204), (110, 224), (82, 228)]), (0, .6, h_(159, 176, 210, 234)), (0, .6, h_(0, 224, 210, 234)), (0, .6, h_(140, 221, 160, 234)), (0, .9, h_(158, 14, 208, 76)),
        (1, .6, [(0, 38), (48, 48), (56, 64), (68, 70), (62, 78), (0, 78)]), (1, .9, h_(134, 14, 186, 76)), (2, .6, [(0, 48), (40, 52), (50, 64), (62, 70), (60, 79), (0, 79)]), (2, .9, h_(128, 14, 186, 78)), (3, .6, [(0, 48), (40, 54), (48, 66), (58, 70), (54, 79), (0, 79)]), (3, .9, h_(126, 14, 180, 76)),
        (4, .6, [(96, 20), (128, 32), (136, 50), (137, 62), (96, 58)]), (4, .72, h_(0, 6, 86, 104)), (5, .55, [(0, 148), (63, 148), (66, 178), (62, 188), (0, 188)]), (5, .6, h_(60, 179, 126, 188)), (5, .66, [(200, 112), (246, 120), (250, 134), (262, 150), (200, 150)]), (5, .9, h_(238, 88, 304, 148)), (6, 0, h_(140, 192, 294, 206)), (7, .9, h_(202, 56, 264, 114)),
        (8, .72, [(0, 0), (80, 0), (80, 64), (74, 100), (0, 100)]), (8, .6, [(22, 176), (74, 186), (73, 232), (22, 232)]), (8, .62, [(106, 198), (122, 184), (130, 201), (152, 205), (160, 208), (156, 222), (110, 224)]), (8, .6, [(190, 180), (230, 180), (230, 232), (168, 232), (192, 220)]), (8, .6, h_(22, 222, 230, 232)), (9, .9, h_(0, 24, 58, 78)), (10, .9, h_(0, 12, 64, 74)), (11, .74, h_(0, 0, 320, 128))]}
def khu_khoi(k, C, W):
    z = W / 1344
    for i, c in enumerate(C):
        L = [q for q in KHOI.get(k, []) if q[0] == i]
        if k not in KHOI or c is None: continue
        rgb, m, x0, y0 = c; l = rgb.astype(float) @ np.array([.3, .59, .11]) / 255
        for _, T, P in L:
            v = Image.new('L', m.shape[::-1], 0); ImageDraw.Draw(v).polygon([(x * z, y * z) for x, y in P], fill=255); v = np.asarray(v) > 0
            if not T: m = m & ~v; continue
            p = v & (l > T) & m; n = S.dil(~m, 1) | (rgb.min(2) > 236); lb, sz = label(p, False); ok = np.unique(lb[p & n]); b = np.isin(lb, ok[ok > 0]); m = m & ~(S.dil(b, 1) & (l > T * .8) & v if T < .85 else b)
        lb, sz = label(m); m = lb == int(np.argmax(sz)); ys, xs = np.where(m); C[i] = (rgb[ys.min():ys.max() + 1], m[ys.min():ys.max() + 1], x0, y0 + ys.min())
    return C
NPC = {'npc-1': ('gacai', 'thap', 'loi', 'quan'), 'npc-2': ('sugia', 'bang', 'phuxe', 'ren'), 'npc-3': ('may', 'cao', 'su', 'suquan'), 'dan-1': ('batu', 'basen', 'lam', 'cout'), 'dan-2': ('namcui', 'bay', 'khach', 'co')} # dan: dân làng, hàng 2 và 3 là hai bước đi
TB = {'mu-nam': ('mu_nam_1_{}', 'mu_nam_2_{}'), 'mu-nu': ('mu_nu_1_{}', 'mu_nu_2_{}'), 'choang': ('choang_{}', 'choangq_{}'), 'vai': ('vai_{}', 'vaiq_{}'), 'giay': ('giay_{}', 'ong_{}'), 'ngoc-dai': ('ngoc_{}', 'dai_{}')}
def tach(im):
    """mặt nạ vật: loang màu nền từ mép vào, thêm các lỗ kín phẳng đúng màu nền"""
    a = im.astype(int); H, W, _ = a.shape; v = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]); nen = np.median(v, 0); d = np.abs(a - nen).max(2); sai = 20 if nen.mean() > 225 else 26
    z = max(1, round(W / 1400)); g = d <= sai; nho = g[::z, ::z]; lb, sz = label(nho, False); mep = set(np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))) - {0}; bg = np.isin(lb, list(mep)); dn = d[::z, ::z]
    for i in range(1, len(sz)):
        if i not in mep and sz[i] >= 24 and dn[lb == i].mean() < 5: bg |= lb == i
    bg = np.repeat(np.repeat(bg, z, 0), z, 1)[:H, :W]; bg = np.pad(bg, ((0, H - bg.shape[0]), (0, W - bg.shape[1])), constant_values=True); bg = bg & g if z == 1 else S.dil(bg, z) & g; return ~bg, nen
def bo_sao(im):
    """dấu sao mờ ở góc dưới phải là lớp trắng có độ trong cố định (tools/sao.png đo trên nền xám): tính ngược ra màu gốc. Chỉ làm khi viền sao thật sự biến mất"""
    H, W, _ = im.shape; z = W / 2720; r = round(54 * z); y, x = int(H * .9215), int(W * .956)
    if r < 12 or abs(W / H - 16 / 9) > .03: return im
    s = np.asarray(Image.open(f'{ROOT}/tools/sao.png').resize((r * 2, r * 2), Image.Resampling.BICUBIC)).astype(float) / 255 / 2.5; o = im.astype(float); best = None; vien = np.hypot(*np.gradient(s)) > .03 / max(z, .3)
    do = lambda q: np.abs(np.diff(q.mean(2), axis=0, append=0))[vien].mean() + np.abs(np.diff(q.mean(2), axis=1, append=0))[vien].mean()
    for dy in range(-4, 5):
        for dx in range(-4, 5):
            c = o[y + dy - r:y + dy + r, x + dx - r:x + dx + r]
            if c.shape[:2] != s.shape: continue
            q = np.clip((c - s[..., None] * 255) / (1 - s[..., None]), 0, 255); d = do(c) - do(q)
            if best is None or d > best[0]: best = (d, dy, dx, q, do(c))
    if not best or best[0] < .6 or best[0] < best[4] * .12: return im
    _, dy, dx, q, _ = best; o[y + dy - r:y + dy + r, x + dx - r:x + dx + r] = q; return o.round().astype(np.uint8)
def o_luoi(im, cot, hang):
    """chia khối liền về từng ô theo tâm; trả về [(màu, mặt nạ, x0, y0)] và danh sách lỗi"""
    m, nen = tach(im); H, W = m.shape; z = max(1, round(W / 1400)); lb, sz = label(m[::z, ::z]); cw, ch = W / cot / z, H / hang / z; loi = []; o = {i: [] for i in range(cot * hang)}; to = max(sz[1:] or [0])
    for i in range(1, len(sz)):
        if sz[i] < 6: continue
        y, x = np.where(lb == i); cx, cy = (x.min() + x.max()) / 2, (y.min() + y.max()) / 2; c, h = min(cot - 1, int(cx / cw)), min(hang - 1, int(cy / ch))
        if sz[i] > to * .1 and (x.max() - x.min() > cw * 1.25 or y.max() - y.min() > ch * 1.25): loi.append(f'hai hình dính nhau quanh hàng {h + 1}, cột {c + 1}')
        o[h * cot + c].append((sz[i], i))
    lo, ls = label(~m[::z, ::z], False); out = [] # lo: các lỗ nền bên trong hình
    for k in range(cot * hang):
        ten = f'hàng {k // cot + 1}, cột {k % cot + 1}'
        if not o[k] or max(o[k])[0] < to * .04: loi.append(f'thiếu hình ở {ten}'); out.append(None); continue
        big = max(o[k])[0]; giu = [i for n, i in o[k] if n >= big * .012]; y, x = np.where(lb == max(o[k])[1]); bx = (x.min() - cw * .1, x.max() + cw * .1, y.min() - ch * .1, y.max() + ch * .1); co = {i: n for n, i in o[k]}; giu = [i for i in giu if co[i] >= big * .3 or sao_khong(im[::z, ::z], lb == i, bx)] # bỏ dấu sao, chấm rời
        q = np.isin(lb, giu); ys, xs = np.where(q)
        for i in np.unique(lo[ys.min():ys.max() + 1, xs.min():xs.max() + 1]): # lòng trắng mắt, răng: lỗ nhỏ trên đầu, quanh nó là da mặt; khe giữa giáo và người thì quanh là giáp, vải
            if i and 5 < ls[i] < 330 * (W / z / 1400) ** 2 and np.where(lo == i)[0].mean() < ys.min() + (ys.max() - ys.min()) * .44 and la_mat(im[::z, ::z], lo == i): v = lo == i; m |= np.pad(np.repeat(np.repeat(S.dil(v, 1), z, 0), z, 1), ((0, max(0, H - v.shape[0] * z)), (0, max(0, W - v.shape[1] * z))))[:H, :W]; q = q | v
        ys, xs = np.where(q); y0, y1, x0, x1 = ys.min() * z, min(H, (ys.max() + 1) * z), xs.min() * z, min(W, (xs.max() + 1) * z); mm = np.repeat(np.repeat(q, z, 0), z, 1)[:H, :W]; mm = np.pad(mm, ((0, H - mm.shape[0]), (0, W - mm.shape[1]))) & m
        vien = (x0 < W * .004) + (x1 > W * .996) + (y0 < H * .004) + (y1 > H * .996)
        if vien: loi.append(f'hình ở {ten} bị cắt mép ảnh')
        out.append((im[y0:y1, x0:x1], mm[y0:y1, x0:x1], x0, y0))
    return out, loi, nen
def la_mat(im, v): # phần da trong vành rộng quanh lỗ
    y, x = np.where(v); a, b = max(0, y.min() - 14), max(0, x.min() - 14); q = v[a:y.max() + 15, b:x.max() + 15]; c = im[a:y.max() + 15, b:x.max() + 15]; r = S.dil(q, 11) & ~S.dil(q, 3); h, s, l = S.hsv(c); return ((h > 10) & (h < 42) & (s > .12) & (s < .6) & (l > .7) & (c.min(2) < 244))[r].mean() > .3
def sao_khong(im, q, bx): # giữ khối rời nếu nó nằm sát thân và không phải chấm sáng nhạt như dấu sao
    y, x = np.where(q); cx, cy = x.mean(), y.mean(); c = im[q].mean(0); nhat = c.min() > 170 and c.max() - c.min() < 40; return bx[0] <= cx <= bx[1] and bx[2] <= cy <= bx[3] and not (nhat and len(x) < 900)
def thu_nho(c, t, cao=1):
    """thu về cỡ game, cạnh cứng, viền tối như các hình khác"""
    rgb, m, *_ = c; a = np.dstack([rgb.astype(float), m * 255.]); a[..., :3] *= a[..., 3:] / 255; w, h = max(1, round(m.shape[1] * t)), max(1, round(m.shape[0] * t * cao)); r = np.stack([np.asarray(Image.fromarray(a[..., i].astype(np.float32)).resize((w, h), Image.Resampling.BOX if t < .5 else Image.Resampling.LANCZOS)) for i in range(4)], -1); return S.harden(np.clip(r, 0, 255), soft=.45)
def ghi(key, fr, hd, org):
    S.HD = 1.5 if hd else 1; S.OUT = f'{ROOT}/assets/' + ('hd' if hd else 'sprites'); S.pack(key, fr, org)
def dat(im, x, y, W, H): o = np.zeros((H, W, 4), np.uint8); h, w = im.shape[:2]; X, Y = max(0, x), max(0, y); o[Y:y + h, X:x + w] = im[Y - y:min(h, H - y), X - x:min(w, W - x)]; return o
def quai(k, im, thu):
    boss = k in BOSS; A = RIENG.get(k, AB if boss else AQ); C, loi, _ = o_luoi(im, 4, 3); cu = json.load(open(f'{ROOT}/assets/sprites/{k}.json'))
    if any(c is None for c in C): return loi, None
    C = khu_khoi(k, C, im.shape[1]); D = DUNG.get(k); h = [c[1].shape[0] for c in C]; dung = [0, 1, 2, 3] if boss else [0, 1, 2, 3, 4, 5]
    if not D and max(h[i] for i in dung[:2]) / min(h[i] for i in dung[:2]) > 1.12: loi.append('hai ô đứng yên khác cỡ nhau')
    cao = cu['idle'][0][3]; ref = {'idle': 0, 'run': 2}; W, H = (340, 300) if boss else (220, 190); org = (W // 2, H - 34); so = [A['idle'].split()[0]]
    def goc(o): # điểm đứng của ô này theo hình cũ cùng động tác: lệch so với tâm khung
        for an, seq in A.items():
            T = seq.split()
            for i, t in enumerate(T):
                if int(t.split('^')[0]) == o: f = cu[an][min(len(cu[an]) - 1, i * len(cu[an]) // len(T))]; return f[4] - f[2] / 2, f[3] - f[5]
        return 0, 2
    for hd in (True, False):
        z = 1.5 if hd else 1; t = cao / h[0] * z; ve = {}; fr = []
        for an, seq in A.items():
            for n, tok in enumerate(seq.split()):
                o, _, l = tok.partition('^'); tho = o.endswith('~'); ma = o; o = int(o.rstrip('~'))
                if ma not in ve: ve[ma] = thu_nho(C[o], t, .985 if tho else 1)
                q = ve[ma]; dx, dy = (0, 2) if D else goc(o); x = round(org[0] * z - (D[o] * im.shape[1] / 1344 * t if D else q.shape[1] / 2 + dx * z)); y = round(org[1] * z + min(dy, 3) * z - q.shape[0] - float(l or 0) * z); fr.append((an, n, dat(q, x, y, round(W * z), round(H * z))))
        if thu:
            if hd: xem(k, fr)
        else: ghi(k, fr, hd, org)
    return loi, True
def ghi_npc(xong): p = f'{ROOT}/assets/sprites/npc.json'; json.dump(sorted({*(json.load(open(p)) if os.path.exists(p) else []), *xong}), open(p, 'w'))
def dung_npc(ten, c, thu, cao=None, di=False): # c: đứng, đứng nhún, lúc nói; dân làng: đứng, hai bước đi. cao: chiều cao người lớn trong tấm, để trẻ con vẫn thấp
    key = 'npc_' + ten; W, H, org = 170, 150, (80, 124)
    for hd in (True, False):
        z = 1.5 if hd else 1; t = 76 / (cao or c[0][1].shape[0]) * z; v = {str(i): thu_nho(q, t) for i, q in enumerate(c)}; v['~'] = thu_nho(c[0], t, .985); fr = []
        for an, seq in ((('idle', '0 0 0 0 ~ ~ ~ ~'), ('run', '1 1 0 2 2 0')) if di else (('idle', '0 0 0 0 0 0 0 1'), ('noi', '2 0 2 2'))):
            for n, o in enumerate(seq.split()): q = v[o]; fr.append((an, n, dat(q, round(org[0] * z - q.shape[1] / 2), round(org[1] * z + z - q.shape[0]), round(W * z), round(H * z))))
        if thu: hd and xem(key, fr)
        else: ghi(key, fr, hd, org)
TRANG = {'gacai': (.8, .5, 1, .7), 'lam': (.5, .2, .9, .3), 'cout': (.48, .3, .66, .38), 'su': (.45, .48, .65, .58), 'batu': (.4, .36, .56, .5)} # chỗ trắng thật (mắt, răng, khăn, đèn) tính theo khung hình: trái, trên, phải, dưới
def duc_khe(ten, c, nen):
    """nền trắng kẹt trong khe tay, vòng tóc, quai ấm: đục hết, trừ chỗ trắng thật ghi ở TRANG"""
    rgb, m, x0, y0 = c; h, w = m.shape; d = np.abs(rgb.astype(int) - nen).max(2); lo, sz = label((d <= 20) & m, False); g = TRANG.get(ten, (2, 2, 2, 2)); bo = np.zeros_like(m)
    for j in range(1, len(sz)):
        if sz[j] < 12: continue
        v = lo == j; y, x = np.where(v); fx, fy = x.mean() / w, y.mean() / h
        if not (g[0] <= fx <= g[2] and g[1] <= fy <= g[3]): bo |= v
    return rgb, m & ~bo & ~(S.dil(bo, 1) & (d < 90)), x0, y0
def mat_nguoi(ten, c, cao):
    """khung mặt cho hộp thoại, bản đồ trấn: cắt thẳng từ ảnh gốc nên nét hơn hình trong trấn"""
    rgb, m, *_ = c; m = m & ~(S.dil(~m, 2) & (rgb.min(2) > 120)); h, w = m.shape; a = round(cao * .6); cx = np.where(m[round(h * .12):round(h * .36)])[1]; cx = round((np.percentile(cx, 4) + np.percentile(cx, 96)) / 2); q = np.dstack([rgb, m * np.uint8(255)]); o = Image.fromarray(dat(q, a // 2 - cx, round(a * .05), a, a)); al = np.asarray(o.getchannel('A').resize((a * 4, a * 4), Image.Resampling.BICUBIC).resize((a, a), Image.Resampling.BOX)); o.putalpha(Image.fromarray(al)); os.makedirs(f'{ROOT}/assets/sprites/mat', exist_ok=True); o.save(f'{ROOT}/assets/sprites/mat/{ten}.webp', quality=92, method=6)
def npc(k, im, thu):
    C, loi, nen = o_luoi(im, 4, 3); xong = []
    if any(c is None for c in C): return loi, None
    C = [duc_khe(NPC[k][i % 4], c, nen) for i, c in enumerate(C)]
    cao = float(np.median([C[i][1].shape[0] for i in range(4)]))
    for i, ten in enumerate(NPC[k]):
        if not thu and not k.startswith('dan'): mat_nguoi(ten, C[i], cao)
        dung_npc(ten, [C[i], C[4 + i], C[8 + i]], thu, cao, k.startswith('dan')); xong.append(ten)
    if not thu: ghi_npc(xong)
    return loi, True
def trangbi(k, im, thu):
    C, loi, _ = o_luoi(im, 5, 2); os.makedirs(XEM if thu else DO, exist_ok=True); n = 0
    for i, c in enumerate(C):
        if c is None: continue
        ten = TB[k][i // 5].format(i % 5 + 1); rgb, m, *_ = c
        Image.fromarray(np.dstack([rgb, m * np.uint8(255)])).save(f'{XEM if thu else DO}/{ten}.png'); n += 1
        if not thu: p = f'{DO}/neo.json'; J = json.load(open(p)) if os.path.exists(p) else {}; J[ten] = None; json.dump(J, open(p, 'w'), indent=0) # ảnh riêng: không dùng điểm neo của hình cắt tạm
    return loi, n > 0
def xem(k, fr):
    os.makedirs(XEM, exist_ok=True); w, h = fr[0][2].shape[1::-1]; o = Image.new('RGB', (w * 8, h * ((len(fr) + 7) // 8)), (86, 98, 112))
    for i, (_, _, a) in enumerate(fr): q = Image.fromarray(a); o.paste(q, (i % 8 * w, i // 8 * h), q)
    o.save(f'{XEM}/{k}.png')
def sua(k, loi): # câu lệnh nhắn lại cho banana theo ô hỏng
    o = sorted({tuple(map(int, m)) for m in re.findall(r'hàng (\d), cột (\d)', ' '.join(loi))}); return 'Keep everything else identical. Only redraw ' + ', '.join(f'cell (row {h}, column {c})' for h, c in o) + ': one complete figure, centred in its own cell with clear empty space around it, same character, same size, feet on the same baseline as its row.' if o else 'Create the image again: every cell must hold exactly one complete figure of the same size, nothing touching its neighbour.'
def main(A):
    thu = '--thu' in A; A = [a for a in A if not a.startswith('--')]; do = False
    for f in A:
        k = re.sub(r'[ _]*\(\d+\)$', '', os.path.splitext(os.path.basename(f))[0].strip().lower()); k = k.replace('_', '-') if k.replace('_', '-') in (*NPC, *TB) else k; im = np.asarray(Image.open(f).convert('RGB')); im, goc = bo_sao(im), im
        lam = quai if k in QUAI or k in BOSS else npc if k in NPC else trangbi if k in TB else None
        if not lam: print(f'{f}: không biết ảnh này là gì, tên phải là một trong: {", ".join((*BOSS, *QUAI, *NPC, *TB))}'); continue
        loi, ok = lam(k, im, thu); do |= lam is trangbi and bool(ok); print(f'{k}: {im.shape[1]} x {im.shape[0]}, ' + ('đã xóa dấu sao, ' if im is not goc else '') + ('đã nhập' if ok and not thu else 'dùng được' if ok else 'CHƯA DÙNG ĐƯỢC') + (''.join('\n  - ' + e for e in loi) + '\n  Nhắn lại banana: ' + sua(k, loi) if loi else ', không lỗi'))
        if ok and not thu: os.makedirs(GOC, exist_ok=True); g = f'{GOC}/{k}.webp'; Image.fromarray(im).save(g, quality=95, method=6)
    if do and not thu: print(subprocess.run(['node', f'{ROOT}/tools/ngoaitrang.mjs'], capture_output=True, text=True).stdout)
if __name__ == '__main__': main(sys.argv[1:]) if len(sys.argv) > 1 else print(__doc__)
