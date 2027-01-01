"""Ghép lớp người + lớp vũ khí để xem: python3 tools/sheetcheck.py <atlas> <áo> <vũ khí> <ra.png> [phóng] [động tác,...]"""
import sys, json, os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/assets/sprites/'; n, ao, vk, out = sys.argv[1:5]; K = int(sys.argv[5]) if len(sys.argv) > 5 else 2; only = sys.argv[6].split(',') if len(sys.argv) > 6 else None
A = [(Image.open(f'{R}{n}_{k}.png').convert('RGBA'), json.load(open(f'{R}{n}_{k}.json'))) for k in ('ao' + ao, 'vk' + vk)]; acts = [a for a in A[0][1] if not only or a in only]; cw, ch = (128, 112) if not n.startswith('ride') else (150, 140); oy = ch - 12; cols = int(sys.argv[7]) if len(sys.argv) > 7 else 8
rows = [(a, A[0][1][a][i:i + cols], i) for a in acts for i in range(0, len(A[0][1][a]), cols)]; o = Image.new('RGB', (cw * cols, ch * len(rows)), (96, 84, 76))
for r, (a, fr, i0) in enumerate(rows):
    for c in range(len(fr)):
        for im, m in A: f = m[a][i0 + c]; q = im.crop((f[0], f[1], f[0] + f[2], f[1] + f[3])); o.paste(q, (c * cw + cw // 2 - f[4], r * ch + oy - f[5]), q)
        o.putpixel((c * cw + cw // 2, r * ch + oy), (255, 255, 0))
o = o.resize((o.width * K, o.height * K), 0); o.save(out); print(o.size, acts)
