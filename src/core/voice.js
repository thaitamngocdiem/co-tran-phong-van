// Giọng hô tiếng Việt: ưu tiên file trong assets/voice, thiếu thì giọng đọc vi-VN có sẵn của máy, không có nữa thì im lặng.
// Luật nói: không chồng tiếng, cách nhau ít nhất 1,2 giây, người chơi được ưu tiên hơn boss, boss hơn người khác.
import { cfg } from './save.js';
import { ctx, kenhGiong, nhuong } from './audio.js';
import { NU } from './inventory.js';
const CACH = 1.2, kho = new Map(); let cau = {}, docXong = false, dangNoi = 0, uuCu = 0, cuoi = -9, nguon = null;
export const bat = () => cfg.voiceOn !== false && cfg.voice > 0;
/** danh sách câu; hỏng thì coi như không có file */
export async function napDanhSach() { if (docXong) return cau; docXong = true; try { const r = await fetch(new URL('../../assets/voice/voice.json', import.meta.url)); if (r.ok) cau = (await r.json()).cau || {}; } catch { cau = {}; } return cau; }
/** giới tính theo nhân vật: Nga Mi luôn nữ, Thiên Vương và Võ Đang theo lựa chọn, còn lại nam */
export const gioi = a => a.sect === 'ngami' || NU.has(a.sect) && a.look?.nu ? 'nu' : 'nam';
export const khoaChieu = (a, k) => `${a.sect}_${gioi(a)}_${k}`, khoaChung = (a, k) => { const r = `${a.sect}_${gioi(a)}_${k}`, c = `chung_${gioi(a)}_${k}`; return c in cau && !(r in cau) ? c : r; }; /* mỗi phái tự đọc câu chung bằng giọng mình; chỉ mượn giọng chung khi có file chung mà thiếu file riêng */
const giaiMa = (ac, d) => new Promise((ok, no) => { const p = ac.decodeAudioData(d, ok, no); p?.catch?.(no); }); // Safari cũ chỉ nhận kiểu gọi lại
function file(k) { if (!kho.has(k)) kho.set(k, (async () => { for (const e of ['mp3', 'm4a', 'wav']) try { const r = await fetch(new URL(`../../assets/voice/${k}.${e}`, import.meta.url)); if (r.ok) return await giaiMa(ctx(), await r.arrayBuffer()); } catch { /* thử đuôi khác */ } return null; })()); return kho.get(k); }
/** lặng ngay, dùng khi rời hộp thoại */
export function im() { try { nguon?.stop(); } catch { /* đã dừng */ } nguon = null; cuoi = -9; dangNoi = 0; }
/** uu: 3 người chơi, 2 boss và loa báo, 1 người gần nhất. Trả về true nếu câu được nói */
export function ho(k, uu = 1, chu = '') {
  const ac = ctx(), npc = k.startsWith('npc_'); if (!bat() || !ac || npc && !(k in cau)) return false; const now = ac.currentTime; if (!npc && now < dangNoi && uu <= uuCu) return false; if (!npc && now - cuoi < CACH) return false; /* lời thoại: câu mới cắt câu cũ cho khớp chữ trên màn hình */ cuoi = now; uuCu = uu; dangNoi = now + .9; const ve = cuoi;
  (async () => { const b = k in cau ? await file(k) : null; if (ve !== cuoi) return; if (b) return phat(b); doc(chu || cau[k] || '', k); })(); return true;
}
function phat(b) { const ac = ctx(); if (!ac) return; try { nguon?.stop(); } catch { /* đã dừng */ } const s = ac.createBufferSource(); s.buffer = b; s.connect(kenhGiong()); s.start(); nguon = s; dangNoi = ac.currentTime + b.duration; cuoi = ac.currentTime; nhuong(b.duration); }
/** giọng của máy; chỉ dùng khi máy có tiếng Việt */
function doc(t, k) { const S = globalThis.speechSynthesis; if (!t || !S) return; const V = S.getVoices().filter(v => /^vi/i.test(v.lang)); if (!V.length) return; const nu = /_nu_/.test(k), u = new SpeechSynthesisUtterance(t.replace(/!/g, '')), v = V.find(q => nu ? /nữ|female|linh|hoai|mai/i.test(q.name) : /nam|male|minh/i.test(q.name)) || V[0]; u.voice = v; u.lang = 'vi-VN'; u.rate = 1.15; u.pitch = /^boss/.test(k) ? .5 : nu ? 1.25 : .85; u.volume = Math.min(1, cfg.voice); S.cancel(); S.speak(u); dangNoi = (ctx()?.currentTime || 0) + 1.2; }
/** tải sẵn câu của nhân vật đang chơi cho lần hô đầu khỏi trễ */
export function napSan(a, boss = '') { if (!bat() || !ctx()) return; napDanhSach().then(() => { for (const k of ['s1', 's2', 's3', 's4'].map(q => khoaChieu(a, q)).concat(['don1', 'don2', 'dau', 'nga'].map(q => khoaChung(a, q)), boss ? [`boss_${boss}_den`, `boss_${boss}_no`] : [])) if (k in cau) file(k); }); }
