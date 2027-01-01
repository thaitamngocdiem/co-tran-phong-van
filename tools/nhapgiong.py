"""Nhập giọng do chủ dự án tạo: mỗi file là một người đọc liền các câu trong docs/thu-giong.md.
Tự cắt theo khoảng lặng, nghe lại bằng bộ nhận dạng tiếng Việt để ghép đúng câu, cân âm lượng, xuất assets/voice/*.mp3 và voice.json.
Cần: pip install sherpa-onnx numpy, ffmpeg, mô hình zipformer-vi.
Dùng: python3 -I -B tools/nhapgiong.py <thư mục zipformer-vi> <file hoặc thư mục...> [--thu]   (--thu: chỉ nghe và báo, không ghi)
Tên file chứa tên người đọc (vodang_nu.wav, npc_bang-2.mp3...). Gửi nhiều bản của một người thì giữ bản rõ nhất cho từng câu."""
import sys, os, re, json, subprocess, importlib.util
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'assets/voice'); SR = 16000
_s = importlib.util.spec_from_file_location('giong', os.path.join(ROOT, 'tools/giong.py')); giong = importlib.util.module_from_spec(_s); _s.loader.exec_module(giong); khop = giong.giong_nhau
PHAI = ['s1', 's2', 's3', 's4', 'don1', 'don2', 'dau', 'nga', 'cap', 'thang']; RO, TAM = .62, .25  # từ RO: rõ; dưới TAM: coi như không phải câu này

def kich_ban():
    """người đọc -> [(khoá, câu)], đọc thẳng từ docs/thu-giong.md"""
    s = open(os.path.join(ROOT, 'docs/thu-giong.md'), encoding='utf8').read(); K = {}
    for ten, loi in re.findall(r'^### \d+\. `(\w+)`[^\n]*\n```\n.*?\n```\n```\n(.*?)\n```', s, re.S | re.M):
        L = [x.strip() for x in loi.split('\n') if x.strip()]; duoi = {'boss': ['den', 'no'], 'loa_': ['cong1', 'cong2', 'xe']}.get(ten[:4] if ten != 'loa' else 'loa_') or ([str(i) for i in range(len(L))] if ten.startswith('npc_') else PHAI)
        assert len(L) == len(duoi), ten; K[ten] = [(f'{ten}_{d}', c) for d, c in zip(duoi, L)]
    return K

def nap(p, sr=SR): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-'], capture_output=True, check=True).stdout, np.float32)

def khuc(x):
    """các đoạn có tiếng [(đầu, cuối)] tính bằng giây; lặng trên 0,16 giây thì tách"""
    n = SR // 100; E = np.sqrt(np.convolve((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1), np.ones(3) / 3, 'same')); nguong = max(np.percentile(E, 12) * 3, np.percentile(E, 95) * .045, 1e-4); on = E > nguong; R = []; i = 0
    while i < len(on):
        if not on[i]: i += 1; continue
        j = i
        while j < len(on) and on[j]: j += 1
        if R and i - R[-1][1] < 16: R[-1][1] = j
        else: R.append([i, j])
        i = j
    return [(a / 100, b / 100) for a, b in R if b - a >= 7]

def ghep(x, L, nghe):
    """quy hoạch động: gán các đoạn liền nhau cho từng câu theo thứ tự, được bỏ đoạn thừa và bỏ câu thiếu"""
    A = khuc(x); n, m = len(A), len(L); kho = {}; nghi = .75 if L[0][0].startswith('npc_') else .36  # câu hô không có quãng nghỉ ở giữa
    def diem(i, j, k):
        if (i, j) not in kho: kho[i, j] = nghe(x[int(max(0, A[i][0] - .12) * SR):int((A[j - 1][1] + .18) * SR)])
        d = khop(L[k][1], kho[i, j]); lang = max([A[q + 1][0] - A[q][1] for q in range(i, j - 1)] or [0]); sat = i and A[i][0] - A[i - 1][1] < .34; return d - max(0, lang - nghi) * .9 - .015 * (j - i - 1) - (.3 if sat else 0)
    F = {(0, 0): (0, None)}
    for i in range(n + 1):
        for k in range(m + 1):
            if (i, k) not in F: continue
            s = F[i, k][0]; buoc = []
            if i < n: buoc.append(((i + 1, k), s - .12, None))
            if k < m: buoc.append(((i, k + 1), s - .3, None))
            if i < n and k < m:
                for j in range(i + 1, min(n, i + 7) + 1):
                    if A[j - 1][1] - A[i][0] > 14: break
                    d = diem(i, j, k); buoc.append(((j, k + 1), s + d, (i, j, k, d)))
            for q, v, g in buoc:
                if q not in F or v > F[q][0]: F[q] = (v, ((i, k), g))
    q, R = (n, m), {}
    while F[q][1]:
        tr, g = F[q][1]
        if g: i, j, k, d = g; R[k] = (A[i][0], A[j - 1][1], khop(L[k][1], kho[i, j]), kho[i, j])
        q = tr
    return R

