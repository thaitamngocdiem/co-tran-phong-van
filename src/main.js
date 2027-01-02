// Khởi động, vòng lặp 60 nhịp/giây cố định, nối mô phỏng - hình - tiếng - giao diện.
import { DATA, loadShipped, loadLocal, onChange } from './data/registry.js';
import { view, resize, onResize, net } from './core/viewport.js';
import { TuHa, MUC } from './core/chatluong.js';
import { loadAll, needLook } from './core/assets.js';
import { save, load, store, char, gainExp, cfg, loadOver, locks, opened, storeCfg } from './core/save.js';
import { loadout, look, give } from './core/inventory.js';
import { expNeed } from './combat/stats.js';
import { track, rollDay, mainDone, dailyDone, mainQuest, waiting } from './core/quests.js';
import { command, consume, release, layoutButtons, ui as input, clearPressed, held, stick } from './core/input.js';
import * as audio from './core/audio.js';
import * as giong from './core/voice.js';
import { Scene } from './render/scene.js';
import { khoiDong, nap, coMay, boMay } from './render/scene3d.js';
import { Hud, xoaHud } from './ui/hud.js';
import * as scr from './ui/screens.js';
import * as towerUi from './ui/tower.js';
import { welcome } from './ui/start.js';
import './ui/bang.js';
import * as bh from './core/bang.js';
import * as dh from './core/danhhieu.js';
import { DANH } from './data/danhhieu.js';
import './ui/bag.js';
import './ui/quests.js';
import { campaign, duel, battlefield, BOT_NAMES } from './modes/modes.js';
import { tower, milestone, checkpoint } from './modes/tower.js';
import { congthanh } from './modes/congthanh.js';
import { tutorial } from './modes/tutorial.js';
import { farm, baiKey, baiCho } from './modes/farm.js';
import { tran } from './modes/tran.js';
import * as gh from './ui/giangho.js';
import * as trUi from './ui/tran.js';
import { makeBot } from './ai/bot.js';
import { DT, soDon } from './combat/world.js';

export const G = { world: null, scene: null, hud: null, inGame: false, paused: false, auto: false, speed: 1, stepOnce: 0, showBox: false, showAI: false, fps: false, cheat: { god: false, nocd: false, onehit: false, unlock: false, speed: 1 }, last: null, adminOpen: false, meter: { fps: 60, ms: 0 } };
const tuHa = new TuHa(), tuDong = () => cfg.net === 'tudong' || cfg.net === 'cu' /* mức tự chọn thì không tự hạ */, datMuc = m => { if (m == null) return; if (m === 3) { boMay('máy quá yếu với ánh sáng thật'); tuHa.gl = false; m = 0; scr.toast('Máy đuối với ánh sáng thật, đã chuyển sang hình nhẹ nhất.', 2600); } const ha = m > view.muc; view.muc = m; net(); if (ha) scr.toast(m === 1 ? 'Máy đang nặng, đã giảm độ nét chữ.' : 'Đã giảm bớt hạt và bóng cho mượt.', 1800); };
/** chọn mức chất lượng trong Cài đặt; qua lại với mức Nhẹ nhất thì phải tải lại trang */
G.datNet = k => { const cu = cfg.net; if (cu === k) return; cfg.net = k; storeCfg(); if (k === 'cu' || cu === 'cu') { scr.toast('Đang tải lại để áp dụng.'); setTimeout(() => location.reload(), 500); return; } tuHa.moi(); view.muc = MUC[k] ?? 0; net(); };
let chay = 1, saveT = 0, bankT = 0, acc = 0, prev = 0, endT = 0, settled = true, manualT = 0, frames = 0, msSum = 0, mT = 0; const auto = makeBot('caothu');
const hero = () => { const c = char(), L = loadout(c); return { sect: save.sect, name: save.name, lv: c.lv, ...L, dh: save.dh.deo, mods: [...L.mods, ...dh.congDH(save.dh.deo)], skillLv: { ...c.sk }, tal: { ...c.tal }, locked: G.cheat.unlock ? null : locks(c) }; };
const others = n => [...BOT_NAMES].sort(() => Math.random() - .5).slice(0, n);

