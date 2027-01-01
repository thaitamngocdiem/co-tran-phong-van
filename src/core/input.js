// Bàn phím + cảm ứng -> lệnh. Nút cảm ứng vẽ trên canvas, toạ độ theo khung game nên xoay máy vẫn đúng.
import { view, toView } from './viewport.js';
import { cfg } from './save.js';
const MAP = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyS: 'down', ArrowDown: 'down', Space: 'jump', KeyW: 'jump', ArrowUp: 'jump', KeyJ: 'atk', KeyU: 's1', KeyI: 's2', KeyO: 's3', KeyP: 's4', KeyL: 'dash', KeyK: 'dash', ShiftLeft: 'dash', KeyH: 'mount', KeyT: 'auto', KeyV: 'photo', KeyM: 'bang', KeyN: 'noi', Escape: 'pause' };
export const held = {}, stick = { id: null, x0: 0, y0: 0, x: 0, y: 0, dx: 0, dy: 0 }; export const SYS = ['pause', 'auto', 'photo', 'bang', 'noi']; const pressed = new Set(), ptr = new Map(); export let buttons = []; export const ui = { on: false, tap: null, last: 'touch', mode: '' };
/** nút không dùng ở chế độ đang chơi: trong trấn không có chiêu, nút mở bảng chỉ có ở trấn và bãi */
export const an = k => k === 'bang' ? !['tran', 'farm', 'congthanh'].includes(ui.mode) : k === 'noi' ? !['tran', 'farm'].includes(ui.mode) : ui.mode === 'tran' && (k === 'auto' || (k[0] === 's' && k.length === 2));
addEventListener('keydown', e => { if (e.target.closest?.('input,textarea,select')) return; const k = MAP[e.code]; if (!k || !ui.on) return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); ui.last = 'key'; if (!e.repeat) { pressed.add(k); held[k] = true; } });
addEventListener('keyup', e => { const k = MAP[e.code]; if (k) held[k] = false; }); addEventListener('blur', release);
export function release() { for (const k in held) held[k] = false; pressed.clear(); ptr.clear(); stick.id = null; stick.dx = stick.dy = 0; }
// bố trí nút theo góc phải dưới, đơn vị CSS px
export function layoutButtons() {
  const W = view.VW * view.k, H = 360 * view.k, u = Math.min(1.25, Math.max(.8, H / 400)) * (cfg.size || 1), R = W - 14 - view.safe.r, B = H - 10 - Math.max(view.safe.b * .5, 0), b = [], at = (k, x, y, r, s) => b.push({ k, x: R - x * u, y: B - y * u, r: r * u, s });
  at('atk', 56, 56, 43); at('s1', 140, 34, 27); at('s2', 142, 98, 27); at('s3', 98, 148, 27); at('s4', 34, 160, 31); at('jump', 208, 40, 25); at('dash', 210, 100, 25); at('mount', 168, 158, 19);
  b.push({ k: 'pause', x: W - 26 - view.safe.r, y: 26, r: 17 }, { k: 'auto', x: W - 70 - view.safe.r, y: 26, r: 17 }, { k: 'photo', x: W - 114 - view.safe.r, y: 26, r: 17 }, { k: 'bang', x: W - 158 - view.safe.r, y: 26, r: 17 }, { k: 'noi', x: W - 202 - view.safe.r, y: 26, r: 17 }); buttons = b; return b;
}
const hitBtn = p => { let best = null, bd = 1e9; for (const b of buttons) { if (an(b.k) || !view.touch && !SYS.includes(b.k)) continue; const d = Math.hypot(p.x - b.x, p.y - b.y) - b.r; if (d < 10 && d < bd) { bd = d; best = b; } } return best; };
const el = document.getElementById('over'); let bam = null; // cú chạm đang giữ trong trấn
el.addEventListener('pointerdown', e => {
  e.preventDefault(); if (!ui.on) return; const p = toView(e.clientX, e.clientY); if (ui.tap?.(p)) return; const b = hitBtn(p); try { el.setPointerCapture(e.pointerId); } catch { /* con trỏ đã nhả */ }
  if (b) { ptr.set(e.pointerId, b.k); pressed.add(b.k); held[b.k] = true; ui.last = 'touch'; return; }
  if (ui.mode === 'tran') bam = { id: e.pointerId, t: performance.now(), x: p.x, y: p.y };
  if (!view.touch) { if (e.button === 0 && ui.mode !== 'tran') { ptr.set(e.pointerId, 'atk'); pressed.add('atk'); held.atk = true; } return; }
  if (p.x < view.VW * view.k * .48 && stick.id == null) { Object.assign(stick, { id: e.pointerId, x0: p.x, y0: p.y, x: p.x, y: p.y, dx: 0, dy: 0 }); }
});
el.addEventListener('pointermove', e => { if (e.pointerId === stick.id) { const p = toView(e.clientX, e.clientY), R = 46; let dx = p.x - stick.x0, dy = p.y - stick.y0; const L = Math.hypot(dx, dy); if (L > R) { stick.x0 += dx * (1 - R / L); stick.y0 += dy * (1 - R / L); dx *= R / L; dy *= R / L; } stick.x = p.x; stick.y = p.y; const oy = stick.dy; stick.dx = dx / R; stick.dy = dy / R; if (stick.dy > .75 && oy <= .75) pressed.add('down'); } else if (ptr.has(e.pointerId)) { const b = hitBtn(toView(e.clientX, e.clientY)), k = ptr.get(e.pointerId); if (b && b.k !== k && view.touch && !SYS.includes(b.k)) { held[k] = false; ptr.set(e.pointerId, b.k); pressed.add(b.k); held[b.k] = true; } } });
const up = e => { if (bam?.id === e.pointerId) { const p = toView(e.clientX, e.clientY), q = bam; bam = null; if (e.type === 'pointerup' && performance.now() - q.t < 320 && Math.hypot(p.x - q.x, p.y - q.y) < 12) ui.cham?.(p); } if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; } const k = ptr.get(e.pointerId); if (k) { held[k] = false; ptr.delete(e.pointerId); } };
el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', e => e.preventDefault());
for (const t of ['touchstart', 'touchmove', 'gesturestart']) el.addEventListener(t, e => e.preventDefault(), { passive: false });
export const consume = k => pressed.delete(k);
// lệnh cho một nhịp mô phỏng
export function command() {
  let mx = (held.right ? 1 : 0) - (held.left ? 1 : 0); if (Math.abs(stick.dx) > .22) mx = Math.sign(stick.dx) * Math.min(1, (Math.abs(stick.dx) - .1) * 1.5); const down = held.down || stick.dy > .6;
  const c = { mx, jumpHeld: !!held.jump, atkHeld: !!held.atk }; for (const k of ['atk', 's1', 's2', 's3', 's4', 'dash', 'mount']) if (pressed.delete(k)) c[k] = true; if (pressed.delete('jump')) { if (down) c.drop = true; else c.jump = true; } if (pressed.delete('down')) c.drop = true; return c;
}
export const clearPressed = () => pressed.clear();