def xuat(p, a, b, k):
    """cắt sát tiếng, lọc ù, nén nhẹ, cân âm lượng. Boss trầm xuống một chút và có vang nhẹ"""
    sr = 24000; boss = k.startswith('boss_'); tram = f'asetrate={round(sr * .93)},aresample={sr},atempo={1 / .93:.4f},aecho=0.8:0.55:60|110:0.2|0.1,' if boss else ''; t = max(0, a - .05); d = b - t + (.5 if boss else .16)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{t:.3f}', '-t', f'{d:.3f}', '-i', p, '-af', f'aresample={sr},{tram}highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=120,loudnorm=I={-16 if k.startswith("npc_") else -14}:TP=-1.5:LRA=8,aresample={sr},afade=t=in:d=0.012,areverse,afade=t=in:d=0.07,areverse', '-c:a', 'libmp3lame', '-b:a', '48k', '-ar', str(sr), '-ac', '1', f'{OUT}/{k}.mp3'], check=True)

def main():
    import sherpa_onnx
    thu = '--thu' in sys.argv; M, *vao = [a for a in sys.argv[1:] if a != '--thu']; T = lambda k: os.path.join(M, next(f for f in sorted(os.listdir(M)) if f.startswith(k) and f.endswith('.onnx')))
    R = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=T('encoder'), decoder=T('decoder'), joiner=T('joiner'), tokens=os.path.join(M, 'tokens.txt'), num_threads=2)
    def nghe(x): s = R.create_stream(); s.accept_waveform(SR, np.concatenate([np.zeros(SR // 4, np.float32), x / max(.05, np.abs(x).max()) * .8, np.zeros(SR // 3, np.float32)]).astype(np.float32)); R.decode_stream(s); return s.result.text.strip()
    K = kich_ban(); F = sorted(q for v in vao for q in ([os.path.join(v, f) for f in os.listdir(v)] if os.path.isdir(v) else [v]) if q.lower().endswith(('.wav', '.mp3', '.m4a', '.ogg', '.flac', '.webm', '.aac'))); tot = {}
    for p in F:
        ten = next((k for k in sorted(K, key=len, reverse=True) if k in re.sub(r'[^a-z0-9]+', '_', os.path.basename(p).lower())), None)
        if not ten: print(f'BỎ QUA {os.path.basename(p)}: tên file không có tên người đọc nào trong kịch bản'); continue
        x = nap(p)
        for k, (a, b, d, doc) in ghep(x, K[ten], nghe).items():
            kh, c = K[ten][k]
            if kh not in tot or d > tot[kh][0]: tot[kh] = (d, p, a, b, doc, c)
        co = {kh for kh, _ in K[ten]} & set(tot); print(f'\n{ten} ({os.path.basename(p)}, {len(x) / SR:.1f} giây): {len(co)}/{len(K[ten])} câu')
        for kh, c in K[ten]:
            if kh not in tot: print(f'   THIẾU  {c}'); continue
            d, _, a, b, doc, _ = tot[kh]; print(f'   {"rõ   " if d >= RO else "NGHE LẠI"}  {d:.2f}  {b - a:4.1f}s  {c}  ->  {doc}')
    if thu: return
    J = json.load(open(f'{OUT}/voice.json', encoding='utf8')); J.setdefault('moi', [])
    for kh, (d, p, a, b, doc, c) in tot.items():
        if d < TAM: print(f'Không dùng {kh}: nghe ra "{doc}", không giống "{c}"'); continue
        xuat(p, a, b, kh); J['cau'][kh] = c; J['moi'] = sorted({*J['moi'], kh})
    json.dump(J, open(f'{OUT}/voice.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0); can = sum(len(L) for L in K.values()); print(f'\nĐã có {len(J["moi"])}/{can} câu giọng mới.')
if __name__ == '__main__': main()
