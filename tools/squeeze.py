"""Ép sprite hiệu ứng về bảng 256 màu (nhẹ khoảng ba lần, giữ nguyên các điểm nửa trong): python3 -B tools/squeeze.py a.png b.png"""
import sys, os
import numpy as np
from PIL import Image
for p in sys.argv[1:]:
    a = np.asarray(Image.open(p).convert('RGBA')).copy(); a[a[..., 3] == 0] = 0; al = a[..., 3]; n0 = os.path.getsize(p)
    semi = np.unique(a[(al > 0) & (al < 255)], axis=0); semi = semi[:96]; idx = np.zeros(al.shape, np.uint8); pal = [(0, 0, 0, 0)] + [tuple(int(v) for v in c) for c in semi]
    for i, c in enumerate(semi): idx[(a == c).all(2)] = i + 1
    left = (al > 0) & (idx == 0); q = a[left][:, :3]; k = 256 - len(pal)
    if len(q): im = Image.fromarray(q[None]); z = im.quantize(k, method=Image.Quantize.MEDIANCUT, kmeans=2); z = im.quantize(k) if z is None else z; idx[left] = np.asarray(z)[0] + len(pal); P = z.getpalette()[:k * 3]; pal += [(*P[i:i + 3], 255) for i in range(0, len(P), 3)]
    o = Image.fromarray(idx, 'P'); o.putpalette([v for c in pal for v in c[:3]]); o.save(p, optimize=True, transparency=bytes(c[3] for c in pal)); print(os.path.basename(p), n0 // 1024, '->', os.path.getsize(p) // 1024, 'KB')
