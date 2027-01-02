"""Sprite sheet của người dùng -> atlas trong game.
Mỗi phái xuất: 3 lớp người (áo bậc thấp / giữa / cao, Cái Bang có 4) và 5 lớp vũ khí, cùng bố cục khung, vẽ chồng lên nhau.
Dùng: python3 tools/sheets.py [phái...]      (thienvuong duongmon ngami caibang)"""
import sys, os, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from sheetlib import *
from weapons import tiers
from va import va, da_that, got_vien, muot, no
CO = [float(q) for q in os.environ.get('HD', '2,1').split(',')]; HD = CO[0]; PAD = 46; NHO = {} # HD=2: bản nét cho máy vẽ WebGL; HD=1: bản thường cho Canvas. Mặc định xuất cả hai
def thu_muc(): return os.path.join(ROOT, 'assets/hd' if HD != 1 else 'assets/sprites')
OUT = thu_muc()

# ---------- điểm vũ khí: (gốc x, y) -> (mũi x, y) trong từng khung ----------
LINE = {
    'thienvuong': {'1.2': (46, 156, 15, 6), '1.6': (46, 156, 15, 8), '5.5': (23, 117, 153, 112)},
    'ride_thienvuong': {'1.1': (53, 209, 53, 16)},
    # kiếm: (chắn tay) -> (mũi)
    'ngami': {'1.3': (75, 92, 120, 116), '1.4': (79, 92, 121, 116), '1.5': (79, 91, 123, 116), '2.1': (39, 84, 87, 105), '2.2': (36, 83, 84, 108), '2.4': (49, 83, 100, 102), '2.5': (38, 83, 86, 109), '2.6': (47, 84, 96, 109), '2.8': (35, 83, 84, 110),
              '3.3': (39, 42, 3, 5), '3.4': (35, 42, 3, 4), '4.1': (83, 66, 134, 65), '4.2': (79, 60, 114, 23), '4.3': (78, 69, 121, 44), '4.6': (77, 91, 117, 114), '4.7': (50, 73, 93, 89), '4.8': (90, 66, 139, 50), '4.9': (84, 86, 130, 105), '5.7': (34, 44, 3, 6), '5.8': (34, 43, 5, 4), '6.2': (68, 60, 104, 20), '6.3': (32, 69, 3, 40), '3.8': (62, 74, 12, 88), '9.1': (105, 69, 105, 20)},
    # '3.8' vốn không vẽ kiếm: gắn thêm vào tay, không xoá gì. '9.1' là khung giơ kiếm lấy từ sheet cưỡi ngựa
    # nỏ: (báng) -> (mũi tên)
    'duongmon': {'1.7': (43, 72, 91, 102), '1.8': (41, 74, 92, 103), '4.3': (54, 59, 113, 61), '4.4': (64, 71, 104, 84)},
    # Nga Mi trên ngựa: (chắn tay) -> (mũi kiếm); đuôi cán xanh sau tay là vết thương cũ, xoá luôn
    'ride_ngami': {'2.4': (68, 75, 126, 54), '2.5': (65, 75, 126, 54), '2.6': (62, 80, 128, 87), '2.7': (62, 79, 126, 87), '2.8': (64, 71, 134, 17), '2.9': (64, 65, 127, 17), '3.1': (62, 84, 126, 107), '3.2': (61, 84, 121, 105), '3.3': (61, 84, 124, 102), '3.4': (61, 84, 126, 102), '3.8': (58, 84, 123, 101), '3.9': (58, 84, 124, 101)},
    'ride_duongmon': {'1.5': (58, 121, 119, 127)},
    # bổng: (đuôi) -> (đầu)
    'caibang': {'1.5': (24, 157, 15, 15), '1.7': (4, 70, 131, 143), '2.5': (5, 68, 145, 118), '2.6': (12, 64, 153, 119), '2.7': (15, 65, 153, 121), '2.8': (13, 65, 151, 119), '3.1': (6, 123, 146, 77), '3.2': (3, 80, 133, 10), '3.3': (127, 103, 3, 14), '3.4': (13, 26, 121, 138), '3.8': (4, 75, 147, 133),
                '4.1': (11, 112, 148, 70), '4.2': (41, 8, 143, 97), '4.3': (24, 82, 159, 128), '4.4': (10, 93, 152, 92), '4.5': (42, 137, 128, 41), '4.6': (40, 121, 158, 44), '4.8': (97, 28, 112, 166), '5.2': (18, 110, 141, 34)},
    'ride_caibang': {'1.1': (53, 209, 53, 20), '1.5': (8, 151, 182, 154), '1.6': (16, 151, 188, 153), '1.7': (30, 168, 167, 46), '2.1': (26, 95, 182, 133), '2.2': (26, 96, 180, 134), '2.3': (25, 96, 179, 135), '2.4': (26, 96, 181, 135), '2.7': (25, 95, 182, 133), '2.8': (25, 95, 181, 133)},
}
LMAX = {'thienvuong': 154, 'ride_thienvuong': {'1.5': 176, '1.6': 178, '1.7': 184, '1.8': 185, '2.5': 174, '2.6': 174, '1.4': 184}}
# Cái Bang: điểm đứng của từng khung, và các ô chỉ có lửa, khói, bụi (xoá hết trong ô)
CHAN = {'1.4': (52, 158), '1.5': (56, 158), '1.7': (60, 158), '2.5': (72, 134), '2.6': (80, 134), '2.7': (83, 134), '2.8': (80, 134), '3.1': (62, 140), '3.2': (66, 143), '3.3': (66, 143), '3.4': (66, 142), '3.5': (72, 139), '3.7': (80, 135), '3.8': (60, 138),
        '4.1': (58, 141), '4.2': (58, 141), '4.3': (80, 141), '4.4': (63, 141), '4.5': (55, 141), '4.6': (55, 141), '4.8': (58, 141), '5.2': (66, 126), '5.3': (66, 125), '5.5': (66, 125), '5.7': (68, 125)}
