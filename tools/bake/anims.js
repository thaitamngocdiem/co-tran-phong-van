import { lerp, smooth } from './core.js';
import { REST } from './humanoid.js';
const PI2 = Math.PI * 2, mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], t)) : typeof a === 'number' ? lerp(a, b, t) : (t < .5 ? a : b);
// khung chính -> hàm theo pha 0..1
const keys = (base, ks) => {
  let cur = { ...REST, ...base }; const full = ks.map(([t, p]) => { cur = { ...cur, ...p }; return [t, cur]; });
  return p => { let i = 0; while (i < full.length - 2 && p > full[i + 1][0]) i++; const [t0, a] = full[i], [t1, b] = full[Math.min(i + 1, full.length - 1)], u = t1 > t0 ? smooth(Math.max(0, Math.min(1, (p - t0) / (t1 - t0)))) : 1, o = {}; for (const k in b) o[k] = a[k] == null || b[k] == null ? (u < .5 ? a[k] : b[k]) : mix(a[k], b[k], u); return o; };
};
const loop = (n, fn, x = {}) => ({ n, loop: true, fn, ...x }), once = (n, fn, x = {}) => ({ n, loop: false, fn, ...x });

function common(G) { // G: thế cầm vũ khí theo từng loại
  const run = p => { const a = p * PI2, s = Math.sin(a), c = Math.cos(a); return { ...REST, ...G.run(p), hy: 19 + Math.abs(s) * 2.4, hx: 1, lean: 17, yaw: 50 + c * 9, head: 34, fn: [c * 11.5 - 1, Math.max(0, -s) * 9, 0], ff: [-c * 11.5 - 1, Math.max(0, s) * 9, 0], wind: [-1100, 120] }; };
  return {
    idle: loop(6, p => { const b = Math.sin(p * PI2); return { ...REST, ...G.idle(b), hy: 19.6 + b * .5, nod: b * 1.2, fn: [-5.5, 0, 0], ff: [5, 0, 0], wind: [-90 + b * 60, 0] }; }),
    run: loop(8, run),
    dash: loop(2, p => ({ ...REST, ...G.dash(p), hx: 3, hy: 15.5, lean: 40, yaw: 58, head: 44, nod: -14, fn: [-15, 3 + p * 2, 0], ff: [11, 1, 0], face: 'fierce', wind: [-2600, 260] })),
    jump: once(2, p => ({ ...REST, ...G.air(p), hy: 21, lean: 8, fn: [-6, 5 - p * 2, 0], ff: [5, 9, 0], wind: [-300, -900] })),
    fall: loop(2, p => ({ ...REST, ...G.air(p), hy: 21, lean: -2, fn: [-7, 3, 0], ff: [6, 5 + p, 0], wind: [-200, 1500] })),
    flip: loop(6, p => ({ ...REST, ...G.air(p), hy: 21, lean: 8, fn: [-3, 9, 0], ff: [5, 11, 0], roll: -p * 360, wind: [-400, 0] })),
    hurt: once(2, p => ({ ...REST, ...G.hurt(p), hx: -3 - p, hy: 18.5, lean: -16 - p * 4, nod: -6, fn: [-9, 0, 0], ff: [6, 1, 0], face: 'hurt', wind: [700, 200] })),
    down: once(1, () => ({ ...REST, ...G.hurt(1), hy: 19, lean: 0, fn: [-5, 1, 0], ff: [4, 0, 0], roll: 84, dy: -9, face: 'hurt', wind: [0, 0] })),
  };
}

