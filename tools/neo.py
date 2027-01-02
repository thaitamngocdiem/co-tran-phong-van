"""Bảng neo ngoại trang: đầu, lưng, hông, hai chân của mọi khung hình nhân vật -> assets/sprites/neo.json.
Mỗi khung trong game là một ô gốc trong tools/sheets-goc được thu, xoay, lật (xem ANIM trong sheets.py, nhanvat.py), nên chỉ cần ghi điểm neo một lần cho mỗi ô gốc.
Dùng: python3 -B tools/neo.py            ghi neo.json
      python3 -B tools/neo.py xem [bộ]   vẽ điểm neo lên từng ô gốc, lưu .shots/neo/n_<bộ>.png"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import sheets as S, nhanvat as N
from sheetlib import frames, label
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# lệch từ tâm mặt: [tâm sọ], [gáy], [hông]; số cuối: bề ngang đầu (điểm ảnh gốc)
LECH = {'thienvuong': ((-5, -7), (-19, 17), (-3, 38), 48), 'thienvuong_nu': ((-5, -8), (-15, 15), (-1, 33), 42), 'ngami': ((-4, -8), (-16, 17), (-1, 34), 42), 'duongmon': ((0, 0), (-17, 24), (1, 49), 47), 'caibang': ((-4, -7), (-19, 18), (-2, 42), 46), 'vodang': ((-4, -7), (-18, 18), (-1, 42), 47), 'vodang_nu': ((-4, -8), (-16, 17), (-1, 34), 42),
        'ride_thienvuong': ((-5, -7), (-18, 18), (-5, 46), 46), 'ride_thienvuong_nu': ((-5, -8), (-18, 19), (-4, 46), 50), 'ride_ngami': ((-3, -6), (-13, 15), (-4, 30), 34), 'ride_duongmon': ((-4, -7), (-22, 22), (-4, 48), 47), 'ride_caibang': ((-4, -7), (-18, 18), (-4, 46), 46), 'ride_vodang': ((-4, -7), (-18, 18), (-4, 46), 47), 'ride_vodang_nu': ((-4, -8), (-16, 18), (-3, 40), 46)}
# tâm mặt của các bộ chưa có sẵn số đo; Đường Môn ghi thẳng tâm mũ trùm
MAT = {'duongmon': {'1.7': (43, 38), '2.1': (83, 43), '2.2': (85, 42), '2.3': (81, 37), '2.4': (79, 37), '3.2': (69, 33), '3.3': (48, 42), '3.5': (85, 37), '3.7': (104, 52), '4.1': (49, 38), '4.3': (43, 38), '4.6': (61, 41), 'quat': (61, 41), '4.7': (59, 31), '4.8': (54, 38), '5.1': (74, 54), '5.2': (70, 52), '5.7': (64, 35), '5.8': (75, 35), '6.1': (31, 33), '6.2': (32, 32)},
       'ride_duongmon': {'2.6': (101, 58)}, 'ride_ngami': {'3.4': (67, 58)}}
# nghiêng đầu (độ, chiều kim đồng hồ) và ngả thân
DAU = {'thienvuong': {'5.2': -11, '5.3': -6}, 'thienvuong_nu': {'6.1': -8, '6.2': -8}, 'ngami': {'6.2': -6, '6.3': -28}, 'duongmon': {'3.3': -10, '5.1': 8, '5.2': 8, '6.1': -10, '6.2': -14, '2.1': 4, '2.2': 4, '3.7': 6}, 'caibang': {'5.2': -10, '5.3': -18}, 'vodang': {'5.2': -8, '5.3': -18}, 'vodang_nu': {'6.1': -8}}
THAN = {'thienvuong': {**{f'3.{i}': 9 for i in range(1, 9)}, '5.2': -14, '5.3': -6}, 'thienvuong_nu': {**{f'3.{i}': 10 for i in range(1, 7)}, '6.1': -16, '6.2': -14}, 'ngami': {**{f'2.{i}': 9 for i in range(1, 7)}, '3.8': 30, '6.2': -6, '6.3': -32}, 'duongmon': {**{f'2.{i}': 22 for i in range(1, 5)}, '3.7': 28, '5.1': 18, '5.2': 18, '3.3': -14, '6.1': -12, '6.2': -20}, 'caibang': {**{f'2.{i}': 14 for i in range(5, 9)}, '3.7': 20, '5.2': -12, '5.3': -22}, 'vodang': {'5.2': -12, '5.3': -24}, 'vodang_nu': {**{f'2.{i}': 9 for i in range(1, 9)}, '3.1': 8, '6.1': -14}}
AN = {'thienvuong': ('5.5', '5.6'), 'thienvuong_nu': ('6.4', '6.6'), 'ngami': ('6.4', '6.6'), 'duongmon': ('3.4', '6.4', '6.6'), 'caibang': ('5.5', '5.7'), 'vodang': ('5.5', '5.6'), 'vodang_nu': ('6.4', '6.6')} # nằm đất, lộn ngược: ẩn hết đồ ngoài
# chân: giữa đế giày (x, y) và hướng mũi giày (độ; 0 là nhìn sang phải, dương là chúi xuống). Chân trước rồi chân sau; thiếu là khuất
O = None
CHAN = {
    'thienvuong': {'1.2': ((69, 154, 0), (49, 155, 0)), '1.6': ((68, 154, 0), (48, 155, 0)), '2.7': ((83, 134, -10), (40, 137, 5)), '3.1': ((98, 131, -40), (34, 115, 95)), '3.2': ((97, 131, -40), (34, 113, 95)), '3.3': ((53, 136, 0), O), '3.4': ((99, 132, -40), (35, 122, 82)), '3.5': ((61, 135, 0), O), '3.6': ((69, 135, 0), O), '3.7': ((61, 135, 0), O), '3.8': ((101, 131, -38), (35, 114, 95)),
        '4.1': ((94, 132, -22), (41, 134, 3)), '4.2': ((85, 132, 0), (35, 135, 0)), '4.3': ((84, 133, 0), (34, 135, 0)), '4.5': ((81, 132, 0), (32, 135, 0)), '4.6': ((78, 132, 0), (29, 135, 0)), '5.1': ((83, 133, 0), (40, 136, 3)), '5.2': ((91, 126, -35), (51, 136, 0)), '5.3': ((87, 134, 0), (47, 137, 3)), '5.8': ((83, 133, -12), (40, 136, 5))},
    'thienvuong_nu': {'1.2': ((63, 121, 0), (38, 123, 0)), '3.1': ((87, 118, -38), (29, 103, 95)), '3.2': ((84, 115, -38), (31, 99, 95)), '3.3': ((35, 117, 10), (61, 107, 85)), '3.4': ((37, 117, 10), (63, 108, 85)), '3.5': ((87, 115, -40), (29, 100, 95)), '3.6': ((87, 116, -37), (26, 100, 95)), '4.1': ((74, 115, 0), O), '4.2': ((41, 120, 15), (58, 106, 85)), '4.3': ((38, 118, 15), (60, 101, 85)), '4.4': ((36, 110, 15), (59, 98, 85)), '4.5': ((76, 118, 10), O),
        '5.1': ((80, 117, 0), (30, 118, 0)), '5.2': ((79, 117, 0), (30, 118, 0)), '5.3': ((79, 117, 0), (29, 118, 0)), '5.9': ((80, 118, 0), (28, 118, 0)), '6.1': ((92, 102, 0), (57, 109, 0)), '6.2': ((86, 102, 0), (51, 108, 0))},
    'ngami': {'1.4': ((63, 120, 0), (37, 121, 0)), '2.1': ((73, 115, -33), (16, 105, 80)), '2.2': ((72, 115, -33), (15, 99, 85)), '2.4': ((73, 115, -33), (15, 99, 85)), '2.5': ((68, 115, -33), (17, 106, 75)), '2.6': ((37, 117, 15), O), '3.3': ((60, 121, 25), (80, 105, 85)), '3.4': ((58, 121, 25), (76, 106, 85)), '3.8': ((84, 112, 75), (53, 112, 70)),
        '4.1': ((71, 114, 0), (27, 114, 0)), '4.2': ((71, 114, 0), (26, 114, 0)), '4.3': ((71, 114, 0), (27, 115, 0)), '4.6': ((70, 114, 0), (23, 114, 0)), '4.7': ((73, 114, 0), (27, 114, 0)), '4.8': ((69, 114, 0), (22, 114, 0)), '4.9': ((69, 114, 0), (20, 115, 0)), '5.7': ((81, 120, 0), (53, 122, 0)), '6.2': ((79, 105, 5), (45, 109, 5)), '9.1': ((91, 121, 0), (62, 122, 0))},
    'duongmon': {'1.7': ((58, 123, 0), (24, 125, 0)), '2.1': ((89, 113, -37), (26, 95, 115)), '2.2': ((26, 116, 3), (56, 106, 85)), '2.3': ((89, 113, -37), (24, 92, 115)), '2.4': ((28, 115, 3), (61, 106, 80)), '3.2': ((42, 118, 20), (67, 100, 85)), '3.3': ((80, 111, 45), (89, 98, 80)), '3.5': ((88, 120, 35), (92, 103, 80)), '3.7': ((72, 112, 80), (33, 112, 70)), '4.1': ((66, 120, 0), (23, 122, 0)), '4.3': ((62, 120, 0), (21, 122, 0)), '4.6': ((75, 120, 0), (24, 122, 0)), 'quat': ((75, 120, 0), (24, 122, 0)), '4.7': ((31, 118, 20), (55, 104, 85)), '4.8': ((71, 120, 0), (30, 122, 0)),
        '5.7': ((82, 115, 0), (35, 117, 0)), '5.8': ((97, 117, 12), (51, 115, 0)), '6.1': ((76, 107, 3), (46, 115, 0)), '6.2': ((91, 93, -50), (63, 115, 12))},
    'caibang': {'1.4': ((63, 156, 0), (35, 158, 0)), '1.7': ((78, 156, 0), (41, 158, 0)), '2.5': ((94, 130, -38), (16, 110, 105)), '2.6': ((99, 131, -38), (26, 108, 105)), '2.7': ((103, 131, -38), (34, 108, 105)), '2.8': ((39, 133, 5), (72, 122, 85)), '3.1': ((79, 139, 0), (26, 140, 10)), '3.2': ((44, 143, 20), (72, 124, 85)), '3.4': ((86, 141, 35), (59, 133, 35)), '3.7': ((80, 127, 80), O), '3.8': ((22, 140, 5), (58, 131, 80)),
        '4.1': ((83, 138, 0), (32, 141, 0)), '4.2': ((81, 139, 0), (29, 141, 0)), '4.3': ((99, 139, 0), (46, 139, 0)), '4.4': ((89, 139, 0), (34, 141, 0)), '4.8': ((82, 138, 0), (30, 141, 0)), '5.2': ((96, 114, -15), (50, 127, 0)), '5.3': (O, (82, 126, -15))},
    'vodang': {'1.5': ((66, 155, 0), (37, 157, 0)), '2.1': ((72, 135, -20), (30, 136, 5)), '2.2': ((50, 137, 0), O), '2.3': ((50, 136, 0), O), '2.4': ((71, 134, -20), (27, 136, 5)), '2.5': ((48, 136, 0), O), '2.6': ((47, 136, 0), O), '2.7': ((73, 134, -20), (28, 136, 8)), '2.8': ((61, 136, -8), (36, 128, 65)), '3.3': ((28, 139, 5), O), '3.4': ((20, 139, 20), (52, 127, 80)), '3.5': ((70, 139, 10), (80, 128, 80)),
        '4.1': ((73, 136, 0), (21, 139, 0)), '4.3': ((69, 136, 0), (18, 139, 0)), '4.6': ((89, 122, 0), (45, 125, 0)), '4.7': ((84, 136, 0), (31, 139, 0)), '5.1': ((73, 132, 0), (30, 135, 3)), '5.2': ((92, 124, -30), (52, 135, 0)), '5.3': (O, (82, 131, -12))},
    'vodang_nu': {'1.4': ((64, 121, 0), (39, 123, 0)), '2.1': ((76, 115, -33), (24, 110, 75)), '2.2': ((73, 115, -33), (20, 106, 80)), '2.5': ((72, 115, -33), (24, 110, 75)), '2.6': ((38, 117, 15), O), '2.8': ((72, 115, -33), (22, 109, 75)), '3.1': ((54, 112, 75), (17, 112, 80)), '3.3': ((90, 119, -22), (46, 106, 80)), '4.2': (O, (26, 118, 10)), '4.5': ((70, 119, 20), O),
        '5.1': ((74, 117, 0), (30, 118, 0)), '5.2': ((73, 118, 0), (31, 119, 0)), '5.7': ((85, 120, 0), (54, 122, 0)), '5.8': ((72, 119, 0), (25, 120, 0)), '6.1': ((93, 98, -5), (57, 108, 0))},
}
# cưỡi ngựa: đế giày trong bàn đạp và vạch lưng người (trên, dưới), tính từ tâm mặt; áo choàng nằm sau vạch này, phủ lên mông ngựa. Nga Mi váy dài che hết chân
CHAN_NGUA = {'ride_thienvuong': (9, 87), 'ride_vodang': (9, 87), 'ride_vodang_nu': (1, 97), 'ride_thienvuong_nu': (-6, 104), 'ride_caibang': (1, 89), 'ride_duongmon': (4, 94)}
# mép sau của người (tóc, vai, tay, vạt áo) ở bảy mức cao 0, 15, ... 90 điểm dưới tâm mặt; khoá là mã ô hoặc số hàng
LUNG = {'ride_thienvuong': {'1': (-44, -33, -31, -29, -37, -32, -31), '1.1': (-44, -33, -46, -32, -36, -32, -30), '2': (-46, -38, -34, -34, -44, -42, -40)},
        'ride_vodang': {'1': (-44, -32, -28, -28, -38, -32, -31), '1.1': (-44, -33, -46, -32, -36, -32, -30), '2': (-46, -39, -33, -35, -47, -45, -42)},
        'ride_vodang_nu': {'1': (-42, -40, -39, -38, -39, -34, -27), '2': (-50, -48, -46, -46, -50, -42, -26)},
        'ride_thienvuong_nu': {'1': (-38, -38, -36, -35, -37, -37, -32), '2': (-46, -46, -48, -54, -51, -46, -44), '2.7': (-34, -32, -36, -41, -41, -39, -38), '2.8': (-34, -32, -36, -41, -41, -39, -38)},
        'ride_caibang': {'1': (-34, -36, -37, -35, -35, -29, -27), '1.1': (-34, -36, -44, -36, -36, -29, -27), '2': (-33, -35, -35, -35, -37, -30, -28)},
        'ride_duongmon': {'1': (-33, -31, -33, -35, -34, -29, -28), '1.7': (-52, -54, -32, -28, -34, -30, -30), '2': (-36, -38, -42, -49, -45, -42, -38), '2.6': (-37, -36, -39, -38, -43, -41, -38), '2.7': (-37, -36, -39, -38, -43, -41, -38), '2.8': (-37, -36, -39, -38, -43, -41, -38)},
        'ride_ngami': {'2': (-38, -38, -34, -38, -33, -28, -28), '3': (-40, -44, -34, -31, -29, -28, -28)}}
def lung(name, k, f, ax, ay, z):
    m = np.array(mat(name, k, f), float); L = LUNG[name].get(k) or LUNG[name][str(f['r'])]; t = 1.
    if name == 'ride_ngami': t = S.THU; hip = 88 if f['r'] == 2 else 91; m = np.array([71 + (m[0] - 71) * t, hip - (hip - m[1]) * t])
    return [*(round(float((m[0] + x * t - ax) * z), 1) for x in L), round(float((m[1] - ay) * z), 1), round(15 * t * z, 2)]
ONG = {'ride_thienvuong_nu': 15, 'ride_caibang': 12, 'ride_duongmon': 12, 'ride_thienvuong': 5, 'ride_vodang': 5, 'ride_vodang_nu': 5, 'thienvuong': 15, 'thienvuong_nu': 15, 'ngami': 8, 'duongmon': 15, 'caibang': 13, 'vodang': 12, 'vodang_nu': 8} # phần ống giày lộ ra dưới vạt áo, điểm ảnh gốc
_A = re.compile('[@^~]')
def chuoi(name): # {động tác: [mã khung]}
    s = name.replace('ride_', ''); r = name != s; return ((N.RIDE if r else N.ANIM) if s in S.MOI else (S.RIDE if r else S.ANIM))[s]
def o_goc(name):
    F = {f"{f['r']}.{f['c']}": f for f in frames(name)}
    if name == 'duongmon': F['quat'] = F['4.6']
    if name == 'ngami': g = next(f for f in frames('ride_ngami') if (f['r'], f['c']) == (1, 1)); F['9.1'] = {**g, 'r': 9, 'c': 1, 'k': 120 / 113}
    return F
def khoi_da(f): # tâm mặt: khối màu da lớn nhất
    sk = S.masks(f['rgb'])[3] & f['a']; lb, z = label(sk); i = int(np.argmax(z)); y, x = np.where(lb == i); return float(x.min() + x.max()) / 2, float(y.min() + y.max()) / 2
def xoay(v, d): t = np.radians(d); return np.array([v[0] * np.cos(t) - v[1] * np.sin(t), v[0] * np.sin(t) + v[1] * np.cos(t)])
def mat(name, k, f):
    if k in MAT.get(name, {}): return MAT[name][k]
    if name in N.B: return N.B[name][k]['m']
    if name == 'caibang' and k in S.MAT: return S.MAT[k]
    if name == 'ride_caibang': return S.MAT_NGUA[k]
    return khoi_da(f)
def diem(name, k, f):
    """điểm neo trên ô gốc: (đầu, góc), (gáy, góc), (hông, góc), chân trước, chân sau; None là ẩn"""
    if k in AN.get(name, ()): return None
    m = np.array(mat(name, k, f), float); d = DAU.get(name, {}).get(k, 0); t = THAN.get(name, {}).get(k, 0); so, gay, hong, _ = LECH[name]; c = CHAN.get(name, {}).get(k, (O, O))
    if name == 'ride_ngami': hip = 88 if f['r'] == 2 else 91; m = np.array([71 + (m[0] - 71) * S.THU, hip - (hip - m[1]) * S.THU]) # slim() thu nhỏ người trên ngựa
    if name in CHAN_NGUA: c = ((*(m + CHAN_NGUA[name]), 0), O)
    return [(*(m + xoay(so, d)), d), (*(m + xoay(gay, t)), t), (*(m + xoay(hong, t)), t), *c]
def tay(name, k, f):
    """bàn tay trên ô gốc: [(x, y, bán kính)], nhiều nhất hai; để đai, ngọc, vạt vai chừa tay ra"""
    skin = S.masks(f['rgb'])[3] & f['a']; m = np.array(mat(name, k, f), float); w = LECH[name][3]; lb, sz = label(skin); R = []
    for i in range(1, len(sz)):
        if sz[i] < 9: continue
        y, x = np.where(lb == i); c = np.array([x.mean(), y.mean()])
        if np.hypot(*(c - m)) < w * .62 or c[1] < m[1] - w * .7 or sz[i] > 260: continue # mặt, cổ
        R.append((sz[i], (*c, np.sqrt(sz[i] / np.pi) + 1.8)))
    return [r for _, r in sorted(R, reverse=True)[:2]]
def ti_le(name):
    s = name.replace('ride_', '')
    if s in S.MOI: return N.SC[name]
    return S.SC.get(name, S.SC['ride']) if name.startswith('ride_') else S.SC[s]
def dung():
    """-> {bộ: {'w': bề ngang đầu, 'o': ống giày, 'K': [[số của từng mã khung]], 'A': {động tác: [chỉ số]}}}; đơn vị điểm ảnh trong game, gốc là điểm chân"""
    R = {}
    for s in (*S.ANIM, *S.MOI):
        for name in (s, 'ride_' + s):
            F = o_goc(name); sc = ti_le(name); ride = name != s; up = 66 if ride else 30; K, A, ma = [], {}, {}; nho = {}
            for an, seq in chuoi(name).items():
                A[an] = []
                for tok in seq.split():
                    if tok not in ma:
                        flip = tok[0] == 'F'; q = tok.lstrip('F'); tho = '~' in q; q, _, r = q.replace('~', '').partition('@'); r, _, l = r.partition('^') if r else ('', '', '')
                        if '^' in q: q, _, l = q.partition('^')
                        rot, lift = float(r or 0), float(l or 0); f = F[q]
                        if q not in nho:
                            if s in S.MOI: an0 = N.anchor(name, f, N.B[name][q])
                            else: b = S.split(name, f); b = S.slim(f, *b) if name == 'ride_ngami' else (f, *b); an0 = S.anchor(name, b[0], b[2])
                            nho[q] = (an0, diem(name, q, f), tay(name, q, f))
                        (ax, ay), P, T = nho[q]; z = sc * f.get('k', 1); eo = 34 if rot else 0; v = []
                        if P is None: K.append(None); ma[tok] = len(K) - 1; A[an].append(ma[tok]); continue
                        for i, p in enumerate(P):
                            if p is None: v += [None] * 3; continue
                            d = np.array([(p[0] - ax) * (-1 if flip else 1), p[1] - ay]) * z; d = xoay(d + [0, eo], rot) - [0, eo] if rot else d # xoay quanh giữa thân như warp()
                            v += [round(float(d[0]), 1), round(float(d[1] - lift + (1 if tho and i < 2 else 0)), 1), round((p[2] if not flip else -p[2]) + rot)]
                        H = []
                        for x, y, r in T: d = np.array([(x - ax) * (-1 if flip else 1), y - ay]) * z; d = xoay(d + [0, eo], rot) - [0, eo] if rot else d; H += [round(float(d[0]), 1), round(float(d[1] - lift), 1), round(float(r * z), 1)]
                        K.append([*v, int(flip), H, *([lung(name, q, f, ax, ay, z)] if ride else [])]); ma[tok] = len(K) - 1
                    A[an].append(ma[tok])
            R[name] = {'w': round(LECH[name][3] * sc, 1), 'o': round(ONG.get(name, 0) * sc, 1), 'K': K, 'A': A}
    return R
if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'xem':
        from PIL import Image, ImageDraw
        os.makedirs(f'{ROOT}/.shots/neo', exist_ok=True)
        for name in sys.argv[2:] or [p + s for s in (*S.ANIM, *S.MOI) for p in ('', 'ride_')]:
            F = o_goc(name); T = sorted({_A.split(t.lstrip('F'))[0] for q in chuoi(name).values() for t in q.split()}); C = []
            for k in T:
                f = F[k]; Z = 2; im = Image.fromarray(np.dstack([f['rgb'], f['a'] * np.uint8(255)])); c = Image.new('RGB', (im.width * Z, im.height * Z + 12), (70, 78, 90)); q = im.resize((im.width * Z, im.height * Z), 0); c.paste(q, (0, 12), q); d = ImageDraw.Draw(c); d.text((2, 0), k, fill=(150, 255, 170)); P = diem(name, k, f)
                for p, col, L in zip(P or [], ((255, 240, 60), (90, 220, 255), (255, 90, 220), (90, 255, 90), (255, 150, 50)), (LECH[name][3] / 2, 9, 9, 9, 9)):
                    if p is None: continue
                    x, y = p[0] * Z, p[1] * Z + 12; u = xoay((L * Z, 0), p[2]); d.ellipse((x - 3, y - 3, x + 3, y + 3), fill=col, outline=(0, 0, 0)); d.line((x - (u[0] if L > 9 else 0), y - (u[1] if L > 9 else 0), x + u[0], y + u[1]), fill=col, width=2)
                C.append(c)
            rows, cur, w = [], [], 0
            for c in C:
                if cur and w + c.width > 1900: rows.append(cur); cur, w = [], 0
                cur.append(c); w += c.width + 4
            rows.append(cur); o = Image.new('RGB', (max(sum(c.width + 4 for c in r) for r in rows), sum(max(c.height for c in r) + 4 for r in rows))); y = 0
            for r in rows:
                x = 0
                for c in r: o.paste(c, (x, y)); x += c.width + 4
                y += max(c.height for c in r) + 4
            o.save(f'{ROOT}/.shots/neo/n_{name}.png'); print(name, o.size)
    else:
        R = dung(); json.dump(R, open(f'{ROOT}/assets/sprites/neo.json', 'w'), separators=(',', ':')); print({k: len(v['K']) for k, v in R.items()}, os.path.getsize(f'{ROOT}/assets/sprites/neo.json') // 1024, 'KB')
