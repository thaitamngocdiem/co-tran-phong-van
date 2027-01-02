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
def tach(im, kin=True):
    """mặt nạ vật: loang màu nền từ mép vào, thêm các lỗ kín phẳng đúng màu nền"""
    a = im.astype(int); H, W, _ = a.shape; v = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]); nen = np.median(v, 0); d = np.abs(a - nen).max(2); sai = 20 if nen.mean() > 225 else 26
    z = max(1, round(W / 1400)); g = d <= sai; nho = g[::z, ::z]; lb, sz = label(nho, False); mep = set(np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))) - {0}; bg = np.isin(lb, list(mep)); dn = d[::z, ::z]
    for i in range(1, len(sz)):
        if kin and i not in mep and sz[i] >= 24 and dn[lb == i].mean() < 5: bg |= lb == i
    bg = np.repeat(np.repeat(bg, z, 0), z, 1)[:H, :W]; bg = np.pad(bg, ((0, H - bg.shape[0]), (0, W - bg.shape[1])), constant_values=True); bg = bg & g if z == 1 else S.dil(bg, z) & g; return ~bg, nen
def bo_ke(im):
    """xóa đường kẻ ô: vệt thẳng mảnh, tối hơn nền, chạy gần hết bề ngang hoặc bề dọc"""
    H, W, _ = im.shape; g = im.astype(float).mean(2); nen = np.median(g); o = im.copy(); mau = np.median(im.reshape(-1, 3), 0).astype(np.uint8); day = max(6, W // 220)
    for t in (1, 0):
        h = g if t else g.T; k = np.pad(h, ((9, 9), (0, 0)), mode='edge'); c = ((h < k[:-18] - 12) & (h < k[18:] - 12) & (abs(k[:-18] - nen) < 16) & (abs(k[18:] - nen) < 16)).mean(1) > .5; i = 0 # hai bên vệt đều là nền, không phải nếp vải
        while i < len(c):
            j = i
            while j < len(c) and c[j]: j += 1
            if 0 < j - i <= day: a, b = max(0, i - 3), j + 3; (o if t else o.transpose(1, 0, 2))[a:b] = mau
            i = max(j, i + 1)
    return o
def bo_sao(im):
    W = im.shape[1]
    for fy, fx, r in ((.9215, .956, round(54 * W / 2720)), (.8405, .9103, 54)): im = go_sao(im, fy, fx, r) # banana đặt dấu sao ở một trong hai chỗ này; chỗ thứ hai cỡ sao không đổi theo khổ ảnh
    return im
def go_sao(im, fy, fx, r):
    """dấu sao mờ ở góc dưới phải là lớp trắng có độ trong cố định (tools/sao.png đo trên nền xám): tính ngược ra màu gốc. Chỉ làm khi viền sao thật sự biến mất"""
    H, W, _ = im.shape; z = r / 54; y, x = int(H * fy), int(W * fx)
    if r < 12 or min(abs(W / H - 16 / 9), abs(W / H - 7 / 3)) > .03: return im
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
def o_luoi(im, cot, hang, kin=True):
    """chia khối liền về từng ô theo tâm; trả về [(màu, mặt nạ, x0, y0)] và danh sách lỗi"""
    m, nen = tach(im, kin); H, W = m.shape; z = max(1, round(W / 1400)); lb, sz = label(m[::z, ::z]); cw, ch = W / cot / z, H / hang / z; loi = []; o = {i: [] for i in range(cot * hang)}; to = max(sz[1:] or [0])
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
    S.HD = 2 if hd else 1; S.OUT = f'{ROOT}/assets/' + ('hd' if hd else 'sprites'); S.pack(key, fr, org)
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
        z = 2 if hd else 1; S.HD = z; t = cao / h[0] * z; ve = {}; fr = []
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
        z = 2 if hd else 1; S.HD = z; t = 76 / (cao or c[0][1].shape[0]) * z; v = {str(i): thu_nho(q, t) for i, q in enumerate(c)}; v['~'] = thu_nho(c[0], t, .985); fr = []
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
# cách đeo từng món, toạ độ theo ảnh rộng 1344. neo: (điểm trên hình) -> (điểm trong game tính từ tâm sọ hoặc gáy), cỡ; lat: lật ngang; xoay: độ, ngược chiều kim; khoet: các vùng bỏ đi khi đeo (lót áo, răng lược cắm trong tóc). Hình trong túi đồ vẫn nguyên vẹn
CO = lambda *p: list(p)
DEO = {**{f'choang_{t}': dict(neo=(108, 32, 0, 0, .18)) for t in range(1, 6)}, **{f'choangq_{t}': dict(neo=(124, 42, 0, 0, .16), kin=1) for t in range(1, 6)},
    'vai_1': dict(neo=(118, 34, 5, -.5, .124), det=.8, khoet=[CO((66, -2), (152, -2), (148, 18), (136, 34), (120, 38), (100, 34), (88, 22)), CO((54, 124), (122, 84), (128, 102), (140, 112), (138, 142), (120, 150), (76, 148))]),
    'vai_2': dict(neo=(116, 36, 5, -.5, .124), det=.8, khoet=[CO((64, -2), (152, -2), (150, 12), (138, 30), (120, 44), (105, 46), (88, 32), (78, 14)), CO((90, 80), (112, 96), (150, 100), (156, 178), (80, 178))]),
    'vai_3': dict(neo=(120, 34, 5, -.5, .124), det=.8, khoet=[CO((72, -2), (162, -2), (158, 10), (140, 36), (120, 42), (98, 36), (84, 16)), CO((82, 106), (112, 94), (142, 62), (156, 176), (78, 176))]),
    'vai_4': dict(neo=(120, 38, 5, -.5, .124), det=.8, khoet=[CO((76, -2), (166, -2), (158, 12), (134, 48), (106, 48), (82, 14)), CO((96, 96), (104, 108), (120, 112), (136, 108), (146, 96), (154, 186), (86, 186))]),
    'vai_5': dict(neo=(120, 38, 5, -.5, .124), det=.8, khoet=[CO((76, -2), (166, -2), (160, 12), (136, 52), (106, 52), (84, 14)), CO((98, 84), (108, 100), (118, 110), (128, 100), (142, 84), (152, 186), (84, 186))]),
    'vaiq_1': dict(neo=(116, 50, 5, -.5, .124), det=.84, khoet=[CO((70, -2), (160, -2), (152, 30), (150, 52), (122, 92), (112, 92), (78, 50), (76, 30)), CO((100, 122), (132, 122), (136, 172), (98, 172))]),
    'vaiq_2': dict(neo=(122, 50, 5, -.5, .124), det=.84, khoet=[CO((70, -2), (174, -2), (160, 26), (158, 50), (132, 90), (118, 100), (106, 90), (82, 50), (80, 26))]),
    'vaiq_3': dict(neo=(122, 50, 5, -.5, .124), det=.84, khoet=[CO((78, -2), (170, -2), (160, 30), (160, 44), (142, 66), (136, 84), (142, 100), (134, 112), (122, 116), (108, 110), (102, 98), (106, 80), (98, 60), (84, 44), (84, 28)), CO((98, 120), (122, 128), (146, 118), (150, 140), (158, 160), (122, 184), (88, 158), (98, 140))]),
    'vaiq_5': dict(neo=(122, 50, 5, -.5, .124), det=.84, khoet=[CO((78, -2), (168, -2), (160, 28), (158, 46), (138, 72), (124, 84), (108, 72), (88, 44), (84, 28)), CO((104, 126), (144, 126), (150, 176), (96, 176))]),
    'mu_nu_1_1': dict(neo=(104, 88, -7, -15.5, .125), xoay=-24, khoet=[CO((62, 106), (88, 132), (138, 84), (112, 58))]),
    'mu_nu_1_2': dict(neo=(135, 50, -9, -12, .11)), 'mu_nu_1_3': dict(neo=(36, 95, -12, -12, .115), xoay=-15),
    'mu_nu_1_4': dict(neo=(90, 105, 3, -9, .12), lat=1, thung=1), 'mu_nu_1_5': dict(neo=(92, 112, 2, -9, .13), lat=1),
    'mu_nu_2_1': dict(neo=(68, 45, -10, -14, .12), lat=1), 'mu_nu_2_2': dict(neo=(95, 84, -1, -11, .12), khoet=[CO((-2, 94), (192, 134), (192, 150), (-2, 150))]),
    'mu_nu_2_3': dict(neo=(85, 66, -3, -11, .12), lat=1, khoet=[CO((-2, 72), (60, 68), (110, 76), (140, 92), (152, 118), (146, 134), (-2, 130))]),
    'mu_nu_2_4': dict(neo=(95, 72, 1.5, -6, .145), lat=1, det=.75, mang=1, khoet=[CO((-2, 32), (18, 34), (26, 44), (50, 54), (100, 59), (146, 48), (164, 30), (212, 30), (212, -2), (-2, -2)), CO((-2, 62), (16, 64), (40, 84), (60, 92), (100, 90), (140, 74), (150, 190), (-2, 190)), CO((130, 70), (150, 62), (176, 52), (190, 46), (212, 44), (212, 200), (130, 200))]),
    'mu_nu_2_5': dict(neo=(105, 145, 1.5, -7, .115), lat=1, thung=1),
    # mũ nam: khoét lòng mũ (đầu nằm trong đó), dây buộc và tua rủ trước mặt; mũ giáp khoét ô mặt
    'mu_nam_1_1': dict(neo=(140, 116, 0, -3.5, .165), lat=1, khoet=[CO((70, 128), (110, 136), (150, 134), (182, 128), (196, 140), (196, 262), (70, 262))]),
    'mu_nam_1_2': dict(neo=(86, 108, 0, -3.5, .172), lat=1, khoet=[CO((-2, 97), (30, 96), (62, 101), (100, 112), (140, 126), (158, 130), (152, 144), (120, 146), (60, 140), (-2, 124))]),
    'mu_nam_1_3': dict(neo=(86, 112, 0, -3.5, .182), lat=1, khoet=[CO((-2, 102), (24, 110), (70, 121), (112, 127), (146, 128), (140, 140), (130, 160), (132, 190), (100, 292), (20, 292), (-2, 140))]),
    'mu_nam_1_4': dict(neo=(80, 196, 3.2, 5, .182), lat=1, khoet=[CO((36, 166), (60, 172), (86, 160), (108, 166), (119, 182), (121, 206), (112, 226), (116, 244), (100, 256), (110, 322), (40, 322), (50, 262), (34, 222), (32, 190)), CO((-2, 244), (40, 244), (40, 300), (-2, 300)), CO((120, 262), (212, 262), (212, 300), (120, 300))]),
    'mu_nam_1_5': dict(neo=(76, 200, 3.2, 5, .182), lat=1, thung=12, khoet=[CO((26, 170), (52, 180), (84, 166), (108, 168), (116, 186), (120, 212), (128, 226), (120, 262), (106, 344), (30, 344), (40, 266), (30, 226), (24, 196)), CO((-2, 248), (44, 248), (44, 344), (-2, 344)), CO((118, 268), (212, 268), (212, 344), (118, 344))]),
    'mu_nam_2_1': dict(neo=(86, 100, 0, -3.5, .172), lat=1, khoet=[CO((-2, 92), (22, 86), (60, 90), (100, 103), (132, 116), (156, 122), (150, 138), (110, 142), (50, 136), (-2, 124))]),
    'mu_nam_2_2': dict(neo=(108, 132, 0, -3.5, .182), lat=1, khoet=[CO((-2, 136), (34, 124), (70, 128), (110, 138), (150, 146), (182, 146), (178, 164), (100, 222), (-2, 222))]),
    'mu_nam_2_3': dict(neo=(86, 130, 0, -3.5, .178), lat=1, khoet=[CO((-2, 122), (30, 130), (80, 138), (120, 140), (160, 138), (162, 156), (118, 160), (40, 152), (-2, 140))]),
    'mu_nam_2_4': dict(neo=(108, 142, -1, -5.5, .136), lat=1, khoet=[CO((30, 134), (70, 144), (120, 152), (182, 150), (184, 168), (100, 168), (30, 150)), CO((-2, 80), (33, 80), (33, 250), (-2, 250))]),
    'mu_nam_2_5': dict(neo=(108, 162, -1, -5.5, .136), lat=1, khoet=[CO((28, 156), (60, 164), (120, 172), (184, 170), (184, 192), (100, 192), (28, 176)), CO((-2, 90), (31, 90), (31, 264), (-2, 264))]),
    # giày: neo là giữa đế; giáp chân: mép dưới cao hơn đế 4 điểm; ngọc: đầu quai; đai: giữa mặt trước, bỏ nửa vòng sau lưng
    'giay_1': dict(neo=(104, 128, 0, 0, .057), xoay=13, thung=4), 'giay_2': dict(neo=(92, 104, 0, 0, .058), xoay=13), 'giay_3': dict(neo=(96, 236, 0, 0, .055), xoay=4), 'giay_4': dict(neo=(96, 262, 0, 0, .053), xoay=6), 'giay_5': dict(neo=(94, 262, 0, 0, .052), xoay=5),
    'ong_1': dict(neo=(88, 240, .3, -3.8, .068), det=.74, thung=4), 'ong_2': dict(neo=(84, 262, .3, -3.8, .068), det=.68, thung=4), 'ong_3': dict(neo=(72, 274, .3, -3.8, .071), det=.64), 'ong_4': dict(neo=(66, 284, .3, -3.8, .072), det=.62), 'ong_5': dict(neo=(66, 286, .3, -3.8, .072), det=.62),
    'ngoc_1': dict(neo=(56, 8, 0, 0, .07), thung=12), 'ngoc_2': dict(neo=(50, 2, 0, 0, .066)), 'ngoc_3': dict(neo=(56, 2, 0, 0, .068), thung=12), 'ngoc_4': dict(neo=(50, 2, 0, 0, .066), thung=12), 'ngoc_5': dict(neo=(58, 2, 0, 0, .066), thung=12),
    'dai_1': dict(neo=(105, 54, 0, 0, .1), eo=88, khoet=[CO((-2, -2), (214, -2), (214, 14), (200, 26), (170, 38), (130, 42), (100, 40), (60, 38), (24, 28), (8, 16), (-2, 14))]),
    'dai_2': dict(neo=(108, 66, 0, 0, .098), eo=88, khoet=[CO((-2, -2), (220, -2), (220, 22), (214, 26), (190, 36), (150, 43), (100, 45), (60, 43), (24, 35), (4, 25), (-2, 22))]),
    'dai_3': dict(neo=(107, 66, 0, 0, .1), eo=90, thung=12, khoet=[CO((-2, -2), (216, -2), (216, 8), (206, 14), (170, 30), (100, 35), (44, 31), (8, 14), (-2, 8))]),
    'dai_4': dict(neo=(108, 74, 0, 0, .098), eo=90, khoet=[CO((-2, -2), (221, -2), (221, 18), (212, 22), (160, 38), (146, 40), (140, 34), (110, 30), (78, 34), (72, 40), (58, 40), (6, 22), (-2, 18))]),
    'dai_5': dict(neo=(110, 66, 0, 0, .096), eo=90, thung=12, khoet=[CO((-2, -2), (226, -2), (226, 26), (216, 34), (190, 40), (146, 48), (138, 22), (120, 36), (108, 28), (98, 36), (82, 22), (74, 48), (34, 42), (10, 34), (-2, 28))])}
DEO['vaiq_4'] = DEO['vaiq_3']
def vung(P, hinh, z): v = Image.new('L', hinh[::-1], 0); ImageDraw.Draw(v).polygon([(x * z, y * z) for x, y in P], fill=255); return np.asarray(v) > 0
def kin_vien(m, r): # bịt chỗ nền lẹm vào trong qua khe hở của viền
    d = np.pad(m, r * 2); d = S.dil(d, r); lb, _ = label(~d, False); ng = S.dil(lb == lb[0, 0], r); return m | ~ng[r * 2:-r * 2, r * 2:-r * 2]
def deo(ten, rgb, m, nen, z):
    """trả về (hình đeo trên người, điểm neo, hình nguyên vẹn cho túi đồ)"""
    D = DEO.get(ten)
    if D is None: return np.dstack([rgb, m * np.uint8(255)]), None, None
    if D.get('kin'): m = kin_vien(m, round(3 * z))
    if D.get('thung'): # nền kẹt trong hoa văn chạm thủng
        lo, sz = label((np.abs(rgb.astype(int) - nen).max(2) <= 24) & m, False); m = m & ~np.isin(lo, [i for i in range(1, len(sz)) if sz[i] >= max(4, D['thung'] * z * z)])
    al = m * 255.; rgb = rgb.copy()
    if D.get('mang'): # mạng lụa trong mờ, chuỗi ngọc vẫn đặc
        v = vung([(14, 62), (24, 76), (60, 88), (100, 87), (140, 76), (171, 52), (190, 105), (207, 140), (190, 165), (155, 192), (148, 146), (120, 150), (85, 152), (45, 146), (22, 142), (22, 180), (0, 152)], m.shape, z); toi = S.dil((rgb.min(2) < 96) & m, 2); thieu = v & ~m; rgb[thieu] = (176, 184, 192); q = v & ~toi; rgb[q] = np.clip(rgb[q] * 1.08 + 8, 0, 255).astype(np.uint8); al[q] = 150
    g = Image.fromarray(np.dstack([rgb, al.astype(np.uint8)])); a = np.asarray(g).copy()
    for P in D.get('khoet', []): a[vung(P, m.shape, z), 3] = 0
    o = Image.fromarray(a); ax, ay, gx, gy, t = D['neo']; ax, ay, t = ax * z, ay * z, t / z; q = D.get('det', 1)
    if q != 1: o = o.resize((o.width, round(o.height * q)), Image.Resampling.LANCZOS); ay *= q # det: ép thấp cho vừa dáng người
    if D.get('eo'): # quấn quanh eo như ống tròn: hai đầu thu hẹp, tối dần và cong lên
        b = np.asarray(o).astype(np.float32); H, W = b.shape[:2]; nua = D['eo'] * z; u = (np.arange(W) + .5 - ax) / nua; trong = np.abs(u) < 1; sx = np.where(trong, ax + np.arcsin(np.clip(u, -1, 1)) / (np.pi / 2) * W * .5, -1); n = np.zeros_like(b); b[..., :3] *= b[..., 3:] / 255
        for x in np.where(trong)[0]:
            x0 = int(np.clip(sx[x], 0, W - 1)); dy = D.get('vong', 9) * z * (1 - np.sqrt(1 - u[x] ** 2)); y = np.arange(H) + dy; y0 = np.clip(y.astype(int), 0, H - 1); t_ = (y - y.astype(int))[:, None]; c = b[y0, x0] * (1 - t_) + b[np.clip(y0 + 1, 0, H - 1), x0] * t_; c[y >= H] = 0; c[:, :3] *= 1 - .5 * abs(u[x]) ** 3; n[:, x] = c
        n[..., :3] = np.where(n[..., 3:] > 0, n[..., :3] / np.maximum(n[..., 3:], 1) * 255, 0); o = Image.fromarray(n.clip(0, 255).astype(np.uint8))
    if D.get('lat'): o = o.transpose(Image.Transpose.FLIP_LEFT_RIGHT); ax = o.width - ax
    if D.get('xoay'):
        r = np.radians(D['xoay']); w, h = o.size; o = o.rotate(D['xoay'], Image.Resampling.BICUBIC, expand=True); dx, dy = ax - w / 2, ay - h / 2; ax, ay = o.width / 2 + dx * np.cos(r) + dy * np.sin(r), o.height / 2 - dx * np.sin(r) + dy * np.cos(r)
    return np.asarray(o), [round(float(ax - gx / t), 2), round(float(ay - gy / t), 2), round(t, 4)], np.asarray(g)
def trangbi(k, im, thu):
    C, loi, nen = o_luoi(bo_ke(im), 5, 2, k not in ('choang', 'vai')); ra = XEM if thu else DO; os.makedirs(ra, exist_ok=True); n = 0
    for i, c in enumerate(C):
        if c is None: continue
        ten = TB[k][i // 5].format(i % 5 + 1); rgb, m, *_ = c; a, neo, tui = deo(ten, rgb, m, nen, im.shape[1] / 1344); Image.fromarray(a).save(f'{ra}/{ten}.png'); n += 1
        if tui is not None: Image.fromarray(tui).save(f'{ra}/o_{ten}.png') # o_: hình trong túi đồ
        if not thu: p = f'{DO}/neo.json'; J = json.load(open(p)) if os.path.exists(p) else {}; J[ten] = neo; json.dump(J, open(p, 'w'), indent=0)
    return loi, n > 0
def khong(k, im, thu):
    """tấm nhân vật tay không (nv-<bộ>): phải giữ đúng chỗ đứng từng ô của tấm gốc. So đầu tóc hai tấm, lệch quá thì báo ô"""
    import neo
    name = NV[k]; F = neo.o_goc(name); g = Image.open(f'{ROOT}/tools/sheets-goc/{name}.png').size; n = np.asarray(Image.fromarray(im).resize(g, Image.Resampling.LANCZOS)).astype(float); loi = []; dung = {neo._A.split(t.lstrip('F'))[0] for q in neo.chuoi(name).values() for t in q.split()}
    for o in sorted(dung):
        if o == '9.1' or o not in F: continue
        f = F[o]
        try: m = np.round(np.array(neo.mat(name, o, f), float)).astype(int)
        except KeyError: m = np.round(neo.khoi_da(f)).astype(int)
        y, x = m[1] + f['y0'], m[0] + f['x0']; a = f['rgb'][max(0, m[1] - 22):m[1] + 18, max(0, m[0] - 22):m[0] + 22].astype(float); y0, x0 = max(0, m[1] - 22) + f['y0'], max(0, m[0] - 22) + f['x0']; best = (9e9, 0, 0)
        for dy in range(-12, 13):
            for dx in range(-12, 13):
                b = n[max(0, y0 + dy):y0 + dy + a.shape[0], max(0, x0 + dx):x0 + dx + a.shape[1]]
                if b.shape == a.shape: best = min(best, (np.abs(a - b).mean(), dy, dx))
        if best[0] > 42: loi.append(f'hàng {o.split(".")[0]}, cột {o.split(".")[1]} khác hẳn tấm gốc')
        elif max(abs(best[1]), abs(best[2])) > 4: loi.append(f'hàng {o.split(".")[0]}, cột {o.split(".")[1]} lệch {best[2]} ngang, {best[1]} dọc')
    ok = len(loi) <= 2
    if ok and not thu: Image.fromarray(im).save(f'{ROOT}/tools/sheets-goc/{name}-khong.webp', quality=96, method=6); print('   chạy tiếp: python3 -B tools/sheets.py ' + name)
    return loi, ok
NV = {f'nv-{a}{s}': f'{b}{t}' for a, b in (('', ''), ('ngua-', 'ride_')) for s, t in (('thienvuong', 'thienvuong'), ('thienvuong-nu', 'thienvuong_nu'), ('ngami', 'ngami'), ('duongmon', 'duongmon'), ('caibang', 'caibang'), ('vodang', 'vodang'), ('vodang-nu', 'vodang_nu'))}
def xem(k, fr):
    os.makedirs(XEM, exist_ok=True); w, h = fr[0][2].shape[1::-1]; o = Image.new('RGB', (w * 8, h * ((len(fr) + 7) // 8)), (86, 98, 112))
    for i, (_, _, a) in enumerate(fr): q = Image.fromarray(a); o.paste(q, (i % 8 * w, i // 8 * h), q)
    o.save(f'{XEM}/{k}.png')
def sua(k, loi): # câu lệnh nhắn lại cho banana theo ô hỏng
    o = sorted({tuple(map(int, m)) for m in re.findall(r'hàng (\d), cột (\d)', ' '.join(loi))}); return 'Keep everything else identical. Only redraw ' + ', '.join(f'cell (row {h}, column {c})' for h, c in o) + ': one complete figure, centred in its own cell with clear empty space around it, same character, same size, feet on the same baseline as its row.' if o else 'Create the image again: every cell must hold exactly one complete figure of the same size, nothing touching its neighbour.'
def main(A):
    thu = '--thu' in A; A = [a for a in A if not a.startswith('--')]; do = False
    for f in A:
        k = re.sub(r'[ _]*\(\d+\)$', '', os.path.splitext(os.path.basename(f))[0].strip().lower()); k = k.replace('_', '-') if k.replace('_', '-') in (*NPC, *TB, *NV) else k; im = np.asarray(Image.open(f).convert('RGB')); im, goc = bo_sao(im), im
        lam = quai if k in QUAI or k in BOSS else npc if k in NPC else trangbi if k in TB else khong if k in NV else None
        if not lam: print(f'{f}: không biết ảnh này là gì, tên phải là một trong: {", ".join((*BOSS, *QUAI, *NPC, *TB, *NV))}'); continue
        loi, ok = lam(k, im, thu); do |= lam is trangbi and bool(ok); print(f'{k}: {im.shape[1]} x {im.shape[0]}, ' + ('đã xóa dấu sao, ' if im is not goc else '') + ('đã nhập' if ok and not thu else 'dùng được' if ok else 'CHƯA DÙNG ĐƯỢC') + (''.join('\n  - ' + e for e in loi) + '\n  Nhắn lại banana: ' + sua(k, loi) if loi else ', không lỗi'))
        if ok and not thu and lam is not khong: os.makedirs(GOC, exist_ok=True); g = f'{GOC}/{k}.webp'; Image.fromarray(im).save(g, quality=95, method=6)
    if do and not thu: print(subprocess.run(['node', f'{ROOT}/tools/ngoaitrang.mjs'], capture_output=True, text=True).stdout)
if __name__ == '__main__': main(sys.argv[1:]) if len(sys.argv) > 1 else print(__doc__)
