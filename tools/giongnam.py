"""Giọng miền Nam cho mọi vai, tạo ngoại tuyến bằng VietTiny-TTS (Apache 2.0, dùng thương mại được: github.com/quzanh1130/VietTiny-TTS).
Mỗi câu đọc nhiều cách, nghe lại bằng bộ nhận dạng tiếng Việt, giữ bản rõ và gọn nhất, rồi chỉnh giọng theo vai. Kịch bản lấy từ docs/thu-giong.md.
Dùng: python3 -B tools/giongnam.py <thư mục VietTiny-TTS> <thư mục zipformer-vi> [vai,...]
File giọng chủ dự án gửi (tools/nhapgiong.py) luôn được giữ, công cụ này không đè lên câu nằm trong "moi"."""
import sys, os, json, subprocess, importlib.util, tempfile
sys.dont_write_bytecode = True
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = f'{ROOT}/assets/voice'; SR = 24000
_s = importlib.util.spec_from_file_location('nhapgiong', f'{ROOT}/tools/nhapgiong.py'); N = importlib.util.module_from_spec(_s); _s.loader.exec_module(N)
# vai: (người đọc, cao độ bán cung, tốc độ, kiểu). ho: hô khi giao đấu; boss: trầm, vang; loa: gọi cả quân; noi: trò chuyện; tham: nói khẽ
VAI = {
    'thienvuong_nam': ('thai_son', -1, .92, 'ho'), 'thienvuong_nu': ('kim_thanh', -1.5, .95, 'ho'), 'vodang_nam': ('minh_triet', .5, .9, 'ho'), 'vodang_nu': ('my_duyen', 1, .94, 'ho'), 'ngami_nu': ('thuc_doan', 0, .94, 'ho'), 'duongmon_nam': ('duc_tri', -.5, .96, 'ho'), 'caibang_nam': ('tuan_kiet', 1, .9, 'ho'),
    'boss_mangvuong': ('duc_tri', -3.5, .9, 'boss'), 'boss_kimcang': ('thai_son', -4.5, .88, 'boss'), 'boss_tuongquan': ('tuan_kiet', -2.5, .94, 'boss'), 'boss_tuyetvuong': ('minh_triet', -5, .88, 'boss'), 'loa': ('thai_son', 1.5, .94, 'loa'),
    'npc_phuxe': ('duc_tri', 1.5, .97, 'noi'), 'npc_gacai': ('tuan_kiet', -1, 1.02, 'noi'), 'npc_cao': ('minh_triet', -2, .92, 'noi'), 'npc_su': ('kim_thanh', -2.5, .94, 'noi'), 'npc_ren': ('thai_son', -2.5, 1.04, 'noi'), 'npc_may': ('my_duyen', .5, 1, 'noi'), 'npc_bang': ('thuy_dung', 0, .99, 'noi'), 'npc_suquan': ('duc_tri', 3, .97, 'noi'), 'npc_loi': ('tuong_vy', -1.5, 1.05, 'noi'), 'npc_thap': ('minh_triet', -3.5, .88, 'tham'), 'npc_quan': ('thai_son', .5, 1.05, 'noi'), 'npc_sugia': ('tuan_kiet', 2, .96, 'noi')}
KIEU = {
    'ho': 'treble=g=2.5:f=3200,volume=4dB,asoftclip=type=tanh:threshold=0.95,acompressor=threshold=-18dB:ratio=2.5:attack=6:release=90,aecho=0.85:0.35:38:0.07',
    'boss': 'bass=g=4:f=140,treble=g=2:f=3000,volume=3dB,asoftclip=type=tanh:threshold=0.95,aecho=0.85:0.5:80|150:0.16|0.08', 'loa': 'highpass=f=150,treble=g=3:f=2600,volume=4dB,asoftclip=type=tanh:threshold=0.95,aecho=0.85:0.5:130|240:0.18|0.09',
    'noi': 'acompressor=threshold=-20dB:ratio=2:attack=6:release=140', 'tham': 'highpass=f=110,treble=g=3:f=4000,acompressor=threshold=-26dB:ratio=3:attack=4:release=120,aecho=0.8:0.4:48:0.12'}
def cach(c, kieu): # các cách viết để đổi nhịp đọc; lời không đổi
    s = c.rstrip('.!?'); return [c, s + '.', s.replace(' ', ', ', 1) + '!', s + '!!', s + ', ' + s[0].lower() + s[1:] + '!'] if kieu in ('ho', 'boss', 'loa') else [c, c.replace('. ', '! ', 1), c.replace(', ', '. ', 1)]
