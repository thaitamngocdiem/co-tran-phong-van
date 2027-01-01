"""Xem từng khung hiệu ứng trên nền cảnh: python3 tools/fxview.py <atlas> <ra.png> [phóng] [hiệu ứng,...]"""
import sys, json, os
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/assets/sprites/'; n, out = sys.argv[1:3]; K = float(sys.argv[3]) if len(sys.argv) > 3 else 1; only = sys.argv[4].split(',') if len(sys.argv) > 4 else None
A = Image.open(f'{R}{n}.png').convert('RGBA'); J = json.load(open(f'{R}{n}.json')); rows = [(k, v) for k, v in J.items() if not only or k in only]; H = 0; Y = []; W = 0
for k, v in rows: l = max(f[4] for f in v); r = max(f[2] - f[4] for f in v); t = max(f[5] for f in v); b = max(f[3] - f[5] for f in v); Y.append((H, l, t, l + r + 4)); H += t + b + 14; W = max(W, (l + r + 4) * len(v))
o = Image.new('RGB', (W, H), (112, 98, 88)); d = ImageDraw.Draw(o)
for (k, v), (y, l, t, cw) in zip(rows, Y):
    for i, f in enumerate(v): q = A.crop((f[0], f[1], f[0] + f[2], f[1] + f[3])); o.paste(q, (i * cw + l - f[4], y + 11 + t - f[5]), q)
    d.text((2, y), k, fill=(255, 255, 255))
if K != 1: o = o.resize((int(o.width * K), int(o.height * K)), 0)
o.save(out); print(o.size, [k for k, _ in rows])
