// Khởi động, vòng lặp 60 nhịp/giây cố định, nối mô phỏng - hình - tiếng - giao diện.
import { DATA, openMaps, loadShipped, loadLocal, onChange } from './data/registry.js';
import { view, resize, onResize } from './core/viewport.js';
import { loadAll, needLook } from './core/assets.js';
import { save, load, store, char, gainExp, cfg, loadOver, locks, opened } from './core/save.js';
import { loadout, look, give } from './core/inventory.js';
import { track, rollDay, mainDone, dailyDone, mainQuest } from './core/quests.js';
import { command, consume, release, layoutButtons, ui as input, clearPressed, held, stick } from './core/input.js';
import * as audio from './core/audio.js';
import { Scene } from './render/scene.js';
import { Hud } from './ui/hud.js';
import * as scr from './ui/screens.js';
import * as towerUi from './ui/tower.js';
import { welcome } from './ui/start.js';
import './ui/bag.js';
import './ui/quests.js';
import { campaign, duel, battlefield, BOT_NAMES } from './modes/modes.js';
import { tower, milestone, checkpoint } from './modes/tower.js';
import { tutorial } from './modes/tutorial.js';
import { makeBot } from './ai/bot.js';
import { DT } from './combat/world.js';

export const G = { world: null, scene: null, hud: null, inGame: false, paused: false, auto: false, speed: 1, stepOnce: 0, showBox: false, showAI: false, fps: false, cheat: { god: false, nocd: false, onehit: false, unlock: false, speed: 1 }, last: null, adminOpen: false, meter: { fps: 60, ms: 0 } };
let acc = 0, prev = 0, endT = 0, settled = true, manualT = 0, frames = 0, msSum = 0, mT = 0; const auto = makeBot('caothu');
const hero = () => { const c = char(); return { sect: save.sect, name: save.name, lv: c.lv, ...loadout(c), skillLv: { ...c.sk }, tal: { ...c.tal }, locked: G.cheat.unlock ? null : locks(c) }; };
const others = n => [...BOT_NAMES].sort(() => Math.random() - .5).slice(0, n);

