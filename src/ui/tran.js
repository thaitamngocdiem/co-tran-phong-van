// Màn của trấn: lời thoại với người trong trấn, bản đồ trấn (chọn tên thì tự chạy tới), sử sách.
import { DATA } from '../data/registry.js';
import { save, char } from '../core/save.js';
import { mainQuest, mainDone, waiting } from '../core/quests.js';
import { NPC, npcOf } from '../modes/tran.js';
import { show, back, esc, fmt, toast, unlocked, NAV, ACT, S, G } from './screens.js';
const mat = N => `<canvas data-face="${N.sect}" data-look="${N.look.ao}:${N.look.vk}${N.look.nu ? ':nu' : ''}"></canvas>`;
/** tin ngắn của từng người: đang có gì cho bạn. [chữ, số huy hiệu, bị khoá] */
export function tin(N) {
  const c = char(); switch (N.man) {
    case 'stages': { const ks = Object.keys(DATA.stages), k = ks.find(k => !(save.stars[k] > 0) && unlocked(k)); return [k ? `Ải kế: ${DATA.stages[k].name}` : 'Đã qua mọi ải']; }
    case 'quests': { const n = waiting(save), q = mainQuest(save); return [n ? 'Có thưởng chờ nhận' : q ? q.name : 'Việc trong ngày', n]; }
    case 'char': return [c.pts ? `${c.pts} điểm chiêu chưa dùng` : `${DATA.sects[save.sect].name}, cấp ${c.lv}`, c.pts];
    case 'bag': return [`${save.bag.length} món trong túi`]; case 'duel': return [`${save.duel[0]} thắng, ${save.duel[1]} thua`]; case 'war': return [`${save.war[0]} thắng, ${save.war[1]} thua`];
    case 'bienkinh': return [`${save.thanh[0]} thắng, ${save.thanh[1]} thua`];
    case 'tower': { const mo = c.lv >= DATA.tower.unlock || save.tower.best > 0 || G.cheat.unlock; return [mo ? save.tower.best ? `Cao nhất tầng ${save.tower.best}` : 'Chưa leo lần nào' : `Mở ở cấp ${DATA.tower.unlock}`, 0, !mo]; }
    case 'bai': { const Z = Object.values(DATA.farm.zones).filter(z => z.lv <= c.lv).at(-1); return [`Hợp cấp: ${Z.name}`]; }
    default: return [''];
  }
}
/** hộp thoại dưới màn hình; trấn vẫn sống phía sau */
export function thoai(N, i) {
  const m = G.world.mode, a = m.npc.find(q => q.npc === N), s = m.noi(a, i), [t, , khoa] = tin(N); S.npc = N.id;
  show('thoai', `<section class="thoai" role="dialog" aria-label="Nói chuyện với ${esc(N.ten)}">${mat(N)}<div><h3>${esc(N.ten)}</h3><p>${esc(s)}</p>${t ? `<small class="${khoa ? 'bad' : ''}">${esc(t)}</small>` : ''}</div><div class="acts"><button class="btn go" data-a="npcgo" data-k="${N.id}" ${khoa ? 'disabled' : 'data-focus'}>${esc(N.nut)}</button><button class="btn" data-a="npcnoi" data-k="${N.id}">Hỏi chuyện</button><button class="btn" data-a="resume">Cáo từ</button></div></section>`);
}
/** tới nơi sau khi tự chạy: chào rồi mở luôn màn của người đó */
export function toi(N) { if (tin(N)[2]) return thoai(N); G.world.mode.noi(G.world.mode.npc.find(q => q.npc === N), 0); G.mo(N.man); }
export function bando() {
  const q = mainQuest(save), done = mainDone(save);
  show('bando', `<section class="scr veil"><header class="head">${back()}<h2>Bản đồ trấn</h2><span class="coin">${fmt(save.silver)} bạc</span></header><div class="rule"></div><div class="body">${q ? `<button class="qstrip wide ${done ? 'done' : ''}" data-a="quests"><b>${esc(q.name)}</b><span>${done ? 'Đã xong, bấm để nhận thưởng' : esc(q.info)}</span></button>` : ''}<div class="pho">${NPC.map(N => { const [t, n, khoa] = tin(N); return `<button class="nguoi" data-a="chaytoi" data-k="${N.id}">${mat(N)}<span><b>${esc(N.viec)}</b><em>${esc(N.ten)}</em>${t ? `<small class="${khoa ? 'bad' : ''}">${esc(t)}</small>` : ''}</span>${n ? `<i class="badge">${n}</i>` : ''}</button>`; }).join('')}</div><p class="keys">Chọn một người, nhân vật tự chạy tới và mở việc ở đó. Động vào cần chạy là dừng. Chạm thẳng vào người trong trấn cũng được.</p></div></section>`);
}
/** sử quan: thành tích từ trước tới nay */
export function suquan() {
  const sao = Object.values(save.stars).reduce((a, b) => a + b, 0), L = [['Sao đi ải', `${sao}/${Object.keys(DATA.stages).length * 3}`], ['Tầng tháp cao nhất', save.tower.best || 0], ['Tỷ võ thắng', save.duel[0]], ['Chiến trường thắng', save.war[0]], ['Công thành thắng', save.thanh[0]], ['Cấp cao nhất', Math.max(1, ...Object.values(save.chars).map(c => c.lv))]];
  show('suquan', `<section class="scr veil"><header class="head">${back()}<h2>Sử sách</h2><span class="coin">${esc(save.name)}</span></header><div class="rule"></div><div class="body"><div class="kv su">${L.map(([n, v]) => `<div><b>${v}</b>${n}</div>`).join('')}</div></div></section>`);
}
/** chạy tới một người; đứng sẵn bên cạnh thì nói chuyện luôn */
export function chayToi(id) { const m = G.world?.mode, N = npcOf(id); if (!G.inTown() || !N) return; G.resume(); const a = m.di(id); if (!a) return; if (Math.abs(a.x - m.me.x) > 60) toast(`Đang tới chỗ ${N.ten}`, 1400); }
/** chạm vào màn hình trấn: trúng ai thì chạy tới người đó */
export function cham(wx, wy) { if (!G.inTown() || S.name) return false; const a = G.world.mode.npc.filter(q => Math.abs(q.x - wx) < 36 && wy > q.y - 112 && wy < q.y + 14).sort((p, q) => Math.abs(p.x - wx) - Math.abs(q.x - wx))[0]; if (!a) return false; const d = Math.abs(a.x - G.world.mode.me.x); if (d < 62) { thoai(a.npc); return true; } chayToi(a.npc.id); return true; }
ACT.chaytoi = chayToi; ACT.npcnoi = k => thoai(npcOf(k)); ACT.npcgo = k => G.mo(npcOf(k).man);
Object.assign(NAV, { bando, suquan });