MAT = {'1.4': (50, 65), '1.5': (56, 73), '1.7': (62, 72), '2.5': (85, 58), '2.6': (92, 57), '2.7': (93, 58), '2.8': (90, 58), '3.1': (75, 78), '3.2': (74, 57), '3.3': (82, 55), '3.4': (70, 62), '3.5': (88, 105), '3.7': (105, 72), '3.8': (77, 72), '4.1': (66, 62), '4.2': (64, 66), '4.3': (86, 70), '4.4': (75, 65), '4.8': (68, 68), '5.2': (52, 50), '5.3': (48, 45), '5.5': (90, 78), '5.7': (105, 107)} # tâm mặt
MAT_NGUA = {'1.1': (92, 100), '1.5': (82, 107), '1.6': (85, 108), '1.7': (84, 88), '2.1': (97, 64), '2.2': (100, 64), '2.3': (102, 63), '2.4': (101, 63), '2.7': (98, 62), '2.8': (98, 62)}
LUA_NGUA = {'1.1': [(28, 12, 62, 92), (28, 12, 76, 62)], '1.7': [(118, 38, 174, 92)], '1.5': [(141, 134, 190, 174)], '1.6': [(143, 134, 194, 176)], **{f'2.{c}': [(153, 117, 190, 150)] for c in (1, 2, 3, 4, 7, 8)}}
LUA = {'1.5': [(2, 10, 31, 62)], '1.7': [(97, 98, 138, 150)], '2.5': [(103, 76, 152, 126)], '2.6': [(0, 121, 46, 142), (0, 102, 20, 124), (111, 74, 160, 126)], '2.7': [(0, 114, 76, 142), (0, 100, 27, 122), (113, 78, 162, 128)], '2.8': [(0, 106, 32, 142), (111, 76, 160, 126)], '3.1': [(103, 64, 152, 106)], '3.2': [(84, 2, 142, 42)], '3.3': [(0, 6, 43, 46)], '3.4': [(93, 82, 130, 142)],
       '3.5': [(0, 110, 24, 144), (100, 94, 132, 130), (106, 94, 132, 144)], '3.7': [(0, 60, 24, 144), (0, 100, 39, 144), (0, 134, 130, 146)], '3.8': [(103, 90, 152, 138)], '4.1': [(105, 58, 154, 96)], '4.2': [(104, 8, 148, 102), (78, 8, 106, 28)], '4.3': [(119, 54, 164, 132), (108, 126, 128, 144)], '4.4': [(107, 52, 158, 126)], '4.5': [(97, 24, 160, 126), (76, 24, 98, 38)], '4.6': [(106, 36, 166, 137)], '4.8': [(94, 92, 156, 162), (50, 141, 156, 162)], '5.2': [(101, 26, 148, 66)]}
# dao trong tay Đường Môn: (tay x, y, mũi x, y[, cỡ])
DAO = {'duongmon': {'4.8': [(17, 52, 1, 34), (81, 88, 92, 110)], '5.7': [(22, 80, 2, 97), (79, 67, 101, 86)], '5.8': [(28, 63, 0, 65), (62, 62, 45, 44)]},
       'ride_duongmon': {'1.1': [(63, 153, 92, 168)], '1.2': [(62, 153, 90, 168)], '1.7': [(42, 97, 30, 72, .72), (43, 96, 40, 68, .72), (44, 97, 52, 71, .72)], '1.8': [(58, 151, 84, 166)], '2.1': [(70, 104, 96, 119)], '2.2': [(62, 105, 88, 121)], '2.6': [(84, 96, 104, 80)], '2.7': [(78, 104, 110, 107)], '2.8': [(78, 107, 106, 117)]}}
XOA = {'1.7': (26, 70, 52, 94), '1.8': (97, 124, 113, 141), '2.6': (66, 98, 82, 113)} # mảnh dao thừa trên sheet ngựa Đường Môn