function mount(w, game) { chay = 1; giong.im(); G.world = w; w.cheat = game ? G.cheat : {}; G.scene = new Scene(w); G.hud = new Hud(w, G.scene); G.scene.hideNames = !game || !!G.photo; G.scene.onEvent = game ? onEvent : null; G.inGame = game; input.on = game; input.mode = game ? w.mode.kind : ''; endT = 0; acc = 0; release(); }
/** nền màn đầu: chính trấn Ba Lăng, máy quay lướt dọc phố */
G.demo = () => { if (G.inGame) return; const w = tran({ hero: hero(), bang: save.bang, seed: Math.random() * 1e6 | 0, x: 120 }); for (let i = 0; i < 240; i++) { w.step(); w.events.length = 0; } const wait = [nap(w), ...w.actors.map(a => needLook(a.sect, a.look, !a.npc && !a.dan))]; mount(w, false); G.demoT = Math.random() * 60; G.scene.focus = quay(w, G.demoT); G.scene.snap(); audio.setMood('menu', 'balang'); return Promise.all(wait); };
const quay = (w, t) => ({ x: w.layout.w / 2 + Math.sin(t * .045) * (w.layout.w / 2 - 560), y: -16, face: 1 });
/** về trấn, rồi mở luôn một màn nếu cần. Mọi trận kết thúc đều về đây */
G.veTran = man => { G.photo = false; G.play({ kind: 'tran', x: G.xTran }); if (man) G.mo(man); };
G.play = o => {
  if (G.inTown() && o.kind !== 'tran') G.xTran = G.world.mode.me.x; settle(); if (tuDong()) datMuc(tuHa.tranMoi()); G.last = o; scr.hide(); const h = hero(), seed = o.hat ?? (Math.random() * 1e6 | 0); let w;
  if (o.kind === 'campaign') w = campaign({ stageId: o.stageId, hero: h, seed, first: !(save.stars[o.stageId] > 0) });
  else if (o.kind === 'tower') w = tower({ hero: h, floor: o.floor, carry: o.carry, seed });
  else if (o.kind === 'tutorial') w = tutorial({ hero: h, seed });
  else if (o.kind === 'farm') { const k = baiKey(o.bai); save.farm.bai = k; store(); w = farm({ bai: k, hero: h, doi: o.doi || [], bang: save.bang, pk: save.farm.pk, tuDong: save.farm.tuDong, seed, tiep: o.tiep }); saveT = 0; }
  else if (o.kind === 'tran') { w = tran({ hero: h, bang: save.bang, seed, x: o.x }); w.mode.tin = bh.qua(save); dh.xet(save); store(); dauTran(w); }
  else if (o.kind === 'congthanh') w = congthanh({ hero: { sect: h.sect, name: h.name, look: h.look, dh: h.dh }, phe: o.phe ? 1 : 0, level: o.level || 'caothu', seed, van: o.bk ? bh.vanThanh(save, o.bk) : null });
  else if (o.kind === 'duel') { const S = Object.keys(DATA.sects), rs = () => o.foe === 'any' ? S[Math.random() * S.length | 0] : o.foe, n = others(6), A = [{ sect: h.sect, name: h.name, look: h.look, dh: h.dh, me: true }], B = []; for (let i = 0; i < o.size; i++) { if (i) A.push({ sect: S[(S.indexOf(h.sect) + i) % S.length], name: n.pop() }); B.push({ sect: i && o.foe === 'any' ? S[i % S.length] : rs(), name: n.pop() }); } w = duel({ mapId: o.map, teamA: A, teamB: B, level: o.level, seed }); }
  else w = battlefield({ mapId: o.map, hero: { sect: h.sect, name: h.name, look: h.look, dh: h.dh }, level: o.level || 'caothu', seed, van: o.bangChien ? bh.hai(save, o.bangChien, 6) : null });
  const wait = w.actors.filter(a => a.look).map(a => needLook(a.sect, a.look, !a.npc && !a.dan)); wait.push(nap(w)); mount(w, true); G.hold = performance.now() + 5000; Promise.all(wait).then(() => { if (G.world === w) G.hold = 0; }); /* chờ hình nhân vật, tối đa 5 giây */ settled = false; G.paused = false; giong.napSan(w.mode.me, w.mode.boss?.id || (o.kind === 'farm' ? w.mode.B.boss : '')); audio.setMood(o.kind === 'campaign' ? (DATA.stages[o.stageId].boss ? 'boss' : 'field') : o.kind === 'tutorial' || o.kind === 'farm' ? 'field' : o.kind === 'tran' ? 'tran' : w.mode.boss ? 'boss' : 'fight', w.mapId);
  if (o.kind === 'congthanh') G.hud.say(o.bk ? w.mode.ten.join(' – ') : w.mode.me.team ? 'Giữ thành' : 'Công thành', '#f7dc92', w.mode.me.team ? `Chặn quân ${w.mode.ten[0]} tới hết ${Math.round(DATA.siege.time / 60)} phút` : 'Phá hai cổng, hạ soái kỳ', 2.6); if (o.kind === 'farm') G.hud.say(w.mode.B.name, '#f7dc92', `Quái cấp ${w.mode.B.lv}-${w.mode.B.den}`, 2.2); if (o.bangChien) G.hud.say(w.mode.ten.join(' – '), '#f7dc92', 'Giữ cờ để lấy điểm, tới 1000 là thắng'.replace('1000', DATA.war.points), 2.8); if (o.kind === 'tran') baoTin(w); if (o.kind === 'tran') G.hud.say('Ba Lăng Huyện', '#f7dc92', view.touch ? 'Chạm vào ai là chạy tới người đó' : 'Bấm vào ai là chạy tới người đó, phím M mở bản đồ trấn', 2.6);
  if (o.kind === 'campaign' && !w.mode.S.boss) G.hud.say(w.mode.S.name, '#f7dc92', DATA.maps[w.mode.S.map].name, 2.2); if (o.kind === 'campaign' && w.mode.S.boss) { G.scene.focus = w.mode.boss; G.scene.snap(); audio.play('gong'); }
  if (!save.seen.tip && o.kind === 'campaign') { save.seen.tip = true; store(); setTimeout(() => G.inGame && scr.toast(view.touch ? 'Kéo bên trái để chạy, nút lớn để đánh. Nút Auto cho nhân vật tự đánh.' : 'A D chạy, Space nhảy, J đánh, U I O P chiêu, L lướt. Phím T để tự đánh.', 5200), 2300); }
};
/** trấn và bãi: mở màn khác thì trận chờ phía sau, quay lại là chơi tiếp */
G.stay = () => G.inGame && ['tran', 'farm'].includes(G.world.mode.kind); G.inTown = () => G.inGame && G.world.mode.kind === 'tran'; /* đang đi ải, chưa kết sổ: mở túi, nhân vật, nhiệm vụ thì ải đứng chờ */ G.trongAi = () => G.inGame && !settled && G.world.mode.kind === 'campaign'; G.giu = () => G.stay() || G.trongAi();
/** cất đồ vừa nhặt trong ải vào túi để mặc được ngay; m.cat giữ danh sách cho bảng kết quả */
G.catDo = () => { const m = w0(); if (!G.trongAi() || !m.loot.length) return; const n = m.loot.length; (m.cat ||= []).push(...m.loot.splice(0).map(it => give(save, it))); store(); scr.toast(`Đã cất ${n} món vừa nhặt vào túi.`); };
G.vaoBai = k => { const m = G.world?.mode; let doi = [], tiep = null; if (G.inGame && m.kind === 'farm') { bank(); doi = m.doi.map(a => a.name); tiep = { sum: m.sum, tong: m.tong }; } G.play({ kind: 'farm', bai: k, doi, tiep }); G.last = { kind: 'farm', bai: k, doi }; };
/** áp đồ, cấp, phái vừa đổi trong màn Nhân vật hoặc Túi đồ vào nhân vật đang đứng trong trấn, ngoài bãi */
G.refreshMe = () => { if (!G.giu()) return; const w = G.world, me = w.mode.me, h = hero(), p = me.hp / me.maxHp; if (me.sect !== h.sect) { me.act = null; me.cd = {}; me.clones = []; me.noi = 0; me.riding = false; } Object.assign(me, { sect: h.sect, id: h.sect, elem: DATA.sects[h.sect].elem, name: h.name, lv: h.lv, gear: h.gear, look: h.look, mods: [...h.mods, ...me.mods.filter(q => q.until)], skillLv: h.skillLv, tal: h.tal, dh: h.dh, locked: w.mode.peace ? null : h.locked, ...(G.stay() ? { bang: save.bang } : null) }); needLook(h.sect, h.look); w.stepActor(me); me.hp = me.maxHp * p; dauTran(w); };
/** dấu chấm than trên đầu người có việc cho bạn, và cờ cắm trong trấn */
function dauTran(w) { const m = w.mode; if (m.kind !== 'tran') return; m.dau = { cao: waiting(save), sugia: save.bk.danh || bh.coThue(save) }; const x = id => m.npc.find(a => a.npc.id === id).x; m.co = [[x('sugia') - 70, save.bk.chu], ...(save.bh ? [[x('bang') + 74, 'nha']] : [])]; } G.tinMoi = () => G.inTown() && dauTran(G.world);
/** tin trong trấn: việc gấp hiện giữa màn hình, việc thường vào kênh trò chuyện */
function baoTin(w) { const L = w.mode.tin || []; for (const q of L) w.mode.chat.log.push({ ten: 'Tin trấn', s: q.s, bang: '', t: w.time + 2 }); const g = L.find(q => q.gap); if (g) setTimeout(() => G.world === w && scr.toast(g.s + ' Tìm Sứ giả Biện Kinh.', 6000), 2800); }
/** cất kinh nghiệm, bạc, đồ nhặt được ở bãi vào bản lưu ngay khi đang chơi */
function bank() {
  const w = G.world, m = w.mode, sect = m.me.sect, c = char(sect), S = m.sum; if (!m.exp && !m.silver && !m.loot.length && !m.mobs && !m.bossN) return; rollDay(save); const was = ['s1', 's2', 's3', 's4'].filter(k => opened(c, k)), had = mainDone(save);
  const up = gainExp(m.exp, sect); save.silver += m.silver; S.exp += m.exp; S.silver += m.silver; for (const it of m.loot) S.loot.push(give(save, it)); track(save, 'mob', m.mobs); track(save, 'boss', m.bossN); S.mobs += m.mobs; S.bossN += m.bossN; S.news ||= []; m.exp = m.silver = m.mobs = m.bossN = 0; m.loot = [];
  if (!had && mainDone(save)) S.news.push(`Xong nhiệm vụ: ${mainQuest(save).name}`); for (const k of dh.xet(save)) { S.news.push(`Danh hiệu mới: ${DANH[k].ten}`); scr.toast(`Danh hiệu mới: ${DANH[k].ten}`, 2800); }
  if (up) { S.up += up; const me = m.me; me.lv = c.lv; me.locked = G.cheat.unlock ? null : locks(c); w.stepActor(me); me.hp = me.maxHp; for (const k of ['s2', 's3', 's4']) if (!was.includes(k) && opened(c, k)) { S.news.push(`Mở chiêu mới: ${DATA.sects[sect].moves[k].name}`); scr.toast(`Mở chiêu mới: ${DATA.sects[sect].moves[k].name}`, 2600); } w.emit('lencap', { x: me.x, y: me.y, a: me }); G.hud.say(`Lên cấp ${c.lv}`, '#a8f0b0', `+${up} điểm chiêu`, 1.6); audio.play('up'); m.onLevel(); store(); }
}
G.roiBai = () => { const m = G.world.mode; bank(); store(); settled = true; G.paused = true; input.on = false; gh.roiBai(m); };
G.again = () => G.last.bangChien ? G.veTran('bang') : G.last.bk ? G.veTran('bienkinh') : G.last.kind === 'tower' ? G.veTran('tower') : G.play(G.last);
G.endTutorial = skipped => { save.intro = true; store(); settled = true; welcome(skipped); }; G.pause = () => { if (!G.inGame || scr.S.name) return; G.paused = true; release(); scr.pauseScreen(); }; G.resume = () => { if (G.giu()) G.refreshMe(); G.paused = false; scr.hide(); clearPressed(); };
// kết sổ đúng một lần mỗi trận: kinh nghiệm, bạc, đồ, sao, nhiệm vụ
function settle() {
  if (settled || !G.world) return null; settled = true; if (G.world.mode.kind === 'farm') { bank(); store(); return null; } if (G.world.mode.kind === 'tran') return null; const m = G.world.mode, sect = m.me.sect, news = [], had = mainDone(save), days = save.quest.d.filter(d => dailyDone(save, d)).length, loot = []; let up = 0; rollDay(save);
  if (m.loot) {
    const c = char(sect), was = ['s1', 's2', 's3', 's4'].filter(k => opened(c, k)), tw = c.lv >= DATA.tower.unlock; up = gainExp(m.exp, sect); save.silver += m.silver; loot.push(...(m.cat || [])); for (const it of m.loot) loot.push(give(save, it)); track(save, 'mob', m.mobs); track(save, 'boss', m.bossN);
    for (const k of ['s2', 's3', 's4']) if (!was.includes(k) && opened(c, k)) news.push(`Mở chiêu mới: ${DATA.sects[sect].moves[k].name}`); if (!tw && c.lv >= DATA.tower.unlock) news.push('Mở Tháp thử thách, tìm Ẩn Nhất trong trấn');
    if (m.kind === 'campaign' && m.result?.win) { save.stars[m.stageId] = Math.max(save.stars[m.stageId] || 0, m.result.stars); track(save, 'clear'); }
    if (m.kind === 'tower' && m.result?.win) { track(save, 'floor'); if (m.floor > save.tower.best) { if (m.floor % 5 === 0) { const g = milestone(m.floor, sect, c.lv); save.silver += g.silver; loot.push(give(save, g.it)); news.push(`Lần đầu qua tầng ${m.floor}: thưởng ${g.silver.toLocaleString('vi-VN')} bạc`); m.silver += g.silver; } save.tower.best = m.floor; } }
  } else if (m.result) { save[m.kind === 'congthanh' ? 'thanh' : m.kind][m.result.win ? 0 : 1]++; if (m.kind === 'duel' && m.result.win) track(save, 'duel'); if (m.kind === 'war' || m.kind === 'congthanh') track(save, 'war'); }
  /* bang chiến và Biện Kinh: rời trận giữa chừng tính là thua */
  const L0 = G.last, thang = !!m.result?.win; if (L0.bangChien) { const r = bh.xongBangChien(save, L0.bangChien, thang); if (r) news.push(r.win ? `Quỹ bang thêm ${r.quy.toLocaleString('vi-VN')}, bạn được ${r.bac} bạc, ${r.diem} điểm chiến` : `${bh.tenBang(L0.bangChien)} được một điểm chiến`); } if (L0.bk) { const c0 = save.bk.chu; bh.xongThanh(save, L0.bk, thang); news.push(save.bk.chu === 'nha' ? (L0.bk === 'cong' ? 'Biện Kinh từ nay là của bạn. Nhớ về thu thuế mỗi ngày.' : 'Giữ được Biện Kinh, quân địch đã rút.') : L0.bk === 'cong' ? `${bh.tenBang(c0)} vẫn giữ Biện Kinh.` : `Biện Kinh đã rơi vào tay ${bh.tenBang(save.bk.chu)}.`); } if ((L0.bangChien || L0.bk) && !m.result) scr.toast(news.at(-1), 3000);
  for (const k of dh.xet(save)) news.push(`Danh hiệu mới: ${DANH[k].ten}, ${dh.chuCong(k)}`);
  if (!had && mainDone(save)) news.push(`Xong nhiệm vụ: ${mainQuest(save).name}`); if (save.quest.d.filter(d => dailyDone(save, d)).length > days) news.push('Xong một nhiệm vụ hằng ngày'); store();
  const prev = G.last.carry?.sum || { exp: 0, silver: 0, floors: 0 }, sum = m.kind === 'tower' ? { exp: prev.exp + m.exp, silver: prev.silver + m.silver, floors: prev.floors + (m.result?.win ? 1 : 0) } : null; return { up, loot, news, sum };
}
/** Ngắm cảnh: ẩn HUD, nút và tên; cần chạy và các vùng bấm vẫn hoạt động */
G.photoMode = on => { G.photo = on ?? !G.photo; if (G.scene) G.scene.hideNames = G.photo || !G.inGame; if (G.photo) scr.toast(view.touch ? 'Ngắm cảnh: nút vẫn bấm được dù đã ẩn. Chạm biểu tượng góc trên để hiện lại.' : 'Ngắm cảnh: bấm V để hiện lại.', 2600); };
G.leave = () => { G.photo = false; settle(); G.inGame = false; G.paused = false; input.on = false; G.demo(); };
G.unlock = audio.unlock; G.toggleAuto = () => { G.auto = !G.auto; if (G.world?.mode?.me) G.world.mode.me.goal = null; scr.toast(G.auto ? 'Bật tự đánh' : 'Tắt tự đánh', 900); };
/** mở một màn từ trong trấn hoặc bãi, trận đứng chờ phía sau */
G.mo = k => { if (!scr.NAV[k]) return; G.paused = true; release(); if (w0()?.kind === 'farm') { bank(); store(); } scr.S.sel.sect = null; scr.NAV[k](); };
const w0 = () => G.world?.mode;
/** lời hô: của mình trước, rồi boss và loa báo, sau cùng là người đứng gần */
let donT = 0, dauT = 0;
function hoLoi(e, w, me) {
  const t = w.time, ho = giong.ho; switch (e.e) {
    case 'skill': if (e.a === me) ho(giong.khoaChieu(me, e.k), 3, e.name); else if (e.a.kind === 'hero' && Math.abs(e.a.x - me.x) < 260 && Math.random() < (e.k === 's4' ? .7 : .25)) ho(giong.khoaChieu(e.a, e.k), 1, e.name); break;
    case 'swing': if (e.a === me && e.k === 'a' + soDon(DATA.sects[me.sect].moves) && t - donT > 7 && Math.random() < .5) { donT = t; ho(giong.khoaChung(me, Math.random() < .5 ? 'don1' : 'don2'), 1); } break; case 'hit': if (e.t === me && e.crit && t - dauT > 12) { dauT = t; ho(giong.khoaChung(me, 'dau'), 1); } break;
    case 'die': if (e.t === me) ho(giong.khoaChung(me, 'nga'), 3); break; case 'lencap': ho(giong.khoaChung(me, 'cap'), 3); break; case 'win': if (!me.dead) ho(giong.khoaChung(me, 'thang'), 3); break; case 'round': case 'fight': donT = dauT = 0; break;
    case 'bossIntro': case 'trum': ho(`boss_${e.a.id}_den`, 2); break; case 'phase': ho(`boss_${e.a.id}_no`, 2); break; case 'vo': if (e.a.id === 'cong1' || e.a.id === 'cong2') ho('loa_' + e.a.id, 2); break; case 'xe': ho('loa_xe', 2); break;
  }
}
function onEvent(e) {
  const h = G.hud, w = G.world, me = w.mode.me; hoLoi(e, w, me); switch (e.e) {
    case 'wave': h.say(e.i === e.n ? 'Đợt cuối' : `Đợt ${e.i}`, '#ffd9a0', '', 1.2); audio.setMood('fight'); break; case 'clear': audio.setMood('field'); break; case 'round': h.say(`Hiệp ${e.n}`, '#f7dc92', '', 1.7); audio.play('gong'); break; case 'fight': h.say('Giao chiến!', '#ff9a6a', '', 1); audio.play('gong'); break;
    case 'roundEnd': h.say(e.win === 0 ? 'Thắng hiệp này' : 'Thua hiệp này', e.win === 0 ? '#a8f0b0' : '#ff9a84', '', 1.9); break; case 'frag': h.feed.push({ s: `${e.a.name} hạ ${e.t.name}`, c: e.a === me ? '#8df5a0' : e.a.team !== me.team ? '#ffb3a4' : '#b3d4ff', t: 0 }); if (e.a === me) h.say('Hạ gục!', '#ffe35a', e.t.name, 1.1); break;
    case 'floor': h.say(`Tầng ${e.n}`, '#f7dc92', e.boss || `Quái cấp ${w.mode.lv}`, 1.5); audio.play('gong'); break; case 'step': if (e.i) audio.play('up'); break;
    case 'flag': h.feed.push({ s: `${w.mode.ten[e.t]} chiếm ${e.f.name}`, c: e.t ? '#ff8a76' : '#8fc4ff', t: 0 }); break; case 'win': audio.play('up'); if (!endT) endT = 1.5; break; case 'lose': audio.play('lost'); if (!endT) endT = 1.2; break;
    case 'die': if (e.t.kind === 'boss') { h.say('Đã hạ ' + e.t.name, '#f7dc92', '', 2.2); audio.setMood('field'); } break; case 'phase': h.say(e.a.name + ' nổi giận', '#ff8a6a', '', 1.5); break;
    case 'npc': e.tu ? trUi.toi(e.N) : trUi.thoai(e.N); break; case 'loi': giong.ho(e.k, 2); break; case 'xe': if (me.team === 1 || w.mode.t < 30) h.say('Xe húc xuất trận', '#ffce8a', me.team ? 'Phá trước khi tới cổng' : 'Đi cạnh để đẩy nhanh hơn', 1.7); audio.play('gong'); break; case 'vo': if (e.a.id !== 'xe') { h.say(e.a.id === 'soaiky' ? 'Soái kỳ đã hạ' : e.a.id[0] === 't' ? `${e.a.name} sập` : `${e.a.name} đã vỡ!`, me.team === e.a.team ? '#ff9a84' : '#a8f0b0', e.a.id === 'cong1' ? 'Trận địa dời vào trong thành' : e.a.id === 'cong2' ? 'Chỉ còn soái kỳ' : '', 2.2); audio.play('gong'); } break; case 'trum': h.say(e.a.name + ' xuất hiện', '#ffb08a', e.a.x > me.x ? 'Ở phía bên phải' : 'Ở phía bên trái', 2); audio.play('gong'); break; case 'ducap': if (w.mode.tuDong) gh.hoiBai(e.N); else scr.toast(`Đủ cấp sang ${e.N.name}. Mở Bãi luyện để đổi.`, 3200); break; case 'doibai': G.next = e.k; break;
  }
}
function tick() {
  const w = G.world, me = w.mode?.me; if (G.inGame && me) {
    if (consume('pause')) return G.pause(); if (consume('auto')) G.toggleAuto(); if (consume('photo')) G.photoMode(); if (consume('bang')) { if (w.mode.kind === 'campaign') return G.pause(); if (w.mode.ct) { G.paused = true; release(); return scr.bangCong(w); } return G.mo(w.mode.peace ? 'bando' : 'bai'); } if (consume('noi')) { G.paused = true; release(); return gh.noi(); } const man = Math.abs(stick.dx) > .22 || ['left', 'right', 'jump', 'atk', 's1', 's2', 's3', 's4', 'dash', 'mount'].some(k => held[k]); if (man) manualT = 1.2; else manualT -= DT;
    if (G.auto && manualT <= 0 && !w.mode.peace) { me.brain = auto; clearPressed(); } else { me.brain = null; me.cmd = command(); me.aim = null; const di = w.mode.dich; if (man && (scr.S.name === 'thoai' || di)) { if (scr.S.name === 'thoai' && !held.atk) scr.hide(); w.mode.dich = null; } else if (di) w.mode.lai(me.cmd); chay = di ? 1.55 : 1; if (!me.cmd.mx) { let bd = 150; for (const t of w.actors) if (t.team !== me.team && !t.dead && !(t.stealth > 0) && Math.abs(t.y - me.y) < 90) { const d = Math.abs(t.x - me.x) - (Math.sign(t.x - me.x) === me.face ? 24 : 0); if (d < bd) { bd = d; me.aim = t.x; } } } } me.speedMul = G.cheat.speed * chay;
  }
  w.step();
}
function loop(now) {
  requestAnimationFrame(loop); const thuc = (now - prev) / 1000; let dt = Math.min(.1, (now - prev) / 1000 || 0); prev = now; const t0 = performance.now(), w = G.world, s = G.scene; if (!w) return;
  if (G.inGame) { const m = w.mode; if (m.state === 'intro') s.focus = m.t < 2.35 ? m.boss : null; else if (!G.inspect) s.focus = null; } else { G.demoT += dt; s.focus = quay(w, G.demoT); }
  s.padR = G.adminOpen && G.inGame ? document.getElementById('admin').offsetWidth / view.k : 0;
  const run = (!G.paused || !G.inGame) && !(G.inGame && G.hold > now), sp = (G.inGame ? G.speed : 1) * (s.slow > 0 ? .35 : 1);
  if (run) { acc += dt * sp; let n = 0; const cap = Math.max(5, Math.ceil(G.speed * 5)); while (acc >= DT && n++ < cap) { acc -= DT; tick(); if (G.paused) break; } if (n > cap) acc = 0; s.events(); s.update(dt * (s.slow > 0 ? .5 : 1)); s.follow(dt); G.hud.update(dt); }
  else if (G.stepOnce > 0) { G.stepOnce--; G.scene.t += DT; tick(); s.events(); s.update(DT); s.follow(DT); }
  if (endT > 0 && G.inGame && run) { endT -= dt; if (endT <= 0) { endT = 0; const r = w.mode.result, B = settle() || {}; input.on = false; release(); G.paused = true; if (w.mode.kind === 'tutorial') G.endTutorial(false); else if (w.mode.kind === 'tower' && r.win) towerUi.between(r, B, w); else scr.result({ ...r, bag: B }, w); } }
  if (G.inGame && run && w.mode.kind === 'farm') { const m = w.mode; gh.demBai(m.ask); if ((bankT -= dt) <= 0) { bankT = .5; bank(); } if ((saveT += dt) >= DATA.farm.luu) { saveT = 0; store(); } if (G.next) { const k = G.next; G.next = null; return G.vaoBai(k); } }
  s.draw(run ? Math.min(1, acc / DT) : 1); if (G.inGame && !['result', 'between'].includes(scr.S.name)) G.hud.draw({ xp: w.mode.kind === 'farm' ? char(w.mode.me.sect).exp / expNeed(char(w.mode.me.sect).lv) : 0, photo: G.photo, auto: G.auto, hold: G.hold > now, fps: G.fps && G.meter.fps, ms: G.meter.ms, admin: G.adminOpen || Object.values(G.cheat).some(v => v === true) || G.cheat.speed !== 1 || G.speed !== 1 }); else xoaHud(); if (G.inGame && run && !document.hidden && !(G.speed < 1)) tuDong() && !G.dangDo && datMuc(tuHa.khung(thuc)); if (G.debug) G.debug(s); scr.animate(dt); audio.tickMusic();
  frames++; msSum += performance.now() - t0; if (now - mT > 500) { G.meter = { fps: Math.round(frames * 1000 / (now - mT)), ms: (msSum / frames).toFixed(1) }; frames = 0; msSum = 0; mT = now; }
}
input.cham = p => G.inGame && trUi.cham(p.x / view.k + G.scene.cam.x, p.y / view.k + G.scene.cam.y);
G.admin = async () => { const m = await import('./admin/panel.js'); m.toggle(G); };
addEventListener('keydown', e => { if (e.code === 'F2') { e.preventDefault(); G.admin(); } if (e.code === 'Escape' && G.trongAi() && ['bag', 'char', 'quests', 'settings'].includes(scr.S.name)) { e.preventDefault(); return scr.pauseScreen(); } if (e.code === 'Escape' && G.inGame && (scr.S.name === 'pause' || G.stay() && scr.S.name && scr.S.name !== 'result')) { e.preventDefault(); G.resume(); clearPressed(); } });
document.addEventListener('visibilitychange', () => { audio.sleep(document.hidden); if (document.hidden) { if (G.inGame && G.world.mode.kind === 'farm') { bank(); store(); } G.pause(); } }); addEventListener('pagehide', () => { if (G.inGame && G.world.mode.kind === 'farm') { bank(); store(); } }); addEventListener('pointerdown', audio.unlock, { passive: true }); addEventListener('keydown', audio.unlock);
onChange(() => { for (const a of G.world?.actors || []) { const T = a.kind === 'boss' ? DATA.bosses : a.kind === 'mob' ? DATA.monsters : null; if (T?.[a.id]) a.name = T[a.id].name; } });

