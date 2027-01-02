"""Ghi hình cho máy vẽ WebGL: ảnh chỉ số màu (1 kênh, WebP không mất nét) và bảng 255 màu nằm trong .json. Trên GPU mỗi điểm chỉ tốn 1 byte.
Dùng: python3 tools/hd.py <thư mục png+json tạm> : chuyển hình quái dựng từ tools/bake sang assets/hd"""
import json, os, sys
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = f'{ROOT}/assets/hd'
def ghi(key, at, meta, n=255, z=2):
    al = at[..., 3] > 127; rows = np.where(al.any(1))[0]; h = int(rows[-1]) + 2 if len(rows) else 1; at, al = at[:h], al[:h]; px = at[al][:, :3]
    ln = Image.fromarray(px.reshape(1, -1, 3)).quantize(n, Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE); pal = np.array(ln.getpalette()[:n * 3]).reshape(-1, 3); idx = np.zeros(al.shape, np.uint8); idx[al] = np.asarray(ln).reshape(-1) + 1
    o = np.argsort(pal @ [.3, .59, .11]); inv = np.empty(len(o), int); inv[o] = np.arange(len(o)); idx[al] = inv[idx[al] - 1] + 1; pal = pal[o] # xếp bảng màu theo độ sáng: nén tốt hơn
    os.makedirs(OUT, exist_ok=True); Image.fromarray(np.repeat(idx[..., None], 3, 2)).save(f'{OUT}/{key}.webp', lossless=True, quality=100, method=6); json.dump({'w': at.shape[1], 'h': h, 'z': z, 'pal': ''.join('%02x%02x%02x' % tuple(c) for c in pal), 'A': meta}, open(f'{OUT}/{key}.json', 'w'), separators=(',', ':')); return os.path.getsize(f'{OUT}/{key}.webp')
if __name__ == '__main__':
    D = sys.argv[1]
    for f in sorted(os.listdir(D)):
        if f.endswith('.png'): k = f[:-4]; print(k, ghi(k, np.asarray(Image.open(f'{D}/{f}').convert('RGBA')).copy(), json.load(open(f'{D}/{k}.json')), z=1.5) // 1024, 'KB')
