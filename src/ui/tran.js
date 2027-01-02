// Màn của trấn: lời thoại với người trong trấn, bản đồ trấn (chọn tên thì tự chạy tới), sử sách.
import { DATA } from '../data/registry.js';
import { save, char, store } from '../core/save.js';
import * as dh from '../core/danhhieu.js';
import * as bh from '../core/bang.js';
import { DANH } from '../data/danhhieu.js';
import { BANG } from '../data/giangho.js';
import { mainQuest, mainDone, waiting } from '../core/quests.js';
import { NPC, npcOf } from '../modes/tran.js';
import { meta } from '../core/assets.js';
import { show, back, esc, fmt, toast, unlocked, NAV, ACT, S, G } from './screens.js';
const mat = N => meta.npc?.includes(N.id) ? `<img class="mat" src="assets/sprites/mat/${N.id}.webp" alt="">` : `<canvas data-face="${N.sect}" data-look="${N.look.ao}:${N.look.vk}:${N.look.nu ? 'nu' : ''}:${N.look.mu || 0}:${N.look.khoac || 0}"></canvas>`;
/** tin ngắn của từng người: đang có gì cho bạn. [chữ, số huy hiệu, bị khoá] */
export function tin(N) {
  const c = char(); switch (N.man) {
    case 'stages': { const ks = Object.keys(DATA.stages), k = ks.find(k => !(save.stars[k] > 0) && unlocked(k)); return [k ? `Ải kế: ${DATA.stages[k].name}` : 'Đã qua mọi ải']; }
    case 'quests': { const n = waiting(save), q = mainQuest(save); return [n ? 'Có thưởng chờ nhận' : q ? q.name : 'Việc trong ngày', n]; }
    case 'char': return [c.pts ? `${c.pts} điểm chiêu chưa dùng` : `${DATA.sects[save.sect].name}, cấp ${c.lv}`, c.pts];
    case 'bag': return [`${save.bag.length} món trong túi`]; case 'duel': return [`${save.duel[0]} thắng, ${save.duel[1]} thua`]; case 'war': return [`${save.war[0]} thắng, ${save.war[1]} thua`];
    case 'bienkinh': { const K = save.bk; return K.danh ? [`${BANG[K.danh.bang].ten} đang vây thành!`, '!'] : bh.coThue(save) ? ['Có thuế chưa thu', 1] : [`Chủ thành: ${BANG[K.chu].ten}`]; }
    case 'bang': return [save.bang ? BANG[save.bang].ten : 'Chưa vào bang nào']; case 'suquan': return [save.dh.deo ? DANH[save.dh.deo].ten : `${save.dh.co.length} danh hiệu`];
    case 'tower': { const mo = c.lv >= DATA.tower.unlock || save.tower.best > 0 || G.cheat.unlock; return [mo ? save.tower.best ? `Cao nhất tầng ${save.tower.best}` : 'Chưa leo lần nào' : `Mở ở cấp ${DATA.tower.unlock}`, 0, !mo]; }
    case 'bai': { const Z = Object.values(DATA.farm.zones).filter(z => z.lv <= c.lv).at(-1); return [`Hợp cấp: ${Z.name}`]; }
    default: return [''];
  }
}
/** hộp thoại dưới màn hình; trấn vẫn sống phía sau */
export function thoai(N, i) {
  const m = G.world.mode, a = m.npc.find(q => q.npc === N), s = m.noi(a, i), [t, , khoa] = tin(N); S.npc = N.id; if (a && G.scene) a.noiT = G.scene.t + 2.8;
  show('thoai', `<section class="thoai" role="dialog" aria-label="Nói chuyện với ${esc(N.ten)}">${mat(N)}<div><h3>${esc(N.ten)}</h3><p>${esc(s)}</p>${t ? `<small class="${khoa ? 'bad' : ''}">${esc(t)}</small>` : ''}</div><div class="acts"><button class="btn go" data-a="npcgo" data-k="${N.id}" ${khoa ? 'disabled' : 'data-focus'}>${esc(N.nut)}</button><button class="btn" data-a="npcnoi" data-k="${N.id}">Hỏi chuyện</button><button class="btn" data-a="resume">Cáo từ</button></div></section>`);
}
/** tới nơi sau khi tự chạy: chào rồi mở luôn màn của người đó */
export function toi(N) { if (tin(N)[2]) return thoai(N); G.world.mode.noi(G.world.mode.npc.find(q => q.npc === N), 0); G.mo(N.man); }
export function bando() {
  const q = mainQuest(save), done = mainDone(save);
  show('bando', `<section class="scr veil"><header class="head">${back()}<h2>Bản đồ trấn</h2><span class="coin">${fmt(save.silver)} bạc</span></header><div class="rule"></div><div class="body">${q ? `<button class="qstrip wide ${done ? 'done' : ''}" data-a="quests"><b>${esc(q.name)}</b><span>${done ? 'Đã xong, bấm để nhận thưởng' : esc(q.info)}</span></button>` : ''}<div class="pho">${NPC.map(N => { const [t, n, khoa] = tin(N); return `<button class="nguoi" data-a="chaytoi" data-k="${N.id}">${mat(N)}<span><b>${esc(N.viec)}</b><em>${esc(N.ten)}</em>${t ? `<small class="${khoa ? 'bad' : ''}">${esc(t)}</small>` : ''}</span>${n ? `<i class="badge">${n}</i>` : ''}</button>`; }).join('')}</div><p class="keys">Chọn một người, nhân vật tự chạy tới và mở việc ở đó. Động vào cần chạy là dừng. Chạm thẳng vào người trong trấn cũng được.</p></div></section>`);
}
/** sử quan: thành tích, và danh hiệu để đeo */
export function suquan() {
  const moi = dh.xet(save); if (moi.length) { store(); G.refreshMe(); } const sao = Object.values(save.stars).reduce((a, b) => a + b, 0), L = [['Sao đi ải', `${sao}/${Object.keys(DATA.stages).length * 3}`], ['Tầng tháp cao nhất', save.tower.best || 0], ['Tỷ võ thắng', save.duel[0]], ['Chiến trường thắng', save.war[0]], ['Công thành thắng', save.thanh[0]], ['Quái đã hạ', fmt(save.dem.mob)], ['Trùm đã hạ', save.dem.boss], ['Cấp cao nhất', Math.max(1, ...Object.values(save.chars).map(c => c.lv))]];
  show('suquan', `<section class="scr veil"><header class="head">${back()}<h2>Sử sách</h2><span class="coin">${save.dh.co.length}/${Object.keys(DANH).length} danh hiệu</span></header><div class="rule"></div><div class="body split"><div class="cols su"><div data-keep><div class="deo">${save.dh.deo ? `<canvas data-dh="${save.dh.deo}"></canvas><small>${dh.chuCong(save.dh.deo)} ở mọi chế độ</small>` : '<small>Chưa đeo danh hiệu nào</small>'}</div><div class="kv2">${L.map(([n, v]) => `<span>${n} <b>${v}</b></span>`).join('')}</div><p class="keys">Ở tỷ võ, chiến trường và công thành, mọi người trong trận đều đeo danh hiệu cùng mức cộng, nên trận vẫn ngang sức.</p></div><div class="dhs" data-keep>${Object.entries(DANH).sort((a, b) => save.dh.co.includes(b[0]) - save.dh.co.includes(a[0])).map(([k, D]) => { const co = save.dh.co.includes(k), v = Math.min(D.moc, dh.giaTri(save, D.can)), on = save.dh.deo === k; return `<article class="${co ? '' : 'off'} ${on ? 'on' : ''}"><canvas data-dh="${k}"></canvas><p>${esc(D.dk)}${!co && D.moc > 1 ? ` (${fmt(v)}/${fmt(D.moc)})` : ''}</p><small>${dh.chuCong(k)}</small>${co ? `<button class="btn ${on ? 'on' : ''}" data-a="deodh" data-k="${on ? '' : k}">${on ? 'Đang đeo' : 'Đeo'}</button>` : '<em>Chưa đạt</em>'}</article>`; }).join('')}</div></div></div></section>`);
}
ACT.deodh = k => { dh.deo(save, k); store(); G.refreshMe(); suquan(); };
/** chạy tới một người; đứng sẵn bên cạnh thì nói chuyện luôn */
export function chayToi(id) { const m = G.world?.mode, N = npcOf(id); if (!G.inTown() || !N) return; G.resume(); const a = m.di(id); if (!a) return; if (Math.abs(a.x - m.me.x) > 60) toast(`Đang tới chỗ ${N.ten}`, 1400); }
/** chạm vào màn hình trấn: trúng ai thì chạy tới người đó */
export function cham(wx, wy) { if (!G.inTown() || S.name) return false; const a = G.world.mode.npc.filter(q => Math.abs(q.x - wx) < 36 && wy > q.y - 112 && wy < q.y + 14).sort((p, q) => Math.abs(p.x - wx) - Math.abs(q.x - wx))[0]; if (!a) return false; const d = Math.abs(a.x - G.world.mode.me.x); if (d < 62) { thoai(a.npc); return true; } chayToi(a.npc.id); return true; }
ACT.chaytoi = chayToi; ACT.npcnoi = k => thoai(npcOf(k)); ACT.npcgo = k => G.mo(npcOf(k).man);
Object.assign(NAV, { bando, suquan });