def ends(name, f):
    """hai đầu vũ khí, đo tự động theo màu cán rồi mới tới bảng tay"""
    k = f"{f['r']}.{f['c']}"
    if k in LINE.get(name, {}): x0, y0, x1, y1 = LINE[name][k]; return np.array([x0, y0], float), np.array([x1, y1], float)
    par = {'thienvuong': ((200, 228), .42, .36, .98), 'ride_thienvuong': ((205, 228), .42, .38, .8)}.get(name)
    if not par: return None
    q = shaft_line(f, *par)
    if not q or q[2] < 30: return None
    c, u, _ = q; h, w = f['a'].shape; s = [i for i in range(-230, 231) if 0 <= int(c[0] + u[0] * i) < w and 0 <= int(c[1] + u[1] * i) < h and f['a'][int(c[1] + u[1] * i), int(c[0] + u[0] * i)]]
    b = c + u * s[-1]; L = LMAX.get(name); L = (L if isinstance(L, int) else (L or {}).get(k, 166)); a = c + u * s[0]
    if np.hypot(*(b - a)) > L: a = b - u * L
    return a, b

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
    rgb, a = f['rgb'], f['a'].copy(); k = f"{f['r']}.{f['c']}"; h, s, v, skin = masks(rgb); skin = da_that(skin & a); H, Wd = a.shape; yy, xx = np.mgrid[0:H, 0:Wd]; W = np.zeros_like(a); E = ends(name, f); hide = np.zeros_like(a)
    sect = name.replace('ride_', ''); ride = name.startswith('ride_')
    if E and not (name == 'ngami' and k == '3.8'):
        c, tip = E; u = (tip - c) / np.hypot(*(tip - c)); L = np.hypot(*(tip - c)); al = (xx - c[0]) * u[0] + (yy - c[1]) * u[1]; e = (xx - c[0]) * -u[1] + (yy - c[1]) * u[0]; ae = abs(e)
        if sect == 'thienvuong':
            silver = (s < .24) & (v > .5); gold = (h > 31) & (h < 56) & (s > .32) & (v > .42); blue = (h > 185) & (h < 232) & (s > .3) & (v > .34); ice = (h > 178) & (h < 226) & (v > .72) & (s > .08); red = ((h > 340) | (h < 14)) & (s > .5) & (v > .3)
            on = (blue | gold | silver | ice) & (ae < 3.2); vis = np.array([on[(al >= t - 2.5) & (al <= t + 2.5) & (ae < 2.6)].mean() if ((al >= t - 2.5) & (al <= t + 2.5) & (ae < 2.6)).any() else 1 for t in range(int(L) + 2)]); vis = vis > .34; vis[max(0, int(L) - 74):] = True; vis[:6] = True
            seen = np.zeros_like(a); i = np.clip(np.round(al).astype(int), 0, len(vis) - 1); ins = (al >= -7) & (al <= L + 3); seen[ins] = vis[i[ins]]
            hl, hw = (56, 29) if not ride else (52, 24); head = (al > L - hl) & (ae < hw) & (al < L + 5)
            W |= ins & (ae < 5) & seen & ~skin & a; W |= (al > -16) & (al < 16) & (ae < 7) & gold & a
            col = (silver | gold | ice | (red & (al < L - 26) & (ae < 17))) & head & a & ~skin
            if ride: col &= (ae < 16) | ice # ngựa trắng nằm ngay sau lưỡi kích
            W |= col; W |= dil(col, 2) & head & a & (v < .42) & ~skin & ((ae < 20) if not ride else (ae < 15))
            glow = (h > 185) & (h < 228) & (v > .62) & (s > .16) & a & ~skin
            if name == 'thienvuong': # tua đỏ buộc dưới lưỡi kích
                W |= ((xx < 26) & (yy > 62) & (yy < 118) & a & ~skin) if f['r'] == 1 else no(red & (abs(al - (L - 50)) < 30) & (ae < 27) & a & (xx > 78), 2) & a & ~skin
            if name == 'thienvuong' and f['r'] in (1, 4): W |= glow & ((ae < 42) if f['r'] == 1 else True) & ((al > L * .4) if f['r'] == 1 else True)
            if name == 'thienvuong' and f['r'] == 1: # tia sét phủ lên vai và tóc
                ls, zs = label(skin); face = ls == int(np.argmax(zs)); W |= (v > .55) & (ae < 31) & (al > L * .43) & a & ~face & (yy < 78)
            hide = (skin | (~seen & ins)) & (ae < 10) & a & (al < L - hl + 8)
        elif sect == 'ngami':
            blade = (al > -3) & (al < L + 3) & (ae < 5.2); guard = (abs(al) < 5) & (ae < 9); grip = (al < 0) & (al > -15) & (ae < 3.4); W |= (blade | guard | grip) & a & ~skin
            if ride: W |= (al < 2) & (al > -36) & (ae < 3.4) & a & ~skin & (h > 188) & (h < 232) & (s > .3); W |= dil(W & (al < 0), 1) & a & (v < .3) & (ae < 5) # đuôi cán thương cũ
            hide = skin & (al < 4) & (ae < 9) & a
        elif sect == 'duongmon' and not ride: # nỏ: xoá phần nằm ngoài thân
            W |= (al > L * .42) & (al < L + 4) & (ae < 20) & a & ~skin & ((xx > 66) if k != '4.3' else (xx > 70)); W |= (al > -2) & (al < L) & (ae < 5) & a & ~skin & (s < .3) & (v > .3); hide = skin & (ae < 9) & (al < L * .5) & a
        elif sect == 'caibang':
            W |= (al > (-5 if k != '4.6' else 42)) & (al < L + 4) & (ae < (4.8 if not ride else 4.4)) & a & ~skin; hide = skin & (ae < 9) & a
            if k == '4.6': hide |= (al < 44) & a & (ae < 9)
            if k == '4.8': hide |= yy > 141
            if ride: # đầu lửa nằm đè lên ngực ngựa
                hot = ((h > 14) & (h < 64) & (v > .84)) | (rgb.min(2) > 168); head = (al > L - 66) & (al < L + 6) & (ae < 23); W |= head & hot & a; W |= dil(W & head, 1) & head & a & ((v > .8) | (v < .4))
        elif name == 'ride_duongmon': # nỏ trên ngựa
            W |= (al > L * .3) & (al < L + 4) & (ae < 15) & a & ~skin & ((v > .5) | (h > 8) & (h < 60) & (s > .2) & (v > .22)); hide = skin & (ae < 9) & (al < L * .5) & a
        orig = np.dstack([rgb, (W * 255).astype(np.uint8)])
        body, ba = va(name, k, rgb, a, W, skin)
    elif k in DAO.get(name, {}): # dao cầm tay: xoá lưỡi cũ quanh đường tay -> mũi
        gr = (h > 95) & (h < 170) & (s > .25) & (v > .46); pale = (s < .32) & (v > .44); metal = gr | pale
        for x0, y0, x1, y1, *_ in DAO[name][k]:
            u = np.array([x1 - x0, y1 - y0], float); L = np.hypot(*u); u /= L; al = (xx - x0) * u[0] + (yy - y0) * u[1]; ae = abs((xx - x0) * -u[1] + (yy - y0) * u[0]); z = (al > 1) & (al < L + 5) & (ae < 8.5); W |= z & metal & a & ~skin
        if not ride and k == '4.8': W |= metal & a & ~skin & (((xx < 22) & (yy > 36) & (yy < 66)) | ((xx > 77) & (yy > 70) & (yy < 100)))
        if ride and k in XOA: q = XOA[k]; W |= metal & a & ~skin & (xx >= q[0]) & (xx < q[2]) & (yy >= q[1]) & (yy < q[3])
        W |= dil(W, 1) & a & (v < .34) & ~skin; orig = np.dstack([rgb, (W * 255).astype(np.uint8)]); body, ba = va(name, k, rgb, a, W, skin)
    else: orig = np.zeros((H, Wd, 4), np.uint8); body, ba = rgb.copy(), a
    if not ride: # lỗ trắng kín giữa người và vũ khí
        lo = rgb.min(2); lw, zw = label((lo > {'thienvuong': 240, 'duongmon': 236, 'ngami': 246, 'caibang': 240}[sect]) & a & ~W)
        for i in range(1, len(zw)):
            if zw[i] >= 9: ba = ba & (lw != i); orig[(lw == i)] = 0
    if name == 'ride_duongmon' or sect == 'caibang': # mảnh nền trắng kẹt giữa tay và thân
        lw, zw = label((rgb.min(2) > 205) & a & ((yy < 150) & (xx < 125) | (sect == 'caibang')))
        for i in range(1, len(zw)):
            if zw[i] >= 5: ba = ba & (lw != i)
    if W.any(): # lỗ nhỏ kín còn sót sau khi gỡ vũ khí: lấy màu điểm người gần nhất
        lw, zw = label(~ba, False); edge = set(np.unique(np.concatenate([lw[0], lw[-1], lw[:, 0], lw[:, -1]])))
        for i in range(1, len(zw)):
            if i in edge or zw[i] > 90 or not (W & (lw == i)).any(): continue
            by, bx = np.where(ba & dil(lw == i, 3))
            for y, x in np.argwhere(lw == i): j = np.argmin((by - y) ** 2 + (bx - x) ** 2); body[y, x] = body[by[j], bx[j]]
            ba = ba | (lw == i)
    # vệt nước, khói, tia rời
    fx = np.zeros_like(a)
    if sect == 'ngami' and not ride:
        ice = (h > 175) & (h < 205) & (v > .74) & (s < .5)
        if k == '4.3': fx |= (xx > 80) & (yy < 56) & ~W
        if k == '4.6': fx |= (xx > 86) & ~W
        if k == '5.7': fx |= (yy > 106) & ice & ((xx < 44) | (xx > 76))
        if k == '3.8': fx |= (s < .12) & (v > .7) & (xx < 62)
    if sect == 'caibang':
        for x0, y0, x1, y1 in (LUA_NGUA if ride else LUA).get(k, []): fx[y0:y1, x0:x1] = True
        fx |= (rgb.min(2) > 178) & dil(~a, 2) # viền trắng quanh tóc
    if name == 'caibang':
        mist = (s < .26) & (v > .55)
        if k == '3.7': fx |= mist & (xx < 64)
        if k == '4.3': fx |= mist & (yy > 98) & (xx < 74)
    if name == 'ride_ngami':
        arc = (h > 168) & (h < 202) & (v > .74) & (s < .55) & (s > .08)
        if k == '3.4': fx |= arc & (xx < 59) & (yy > 56) & (yy < 90)
    if sect == 'duongmon' and not ride:
        gr = (h > 70) & (h < 160) & (v > .66) & (s > .08); lite = (s < .2) & (v > .8)
        if k == '3.7': fx |= (gr | lite) & (xx < 90) | (yy > 114)
        if k in ('5.2', '5.3'): fx |= xx > 95
        if k in ('4.1', '4.2', '4.6', '4.7', '4.9', '4.10', '5.4', '5.6'): fx |= (gr | lite) & (xx > 66)
    if name == 'ride_duongmon' and f['r'] == 2: fx |= (yy > 174) & (v > .5) & (h > 16) & (h < 52) & (s > .1); fx |= (v > .42) & ((yy > 192) | (yy > 166) & (xx < (67 if k == '2.6' else 60))) & (k in ('2.6', '2.7')) # bụi vẽ liền dưới vó
    if fx.any():
        keep = fx & ba; orig[keep & (orig[..., 3] == 0)] = np.dstack([rgb, np.full(a.shape, 255, np.uint8)])[keep & (orig[..., 3] == 0)] if sect == 'ngami' and k in ('4.3', '4.6') else 0; ba = ba & ~fx
    if name != 'ngami' or k not in ('5.6',): ba = ba & main_part(ba, keep=.2 if ride else .12)
    return body, got_vien(body, ba), orig, E, hide

