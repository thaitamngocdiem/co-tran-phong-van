"""Tạo giọng hô chiêu tiếng Việt bằng Piper (ngoại tuyến), chấm độ rõ bằng bộ nhận dạng tiếng Việt, xuất assets/voice/*.mp3 và voice.json.
Cần: pip install piper-tts sherpa-onnx, ffmpeg; mô hình giọng VIVOS (CC BY-NC-SA 4.0, CHỈ PHI THƯƠNG MẠI) và mô hình zipformer-vi.
Dùng: python3 tools/giong.py <vi-vivos-x-low.onnx> <thư mục zipformer-vi> [khoá,...]"""
import sys, os, json, subprocess, unicodedata, tempfile
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'assets/voice')
# giọng: danh sách người đọc ưu tiên trong bộ VIVOS, tốc độ, kéo cao độ (bán cung)
GIONG = {
    'thienvuong_nam': ([45, 51], .98, -1), 'thienvuong_nu': ([40], 1., -2), 'vodang_nam': ([34], 1.06, 0), 'vodang_nu': ([20], 1., 0), 'ngami_nu': ([4], 1.02, 0), 'duongmon_nam': ([43], 1., -1), 'caibang_nam': ([51], .98, 1),
    'chung_nam': ([53, 45], .95, 0), 'chung_nu': ([20, 21], .95, 0), 'boss': ([43, 45], 1.06, -4), 'loa': ([45, 53, 51], 1.02, -1)}
CHIEU = {'thienvuong': ['Hoành tảo!', 'Phá trận!', 'Thiên nhãn!', 'Long quyển kích!'], 'vodang': ['Vô cực kiếm!', 'Thái cực quyền!', 'Bát quái trận!', 'Lưỡng nghi kiếm trận!'], 'ngami': ['Băng phách kiếm!', 'Liên hoa bộ!', 'Phật quang phổ chiếu!', 'Vạn kiếm quy tông!'],
         'duongmon': ['Mãn thiên hoa vũ!', 'Độc tật lê!', 'Ảnh độn!', 'Bạo vũ lê hoa!'], 'caibang': ['Đả cẩu bổng!', 'Hỏa long xuất động!', 'Túy tửu!', 'Thiên hạ vô cẩu!']}
CHUNG = {'don1': 'Đỡ này!', 'don2': 'Xem chiêu!', 'dau': 'Khá lắm!', 'nga': 'Ta thua rồi!', 'cap': 'Lên cấp rồi!', 'thang': 'Thắng rồi!'}
BOSS = {'mangvuong_den': 'Kẻ nào dám vào tổ của ta?', 'mangvuong_no': 'Ta nuốt sống ngươi!', 'kimcang_den': 'Đại điện này, phàm nhân không được vào.', 'kimcang_no': 'Nếm lửa của ta đi!', 'tuongquan_den': 'Thành còn, ta còn.', 'tuongquan_no': 'Toàn quân, xung trận!', 'tuyetvuong_den': 'Nơi này là mồ chôn của ngươi.', 'tuyetvuong_no': 'Bão tuyết, nổi lên!'}
LOA = {'cong1': 'Cổng ngoài đã vỡ!', 'cong2': 'Cổng trong đã vỡ!', 'xe': 'Xe húc xuất trận!'}
CAU = {}
for g, L in (('nam', ['thienvuong', 'vodang', 'duongmon', 'caibang']), ('nu', ['thienvuong', 'vodang', 'ngami'])):
    for p in L: CAU.update({f'{p}_{g}_s{i + 1}': (f'{p}_{g}', t) for i, t in enumerate(CHIEU[p])})
    CAU.update({f'chung_{g}_{k}': (f'chung_{g}', t) for k, t in CHUNG.items()})
CAU.update({f'boss_{k}': ('boss', t) for k, t in BOSS.items()}); CAU.update({f'loa_{k}': ('loa', t) for k, t in LOA.items()})