async function boot() {
  const box = document.getElementById('load'), bar = box.querySelector('i'), msg = box.querySelector('p'); try {
    try { const r = await fetch(new URL('./data/overrides.json', import.meta.url)); if (r.ok) loadShipped(await r.json()); } catch (e) { console.warn('Bỏ qua overrides.json:', e.message); } loadLocal(loadOver()); load('main'); if (rollDay(save)) store(); view.muc = MUC[cfg.net] ?? 0; resize(); onResize(() => { layoutButtons(); G.scene?.snap(); }); layoutButtons();
    await loadAll(p => { bar.style.width = p * 100 + '%'; }, save.intro ? [[save.sect, look(char())]] : Object.keys(DATA.sects).map(k => [k, { ao: 1, vk: 1 }])); await Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 1500))]); tuHa.gl = await khoiDong(); scr.init(G); msg.textContent = 'Đang dựng trấn Ba Lăng'; await Promise.race([G.demo(), new Promise(r => setTimeout(r, 9000))]); scr.home(); box.remove(); requestAnimationFrame(t => { prev = mT = t; loop(t); }); document.documentElement.dataset.ready = '1';
  } catch (e) { console.error(e); msg.textContent = 'Không tải được game: ' + e.message + '. Hãy tải lại trang.'; }
}
if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') globalThis.__game = G; // chỉ để kiểm thử tại máy
boot();