# ---------- đổi chất liệu theo bậc áo ----------
def ramp(v, cs):
    cs = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in cs], float); t = np.clip(v, 0, 1) * (len(cs) - 1); i = np.minimum(t.astype(int), len(cs) - 2); q = (t - i)[..., None]; return cs[i] * (1 - q) + cs[i + 1] * q
HEMP = ['#1c1410', '#4a3a2b', '#7d6549', '#ab8f68', '#d2ba90']; ROUGH = ['#1a1310', '#3e3129', '#66533f', '#8d7557', '#b39a78']; LEATHER = ['#1a100b', '#452d1e', '#704b30', '#9a6e48', '#bd9468']; IRON = ['#14151a', '#383b44', '#646a76', '#939aa6', '#c2c8d0']
def hairzone(rgb, skin, v):
    """vùng tóc: mảng tối lớn liền với mặt, để không nhuộm tóc theo màu áo"""
    d = v < .33; ys, xs = np.where(skin); H, W = v.shape; z = np.zeros((H, W), bool)
    if len(ys) < 20: return z
    lab, sz = label(skin); b = int(np.argmax(sz)); fy, fx = np.where(lab == b); cx, cy = np.median(fx), np.median(fy); yy, xx = np.mgrid[0:H, 0:W]; z = (np.hypot((xx - cx + 9) / 1.15, yy - cy + 7) < 37) | ((xx < cx) & (yy < cy + 12) & (xx > cx - 62) & (yy > cy - 46)); return z

