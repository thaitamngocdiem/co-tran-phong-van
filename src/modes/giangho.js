// Bot giang hồ: thả bot từ danh sách cố định và kênh trò chuyện có giãn cách. Thuần logic.
import { DATA } from '../data/registry.js';
import { BANG, BOTS, CAU, pheOf } from '../data/giangho.js';
import { DAN_NOI } from '../data/thoai.js';
import { make, loadout, tierFor, NU } from '../core/inventory.js';
import { ngoaiBot } from '../core/ngoai.js';
import { makeBot } from '../ai/bot.js';
const DT = 1 / 60;
/** đồ của bot đúng bậc theo cấp: đủ để đi cùng bãi, không hơn người chơi chăm mặc đồ */
export function trangBi(sect, lv, nu, rnd = Math.random) { const t = tierFor(lv), c = { lv, horse: Math.min(20, lv >> 1), nu: !!nu && NU.has(sect), eq: { vukhi: make('vukhi', t, 'trang', sect, rnd), ao: make('ao', t, 'trang', '', rnd) } }; c.eq.vukhi.p = c.eq.ao.p = Math.min(5, lv >> 3); const L = loadout(c); let s = Math.floor(rnd() * 1e6) + 1; Object.assign(L.look, ngoaiBot(t, () => (s = s * 16807 % 2147483647) / 2147483647)); return L; }
export const khoa = lv => { const R = DATA.rules, o = {}; for (const [k, v] of [['s2', R.openS2], ['s3', R.openS3], ['s4', R.openS4]]) if (lv < v) o[k] = v; return o; };
/** thả một bot giang hồ vào thế giới */
export function thaBot(w, B, { lv = 1, x = 100, team = 0, level = 'caothu', brain } = {}) {
  const s = Math.min(10, 1 + (lv >> 2)); return w.hero(B.phai, { name: B.ten, gh: B, bang: B.bang, lv, x, team, free: true, face: w.rnd() < .5 ? 1 : -1, ...trangBi(B.phai, lv, B.nu, w.rnd), locked: khoa(lv), skillLv: { s1: s, s2: s, s3: s, s4: s }, brain: brain || makeBot(level), power: w.pvp ? 1 : DATA.farm.suc, caps: 0 });
}
export function chonBot(w, n, bo = [], uu = null) { const L = BOTS.filter(b => !bo.includes(b.ten)).map(b => [b, w.rnd() + (uu?.(b) ? -2 : 0)]).sort((a, b) => a[1] - b[1]); return L.slice(0, n).map(q => q[0]); }

/** kênh trò chuyện: mỗi bot và cả kênh đều có giãn cách, câu đáp quá hạn thì bỏ */
export class Kenh {
  constructor(w, o = {}) { this.w = w; this.me = o.me; this.o = o; this.log = []; this.hang = []; this.cuoi = -99; this.cu = []; this.ganLog = 0; }
  get now() { return this.w.time; }
  cau(a, loai) { const C = a.dan ? { chung: DAN_NOI } : CAU[loai] || CAU.farm, t = a.gh?.tinh, L = [...(C[t] || []), ...(C[t] && this.w.rnd() < .6 ? [] : C.chung)], M = L.filter(s => !this.cu.includes(s)), P = M.length ? M : L, s = P[Math.floor(this.w.rnd() * P.length)]; this.cu.push(s); if (this.cu.length > 14) this.cu.shift(); return s.replace(/\{(\w+)\}/g, (_, k) => this.o[k] ?? { ten: this.me?.name || 'các hạ' }[k] ?? '').slice(0, 90); }
  /** còn phải im bao lâu nữa; 0 là nói được */
  cho(a) { const F = DATA.farm; return Math.max(0, this.cuoi + F.chatKenh - this.now, (a.noiLuc ?? -99) + F.chatBot - this.now); }
  ghi(a, s, ep = 0) { s = String(s).slice(0, 90); a.bub = { s, den: this.now + 3.2 + s.length * .05 }; a.noiLuc = this.now; if (!ep) this.cuoi = this.now; if (!a.npc) this.log.push({ ten: a.name, s, bang: a.bang || '', me: a === this.me, t: this.now }); if (this.log.length > 5) this.log.shift(); this.w.emit('noi', { a, s }); }
  noi(a, loai) { if (!a || a.dead || a === this.me || this.cho(a) > 0) return false; this.ghi(a, this.cau(a, loai)); return true; }
  /** hẹn một bot đáp lời; ai rảnh trước nói trước */
  hen(loai, { loc, n = 1, sau = .8, han = 9 } = {}) { this.hang.push({ loai, loc, n, tu: this.now + sau, den: this.now + han }); if (this.hang.length > 6) this.hang.shift(); }
  bots(loc) { const m = this.me; return this.w.actors.filter(a => (a.gh || a.dan) && !a.dead && (!loc || loc(a))).sort((a, b) => Math.abs(a.x - (m?.x || 0)) - Math.abs(b.x - (m?.x || 0))); }
  /** người chơi nói: không bị giãn cách, kéo theo một câu đáp */
  toi(s, loai) { const m = this.me; if (!m || this.now - (this.toiLuc ?? -9) < 2) return false; this.toiLuc = this.now; this.ghi(m, s, 1); if (loai) this.hen(loai, { loc: a => a.team === m.team && Math.abs(a.x - m.x) < 620, sau: 1 }); return true; }
  update() {
    const now = this.now; for (let i = 0; i < this.hang.length; i++) { const q = this.hang[i]; if (now > q.den) { this.hang.splice(i--, 1); continue; } if (now < q.tu) continue; const a = this.bots(q.loc).find(b => !this.cho(b)); if (a && this.noi(a, q.loai)) { if (--q.n <= 0) this.hang.splice(i--, 1); return; } }
    if (this.hang.length || now < this.ganLog) return; this.ganLog = now + 7 + this.w.rnd() * 9; const m = this.me, L = this.bots(b => Math.abs(b.x - m.x) < 560).filter(b => !this.cho(b)), a = L[Math.floor(this.w.rnd() * Math.min(4, L.length))]; if (a) this.noi(a, this.o.nen?.(a) || 'farm');
  }
}
export const tenBang = id => BANG[id]?.ten || '';
export { BANG, BOTS, pheOf };
