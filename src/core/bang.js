// Bang hội của người chơi, sáu bang bot mạnh dần theo ngày, và quyền làm chủ Biện Kinh. Thuần logic; mọi hàm nhận giờ để kiểm thử được.
import { DATA } from '../data/registry.js';
import { BANG, BOTS, TU_DO, datNha } from '../data/giangho.js';
import { MAU, HIEU, CHUC } from '../data/bang.js';
import { dayKey } from './quests.js';
import { make, give } from './inventory.js';
const coK = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), B = () => DATA.bang, GIO = 3600e3, bam = (...a) => { let h = 2166136261; for (const c of a.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return ((h ^ h >>> 15) * 2654435761 >>> 0) / 4294967296; };
export const tuDo = ten => TU_DO.find(q => q.ten === ten), sachTen = s => String(s ?? '').replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18);
export const freshTG = () => ({ ngay: '', b: Object.fromEntries(Object.entries(BANG).map(([k, g]) => [k, { cap: g.cap, diem: g.diem }])), danh: { ngay: '', L: [] } });
export const freshBK = () => ({ chu: 'huyetanh', thue: '', hen: 0, danh: null });
const num = (v, d, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d, laBang = k => Object.hasOwn(BANG, k) && k !== 'nha', ngayOk = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) ? s : '';
/** đọc phần bang hội trong bản lưu, bỏ qua dữ liệu hỏng */
export function cleanBang(s, j) {
  const q = j.bh; if (q && typeof q === 'object' && sachTen(q.ten)) { const tv = [], co = new Set(); for (const m of Array.isArray(q.tv) ? q.tv : []) if (m && tuDo(m.ten) && !co.has(m.ten)) { co.add(m.ten); tv.push({ ten: m.ten, chuc: coK(CHUC, m.chuc) ? m.chuc : 'chung' }); } s.bh = { ten: sachTen(q.ten), mau: MAU.includes(q.mau) ? q.mau : MAU[0], hieu: coK(HIEU, q.hieu) ? q.hieu : 'kiem', cap: Math.floor(num(q.cap, 1, 1, 5)), quy: Math.floor(num(q.quy, 0, 0, 1e9)), diem: Math.floor(num(q.diem, 0, 0, 1e6)), thang: Math.floor(num(q.thang, 0, 0, 1e6)), thua: Math.floor(num(q.thua, 0, 0, 1e6)), tv }; }
  if (j.tg && typeof j.tg === 'object') { s.tg.ngay = ngayOk(j.tg.ngay); for (const k in s.tg.b) if (j.tg.b?.[k]) s.tg.b[k] = { cap: num(j.tg.b[k].cap, s.tg.b[k].cap, 1, 5), diem: Math.floor(num(j.tg.b[k].diem, s.tg.b[k].diem, 0, 1e6)) }; if (Array.isArray(j.tg.danh?.L)) s.tg.danh = { ngay: ngayOk(j.tg.danh.ngay), L: j.tg.danh.L.filter(laBang) }; }
  if (j.bk && typeof j.bk === 'object') { const k = j.bk.chu; s.bk.chu = k === 'nha' && s.bh || laBang(k) ? k : 'huyetanh'; s.bk.thue = ngayOk(j.bk.thue); s.bk.hen = num(j.bk.hen, 0, 0, 1e14); if (j.bk.danh && laBang(j.bk.danh.bang) && s.bk.chu === 'nha') s.bk.danh = { bang: j.bk.danh.bang, han: num(j.bk.danh.han, 0, 0, 1e14) }; }
  if (j.bang === 'nha') s.bang = s.bh ? 'nha' : ''; if (s.bh) s.bang = 'nha'; datNha(s.bh); return s;
}
export const gia = cap => B()['lenCap' + (cap + 1)] || 0, cho = bh => B().choGoc + B().choCap * bh.cap, capBang = (s, k) => k === 'nha' ? s.bh?.cap || 1 : s.tg.b[k]?.cap || 1, diemBang = (s, k) => k === 'nha' ? s.bh?.diem || 0 : s.tg.b[k]?.diem || 0;
export const tenBang = k => BANG[k]?.ten || '';
/** bảng xếp hạng theo điểm chiến */
export const xepHang = s => [...Object.keys(BANG), ...(s.bh ? ['nha'] : [])].sort((a, b) => diemBang(s, b) - diemBang(s, a) || capBang(s, b) - capBang(s, a));
export const dungDau = s => !!s.bh && xepHang(s)[0] === 'nha' && s.bh.diem > 0;
/* ---- việc trong bang ---- */
export function lapBang(s, { ten, mau, hieu }, lv) { ten = sachTen(ten); if (s.bh) return 'Bạn đã có bang.'; if (lv < B().capLap) return `Cần cấp ${B().capLap}.`; if (ten.length < 2) return 'Tên bang cần ít nhất 2 chữ.'; if (Object.values(BANG).some(g => g.ten.toLowerCase() === ten.toLowerCase())) return 'Tên này đã có bang khác dùng.'; if (s.silver < B().giaLap) return 'Chưa đủ bạc.';
  s.silver -= B().giaLap; s.bh = { ten, mau: MAU.includes(mau) ? mau : MAU[0], hieu: coK(HIEU, hieu) ? hieu : 'kiem', cap: 1, quy: B().vonQuy, diem: 0, thang: 0, thua: 0, tv: TU_DO.filter(q => q.tai === 2).slice(0, 2).map(q => ({ ten: q.ten, chuc: 'chung' })) }; s.bang = 'nha'; datNha(s.bh); return ''; }