export const ANIMS = {
  pole() {
    const G = {
      idle: b => ({ w: [-14, 27 + b * .4, 8], wa: 95, ga: 0, hf: [10, 19 + b * .5, 1] }),
      run: p => ({ w: [2, 21 + Math.sin(p * PI2 * 2), 7], wa: 13, ga: -9, gb: 9 }),
      dash: () => ({ w: [2, 17, 8], wa: 5, ga: -9, gb: 9 }),
      air: () => ({ w: [2, 26, 8], wa: 38, ga: -8, gb: 8 }),
      hurt: () => ({ w: [-9, 22, 8], wa: 118, ga: 0, hf: [8, 28, 3] }),
    };
    const B = { yaw: 50, head: 36, ga: -8, gb: 9, w: [0, 24, 8], wa: 20, face: 'fierce' };
    return { ...common(G),
      a1: once(5, keys(B, [[0, { w: [-6, 32, 8], wa: 140, lean: -8, fn: [-7, 0, 0], ff: [4, 0, 0], yaw: 30 }], [.35, { w: [2, 27, 9], wa: 20, lean: 16, fn: [-11, 0, 0], ff: [9, 0, 0], hy: 17, yaw: 66 }], [.6, { w: [5, 19, 9], wa: -30, lean: 22, hy: 16 }], [1, { w: [3, 19, 9], wa: -22, lean: 15 }]])),
      a2: once(5, keys(B, [[0, { w: [-13, 21, 9], wa: 2, lean: -4, hx: -3, fn: [-8, 0, 0], ff: [4, 0, 0] }], [.35, { w: [10, 22, 9], wa: 3, lean: 22, hx: 5, hy: 16, fn: [-14, 0, 0], ff: [13, 0, 0], yaw: 72 }], [.7, { w: [13, 22, 9], wa: 4 }], [1, { w: [6, 22, 9], lean: 14 }]])),
      a3: once(6, keys(B, [[0, { w: [-4, 40, 7], wa: 115, lean: -14, hy: 22, fn: [-5, 5, 0], ff: [6, 7, 0] }], [.3, { w: [-3, 44, 7], wa: 128, hy: 24, lean: -18, fn: [-5, 9, 0], ff: [6, 10, 0] }], [.5, { w: [8, 17, 9], wa: -26, lean: 34, hy: 14.5, hx: 3, fn: [-13, 0, 0], ff: [13, 0, 0], yaw: 66 }], [1, { wa: -24, lean: 30 }]])),
      s1: once(8, keys({ ...B, hy: 17, fn: [-10, 0, 0], ff: [10, 0, 0], w: [2, 24, 6], ga: -12, gb: 2 }, [[0, { spin: -70, wa: 6, wy: 110, lean: -6 }], [.2, { spin: -40, wy: 70 }], [.8, { spin: 320, wy: -290, lean: 8, wa: -4 }], [1, { spin: 360, wy: -345, lean: 14 }]]), { wind: [-800, 200] }),
      s2: loop(3, p => ({ ...REST, w: [12, 18 + Math.sin(p * PI2) * .5, 9], wa: 3, ga: -12, gb: 6, hx: 4, hy: 15, lean: 44, nod: -16, yaw: 64, head: 46, fn: [-17, 4, 0], ff: [10, 2, 0], face: 'fierce', wind: [-3000, 300] })),
      s3: once(6, keys({ ...B, gb: null }, [[0, { w: [-14, 24, 8], wa: 95, ga: 0, hf: [9, 24, 6], hy: 18.5, yaw: 38, head: 24 }], [.4, { hf: [6, 42, 8], hy: 20.5, lean: -4, nod: -6 }], [1, { hf: [8, 40, 8], hy: 20, w: [-14, 27, 8] }]])),
      s4a: loop(8, p => ({ ...REST, w: [0, 26, 0], wa: 4, wy: -p * 360, ga: -10, gb: 8, spin: p * 360, hy: 22, lean: 0, fn: [-4, 8, 0], ff: [4, 6, 0], face: 'fierce', wind: [0, 500] })),
      s4b: once(5, keys(B, [[0, { w: [-3, 46, 7], wa: 122, hy: 26, lean: -16, fn: [-5, 11, 0], ff: [6, 13, 0] }], [.35, { w: [9, 15, 9], wa: -32, lean: 40, hy: 13, hx: 3, fn: [-14, 0, 0], ff: [14, 0, 0], yaw: 68 }], [1, { lean: 36, wa: -30 }]])),
      ride: { w: [4, 34, 9], wa: 12, ga: -8, gb: 7 },
    };
  },
  blade() {
    const G = {
      idle: b => ({ w: [-10, 17.5 + b * .4, 8], wa: -38, ga: 0, hf: [10, 20 + b * .5, 1] }),
      run: p => ({ w: [-13, 20 + Math.sin(p * PI2 * 2), 8], wa: 172, ga: 0, hf: [11 + Math.sin(p * PI2) * 4, 24, 2] }),
      dash: () => ({ w: [12, 18, 8], wa: 2, ga: 0, hf: [-12, 24, -2] }),
      air: () => ({ w: [-8, 32, 8], wa: 125, ga: 0, hf: [12, 27, 1] }),
      hurt: () => ({ w: [-11, 24, 8], wa: 150, ga: 0, hf: [8, 28, 3] }),
    };
    const B = { yaw: 54, head: 38, ga: 0, gb: null, hf: [-9, 27, -2], w: [0, 24, 8], wa: 20, face: 'fierce' };
    return { ...common(G),
      a1: once(5, keys(B, [[0, { w: [-9, 33, 8], wa: 135, lean: -8, fn: [-7, 0, 0], ff: [5, 0, 0], yaw: 30, hf: [10, 24, 2] }], [.35, { w: [12, 25, 9], wa: 10, lean: 16, fn: [-11, 0, 0], ff: [10, 0, 0], hy: 17, yaw: 72, hf: [-11, 26, -2] }], [.6, { w: [9, 15, 9], wa: -42, lean: 20 }], [1, { w: [8, 16, 9], wa: -36, lean: 14 }]])),
      a2: once(5, keys(B, [[0, { w: [-9, 16, 9], wa: -150, lean: 4, hx: -2, yaw: 40, fn: [-7, 0, 0], ff: [4, 0, 0] }], [.35, { w: [14, 24, 9], wa: 12, lean: 14, hx: 4, hy: 17, fn: [-13, 0, 0], ff: [11, 0, 0], yaw: 74 }], [.65, { w: [9, 36, 9], wa: 70, lean: 4 }], [1, { w: [7, 35, 9], wa: 78 }]])),
      a3: once(6, keys(B, [[0, { w: [-12, 24, 9], wa: 4, lean: -6, hx: -4, hf: [12, 26, 2], fn: [-7, 0, 0], ff: [3, 2, 0] }], [.4, { w: [19, 23, 9], wa: 2, lean: 28, hx: 6, hy: 15, hf: [-13, 30, -3], fn: [-17, 0, 0], ff: [14, 0, 0], yaw: 78 }], [1, { w: [18, 23, 9], lean: 24 }]])),
      s1: once(6, keys(B, [[0, { w: [-11, 30, 9], wa: 120, lean: -10, hf: [11, 28, 2], yaw: 30 }], [.35, { w: [-8, 37, 9], wa: 112 }], [.55, { w: [15, 25, 9], wa: 4, lean: 18, hy: 16, fn: [-13, 0, 0], ff: [12, 0, 0], yaw: 76, hf: [-12, 27, -3] }], [1, { lean: 14 }]])),
      s2: loop(3, p => ({ ...REST, w: [15, 20, 9], wa: -4, ga: 0, hf: [-14, 27, -3], hx: 4, hy: 15.5, lean: 38, nod: -14, yaw: 66, head: 46, fn: [-17, 5, 0], ff: [9, 2, 0], face: 'fierce', wind: [-2800, 300] })),
      s3: once(6, keys({ ...B, face: 'calm' }, [[0, { w: [-9, 22, 8], wa: 90, hf: [8, 24, 7], hy: 19, yaw: 24, head: 14 }], [.4, { w: [-3, 31, 11], wa: 90, hf: [3, 30, 11], hy: 20.5 }], [1, { w: [-3, 32, 11], hf: [3, 31, 11] }]])),
      s4a: once(6, keys(B, [[0, { w: [-9, 25, 8], wa: 100, hf: [9, 24, 4], hy: 19 }], [.5, { w: [-7, 46, 8], wa: 90, hf: [9, 43, 4], hy: 23, lean: -4, nod: -10, fn: [-4, 6, 0], ff: [4, 8, 0] }], [1, { w: [-7, 47, 8], hy: 24 }]])),
      s4b: once(4, keys(B, [[0, { w: [-7, 46, 8], wa: 90, hy: 23, fn: [-4, 6, 0], ff: [4, 8, 0] }], [.5, { w: [13, 25, 9], wa: -18, lean: 22, hy: 16, fn: [-12, 0, 0], ff: [11, 0, 0], yaw: 74 }], [1, {}]])),
      ride: { w: [-6, 33, 10], wa: 140, ga: 0, hf: [12, 30, 2] },
    };
  },
  thrower() {
    const A = ANIMS.blade(), B = { yaw: 54, head: 38, ga: 0, gb: null, hf: [-9, 27, -2], w: [0, 24, 8], wa: 20, face: 'fierce' };
    A.idle = loop(6, p => { const b = Math.sin(p * PI2); return { ...REST, w: [-9, 21 + b * .4, 9], wa: 150, hf: [10, 24 + b * .5, 4], hy: 18.4 + b * .5, lean: 7, yaw: 46, fn: [-8, 0, 0], ff: [7, 0, 0], wind: [-120 + b * 60, 0] }; });
    A.run = loop(8, p => { const a = p * PI2, s = Math.sin(a), c = Math.cos(a); return { ...REST, w: [-13, 25, 7], wa: 165, hf: [-10, 26, -3], hy: 17.6 + Math.abs(s) * 2, hx: 2, lean: 27, yaw: 54, head: 40, nod: -8, fn: [c * 12 - 1, Math.max(0, -s) * 9, 0], ff: [-c * 12 - 1, Math.max(0, s) * 9, 0], wind: [-1300, 150] }; });
    A.a1 = once(5, keys(B, [[0, { w: [-10, 31, 9], wa: 160, lean: -8, yaw: 26, hf: [11, 26, 3], fn: [-7, 0, 0], ff: [5, 0, 0] }], [.35, { w: [15, 29, 9], wa: 0, lean: 14, yaw: 74, hf: [-10, 25, -2], fn: [-10, 0, 0], ff: [9, 0, 0], hy: 17.6 }], [1, { w: [14, 27, 9], lean: 10 }]]));
    A.a2 = once(5, keys(B, [[0, { w: [-8, 20, 9], wa: 170, hf: [-9, 32, -3], lean: -6, yaw: 60, fn: [-7, 0, 0], ff: [4, 0, 0] }], [.35, { hf: [18, 29, -2], w: [-11, 23, 9], lean: 16, yaw: 36, fn: [-9, 0, 0], ff: [10, 0, 0] }], [1, { hf: [16, 28, -2], lean: 12 }]]));
    A.a3 = once(6, keys(B, [[0, { spin: 0, w: [-11, 27, 8], wa: 170, hf: [12, 27, 2], hy: 18 }], [.45, { spin: 320, w: [0, 30, 10], hf: [2, 30, -8], hy: 21, fn: [-4, 5, 0], ff: [4, 5, 0] }], [.6, { spin: 360, w: [16, 31, 9], wa: 4, hf: [15, 27, -3], lean: 16, hy: 17, fn: [-11, 0, 0], ff: [10, 0, 0] }], [1, {}]]));
    A.s1 = once(6, keys(B, [[0, { w: [-10, 24, 9], wa: 160, hf: [-8, 26, -3], lean: 12, hy: 16, fn: [-8, 0, 0], ff: [7, 0, 0], yaw: 40 }], [.4, { w: [11, 38, 9], wa: 30, hf: [15, 27, -2], lean: -4, hy: 21, yaw: 62 }], [1, { w: [13, 36, 9], hf: [16, 26, -2] }]]));
    A.s2 = once(4, keys(B, [[0, { w: [-9, 30, 9], wa: 140, lean: -4 }], [.5, { w: [11, 11, 9], wa: -40, lean: 36, hy: 13.5, fn: [-11, 0, 0], ff: [10, 0, 0] }], [1, {}]]));
    A.s4a = loop(6, p => ({ ...REST, w: [Math.cos(p * PI2) * 13, 32, Math.sin(p * PI2) * 9 + 3], wa: 20, hf: [-Math.cos(p * PI2) * 13, 31, -Math.sin(p * PI2) * 9], spin: -p * 360, hy: 23, fn: [-4, 8, 0], ff: [4, 6, 0], face: 'fierce', wind: [0, 700] }));
    A.ride = { w: [-6, 32, 10], wa: 150, ga: 0, hf: [12, 31, 2] };
    return A;
  },
};
// quái: rút gọn bộ động tác
export function mobSet(kind) {
  const A = kind === 'pole' ? ANIMS.pole() : ANIMS.blade();
  const o = { idle: { ...A.idle, n: 4 }, run: { ...A.run, n: 6 }, wind: once(1, p => A.a1.fn(0)), a1: { ...A.a1, n: 4 }, a2: { ...A.a3, n: 5 }, hurt: { ...A.hurt, n: 1 }, down: A.down };
  if (kind === 'bow') {
    const B = { ...REST, yaw: 74, head: 48, ga: 0, face: 'calm' };
    const aim = d => ({ ...B, w: [15, 27, 4], hn: [15 - d, 27, 6], wa: 2, hf: [15, 27, 4], draw: d, fn: [-8, 0, 0], ff: [8, 0, 0], hy: 18.6 });
    o.idle = loop(4, p => { const b = Math.sin(p * PI2); return { ...REST, w: [-10, 19 + b * .4, 8], wa: 40, ga: 0, hf: [9, 19, 2], hy: 19.4 + b * .5, draw: 5, wind: [-60, 0] }; });
    o.run = { ...A.run, n: 6, fn: p => ({ ...A.run.fn(p), w: [-10, 20, 8], wa: 30, draw: 5 }) };
    o.wind = once(3, p => ({ ...aim(5 + p * 11), bow: 1 })); o.a1 = once(2, p => ({ ...aim(5), bow: 1 })); o.a2 = o.a1;
  }
  return o;
}
