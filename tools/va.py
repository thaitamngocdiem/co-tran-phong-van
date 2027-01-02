"""Vá chỗ vũ khí từng che trên thân nhân vật: chép đúng mảng áo, tóc, chân đó từ ô khác của cùng nhân vật (các ô vẽ gần như một người, chỉ khác tay và vũ khí).
Mỗi mảng hỏng chia ô nhỏ; mỗi ô dò mọi tư thế khác quanh chỗ tương ứng (canh theo mặt), chọn nơi có viền quanh giống nhất rồi chép cả màu lẫn đường viền người.
Gọi từ split() trong sheets.py, nhanvat.py. Xem thử: python3 -B tools/va.py <bộ>  -> .shots/va_<bộ>.png (gốc, chỗ gỡ, đã vá)"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
TANG = ((38, 12, 16, 3400), (22, 10, 15, 4600), (11, 8, 13, 9e9)) # từng lượt: cạnh ô vá, bề rộng vành so khớp, tầm dò, độ lệch tối đa chấp nhận. Mảng lớn trước cho liền nét, mảng nhỏ lấp nốt
# ô không dùng trong game nhưng lộ áo rất rõ: lấy làm nguồn vá. Trong ngoặc là đoạn vũ khí cần bỏ qua (x0, y0, x1, y1[, nửa bề rộng]) hoặc ô ('o', x0, y0, x1, y1)
_k = lambda *T: list(T)
THEM = {
    'vodang': {**{f'1.{i}': _k((51, 110, 2, 161)) for i in (1, 2, 3, 4, 8)}, '3.6': _k((6, 94, 112, 68)), '3.7': _k((4, 88, 101, 120))},
    'vodang_nu': {'1.1': _k((80, 16, 80, 114)), '1.2': _k((81, 50, 81, 124)), '1.3': _k((66, 81, 124, 118)), '1.5': _k((63, 81, 128, 118)), '1.6': _k((62, 80, 3, 121)), '1.7': _k((38, 90, 116, 46)), '2.3': _k((2, 43, 52, 87)), '3.2': _k((4, 88, 26, 82)), '4.1': [], '4.6': [], '6.7': []},
    'thienvuong_nu': {**{f'1.{i}': _k((78, 88, 124, 122, 13)) for i in range(3, 9)}, **{f'2.{i}': _k((0, 58, 29, 79), (82, 104, 124, 118, 14)) for i in range(1, 9)}, '5.7': _k((6, 90, 142, 50, 6), ('o', 86, 36, 144, 86)), '6.3': [], '6.7': []},
    'ngami': {'1.1': _k((77, 16, 77, 114)), '1.2': _k((79, 48, 79, 124)), '1.6': _k((59, 82, 1, 122)), '1.7': _k((34, 92, 113, 48)), '2.3': _k((2, 44, 50, 84)), '3.1': [], '3.2': _k((0, 88, 22, 84)), '3.5': [], '5.1': [], '5.2': _k(('o', 88, 0, 111, 133)), '6.1': [], '6.5': [], '6.7': []},
    'caibang': {'1.1': [], '1.8': _k((2, 76, 28, 92), (78, 120, 131, 152, 13)), **{f'2.{i}': _k((1, 62, 34, 82), (78, 97, 136, 128, 13)) for i in range(1, 5)}, '5.1': _k(('o', 86, 0, 155, 134)), '5.4': []},
    'duongmon': {'1.1': [], '1.2': []},
    'ride_thienvuong': {'1.2': []}, 'ride_vodang': {'1.2': []}, 'ride_vodang_nu': {'1.2': [], '1.4': [], '2.7': _k(('o', 0, 160, 110, 200))}, 'ride_thienvuong_nu': {'1.2': [], '1.4': []},
    'ride_ngami': {'2.1': [], '2.2': [], '2.3': []}, 'ride_caibang': {'1.2': [], '1.4': []}, 'ride_duongmon': {'1.4': _k((62, 128, 122, 140, 16), ('o', 150, 90, 192, 150))},
}
def da_that(skin, nho=16):
    """chỉ giữ khối da đủ lớn: đốm vàng trên chuôi kiếm, tua cũng trùng màu da"""
    from sheetlib import label
    lb, sz = label(skin); return np.isin(lb, [i for i in range(1, len(sz)) if sz[i] >= nho])
def got_vien(rgb, a, lop=2):
    """gọt quầng trắng của nền dính quanh nét viền tối"""
    lo, hi = rgb.min(2).astype(int), rgb.max(2).astype(int); trang = (lo > 138) & (hi - lo < 64)
    for _ in range(lop): a = a & ~(trang & no(~a, 1))
    return a
def muot(goc, moi, a, skin, r=4, cs=26.):
    """đổi màu áo cho mượt: phần thay đổi của mỗi điểm lấy trung bình với các điểm lân cận CÙNG màu trong ảnh gốc, nên vải chuyển màu dần như tranh, không vỡ mảng"""
    g = goc.astype(np.float32); d = moi.astype(np.float32) - g; ok = a & ~skin; tu, mau_ = np.zeros_like(d), np.zeros(a.shape, np.float32); H, W = a.shape
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy > r * r + 1: continue
            y0, y1, x0, x1 = max(0, -dy), min(H, H - dy), max(0, -dx), min(W, W - dx); A, B = (slice(y0, y1), slice(x0, x1)), (slice(y0 + dy, y1 + dy), slice(x0 + dx, x1 + dx)); w = np.exp(-((g[A] - g[B]) ** 2).sum(2) / (2 * cs * cs) - (dx * dx + dy * dy) / (r * r)) * ok[B]; tu[A] += d[B] * w[..., None]; mau_[A] += w
    o = g + tu / np.maximum(mau_, 1e-4)[..., None]; return np.where((ok & (mau_ > 1e-3))[..., None], o, moi).clip(0, 255)
def dai(hinh, L):
    """mặt nạ các đoạn vũ khí khai trong THEM"""
    yy, xx = np.mgrid[0:hinh[0], 0:hinh[1]]; m = np.zeros(hinh, bool)
    for q in L:
        if q[0] == 'o': m[q[2]:q[4], q[1]:q[3]] = True; continue
        x0, y0, x1, y1, *r = q; u = np.array([x1 - x0, y1 - y0], float); D = np.hypot(*u); u /= D; al = (xx - x0) * u[0] + (yy - y0) * u[1]; ae = abs((xx - x0) * -u[1] + (yy - y0) * u[0]); m |= (al > -5) & (al < D + 5) & (ae < (r[0] if r else 9))
    return m
KHO, dang = {}, [None]
class Dung(Exception): pass
def no(m, n):
    for _ in range(n): q = m.copy(); q[1:] |= m[:-1]; q[:-1] |= m[1:]; q[:, 1:] |= m[:, :-1]; q[:, :-1] |= m[:, 1:]; m = q
    return m
def mau(rgb, a): c = np.dstack([rgb.astype(np.float32), a * 255.]).astype(np.float32); c[~a, :3] = 255; return c
def kho(name):
    """mọi ô của bộ hình: (màu, chỗ còn nguyên, tâm mặt)"""
    if name in KHO: return KHO[name]
    import sheets as S, nhanvat as N, neo; KHO[name] = []; F = neo.o_goc(name); R = []
    moi, them = name.replace('ride_', '') in S.MOI, THEM.get(name, {}); dung = {neo._A.split(t.lstrip('F'))[0] for q in neo.chuoi(name).values() for t in q.split()}
    for k, f in F.items():
        if k in them: R.append((k, f['rgb'], f['a'], dai(f['a'].shape, them[k]) & f['a'], f)); continue
        if k not in (N.B[name] if moi else {*dung, *S.LINE.get(name, {})}) and name != 'thienvuong': continue
        dang[0] = 'kho'
        try: q = N.split(name, f, {**N.B[name][k], 'r': f['r']}, S) if name.replace('ride_', '') in S.MOI else S.split(name, f); name == 'thienvuong' or R.append((k, f['rgb'], q[1], np.zeros_like(q[1]), f)) # Thiên Vương ô nào cũng cầm kích: không dò ra kích thì không dùng làm nguồn
        except Dung as e: R.append((k, *e.args, f))
        except KeyError: pass
        dang[0] = None
    for k, rgb, a, W, f in R:
        try: m = neo.mat(name, k, f)
        except KeyError: m = neo.khoi_da(f) # ô ngoài bảng số đo: tâm mặt là khối da lớn nhất
        KHO[name].append((k, mau(rgb, a & ~W), ~no(W, 2), np.round(np.array(m, float)).astype(int)))
    return KHO[name]
_KHONG = {}
def tam_khong(name):
    """tấm tay không (cùng tư thế, không vũ khí) do tools/nhapanh.py cất ở tools/sheets-goc/<bộ>-khong.webp: (màu, mặt nạ) ở cỡ tấm gốc"""
    if name not in _KHONG:
        from PIL import Image
        import sheets as S
        from sheetlib import matte
        p = f'{S.ROOT}/tools/sheets-goc/{name}-khong.webp'; _KHONG[name] = None
        if os.path.exists(p): g = Image.open(f'{S.ROOT}/tools/sheets-goc/{name}.png').size; im = np.asarray(Image.open(p).convert('RGB').resize(g, Image.Resampling.LANCZOS)); _KHONG[name] = (im, matte(im))
    return _KHONG[name]
def va(name, k, rgb, a, W, skin):
    """-> (màu đã vá, mặt nạ người)"""
    moi = tam_khong(name)
    if moi is not None: # chủ dự án đã gửi tấm tay không của bộ này: lấy thẳng người từ đó, khỏi vá
        import neo
        f = neo.o_goc(name)[k]; H, Wd = a.shape; y, x = f['y0'], f['x0']; return moi[0][y:y + H, x:x + Wd].copy(), moi[1][y:y + H, x:x + Wd].copy()
    if dang[0] == 'kho': raise Dung(rgb, a, W)
    import sheets as S, neo; K = kho(name); toi = next((q for q in K if q[0] == k), None)
    if not toi: return None
    H, Wd = a.shape; T = mau(rgb, a & ~W); U = no(W, 2) & ~(skin & ~W) & no(a, 1); mt = toi[3]; con = U.copy(); z = T.copy(); z[U] = 0; L = [q for q in K if q[0] != k]; n = len(L); pad = 110
    G = [(np.pad(c, ((pad, pad), (pad, pad), (0, 0)), constant_values=255), np.pad(g, pad, constant_values=True), m + pad) for _, c, g, m in L]; w4 = np.array([1, 1, 1, .8], np.float32)
    uu = np.array([.55 if q[0] in THEM.get(name, {}) else 1. for q in L])[:, None, None] # ô lộ trọn áo được ưu tiên
    DA = [S.masks(np.clip(c[..., :3], 0, 255).astype(np.uint8))[3] & (c[..., 3] > 128) for c, *_ in G] # bàn tay thật vẫn còn trên hình: không chép thêm tay từ ô khác vào chỗ trống
    for c, *_ in G: c[:pad, :, 3] = c[-pad:, :, 3] = 0; c[:, :pad, 3] = c[:, -pad:, 3] = 0
    for vong, (O, LE, TAM, NG) in enumerate((*TANG, TANG[-1])):
        B, R = O + 2 * LE, O + 2 * LE + 2 * TAM; N2 = next(q for q in (48, 64, 80, 96, 128) if q >= R); ds = []; f2 = lambda q: np.fft.rfft2(q, (N2, N2), axes=(-2, -1)); cat = lambda q: np.fft.irfft2(q, (N2, N2), axes=(-2, -1))[:, :2 * TAM + 1, :2 * TAM + 1]
        for y in range(0, H, O // 2):
            for x in range(0, Wd, O // 2):
                c = con[y:y + O, x:x + O].sum()
                if c: ds.append((-int(c), y, x)) # ô ôm được nhiều chỗ hỏng nhất làm trước
        for _, y, x in sorted(ds):
            o = con[y:y + O, x:x + O]
            if o.sum() < (1 if vong > 1 else 12): continue
            P = np.full((B, B, 4), 255, np.float32); P[..., 3] = 0; m = np.ones((B, B), np.float32) * .35; h = np.zeros((B, B), np.float32); y0, x0 = y - LE, x - LE; a0, b0, a1, b1 = max(0, y0), max(0, x0), min(H, y0 + B), min(Wd, x0 + B); s = (slice(a0 - y0, a1 - y0), slice(b0 - x0, b1 - x0))
            P[s] = z[a0:a1, b0:b1]; m[s] = ~con[a0:a1, b0:b1]; m[s] *= np.where(no(con[a0:a1, b0:b1], 5), 1., .35); q = np.zeros_like(con); q[y:y + O, x:x + O] = o; h[s] = q[a0:a1, b0:b1]; D = np.zeros((n, N2, N2, 4), np.float32); V = np.zeros((n, N2, N2), np.float32); A = np.zeros_like(V)
            for i, (c, g, mg) in enumerate(G): yy, xx = int(np.clip(y0 - mt[1] + mg[1] - TAM, 0, c.shape[0] - R)), int(np.clip(x0 - mt[0] + mg[0] - TAM, 0, c.shape[1] - R)); D[i, :R, :R] = c[yy:yy + R, xx:xx + R]; V[i, :R, :R] = g[yy:yy + R, xx:xx + R]; A[i, :R, :R] = DA[i][yy:yy + R, xx:xx + R]
            fV = f2(V); m4 = m[..., None] * w4; S0 = f2((m4 * P * P).sum(-1)).conj() * fV + f2((D * D * w4).sum(-1) * V) * f2(m).conj()
            for c in range(4): S0 -= 2 * f2(m4[..., c] * P[..., c]).conj() * f2(D[..., c] * V)
            e, nn, cv = cat(S0), cat(f2(m).conj() * fV), cat(f2(h).conj() * fV) / h.sum(); d = np.arange(-TAM, TAM + 1); xa = (d[:, None] ** 2 + d[None] ** 2)[None]
            gia = e / np.maximum(nn, 1) * uu + xa * 2.2 + (1 - cv) * 9000 + cat(f2(h).conj() * f2(A)) / h.sum() * 14000 + np.where(nn < m.sum() * .6, 9e5, 0); i, dy, dx = np.unravel_index(np.argmin(gia), gia.shape)
            if gia[i, dy, dx] > NG or cv[i, dy, dx] < .3: continue
            v = D[i, dy:dy + B, dx:dx + B]; vg = V[i, dy:dy + B, dx:dx + B] > 0; kn = (m > .9) & vg & (P[..., 3] > 128) & (v[..., 3] > 128); lech = np.clip((P[kn, :3] - v[kn, :3]).mean(0), -12, 12) if kn.sum() > 20 else 0
            lay = (h > 0) & vg; ys, xs = np.where(lay); yt, xt = ys + y0, xs + x0; c = v[lay].copy(); nguoi = c[:, 3] > 128; c[nguoi, :3] = np.clip(c[nguoi, :3] + lech, 0, 255); z[yt, xt] = c; con[yt, xt] = False
    if con.any(): # không đâu có: lấy điểm còn nguyên gần nhất
        by, bx = np.where(~con & no(con, 12))
        for y, x in np.argwhere(con): j = np.argmin((by - y) ** 2 + (bx - x) ** 2); z[y, x] = z[by[j], bx[j]]
    al = np.where(U, z[..., 3] > 128, a & ~W); ra = rgb.copy(); ra[U] = z[U, :3].round().clip(0, 255).astype(np.uint8); return ra, al
if __name__ == '__main__':
    from PIL import Image
    import sheets as S, nhanvat as N, neo
    from va import KHO, kho # cùng một kho với split()
    name = sys.argv[1]; F = neo.o_goc(name); T = sorted({neo._A.split(t.lstrip('F'))[0] for q in neo.chuoi(name).values() for t in q.split()}); C = []
    for k in T:
        f = F[k]; moi = name.replace('ride_', '') in S.MOI; q = N.split(name, f, {**N.B[name][k], 'r': f['r']}, S) if moi else S.split(name, f); nen = np.array([104, 118, 132.]); g = next((g for g in KHO.get(name, kho(name)) if g[0] == k), None)
        def tam(rgb, al): o = np.where(al[..., None], rgb, nen); return o.astype(np.uint8)
        if g is None or g[2].all(): continue # ô không có gì phải vá
        go = tam(f['rgb'], f['a']); v = ~g[2]; go[v] = go[v] // 2 + np.array([127, 0, 100], np.uint8); C.append(np.concatenate([go, tam(q[0], q[1])], 1)[max(0, np.where(q[1].any(1))[0][0] - 4):])
    Z, W = 1.7, 1980; R, cur, w = [], [], 0
    for c in C:
        c = Image.fromarray(c); c = c.resize((int(c.width * Z), int(c.height * Z)), Image.Resampling.LANCZOS)
        if cur and w + c.width > W: R.append(cur); cur, w = [], 0
        cur.append(c); w += c.width + 6
    R.append(cur); o = Image.new('RGB', (W, sum(max(c.height for c in r) + 6 for r in R)), (30, 30, 30)); y = 0
    for r in R:
        x = 0
        for c in r: o.paste(c, (x, y)); x += c.width + 6
        y += max(c.height for c in r) + 6
    p = f'{S.ROOT}/.shots/va_{name}.png'; o.save(p); print(p, o.size)