export function doiCo(s, { ten, mau, hieu }) { const t = sachTen(ten ?? s.bh.ten); if (t.length < 2) return 'Tên bang cần ít nhất 2 chữ.'; if (Object.entries(BANG).some(([, g]) => g.ten.toLowerCase() === t.toLowerCase())) return 'Tên này đã có bang khác dùng.'; s.bh.ten = t; if (MAU.includes(mau)) s.bh.mau = mau; if (coK(HIEU, hieu)) s.bh.hieu = hieu; datNha(s.bh); return ''; }
export function giaiTan(s) { s.silver += Math.floor(s.bh.quy / 2); s.bh = null; s.bang = ''; if (s.bk.chu === 'nha') { s.bk = freshBK(); } datNha(null); }
export const phiTuyen = q => B().tuyen * q.tai, canCap = q => Math.max(1, q.tai - 2);
export const conTuDo = s => TU_DO.filter(q => !s.bh?.tv.some(m => m.ten === q.ten));
export function tuyen(s, ten) { const q = tuDo(ten), g = s.bh; if (!q || g.tv.some(m => m.ten === ten)) return 'Người này không còn tự do.'; if (g.tv.length >= cho(g)) return 'Bang đã đủ người. Lên cấp bang để có thêm chỗ.'; if (g.cap < canCap(q)) return `${q.ten} chỉ theo bang cấp ${canCap(q)} trở lên.`; if (g.quy < phiTuyen(q)) return 'Quỹ bang không đủ.'; g.quy -= phiTuyen(q); g.tv.push({ ten, chuc: 'chung' }); return ''; }
export function phong(s, ten, chuc) { const g = s.bh, m = g.tv.find(q => q.ten === ten); if (!m || !coK(CHUC, chuc)) return 'Không tìm thấy người này.'; if (m.chuc !== chuc && g.tv.filter(q => q.chuc === chuc).length >= CHUC[chuc][1]) return `Đã đủ ${CHUC[chuc][1]} ${CHUC[chuc][0].toLowerCase()}. Hạ chức người khác trước.`; m.chuc = chuc; return ''; }
export const duoi = (s, ten) => { s.bh.tv = s.bh.tv.filter(q => q.ten !== ten); };
export function gop(s, v) { v = Math.min(s.silver, Math.max(0, Math.floor(v))); s.silver -= v; s.bh.quy += v; return v; }
export function lenCap(s) { const g = s.bh, c = gia(g.cap); if (!c) return 'Bang đã đạt cấp cao nhất.'; if (g.quy < c) return 'Quỹ bang không đủ.'; g.quy -= c; g.cap++; return ''; }
export const gopNgay = s => s.bh.tv.reduce((a, m) => a + B().gop + B().gopTai * (tuDo(m.ten)?.tai || 2), 0);
/* ---- đội hình ra trận ---- */
const THU = ['pho', 'ho', 'tinh', 'chung'];
/** n người của một bang, mạnh xếp trước: [{ ten, phai, nu, suc }]; thiếu người thì mượn khách tự do */
export function doiHinh(s, k, n) {
  const c = capBang(s, k), nen = 1 + (c - 3) * B().capSuc, L = k === 'nha' ? [...s.bh.tv].map(m => ({ ...tuDo(m.ten), chuc: m.chuc })).sort((a, b) => THU.indexOf(a.chuc) - THU.indexOf(b.chuc) || b.tai - a.tai) : BOTS.filter(b => b.bang === k).map(b => ({ ...b, tai: 3, chuc: 'tinh' })); const co = new Set(L.map(q => q.ten)); for (const q of conTuDo(s)) { if (L.length >= n) break; if (!co.has(q.ten)) L.push({ ...q, chuc: 'chung' }); }
  return L.slice(0, n).map(q => ({ ten: q.ten, phai: q.phai, nu: q.nu, suc: nen * (1 + (q.tai - 3) * B().taiSuc) * (1 + (CHUC[q.chuc]?.[2] || 0)) }));
}
/** trình độ bot theo cấp bang */
export const trinhDo = c => c < 2 ? 'tanthu' : c < 4 ? 'caothu' : 'tongsu';
/** hai đội hình cho một trận giữa hai bang; người chơi luôn là người đầu của bang nhà */
export const hai = (s, k, n) => ({ doi: [doiHinh(s, 'nha', n - 1), doiHinh(s, k, n)], cap: [trinhDo(capBang(s, 'nha')), trinhDo(capBang(s, k))], ten: [tenBang('nha'), tenBang(k)] });
/** trận Biện Kinh: bên công luôn là đội 0 */
export function vanThanh(s, kieu) { const k = kieu === 'cong' ? s.bk.chu : s.bk.danh?.bang; if (!laBang(k)) return null; const v = hai(s, k, 6); v.cap = v.cap.map(c => c === 'tongsu' ? 'caothu' : c); /* bot Tông Sư mải đuổi người mà bỏ cổng, nên ở công thành cấp bang chỉ tính bằng sức */ return kieu === 'cong' ? v : { doi: [v.doi[1], v.doi[0]], cap: [v.cap[1], v.cap[0]], ten: [v.ten[1], v.ten[0]] }; }
/* ---- tuyên chiến ---- */
export const daDanh = (s, k, now = new Date()) => s.tg.danh.ngay === dayKey(now) && s.tg.danh.L.includes(k);
export const NGUOI_MIN = 3;
export function tuyenChien(s, k, now = new Date()) { if (!s.bh) return 'Cần có bang của riêng bạn.'; if (!laBang(k)) return 'Không có bang này.'; if (s.bh.tv.length < NGUOI_MIN) return `Cần ít nhất ${NGUOI_MIN} người trong bang.`; if (daDanh(s, k, now)) return 'Hôm nay đã giao chiến với bang này.'; const d = dayKey(now); if (s.tg.danh.ngay !== d) s.tg.danh = { ngay: d, L: [] }; s.tg.danh.L.push(k); return ''; }
export function xongBangChien(s, k, win) { const g = s.bh, e = s.tg.b[k], b = B(); if (!g || !e) return null; if (win) { const quy = Math.round(b.thangQuy + b.thangQuyCap * e.cap), bac = b.thangBac; g.thang++; g.diem += b.thangDiem; e.diem = Math.max(0, e.diem - 1); g.quy += quy; s.silver += bac; return { win, quy, bac, diem: b.thangDiem }; } g.thua++; e.diem += 1; return { win, quy: 0, bac: 0, diem: 0 }; }
/* ---- Biện Kinh ---- */
export const thueNgay = s => B().thue + B().thueCap * (s.bh?.cap || 1);
export const coThue = (s, now = new Date()) => s.bk.chu === 'nha' && !s.bk.danh && s.bk.thue !== dayKey(now);
export function thuThue(s, sect, lv, now = new Date(), rnd = Math.random) { if (!coThue(s, now)) return null; s.bk.thue = dayKey(now); const bac = thueNgay(s), t = Math.max(1, Math.min(5, 1 + Math.floor(lv / 7))), o = ['vukhi', 'ao', 'mu', 'giay', 'ngoc', 'khoac'][Math.floor(rnd() * 6)], it = make(o, t, rnd() < .25 ? 'tim' : 'xanh', o === 'vukhi' ? sect : '', rnd); s.silver += bac; return { bac, ...give(s, it) }; }
const henDanh = (now, r) => +now + (B().henMin + (B().henMax - B().henMin) * r) * GIO;
export function congThanh(s) { if (!s.bh) return 'Cần có bang của riêng bạn mới được xuất quân.'; if (s.bk.chu === 'nha') return 'Thành đang là của bạn.'; if (s.bh.tv.length < NGUOI_MIN) return `Cần ít nhất ${NGUOI_MIN} người trong bang.`; if (s.bh.quy < B().congPhi) return `Quỹ bang cần ${B().congPhi} bạc để đóng xe húc.`; s.bh.quy -= B().congPhi; return ''; }
/** kết quả trận Biện Kinh. kieu: cong (ta đánh) hoặc thu (ta giữ) */
export function xongThanh(s, kieu, win, now = new Date()) { const k = s.bk; if (!s.bh) return; if (kieu === 'cong') { if (win) s.bk = { chu: 'nha', thue: '', hen: henDanh(now, Math.random()), danh: null }; return; } if (k.chu !== 'nha' || !k.danh) return; if (win) { k.danh = null; k.hen = henDanh(now, Math.random()); s.bh.diem += 2; } else s.bk = { ...freshBK(), chu: k.danh.bang }; }
/** qua ngày, tới hẹn: các bang mạnh lên, bang nhà góp quỹ, quân địch kéo tới. Trả về tin để báo */
export function qua(s, now = new Date()) {
  const tin = [], nay = dayKey(now), T = s.tg; if (T.ngay !== nay) {
    const n = T.ngay ? Math.round((new Date(nay) - new Date(T.ngay)) / 864e5) : 0; if (n >= 0) { for (let i = 0; i < Math.min(30, n); i++) { for (const k in T.b) { const e = T.b[k]; e.cap = Math.min(5, e.cap + B().tanSuc * (.4 + 1.2 * bam(T.ngay, i, k))); e.diem += bam('d', T.ngay, i, k) < .28 + e.cap * .06 ? 1 : 0; } if (s.bk.chu !== 'nha' && bam('c', T.ngay, i) < .14) { const L = Object.keys(T.b).filter(k => k !== s.bk.chu); s.bk.chu = L[Math.floor(bam('x', T.ngay, i) * L.length)]; tin.push({ s: `${tenBang(s.bk.chu)} vừa chiếm Biện Kinh.`, k: 'sugia' }); } } if (s.bh && n > 0) { const v = gopNgay(s) * Math.min(3, n); s.bh.quy += v; if (v) tin.push({ s: `Bang chúng góp ${v.toLocaleString('vi-VN')} bạc vào quỹ.`, k: 'bang' }); } T.ngay = nay; } }
  const K = s.bk; if (K.chu === 'nha') {
    if (!K.danh && K.hen && +now >= K.hen) { const L = Object.keys(T.b).sort((a, b) => T.b[b].cap * (.6 + bam(K.hen, b)) - T.b[a].cap * (.6 + bam(K.hen, a))); K.danh = { bang: L[0], han: K.hen + B().hanThu * GIO }; if (+now <= K.danh.han) tin.push({ s: `${tenBang(L[0])} kéo quân tới Biện Kinh! Còn ${Math.max(1, Math.ceil((K.danh.han - now) / GIO))} giờ để giữ thành.`, k: 'sugia', gap: 1 }); }
    if (K.danh && +now > K.danh.han) { const k = K.danh.bang; s.bk = { ...freshBK(), chu: k }; tin.push({ s: `Không ai giữ thành, Biện Kinh đã rơi vào tay ${tenBang(k)}.`, k: 'sugia', gap: 1 }); }
  } return tin;
}
