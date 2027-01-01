#!/usr/bin/env python3
"""Bảng xem nhanh bốn phái x năm bậc: python3 tools/sheetboard.py <out.png> [nhân vật,...]"""
import json, glob, os, sys
from PIL import Image, ImageDraw, ImageFont
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/sprites/'); C = {}; Z = 3
def L(k):
    if k not in C: C[k] = (Image.open(D + k + '.png').convert('RGBA'), json.load(open(D + k + '.json')))
    return C[k]
fp = sorted(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf', recursive=True) or glob.glob('/usr/share/fonts/**/*.ttf', recursive=True)); F = ImageFont.truetype(fp[0], 22)
COLS = [(1, 1), (1, 2), (2, 3), (2, 4), (3, 5)]; RIENG = {k: [(1, 1), (2, 2), (3, 3), (3, 4), (4, 5)] for k in ('caibang', 'vodang', 'vodang_nu')}; CHON = sys.argv[2].split(',') if len(sys.argv) > 2 else None
ALL = [('thienvuong', 'Thiên Vương', 'a1', 1), ('ride_thienvuong', '', 'run', 2), ('thienvuong_nu', 'Thiên Vương nữ', 'a2', 2), ('ride_thienvuong_nu', '', 'run', 0), ('duongmon', 'Đường Môn', 'idle', 0), ('ride_duongmon', '', 'run', 0), ('ngami', 'Nga Mi', 'a1', 1), ('ride_ngami', '', 'run', 0), ('caibang', 'Cái Bang', 'a2', 2), ('ride_caibang', '', 'run', 0), ('vodang', 'Võ Đang', 'idle', 0), ('ride_vodang', '', 'run', 2), ('vodang_nu', 'Võ Đang nữ', 'idle', 0), ('ride_vodang_nu', '', 'run', 2)]; ALL = [q for q in ALL if not CHON or q[0].replace('ride_', '') in CHON]; CW, CH = 350, 300; W = 220 + CW * 5; H = 60 + CH * len(ALL); o = Image.new('RGB', (W, H), (46, 38, 40)); d = ImageDraw.Draw(o)
def put(key, ao, vk, an, i, x, y):
    for lay in (f'{key}_ao{ao}', f'{key}_vk{vk}'):
        im, m = L(lay); f = m[an][min(i, len(m[an]) - 1)]
        if f[2] > 1: c = im.crop((f[0], f[1], f[0] + f[2], f[1] + f[3])).resize((f[2] * Z, f[3] * Z), 0); o.paste(c, (int(x - f[4] * Z), int(y - f[5] * Z)), c)
for c, t in enumerate(('1 Tân Thủ', '2 Sơ Cấp', '3 Trung Cấp', '4 Cao Cấp', '5 Thần Binh')): d.text((220 + c * CW + CW // 2, 30), t, font=F, fill=(244, 222, 170), anchor='mm')
for r, (k, n, an, i) in enumerate(ALL):
    y = 60 + r * CH
    if r % 2 == 0: d.rectangle((0, y, W, y + CH * 2 - 6), fill=(74, 62, 60) if r % 4 == 0 else (84, 72, 66)); d.text((18, y + CH), n, font=F, fill=(255, 255, 255), anchor='lm')
    for c, (a, v) in enumerate(RIENG.get(k.replace('ride_', ''), COLS)): put(k, a, v, an, i, 220 + c * CW + CW // 2 - (20 if 'ride' not in k else 0), y + CH - (34 if r % 2 == 0 else 18))
o.save(sys.argv[1])