def nua_sau(x):
    n = SR // 100; E = np.sqrt((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1)); a, b = int(len(E) * .36), int(len(E) * .64); return x[(a + int(np.argmin(np.convolve(E, np.ones(4), 'same')[a:b]))) * n:]
def chinh(x, cao, toc, kieu, ra):
    """đổi cao độ giữ âm sắc (boss thì hạ cả âm sắc cho to xác), nhịp, màu giọng, cân âm lượng"""
    k = 2 ** (cao / 12); f = (f'asetrate={round(SR * 2 ** (cao * .55 / 12))},aresample={SR},rubberband=pitch={2 ** (cao * .45 / 12):.4f}:tempo={toc / 2 ** (cao * .55 / 12):.4f}' if kieu == 'boss' else f'rubberband=pitch={k:.4f}:tempo={toc}:formant=preserved'); dem = .5 if kieu in ('boss', 'loa') else .16
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'silenceremove=start_periods=1:start_threshold=-54dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.03,areverse,{f},apad=pad_dur={dem},{KIEU[kieu]},highpass=f=70,loudnorm=I={-16 if kieu in ("noi", "tham") else -14}:TP=-1.5:LRA=8,aresample={SR},afade=t=in:d=0.008,areverse,afade=t=in:d=0.08,areverse', '-c:a', 'libmp3lame', '-b:a', '48k', '-ar', str(SR), '-ac', '1', ra], input=x.astype(np.float32).tobytes(), check=True)
def main():
    import sherpa_onnx
    V, M = sys.argv[1:3]; sys.path.insert(0, f'{V}/data/vi'); from say import VietTiny
    T = VietTiny(); q = lambda k: os.path.join(M, next(f for f in sorted(os.listdir(M)) if f.startswith(k) and f.endswith('.onnx'))); R = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=q('encoder'), decoder=q('decoder'), joiner=q('joiner'), tokens=f'{M}/tokens.txt', num_threads=2)
    def nghe(p): x = N.nap(p); s = R.create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(4000, np.float32), x / max(.05, np.abs(x).max()) * .8, np.zeros(5300, np.float32)]).astype(np.float32)); R.decode_stream(s); return s.result.text.strip(), len(x) / 16000
    K = N.kich_ban(); chon = sys.argv[3].split(',') if len(sys.argv) > 3 else list(K); J = json.load(open(f'{OUT}/voice.json', encoding='utf8')); cua = set(J.get('moi', [])); tam = tempfile.mkdtemp(); kem = []
    for ten in chon:
        v, cao, toc, kieu = VAI[ten]; print(f'\n{ten}: {v}')
        for kh, c in K[ten]:
            if kh in cua: print('   giữ giọng của chủ dự án:', kh); continue
            best = None
            for i, (chu, nh) in enumerate([(a, b) for b in ((1, .9, 1.1) if kieu in ('ho', 'boss', 'loa') else (1,)) for a in cach(c, kieu)]):
                x = T.synthesize(chu, v)
                if chu.count(c.split()[-1].rstrip('.!?')) > 1 and ', ' in chu and kieu in ('ho', 'boss', 'loa') and len(chu) > len(c) * 1.6: x = nua_sau(x) # đọc hai lần, lấy lần sau: câu có đà nên chắc tiếng hơn
                p = f'{tam}/{i}.mp3'; chinh(x, cao, toc * nh, kieu, p); doc, dai = nghe(p); d = N.khop(c, doc); tong = d - .08 * max(0, dai - (1.5 if kieu == 'ho' else 9)) - .004 * i
                if best is None or tong > best[0]: best = (tong, d, dai, doc, open(p, 'rb').read())
            open(f'{OUT}/{kh}.mp3', 'wb').write(best[4]); J['cau'][kh] = c; print(f'   {"rõ" if best[1] >= .62 else "YẾU"} {best[1]:.2f} {best[2]:4.1f}s  {c}  ->  {best[3]}'); best[1] < .62 and kem.append(kh)
    J['tao'] = 'VietTiny-TTS'; json.dump(J, open(f'{OUT}/voice.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0); print('\nCâu yếu:', kem or 'không có')
if __name__ == '__main__': main()
