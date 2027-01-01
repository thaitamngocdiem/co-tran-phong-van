// Cân bằng: bot đấu bot. node tests/balance.mjs [số trận mỗi cặp] [độ khó]
import { duel } from '../src/modes/modes.js'; import { DATA } from '../src/data/registry.js';
export function pair(a, b, N, level, seed0 = 1) { let win = 0, T = 0; for (let s = 0; s < N; s++) { const sw = s % 2, w = duel({ mapId: ['town', 'cave', 'oasis'][s % 3], best: 1, level, seed: s * 7919 + seed0, teamA: [{ sect: sw ? b : a }], teamB: [{ sect: sw ? a : b }] }); let n = 0; while (!w.mode.result && n < 60 * 100) { w.step(); w.events.length = 0; n++; } if (w.mode.result?.win !== !!sw) win++; T += n / 60; } return { rate: win / N, time: T / N }; }
// mỗi cặp một tiến trình con để chạy song song
if (process.argv[1].endsWith('balance.mjs')) {
  const N = +process.argv[2] || 200, L = process.argv[3] || 'caothu', S = Object.keys(DATA.sects), P = S.flatMap((a, i) => S.slice(i + 1).map(b => [a, b])), only = process.argv[4];
  if (only?.includes(':')) { const [a, b] = only.split(':'), r = pair(a, b, N, L); console.log(`${a} - ${b}: ${(r.rate * 100).toFixed(0)}% / ${(100 - r.rate * 100).toFixed(0)}%, trung bình ${r.time.toFixed(0)}s`); }
  else { const { execFile } = await import('node:child_process'), Q = P.filter(p => !only || p.includes(only)), run = async () => { while (Q.length) { const p = Q.shift(); await new Promise(ok => execFile(process.execPath, [process.argv[1], N, L, p.join(':')], (e, out, err) => { process.stdout.write(out || String(err)); ok(); })); } }; await Promise.all([run(), run(), run(), run()]); }
}