def dress(name, rgb, look, k=''):
    """look 1 = vải mộc, 2 = trầm màu phái, 3 = nguyên bản"""
    if look == 3 and 'caibang' not in name: return rgb.astype(float)
    h, s, v, skin = masks(rgb); out = rgb.astype(float).copy(); lum = (rgb @ np.array([.3, .59, .11])) / 255; sect = name.replace('ride_', ''); ride = name.startswith('ride_')
    def put(m, cs, lo=0., hi=1.): m = m & ~skin; out[m] = ramp((lum[m] - lo) / (hi - lo), cs)
    if sect == 'thienvuong':
        red = ((h > 335) | (h < 17)) & (s > .38); gold = (h >= 17) & (h < 58) & (s > .34) & (v > .34) & ~skin; navy = (h > 205) & (h < 300) & (s > .2) & (v > np.where(hairzone(rgb, skin, v), .46, .2)); silver = (s < .22) & (v > .42)
        if ride: silver &= np.indices(s.shape)[0] < 118; silver &= np.indices(s.shape)[1] < 118 # chỉ giáp người, không phải lông ngựa
        if look == 1: put(red, ROUGH, .03, .42); put(navy, HEMP, .03, .36); put(silver, LEATHER, .15, .9); put(gold, LEATHER, .15, .95)
        else: put(red, ['#1c0d0c', '#472321', '#6e3a33', '#8f5647', '#b07c62'], .05, .6); put(navy, ['#14161e', '#2b3040', '#454d62', '#68728a', '#949eb2'], .06, .55); put(silver, IRON, .2, 1); put(gold, ['#2a1a10', '#5e4226', '#8d6a3c', '#b08c58', '#ceb082'], .15, .95)
    elif sect == 'caibang':
        yy, xx = np.indices(s.shape); cx0, cy0 = (MAT_NGUA if ride else MAT)[k]; lie = k in ('3.5', '5.5', '5.7') and not ride; low = -16 if lie else -2 if k[0] == '2' or k in ('3.1', '3.7', '3.8') else 9; face = np.hypot((xx - cx0) / 1.05, yy - cy0) < 23; body = (yy > cy0 + 9) if not lie else ~face & (xx < cx0 + 30)
        man = np.ones_like(skin) if not ride else (yy < cy0 + 92) & (xx < cx0 + 34) & (xx > cx0 - 46); gourd = (h > 22) & (h < 45) & (s > .54) & (v > .55)
        red = ((h > 336) | (h < (19 if not ride else 11))) & (s > .4) & (v > .2) & man & ~gourd; band = red & (yy < cy0 + low) & ~face | red & face; cloth = red & ~band; tan = (h >= (19 if not ride else 25)) & (h < 66) & (s > .2) & (v > .24) & man & ~gourd & ~face & (body | ((yy > cy0 + 4) if not ride else np.zeros_like(body))); gray = (s < .32) & (v > .17) & (v < .58) & (yy > cy0 + (34 if not lie else -40)) & man & ~face & ((xx < cx0 + 4) if lie else np.ones_like(face))
        C = {1: (['#1c1512', '#443a30', '#6e6050', '#94846c', '#b8a88c'], ['#1e1712', '#4c4032', '#7c6a52', '#a8946e', '#cdbb94'], ['#171310', '#2e2720', '#4a3f34', '#66594a']),
             2: (['#34180a', '#7c4012', '#b86a22', '#dd9640', '#f4c67c'], ['#20150c', '#52381e', '#846038', '#b08c58', '#d8bc8a'], ['#18120e', '#34281e', '#54402e', '#74604a']),
             3: (['#1c0a0a', '#481616', '#782424', '#a03832', '#c8604c'], ['#1c100a', '#442818', '#6e4428', '#986642', '#c49668'], ['#121014', '#26222a', '#3c3640', '#58505a']),
             4: (['#380a06', '#8e1a0e', '#d23216', '#f46a2a', '#ffc45c'], ['#4a2808', '#9a6214', '#dca030', '#f8d262', '#fff2b4'], ['#1a0a0c', '#3c1616', '#5e2420', '#8a3a28'])}[look]
        put(cloth, C[0], .06, .52); put(tan, C[1], .14, .82); put(gray, C[2], .1, .46); put(band, ['#200a0a', '#5c1c1a', '#962e28', '#c04c3c', '#dc7a5c'] if look > 1 else ['#1e1010', '#4c2a24', '#784238', '#a06450', '#bc8a70'], .08, .5)
        if look == 4: fl = cloth & (((xx * 3 + yy * 7) % 23 < 4) & ((xx + yy // 3) % 7 < 4)) & (yy > cy0 + 34); out[fl] = np.array([255, 214, 110.]) # hoa văn lửa chỉ còn vài chấm vàng ở cỡ này
        if ride and look < 4: fire = ~man & (((h > 14) & (h < 60) & (v > .82)) | (lum > .62)) & (s > .2); put(fire, ['#3a1a0c', '#7c3c18', '#a85a28', '#c67c40'], .3, 1.) # lông ngựa lửa về màu lông thường
    elif sect == 'ngami':
        cy = (h > 160) & (h < 235) & (s > .13) & (v > .2); gr = (h > 120) & (h <= 160) & (s > .2); pale = (s <= .13) & (v > .6)
        if look == 1: put(cy, HEMP, .1, .78); put(gr, LEATHER, .1, .7); yy, xx = np.indices(s.shape); put(pale & (~np.bool_(ride) | ((yy < 98) & (xx < 92) & (xx > 40))), ['#3a2f26', '#6e5c48', '#a08a6c', '#c9b594', '#e6d8ba'], .3, 1)
        else: put(cy, ['#171c22', '#34424e', '#597080', '#869cab', '#b6c6ce'], .1, .9); put(gr, ['#14201c', '#2e463c', '#4c6c5c', '#749484', '#a4beb0'], .1, .8)
    else:
        gr = (h > 95) & (h < 200) & (s > .14) & (v > .14); blue = (h >= 200) & (h < 250) & (s > .12) & (v > .16)
        if ride: yy, xx = np.indices(s.shape); blue &= (yy < 104) & (xx < 112) # lông ngựa đen ánh xanh: để nguyên
        if look == 1: put(gr, ROUGH, .04, .4); put(blue, HEMP, .05, .4)
        else: put(gr, ['#10160f', '#283424', '#46543c', '#687856', '#919e78'], .06, .52); put(blue, ['#15171b', '#2e3238', '#4c525a', '#70767e', '#989ea4'], .08, .5)
    return out

# ---------- thu nhỏ, xoay, lật ----------
def warp(rgba, sc, rot, flip, ax, ay, size, org, lift=0, breath=0, waist=0):
    """đặt điểm (ax, ay) của ảnh gốc vào org trong khung đích, tỉ lệ sc, xoay rot độ quanh giữa thân"""
    size = tuple(round(q * HD) for q in size); org = tuple(q * HD for q in org); sc, lift, waist, eo = sc * HD, lift * HD, waist * HD, 34 * HD # HD = 2: xuất bản nét hơn cho máy vẽ WebGL
    K = 4; im = rgba.astype(np.float32); im[..., :3] *= im[..., 3:] / 255; W, H = size; th = np.radians(-rot); c, s = np.cos(th), np.sin(th); px, py = org[0], org[1] - eo * (rot != 0)
    m = Image.fromarray(im[..., 0]); chans = []; fx = -1 if flip else 1; pv = (ax, ay - (eo / sc if rot else 0))
    # đích -> nguồn
    A = c / sc / K * fx; B = -s / sc / K * fx; D = s / sc / K; Ee = c / sc / K; oy = py - lift
    C = pv[0] - (A * px * K + B * oy * K); F = pv[1] - (D * px * K + Ee * oy * K)
    for i in range(4): chans.append(np.asarray(Image.fromarray(im[..., i]).transform((W * K, H * K), Image.Transform.AFFINE, (A, B, C, D, Ee, F), Image.Resampling.BILINEAR if HD == 1 else Image.Resampling.BICUBIC)).clip(0, 255).reshape(H, K, W, K).mean((1, 3)))
    out = np.stack(chans, -1)
    if breath: y = int(org[1] - waist); out[1:y + 1] = out[:y].copy()
    return out

def net(f, suc=.55):
    """làm rõ nét sau khi phóng: cộng lại phần chi tiết bị nhoè, chỉ trong thân hình"""
    a = f[..., 3:] / 255; c = f[..., :3]; k = lambda q: sum(np.roll(np.roll(q, dy, 0), dx, 1) * w for dy, dx, w in ((0, 0, 4), (1, 0, 2), (-1, 0, 2), (0, 1, 2), (0, -1, 2), (1, 1, 1), (1, -1, 1), (-1, 1, 1), (-1, -1, 1))) / 16
    o = f.copy(); d = c - k(c) / np.maximum(k(a), .2) * a; o[..., :3] = np.clip(c + d * suc * (a > .9), 0, 255 * np.maximum(a, .001)); return o
def harden(f, edge=True, soft=.2):
    if HD != 1: # bản nét: nét viền vẽ sẵn đã đủ, chỉ gỡ quầng sáng của nền trắng dính ở rìa bằng cách lấy điểm tối nhất ngay bên trong
        f = net(f); al = f[..., 3]; m = al > 127; rgb = np.clip(f[..., :3] / np.maximum(al, 1)[..., None] * 255, 0, 255); out = np.zeros((*m.shape, 4), np.uint8); q = ~m
        r = q | np.roll(q, 1, 0) | np.roll(q, -1, 0) | np.roll(q, 1, 1) | np.roll(q, -1, 1); e = r & m; L = rgb @ np.array([.3, .59, .11]); bl, bc = np.where(m, L, 999.), rgb.copy()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1): l2 = np.roll(np.roll(np.where(m & ~e, L, 999.), dy, 0), dx, 1); c2 = np.roll(np.roll(rgb, dy, 0), dx, 1); t = e & (l2 < bl); bl[t] = l2[t]; bc[t] = c2[t]
        w = .85 if soft < .4 else .5; rgb[e] = rgb[e] * (1 - w) + bc[e] * w; t = e & (bl > 120) & (soft < .4); rgb[t] *= .55; out[m, :3] = rgb[m]; out[m, 3] = 255; return out
    al = f[..., 3]; m = al > 118; rgb = f[..., :3] / np.maximum(al, 1)[..., None] * 255; out = np.zeros((*m.shape, 4), np.uint8); out[m, :3] = np.clip(rgb[m], 0, 255); out[m, 3] = 255
    if edge: e = np.zeros_like(m); e[1:] |= ~m[:-1]; e[:-1] |= ~m[1:]; e[:, 1:] |= ~m[:, :-1]; e[:, :-1] |= ~m[:, 1:]; e &= m; L = out[..., :3] @ np.array([.3, .59, .11]); k = np.where(L > 46, np.maximum(soft, 46 / np.maximum(L, 1)), 1); out[e, :3] = (out[e, :3] * k[e][:, None]).astype(np.uint8)
    return out

# ---------- bảng động tác ---------- "khung", F = lật, @độ = xoay, ~ = nhịp thở, ^n = nhấc n px, b = đổi khung khi áo thấp
ANIM = {
    'thienvuong': {'idle': '1.2 1.2 1.2 1.2~ 1.2~ 1.2~', 'run': '3.1 3.2^1 3.5^2 3.6^1 3.4 3.8^1 3.7^2 3.3^1', 'dash': '3.1@12 3.8@13', 'jump': '3.1@-10 3.8@-6', 'fall': '3.5 3.6', 'flip': '3.6@0 3.6@60 3.6@120 3.6@180 3.6@240 3.6@300', 'hurt': '5.2@-4 5.2@-14', 'tumble': '5.6', 'down': '5.5',
        'a1': '4.2@-8 4.6 4.5 4.3 4.3', 'a2': '4.1@-4 3.4@18 3.8@18 3.8@16 4.1@4', 'a3': '5.2@-10 5.2@-26^5 5.2@-30^8 4.5 4.5 4.3', 's1': '4.1 F4.1 4.3 F4.3 4.1 F4.1 4.3 4.5', 's2': '3.1@19 3.4@19 3.8@19', 's3': '5.1 5.3 5.8 1.2 1.6 1.2~', 's4a': '4.1^4 F4.1^5 2.7^6 F2.7^6 4.1^5 F4.1^4 2.7^4 F2.7^4', 's4b': '5.2@-30^9 4.5 4.5 4.3 4.3'},
    'duongmon': {'idle': '1.7 1.7 1.7 1.7~ 1.7~ 1.7~', 'run': '2.1 2.1^1 2.2^2 2.2^1 2.3 2.3^1 2.4^2 2.4^1', 'dash': '3.7 2.1@8', 'jump': '3.2 3.2', 'fall': '3.5 3.5^1', 'flip': '3.3 3.3@60 3.3@120 3.4 3.3@240 3.3@300', 'hurt': '6.1 6.2', 'tumble': '6.4', 'down': '6.6',
        'a1': '4.8 4.1 4.1 4.1 5.7', 'a2': '1.7 4.3 4.3@-3 4.3 1.7', 'a3': '4.8 5.8 4.6 4.6 4.6 5.7', 's1': '5.8 quat quat 4.7^3 4.7^4 4.6', 's2': '5.1 5.2 5.2 5.1', 's3': '5.8 5.8 5.8 5.8', 's4a': '4.7^4 3.3^5 F4.7^6 F3.3^6 4.6^5 F4.6^4', 's4b': '4.6 4.6 5.7 5.7'},
    'ngami': {'idle': '1.4 1.4 1.4 1.4~ 1.4~ 1.4~', 'run': '2.1 2.4^1 2.6^2 2.6^1 2.5 2.2^1 2.6^2 2.6^1', 'dash': '3.8 3.8^1', 'jump': '3.4 3.4@4', 'fall': '3.3 3.3^1', 'flip': '3.3 3.3@60 3.3@120 3.3@180 3.3@240 3.3@300', 'hurt': '6.2 6.3', 'tumble': '6.4', 'down': '6.6',
        'a1': '4.2 4.3 4.6 4.9 4.9', 'a2': '4.9 4.8 4.2 4.2 4.2', 'a3': '4.7 4.7@-4 4.1@4 4.1@4 4.1 4.8', 's1': '4.2@-10 4.2 4.3 4.1 4.1 4.8', 's2': '4.1@10 4.1@11 4.1@10', 's3': '9.1 9.1 9.1^1 9.1^2 9.1^2 9.1^1', 's4a': '5.7 5.7^2 5.7^4 5.7^5 5.7^6 5.7^6', 's4b': '5.7^4 4.6 4.9 4.9'},
    'caibang': {'idle': '1.7 1.7 1.7 1.7~ 1.7~ 1.7~', 'run': '2.5 2.6^1 2.8^2 2.8^1 2.7 2.5^1 2.8^2 2.8^1', 'dash': '3.7 3.7^1', 'jump': '3.2 3.2@4', 'fall': '3.4 3.4^1', 'flip': '3.8 3.8@60 3.8@120 3.8@180 3.8@240 3.8@300', 'hurt': '5.2 5.3', 'tumble': '5.5', 'down': '5.7',
        'a1': '3.1 4.1 4.3 4.3 1.7', 'a2': '1.7 4.4 4.4@-2 4.4 4.1', 'a3': '4.2^3 4.2^5 4.2@10^2 4.3 4.3 4.1', 's1': '4.1 4.4 4.3 4.2 4.3 4.4@-4 4.1@-5 3.1 4.4@3 4.4', 's2': '4.4@4 4.4@6 4.4@4', 's3': '1.4 1.4 1.4~ 1.4~ 1.4 4.1', 's4a': '4.1^2 F4.1^3 3.8^5 F3.8^5 4.4^5 F4.4^4 3.1^3 F3.1^2', 's4b': '4.2^8 4.8 4.8 4.8 4.8'},
}
MOI = ('vodang', 'vodang_nu', 'thienvuong_nu') # dựng bằng nhanvat.py
SO_AO = {'caibang': 4} # số diện mạo; phái khác là 3
RIDE = {'caibang': {'idle': '1.1 1.1 1.1~ 1.1~', 'run': '2.1 2.2 2.3 2.4 2.7 2.8', 'atk': '1.7 1.7 1.5 1.6 1.6', 'hit': '1.7 1.7'}, 'thienvuong': {'idle': '1.1 1.1 1.1~ 1.1~', 'run': '2.1 2.2 2.3 2.4 2.5 2.6 2.7 2.8', 'atk': '1.7 1.5 1.6 1.6 1.4', 'hit': '1.8 1.8'},
        'duongmon': {'idle': '1.1 1.2 1.1~ 1.2~', 'run': '2.1 2.2 2.6 2.7 2.1 2.2 2.6 2.8', 'atk': '1.7 1.5 1.5 1.5 1.1', 'hit': '1.8 1.8'},
        'ngami': {'idle': '2.5 2.5 2.5~ 2.5~', 'run': '3.1 3.2 3.3 3.4 3.8 3.9', 'atk': '2.8 2.9 2.7 2.6 2.6', 'hit': '2.5 2.5'}}
SC = {'caibang': .6, 'thienvuong': .595, 'duongmon': .655, 'ngami': .655, 'ride': .625, 'ride_ngami': .86}
HEADDX = {'thienvuong': {1: 7, 2: 4, 3: 8, 4: 3, 5: 3}, 'ngami': {1: 1, 2: 8, 3: 6, 4: -2, 5: 0, 6: 0}, 'duongmon': {1: 3, 2: 14, 3: 5, 4: 0, 5: 2, 6: 0}}

def anchor(name, f, ba):
    """điểm chân: x theo đầu (ổn định giữa các khung), y = đáy chân"""
    ys, xs = np.where(ba); y1 = np.percentile(ys, 99.8); k = f"{f['r']}.{f['c']}"
    if name == 'ride_ngami': return (f['c'] - .5) * 1344 / 9 - f['x0'] + 1, {2: 264, 3: 528}[f['r']] - f['y0']
    if name.startswith('ride_'): W = 1493 / 8; return (f['c'] - .5) * W - f['x0'] + 2, (280 if f['r'] == 1 else 555) - f['y0']
    if name == 'caibang': return CHAN[k]
    if k in ('5.5', '5.6') and name == 'thienvuong' or k in ('6.4', '6.5', '6.6', '6.7') and name != 'thienvuong': return (xs.min() + xs.max()) / 2, y1
    y0 = ys.min(); top = ys < y0 + (y1 - y0) * .42; h, s, v, sk = masks(f['rgb'])
    hair = ba & (((v < .34) if name != 'duongmon' else ((h > 110) & (h < 175) & (s > .2)))); hy, hx_ = np.where(hair & (np.indices(ba.shape)[0] < y0 + (y1 - y0) * .5)); sk2 = np.where(ba & sk & (np.indices(ba.shape)[0] < y0 + (y1 - y0) * .55))[1]
    return float(np.median(sk2)) - 6 - HEADDX[name].get(f['r'], 0), y1

# sheet Nga Mi cưỡi ngựa vẽ người to gần gấp rưỡi so với ngựa: thu nhỏ dần từ hông lên đầu, ngựa và vạt áo phủ lưng ngựa giữ nguyên
THU = .8
def slim(f, body, ba, orig, E, hide):
    H, W = ba.shape; hip = 88 if f['r'] == 2 else 91; cx = 71.; yy, xx = np.mgrid[0:H, 0:W].astype(float)
    edge = np.interp(yy, [0, 36, 46, 60, 74, hip], [200, 97, 95, 90, 92, 91]); tail = (yy > 74) & (xx < 43); rider = ba & (xx <= edge) & (yy < hip) & ~tail; horse = ba & ~rider
    kx = lambda y: THU + (1 - THU) * np.clip((y - (hip - 24)) / 24, 0, 1) ** 1.5 # bề ngang: vai và đầu thu hết cỡ, tới hông thì về nguyên
    sy = hip - (hip - yy) / THU; sx = cx + (xx - cx) / kx(sy); top = yy < hip; x0 = np.floor(sx).astype(int); y0 = np.floor(sy).astype(int); fx, fy = sx - x0, sy - y0; col = np.zeros((H, W, 3)); wt = np.zeros((H, W))
    for dy, dx, w in ((0, 0, (1 - fx) * (1 - fy)), (0, 1, fx * (1 - fy)), (1, 0, (1 - fx) * fy), (1, 1, fx * fy)):
        Y, X = y0 + dy, x0 + dx; ok = top & (Y >= 0) & (Y < H) & (X >= 0) & (X < W); Y, X = np.clip(Y, 0, H - 1), np.clip(X, 0, W - 1); w = w * ok * rider[Y, X]; col += body[Y, X] * w[..., None]; wt += w
    new = wt > .5; out = body.astype(float).copy(); al = horse.copy()
    for y in range(58, hip): # chỗ người vừa rời ra: kéo dài bờm và ức ngựa sang
        h = np.where(horse[y] & (xx[y] > 80))[0]; n = np.where(new[y])[0]
        if len(h) and len(n) and h[0] - n[-1] in range(2, 14): q = body[y, min(W - 1, h[0] + 3)]; out[y, n[-1] + 1:h[0] + 2] = q; al[y, n[-1] + 1:h[0]] = True
    out[new] = col[new] / wt[new][:, None]; al |= new; lb, zb = label(al); al &= np.isin(lb, [i for i in range(1, len(zb)) if zb[i] > 220]); f = {**f, 'rgb': out.clip(0, 255).astype(np.uint8), 'a': al}
    if E is not None: c, t = E; c2 = np.array([cx + (c[0] - cx) * float(kx(c[1])), hip - (hip - c[1]) * THU]) if c[1] < hip else c; E = (c2, c2 + (t - c))
    return f, f['rgb'], al, np.zeros_like(orig), E, hide

def bake_moi(sect, part=None):
    """nhân vật đợt 4: bảng số đo ở nhanvat.py"""
    import nhanvat as N; me = sys.modules[__name__]; T = tiers(sect.replace('_nu', '')); tv = 'thienvuong' in sect
    for name, acts, size, org in ((sect, N.ANIM[sect], (210, 170), (105, 128)), ('ride_' + sect, N.RIDE[sect], (220, 190), (110, 160))):
        if part and name != part: continue
        ride = name.startswith('ride_'); F = {f"{f['r']}.{f['c']}": f for f in frames(name)}; sc = N.SC[name]; cache = NHO.setdefault(name, {}); layers = {f'ao{i}': [] for i in range(1, N.AO[sect] + 1)} | {f'vk{i}': [] for i in range(1, 6)}; up = 30 if not ride else 66
        for an, seq in acts.items():
            for n, tok in enumerate(seq.split()):
                flip = tok[0] == 'F'; tok = tok.lstrip('F'); breath = '~' in tok; tok = tok.replace('~', ''); tok, _, l = tok.partition('^'); tok, _, r = tok.partition('@'); lift, rot = float(l or 0), float(r or 0); f = F[tok]; q = {**N.B[name][tok], 'r': f['r']}
                if tok not in cache: body, ba, hide = N.split(name, f, q, me); cache[tok] = (body, ba, hide, {})
                body, ba, hide, done = cache[tok]; ax, ay = N.anchor(name, f, q); H, W = ba.shape
                for look in range(1, N.AO[sect] + 1):
                    if look not in done: done[look] = np.dstack([muot(body, N.dress(name, body, look, q, me), ba, da_that(masks(body)[3] & ba)), ba * 255.])
                    layers[f'ao{look}'].append((an, n, harden(warp(done[look], sc, rot, flip, ax, ay, size, org, lift, breath, up))))
                for t in range(1, 6):
                    key = f'v{t}'
                    if key not in done:
                        out = np.zeros((H + 2 * PAD, W + 2 * PAD, 4), np.float32)
                        if q['e']:
                            c = np.array(q['e'][:2], float); u = np.array(q['e'][2:], float) - c; L = np.hypot(*u); u /= L; row, L0 = T['moc'][t - 1]; sp = T['chinh'][t - 1]
                            if tv: M = min(L * 1.13, (106 if ride else 100) / sc); c = c - u * L * .05 + u * (L * 1.13 - M) * .42; z = M / L0; blit(out, trim('thienvuong', sp, row, t, tok), row, c, u, z, max(.98, z * 1.25), hide)
                            else: z = N.LUOI['ride' if ride else 'foot'] / sc / L0; sp = sp.copy(); sp[np.indices(sp.shape[:2])[0] > row + 25, 3] = 0; blit(out, sp, row, c, u, z, z * 1.02, hide)
                        done[key] = Pad(out)
                    layers[f'vk{t}'].append((an, n, harden(warp(done[key], sc, rot, flip, ax, ay, size, org, lift, breath, up), soft=.5)))
        for key, fr in layers.items(): pack(f'{name}_{key}', fr, org)

def bake(sect, part=None):
    if sect in MOI: return bake_moi(sect, part)
    T = tiers(sect)
    for name, acts, size, org in ((sect, ANIM[sect], (210, 170), (105, 128)), ('ride_' + sect, RIDE[sect], (220, 190), (110, 160))):
        if part and name != part: continue
        ride = name.startswith('ride_'); F = {f"{f['r']}.{f['c']}": f for f in frames(name)}
        if name == 'duongmon': F['quat'] = {**F['4.6'], 'quat': True}
        if name == 'ngami': g = next(f for f in frames('ride_ngami') if (f['r'], f['c']) == (1, 1)); F['9.1'] = {**g, 'r': 9, 'c': 1, 'k': 120 / 113}
        sc = SC.get(name, SC['ride']) if ride else SC[sect]; cache = NHO.setdefault(name, {}); mau = NHO.setdefault(name + '/áo', {}); looks = range(1, SO_AO.get(sect, 3) + 1); layers = {f'ao{i}': [] for i in looks} | {f'vk{i}': [] for i in range(1, 6)}
        for an, seq in acts.items():
            for n, tok in enumerate(seq.split()):
                flip = tok[0] == 'F'; tok = tok.lstrip('F'); breath = '~' in tok; tok = tok.replace('~', ''); lift = 0
                if '^' in tok: tok, l = tok.split('^'); lift = float(l)
                rot = 0
                if '@' in tok: tok, r = tok.split('@'); rot = float(r)
                if tok not in cache: cache[tok] = (F[tok], *split(name, F[tok])); cache[tok] = slim(*cache[tok]) if name == 'ride_ngami' else cache[tok]
                for look in looks:
                    f, body, ba, orig, E, hide = cache[tok]; ax, ay = anchor(name, f, ba)
                    if (tok, look) not in mau: mau[tok, look] = muot(body, dress(name, body, look, tok), ba, da_that(masks(body)[3] & ba))
                    col = mau[tok, look]; al = ba.copy()
                    if ride and sect == 'ngami' and look < 3: h, s, v, _ = masks(f['rgb']); ns = (v > .28) & (h > 160) & (h < 222) & (s > .1); thin = al & ns & ~dil(~dil(~al, 3), 4) & (np.indices(al.shape)[0] > al.shape[0] - 46); al &= ~thin; lb, zb = label(al); al &= np.isin(lb, [i for i in range(1, len(zb)) if zb[i] > 150]) # bỏ dải nước mảnh quanh vó
                    if ride and sect == 'caibang' and look < 4: h, s, v, _ = masks(f['rgb']); hot = ((h > 8) & (h < 64) & (v > .8) & (s > .2)) | (f['rgb'].min(2) > 150); hoof = al & hot & (np.indices(al.shape)[0] > (212 if f['r'] == 1 else 168)) & ~dil(~dil(~al, 4), 5); al &= ~hoof; lb, zb = label(al); al &= np.isin(lb, [i for i in range(1, len(zb)) if zb[i] > 400]) # tắt lửa quanh vó
                    im = np.dstack([col, al * 255.]); layers[f'ao{look}'].append((an, n, harden(warp(im, sc * f.get('k', 1), rot, flip, ax, ay, size, org, lift, breath, 30 if not ride else 66))))
                f, body, ba, orig, E, hide = cache[tok]; ax, ay = anchor(name, f, ba)
                for t in range(1, 6): layers[f'vk{t}'].append((an, n, harden(warp(weapon(sect, name, tok, f, T, t, orig, E, hide), sc * f.get('k', 1), rot, flip, ax, ay, size, org, lift, breath, 30 if not ride else 66), soft=.5)))
        for key, fr in layers.items(): pack(f'{name}_{key}', fr, org)

def weapon(sect, name, k, f, T, t, orig, E, hide):
    H, W = f['a'].shape; P = PAD; out = np.zeros((H + 2 * P, W + 2 * P, 4), np.float32); ride = name.startswith('ride_'); skin = masks(f['rgb'])[3] & f['a']; yy, xx = np.mgrid[0:H, 0:W]
    if k in DAO.get(name, {}):
        for x0, y0, x1, y1, *z in DAO[name][k]: c = np.array([x0, y0], float); u = np.array([x1 - x0, y1 - y0], float); blit(out, T['phu'][t - 1], 31, c, u / np.hypot(*u), z[0] if z else .92, hide=skin & (np.hypot(xx - x0, yy - y0) < 8))
        return Pad(out)
    if f.get('quat'): # xoè quạt năm phi tiêu trong tay
        for an in (-58, -29, 0, 29, 58): th = np.radians(an); u = np.array([np.cos(th), np.sin(th)]); blit(out, T['phu'][t - 1], 40, np.array([92., 72.]) + u * 5, u, .9)
        return Pad(out)
    if E is None: return Pad(out)
    c, tip = E; u = tip - c; L = np.hypot(*u); u = u / L
    ay, L0 = T['moc'][t - 1]; z = L / L0
    if sect == 'ngami': z = min(1.02, max(z, .84)) if not ride else .8
    blit(out, trim(sect, T['chinh'][t - 1], ay, t, k), ay, c, u, z, min(1.2, max(1., z * 1.2)) if sect in ('thienvuong', 'caibang') else z, hide, 70 if sect == 'caibang' and t == 1 else 120); return Pad(out)
def trim(sect, sp, ay, t, k):
    """bản cầm trên tay: bỏ tua và tia sáng nằm đè lên người, chỉ giữ sát thân vũ khí"""
    q = sp.copy(); H, W = q.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; d = abs(xx - W / 2 + .5)
    if sect == 'ngami' and k != '9.1': q[yy > ay + 20, 3] = 0
    if sect == 'caibang' and t > 1: q[(yy > H * (.36 if t != 2 else .48)) & (d > (4.2 if t != 5 else 7)), 3] = 0
    if sect == 'thienvuong': q[(yy > H * .365) & (d > (3.8 if t != 3 else 7)), 3] = 0
    return q
def blit(out, sp, ay, c, u, z, wx=None, hide=None, cut=120):
    """đặt ảnh vũ khí: hàng ay giữa ảnh -> điểm c, hướng lên -> u, phóng z dọc và wx ngang; không vẽ đè lên ngón tay (hide)"""
    wx = wx or z; sh, sw = sp.shape[:2]; im = sp.astype(np.float32).copy(); im[..., :3] *= im[..., 3:] / 255; H, W = out.shape[:2]; nx, ny = -u[1], u[0]; A, B, D, Ee = nx / wx, ny / wx, -u[0] / z, -u[1] / z; ox, oy = c[0] + PAD, c[1] + PAD; C = sw / 2 - (A * ox + B * oy); F = ay - (D * ox + Ee * oy)
    lay = np.stack([np.asarray(Image.fromarray(im[..., i]).transform((W, H), Image.Transform.AFFINE, (A, B, C, D, Ee, F), Image.Resampling.BILINEAR)) for i in range(4)], -1); m = lay[..., 3] > cut
    if hide is not None: hd = np.zeros(m.shape, bool); hd[PAD:H - PAD, PAD:W - PAD] = hide; m &= ~hd
    out[m, :3] = (lay[m, :3].T / lay[m, 3] * 255).T; out[m, 3] = 255
class Pad(np.ndarray):
    def __new__(cls, a): return np.asarray(a, np.float32).view(cls)
_w = warp
def warp(rgba, sc, rot, flip, ax, ay, *r): # lớp vũ khí có lề PAD
    if isinstance(rgba, Pad): return _w(np.asarray(rgba), sc, rot, flip, ax + PAD, ay + PAD, *r)
    return _w(rgba, sc, rot, flip, ax, ay, *r)

def pack(key, fr, org, maxw=1024):
    it = []; org = tuple(round(q * HD) for q in org); maxw = maxw if HD == 1 else 2048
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
    if HD != 1: from hd import ghi; return ghi(key, at, meta, z=HD)
    im = Image.fromarray(at); q = im.convert('RGB').quantize(224, Image.Quantize.MEDIANCUT, kmeans=2, dither=Image.Dither.NONE).convert('RGB'); r = np.dstack([np.asarray(q), at[..., 3]]); r[at[..., 3] == 0] = 0; Image.fromarray(r).save(f'{OUT}/{key}.png', optimize=True); json.dump(meta, open(f'{OUT}/{key}.json', 'w'), separators=(',', ':'))

def ca_hai(sect, part):
    global HD, OUT
    for HD in CO: OUT = thu_muc(); bake(sect, part)
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor # bộ đi bộ và bộ cưỡi ngựa không phụ thuộc nhau: mỗi nhân một việc
    J = [(s.replace('ride_', ''), p) for s in sys.argv[1:] or (*ANIM, *MOI) for p in ((s,) if s.startswith('ride_') else (s, 'ride_' + s))]
    with ProcessPoolExecutor(min(4, os.cpu_count() or 1)) as ex:
        for j, _ in zip(J, ex.map(ca_hai, *zip(*J))): print(j[1], 'xong')