def chu(s): return [w for w in ''.join(c if c.isalnum() or c == ' ' else ' ' for c in unicodedata.normalize('NFC', s.lower())).split()]
def giong_nhau(a, b):
    """tỉ lệ khớp: đúng cả dấu được trọn điểm, chỉ đúng chữ không dấu được 0,6"""
    tr = lambda w: ''.join(c for c in unicodedata.normalize('NFD', w) if unicodedata.category(c) != 'Mn').replace('đ', 'd'); A, B = chu(a), chu(b); D = np.zeros((len(A) + 1, len(B) + 1))
    for i in range(1, len(A) + 1):
        for j in range(1, len(B) + 1): D[i, j] = max(D[i - 1, j], D[i, j - 1], D[i - 1, j - 1] + (1 if A[i - 1] == B[j - 1] else .6 if tr(A[i - 1]) == tr(B[j - 1]) else 0))
    return D[-1, -1] / max(len(A), len(B), 1)
def xu_ly(x, sr, cao, ra):
    with tempfile.NamedTemporaryFile(suffix='.f32') as f:
        x.astype(np.float32).tofile(f.name); k = 2 ** (cao / 12); af = f'silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,asetrate={round(sr * k)},aresample={sr},atempo={1 / k:.4f},highpass=f=95,acompressor=threshold=-20dB:ratio=3.5:attack=4:release=90,aecho=0.75:0.5:46:0.16,loudnorm=I=-15:TP=-1.5:LRA=7,aresample={sr},afade=t=in:d=0.006'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', f.name, '-af', af, '-c:a', 'libmp3lame', '-b:a', '40k', '-ar', str(sr), '-ac', '1', ra], check=True)
def doc_lai(R, p):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-af', 'apad=pad_dur=0.4,adelay=300', '-f', 'f32le', '-ar', '16000', '-ac', '1', '-'], capture_output=True, check=True).stdout, np.float32); s = R.create_stream(); s.accept_waveform(16000, x); R.decode_stream(s); return s.result.text.strip(), len(x) / 16000 - .7
def main():
    import sherpa_onnx
    from piper_tts import PiperVoice, SynthesisConfig
    V = PiperVoice.load(sys.argv[1]); M = sys.argv[2]; T = lambda k: os.path.join(M, next(f for f in sorted(os.listdir(M)) if f.startswith(k) and f.endswith('.onnx')))
    R = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=T('encoder'), decoder=T('decoder'), joiner=T('joiner'), tokens=os.path.join(M, 'tokens.txt'), num_threads=2); only = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None; tam = tempfile.mkdtemp(); bang = {}
    for k, (g, t) in CAU.items():
        if only and not any(k.startswith(o) for o in only): continue
        L, tl, cao = GIONG[g]; best = None
        for i, n in ((i, n) for n in range(15 if len(L) == 1 else 8) for i in range(len(L))): # nhiều bản: dấu cuối câu, tốc độ và độ ngẫu nhiên khác nhau; đủ rõ thì dừng
            x = np.concatenate([c.audio_float_array for c in V.synthesize(t if n % 2 == 0 or '?' in t else t.replace('!', '.'), SynthesisConfig(speaker_id=L[i], length_scale=tl * [1, 1, 1.12, 1.12, 1.24][n % 5], noise_scale=.34 + .09 * (n % 4), noise_w_scale=.35 + .1 * (n % 3)))]); p = f'{tam}/{k}-{i}-{n}.mp3'; xu_ly(x, 16000, cao, p); doc, dai = doc_lai(R, p); d = giong_nhau(t, doc) - .03 * i - .06 * max(0, dai - 1.5)
            if best is None or d > best[0]: best = (d, p, doc, dai, L[i])
            if best[0] > .98: break
        os.replace(best[1], f'{OUT}/{k}.mp3'); bang[k] = best; print(f'{k:22s} {best[0]:.2f} {best[3]:.2f}s người đọc {best[4]:2d} | {t} -> {best[2]}', flush=True)
    F = sorted(f for f in os.listdir(OUT) if f.endswith('.mp3')); json.dump({'cau': {f[:-4]: CAU[f[:-4]][1] for f in F if f[:-4] in CAU}}, open(f'{OUT}/voice.json', 'w'), ensure_ascii=False, indent=0); print(len(F), 'câu', sum(os.path.getsize(f'{OUT}/{f}') for f in F) // 1024, 'KB')
if __name__ == '__main__': main()
