"""Xem khung có lưới toạ độ để ghi điểm cầm vũ khí: python3 tools/sheetview.py <sheet> <hàng,hàng> <ra.png> [phóng]"""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from sheetlib import *; from PIL import ImageDraw
name, rows, out = sys.argv[1:4]; K = int(sys.argv[4]) if len(sys.argv) > 4 else 3; rows = [int(q) for q in rows.split(',')]; F = [f for f in frames(name) if f['r'] in rows]; cols = int(sys.argv[5]) if len(sys.argv) > 5 else 4
cw = max(f['a'].shape[1] for f in F) * K + 8; ch = max(f['a'].shape[0] for f in F) * K + 14; o = Image.new('RGB', (cw * cols, ch * ((len(F) + cols - 1) // cols)), (150, 60, 150)); d = ImageDraw.Draw(o)
for i, f in enumerate(F):
    x, y = (i % cols) * cw, (i // cols) * ch; h, w = f['a'].shape; im = Image.fromarray(np.dstack([f['rgb'], (f['a'] * 255).astype(np.uint8)])).resize((w * K, h * K), 0); o.paste(im, (x, y + 12), im)
    for gx in range(0, w, 10): d.line([(x + gx * K, y + 12), (x + gx * K, y + 12 + h * K)], fill=(255, 255, 0) if gx % 50 == 0 else (190, 120, 190), width=1)
    for gy in range(0, h, 10): d.line([(x, y + 12 + gy * K), (x + w * K, y + 12 + gy * K)], fill=(255, 255, 0) if gy % 50 == 0 else (190, 120, 190), width=1)
    d.text((x + 2, y), f"{f['r']}.{f['c']} {w}x{h}", fill=(255, 255, 255))
o.save(out); print(o.size, len(F))
