// Danh hiệu: kiểm tra điều kiện, đeo, và cộng chỉ số. Thuần logic.
import { DATA } from '../data/registry.js';
import { DANH } from '../data/danhhieu.js';
import { dungDau } from './bang.js';
/** giá trị hiện tại của một điều kiện */
export function giaTri(s, k) {
  const C = Object.values(s.chars); switch (k) {
    case 'nhapmon': return s.intro ? 1 : 0; case 'ai': return Object.values(s.stars).filter(n => n > 0).length; case 'mob': case 'boss': return s.dem[k]; case 'thap': return s.tower.best; case 'duel': case 'war': case 'thanh': return s[k][0];
    case 'bac': return s.silver; case 'bang': return s.bh ? 1 : 0; case 'sao': return Object.keys(DATA.stages).every(q => s.stars[q] === 3) ? 1 : 0; case 'thanbinh': return C.some(c => c.eq.vukhi?.t >= 5) ? 1 : 0; case 'tuyet': return s.stars.tbB > 0 ? 1 : 0;
    case 'nhat': return dungDau(s) ? 1 : 0; case 'nguphai': return C.filter(c => c.lv >= 10).length; case 'thanhchu': return s.bk.chu === 'nha' ? 1 : 0;
  } return 0;
}
/** danh hiệu đang còn hiệu lực: Thành chủ mất khi mất thành */
export const conHieuLuc = (s, id) => id === 'thanhchu' ? s.bk.chu === 'nha' : true;
/** ghi thêm danh hiệu vừa đạt, tháo cái hết hiệu lực; trả về danh sách mới */
export function xet(s) {
  const moi = []; for (const id in DANH) if (!s.dh.co.includes(id) && giaTri(s, DANH[id].can) >= DANH[id].moc) { s.dh.co.push(id); moi.push(id); }
  s.dh.co = s.dh.co.filter(id => conHieuLuc(s, id)); if (s.dh.deo && !s.dh.co.includes(s.dh.deo)) s.dh.deo = ''; if (!s.dh.deo && moi.length) s.dh.deo = moi.at(-1); return moi;
}
export const deo = (s, id) => { if (id && !s.dh.co.includes(id)) return false; s.dh.deo = id; return true; };
/** phần cộng của danh hiệu, cùng dạng với đồ mặc */
export const congDH = id => { const c = DANH[id]?.cong; return c ? [{ src: 'danhhieu', stat: c[0], [c[1]]: c[2] }] : []; };
/** danh hiệu cho bot ở trận ngang sức: cùng mức cộng với của người chơi, chỉ khác chỉ số */
export function dhBot(rnd, id) { if (!DANH[id]) return ''; const L = Object.keys(DANH).filter(k => DANH[k].cong[2] === DANH[id].cong[2]); return L[Math.floor(rnd() * L.length)]; }
/** gắn cho một người sắp vào trận */
export const mang = id => id ? { dh: id, mods: congDH(id) } : {};
export const TEN = { hp: 'Máu', atk: 'Công', def: 'Thủ', crit: 'Chí mạng', eva: 'Né', speed: 'Tốc độ', acc: 'Chính xác' };
export const chuCong = id => { const [s, , v] = DANH[id].cong; return `${TEN[s]} +${Math.round(v * 100)}%`; };