function mount(w, game) { G.world = w; w.cheat = game ? G.cheat : {}; G.scene = new Scene(w); G.hud = new Hud(w, G.scene); G.scene.hideNames = !game || !!G.photo; G.scene.onEvent = game ? onEvent : null; G.inGame = game; input.on = game; endT = 0; acc = 0; release(); }
G.demo = () => { if (G.inGame) return; const ks = openMaps().map(q => q[0]), k = ks[Math.floor(Math.random() * ks.length)], w = battlefield({ mapId: k, all: true, seed: Math.random() * 1e6 | 0, level: 'caothu' }); for (let i = 0; i < 60 * 14; i++) { w.step(); w.events.length = 0; } for (const a of w.actors) if (a.look) needLook(a.sect, a.look); mount(w, false); G.demoT = 0; audio.setMood('menu'); };
G.play = o => {
  settle(); G.last = o; scr.hide(); const h = hero(), seed = Math.random() * 1e6 | 0; let w;
  if (o.kind === 'campaign') w = campaign({ stageId: o.stageId, hero: h, seed, first: !(save.stars[o.stageId] > 0) });
  else if (o.kind === 'tower') w = tower({ hero: h, floor: o.floor, carry: o.carry, seed });
  else if (o.kind === 'tutorial') w = tutorial({ hero: h, seed });
  else if (o.kind === 'duel') { const S = Object.keys(DATA.sects), rs = () => o.foe === 'any' ? S[Math.random() * S.length | 0] : o.foe, n = others(6), A = [{ sect: h.sect, name: h.name, look: h.look, me: true }], B = []; for (let i = 0; i < o.size; i++) { if (i) A.push({ sect: S[(S.indexOf(h.sect) + i) % S.length], name: n.pop() }); B.push({ sect: i && o.foe === 'any' ? S[i % S.length] : rs(), name: n.pop() }); } w = duel({ mapId: o.map, teamA: A, teamB: B, level: o.level, seed }); }
  else w = battlefield({ mapId: o.map, hero: { sect: h.sect, name: h.name, look: h.look }, level: o.level, seed });
  const wait = w.actors.filter(a => a.look).map(a => needLook(a.sect, a.look)); mount(w, true); G.hold = performance.now() + 5000; Promise.all(wait).then(() => { if (G.world === w) G.hold = 0; }); /* chờ hình nhân vật, tối đa 5 giây */ settled = false; G.paused = false; audio.setMood(o.kind === 'campaign' ? (DATA.stages[o.stageId].boss ? 'boss' : 'field') : o.kind === 'tutorial' ? 'field' : w.mode.boss ? 'boss' : 'fight');
  if (o.kind === 'campaign' && !w.mode.S.boss) G.hud.say(w.mode.S.name, '#f7dc92', DATA.maps[w.mode.S.map].name, 2.2); if (o.kind === 'campaign' && w.mode.S.boss) { G.scene.focus = w.mode.boss; G.scene.snap(); audio.play('gong'); }
  if (!save.seen.tip && o.kind === 'campaign') { save.seen.tip = true; store(); setTimeout(() => G.inGame && scr.toast(view.touch ? 'Kéo bên trái để chạy, nút lớn để đánh. Nút Auto cho nhân vật tự đánh.' : 'A D chạy, Space nhảy, J đánh, U I O P chiêu, L lướt. Phím T để tự đánh.', 5200), 2300); }
};
G.again = () => G.last.kind === 'tower' ? towerUi.tower() : G.play(G.last);
G.endTutorial = skipped => { save.intro = true; store(); G.leave(); welcome(skipped); }; G.pause = () => { if (!G.inGame || scr.S.name) return; G.paused = true; release(); scr.pauseScreen(); }; G.resume = () => { G.paused = false; scr.hide(); clearPressed(); };
// kết sổ đúng một lần mỗi trận: kinh nghiệm, bạc, đồ, sao, nhiệm vụ
function settle() {
  if (settled || !G.world) return null; settled = true; const m = G.world.mode, sect = m.me.sect, news = [], had = mainDone(save), days = save.quest.d.filter(d => dailyDone(save, d)).length, loot = []; let up = 0; rollDay(save);
  if (m.loot) {
    const c = char(sect), was = ['s1', 's2', 's3', 's4'].filter(k => opened(c, k)), tw = c.lv >= DATA.tower.unlock; up = gainExp(m.exp, sect); save.silver += m.silver; for (const it of m.loot) loot.push(give(save, it)); track(save, 'mob', m.mobs); track(save, 'boss', m.bossN);
    for (const k of ['s2', 's3', 's4']) if (!was.includes(k) && opened(c, k)) news.push(`Mở chiêu mới: ${DATA.sects[sect].moves[k].name}`); if (!tw && c.lv >= DATA.tower.unlock) news.push('Mở Tháp thử thách ở sảnh');
    if (m.kind === 'campaign' && m.result?.win) { save.stars[m.stageId] = Math.max(save.stars[m.stageId] || 0, m.result.stars); track(save, 'clear'); }
    if (m.kind === 'tower' && m.result?.win) { track(save, 'floor'); if (m.floor > save.tower.best) { if (m.floor % 5 === 0) { const g = milestone(m.floor, sect, c.lv); save.silver += g.silver; loot.push(give(save, g.it)); news.push(`Lần đầu qua tầng ${m.floor}: thưởng ${g.silver.toLocaleString('vi-VN')} bạc`); m.silver += g.silver; } save.tower.best = m.floor; } }
  } else if (m.result) { save[m.kind][m.result.win ? 0 : 1]++; if (m.kind === 'duel' && m.result.win) track(save, 'duel'); if (m.kind === 'war') track(save, 'war'); }
  if (!had && mainDone(save)) news.push(`Xong nhiệm vụ: ${mainQuest(save).name}`); if (save.quest.d.filter(d => dailyDone(save, d)).length > days) news.push('Xong một nhiệm vụ hằng ngày'); store();
  const prev = G.last.carry?.sum || { exp: 0, silver: 0, floors: 0 }, sum = m.kind === 'tower' ? { exp: prev.exp + m.exp, silver: prev.silver + m.silver, floors: prev.floors + (m.result?.win ? 1 : 0) } : null; return { up, loot, news, sum };
}
/** Ngắm cảnh: ẩn HUD, nút và tên; cần chạy và các vùng bấm vẫn hoạt động */
G.photoMode = on => { G.photo = on ?? !G.photo; if (G.scene) G.scene.hideNames = G.photo || !G.inGame; if (G.photo) scr.toast(view.touch ? 'Ngắm cảnh: nút vẫn bấm được dù đã ẩn. Chạm biểu tượng góc trên để hiện lại.' : 'Ngắm cảnh: bấm V để hiện lại.', 2600); };
G.leave = () => { G.photo = false; settle(); G.inGame = false; G.paused = false; input.on = false; G.demo(); };
G.unlock = audio.unlock; G.toggleAuto = () => { G.auto = !G.auto; if (G.world?.mode?.me) G.world.mode.me.goal = null; scr.toast(G.auto ? 'Bật tự đánh' : 'Tắt tự đánh', 900); };
function onEvent(e) {
  const h = G.hud, w = G.world, me = w.mode.me; switch (e.e) {
    case 'wave': h.say(e.i === e.n ? 'Đợt cuối' : `Đợt ${e.i}`, '#ffd9a0', '', 1.2); audio.setMood('fight'); break; case 'clear': audio.setMood('field'); break; case 'round': h.say(`Hiệp ${e.n}`, '#f7dc92', '', 1.7); audio.play('gong'); break; case 'fight': h.say('Giao chiến!', '#ff9a6a', '', 1); audio.play('gong'); break;
    case 'roundEnd': h.say(e.win === 0 ? 'Thắng hiệp này' : 'Thua hiệp này', e.win === 0 ? '#a8f0b0' : '#ff9a84', '', 1.9); break; case 'frag': h.feed.push({ s: `${e.a.name} hạ ${e.t.name}`, c: e.a === me ? '#8df5a0' : e.a.team ? '#ffb3a4' : '#b3d4ff', t: 0 }); if (e.a === me) h.say('Hạ gục!', '#ffe35a', e.t.name, 1.1); break;
    case 'floor': h.say(`Tầng ${e.n}`, '#f7dc92', e.boss || `Quái cấp ${w.mode.lv}`, 1.5); audio.play('gong'); break; case 'step': if (e.i) audio.play('up'); break;
    case 'flag': h.feed.push({ s: `${e.t ? DATA.war.teamB : DATA.war.teamA} chiếm ${e.f.name}`, c: e.t ? '#ff8a76' : '#8fc4ff', t: 0 }); break; case 'win': audio.play('up'); if (!endT) endT = 1.5; break; case 'lose': audio.play('lost'); if (!endT) endT = 1.2; break;
    case 'die': if (e.t.kind === 'boss') { h.say('Đã hạ ' + e.t.name, '#f7dc92', '', 2.2); audio.setMood('field'); } break; case 'phase': h.say(e.a.name + ' nổi giận', '#ff8a6a', '', 1.5); break;
  }
}
function tick() {
  const w = G.world, me = w.mode?.me; if (G.inGame && me) {
    if (consume('pause')) return G.pause(); if (consume('auto')) G.toggleAuto(); if (consume('photo')) G.photoMode(); const man = Math.abs(stick.dx) > .22 || ['left', 'right', 'jump', 'atk', 's1', 's2', 's3', 's4', 'dash', 'mount'].some(k => held[k]); if (man) manualT = 1.2; else manualT -= DT;
    if (G.auto && manualT <= 0) { me.brain = auto; clearPressed(); } else { me.brain = null; me.cmd = command(); me.aim = null; if (!me.cmd.mx) { let bd = 150; for (const t of w.actors) if (t.team !== me.team && !t.dead && !(t.stealth > 0) && Math.abs(t.y - me.y) < 90) { const d = Math.abs(t.x - me.x) - (Math.sign(t.x - me.x) === me.face ? 24 : 0); if (d < bd) { bd = d; me.aim = t.x; } } } } me.speedMul = G.cheat.speed;
  }
  w.step(); if (G.inGame && me) { me.speedMul = G.cheat.speed; }
}
function loop(now) {
  requestAnimationFrame(loop); let dt = Math.min(.1, (now - prev) / 1000 || 0); prev = now; const t0 = performance.now(), w = G.world, s = G.scene; if (!w) return;
  if (G.inGame) { const m = w.mode; if (m.state === 'intro') s.focus = m.t < 2.35 ? m.boss : null; else if (!G.inspect) s.focus = null; } else { G.demoT -= dt; if (!s.focus || s.focus.dead || G.demoT <= 0) { G.demoT = 9; const c = w.actors.filter(a => !a.dead && a.kind === 'hero'); s.focus = c.sort((a, b) => near(w, a) - near(w, b))[0] || null; } if (w.mode.state !== 'fight') G.demo(); }
  s.padR = G.adminOpen && G.inGame ? document.getElementById('admin').offsetWidth / view.k : 0;
  const run = (!G.paused || !G.inGame) && !(G.inGame && G.hold > now), sp = (G.inGame ? G.speed : 1) * (s.slow > 0 ? .35 : 1);
  if (run) { acc += dt * sp; let n = 0; const cap = Math.max(5, Math.ceil(G.speed * 5)); while (acc >= DT && n++ < cap) { acc -= DT; tick(); if (G.paused) break; } if (n > cap) acc = 0; s.events(); s.update(dt * (s.slow > 0 ? .5 : 1)); s.follow(dt); G.hud.update(dt); }
  else if (G.stepOnce > 0) { G.stepOnce--; G.scene.t += DT; tick(); s.events(); s.update(DT); s.follow(DT); }
  if (endT > 0 && G.inGame && run) { endT -= dt; if (endT <= 0) { endT = 0; const r = w.mode.result, B = settle() || {}; input.on = false; release(); G.paused = true; if (w.mode.kind === 'tutorial') G.endTutorial(false); else if (w.mode.kind === 'tower' && r.win) towerUi.between(r, B, w); else scr.result({ ...r, bag: B }, w); } }
  s.draw(run ? Math.min(1, acc / DT) : 1); if (G.inGame && !['result', 'between'].includes(scr.S.name)) G.hud.draw({ photo: G.photo, auto: G.auto, hold: G.hold > now, fps: G.fps && G.meter.fps, ms: G.meter.ms, admin: G.adminOpen || Object.values(G.cheat).some(v => v === true) || G.cheat.speed !== 1 || G.speed !== 1 }); if (G.debug) G.debug(s); scr.animate(dt); audio.tickMusic();
  frames++; msSum += performance.now() - t0; if (now - mT > 500) { G.meter = { fps: Math.round(frames * 1000 / (now - mT)), ms: (msSum / frames).toFixed(1) }; frames = 0; msSum = 0; mT = now; }
}
const near = (w, a) => { let d = 1e9; for (const t of w.actors) if (t.team !== a.team && !t.dead) d = Math.min(d, Math.abs(t.x - a.x)); return d + Math.random() * 60; };
G.admin = async () => { const m = await import('./admin/panel.js'); m.toggle(G); };
addEventListener('keydown', e => { if (e.code === 'F2') { e.preventDefault(); G.admin(); } if (e.code === 'Escape' && G.inGame && scr.S.name === 'pause') { e.preventDefault(); G.resume(); clearPressed(); } });
document.addEventListener('visibilitychange', () => { audio.sleep(document.hidden); if (document.hidden) G.pause(); }); addEventListener('pointerdown', audio.unlock, { passive: true }); addEventListener('keydown', audio.unlock);
onChange(() => { for (const a of G.world?.actors || []) { const T = a.kind === 'boss' ? DATA.bosses : a.kind === 'mob' ? DATA.monsters : null; if (T?.[a.id]) a.name = T[a.id].name; } });

async function boot() {
  const box = document.getElementById('load'), bar = box.querySelector('i'), msg = box.querySelector('p'); try {
    try { const r = await fetch(new URL('./data/overrides.json', import.meta.url)); if (r.ok) loadShipped(await r.json()); } catch (e) { console.warn('Bỏ qua overrides.json:', e.message); } loadLocal(loadOver()); load('main'); if (rollDay(save)) store(); view.lowres = cfg.lowres; resize(); onResize(() => { layoutButtons(); G.scene?.snap(); }); layoutButtons();
    await loadAll(p => { bar.style.width = p * 100 + '%'; }, save.intro ? [[save.sect, look(char())]] : Object.keys(DATA.sects).map(k => [k, { ao: 1, vk: 1 }])); await Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 1500))]); scr.init(G); G.demo(); scr.home(); box.remove(); requestAnimationFrame(t => { prev = mT = t; loop(t); }); document.documentElement.dataset.ready = '1';
  } catch (e) { console.error(e); msg.textContent = 'Không tải được game: ' + e.message + '. Hãy tải lại trang.'; }
}
if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') globalThis.__game = G; // chỉ để kiểm thử tại máy
boot();
