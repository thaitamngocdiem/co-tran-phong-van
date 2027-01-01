// Xưởng dựng hình: khối 3D -> pixel art. Chỉ chạy offline (npm run bake), game chỉ dùng PNG kết quả.
import * as THREE from '/node_modules/three/build/three.module.js';
export { THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const SS = 4; // số mẫu con mỗi pixel

const canvas = document.createElement('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, alpha: true });
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
const read = document.createElement('canvas');
const rctx = read.getContext('2d', { willReadFrequently: true });

const depthMat = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: { near: { value: -400 }, far: { value: 400 } },
  vertexShader: 'varying float vz; void main(){ vec4 p = modelViewMatrix*vec4(position,1.0); vz = -p.z; gl_Position = projectionMatrix*p; }',
  fragmentShader: 'varying float vz; void main(){ float d = clamp(vz/1600.0,0.0,1.0)*65535.0; float h=floor(d/256.0); gl_FragColor = vec4(h/255.0,(d-h*256.0)/255.0,0.0,1.0);}',
});

let nextId = 1;
export class Model {
  constructor() { this.scene = new THREE.Scene(); this.root = new THREE.Group(); this.scene.add(this.root); this.geos = []; this.mats = []; this.group = 1; this.anchors = {}; }
  // g = nhóm viền: hai mảng khác nhóm sẽ có nét viền trong
  add(geo, color, opt = {}) {
    const m = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, vertexColors: !!opt.vc, flatShading: !!opt.flat, emissive: opt.glow || 0x000000, emissiveIntensity: opt.glowI ?? 1 });
    const mesh = new THREE.Mesh(geo, m);
    mesh.userData.g = opt.g ?? this.group;
    this.geos.push(geo); this.mats.push(m); this.root.add(mesh);
    return mesh;
  }
  ball(p, r, color, opt = {}) {
    const g = new THREE.SphereGeometry(1, opt.seg || 18, opt.seg2 || 12);
    const m = this.add(g, color, opt); m.position.copy(p);
    if (typeof r === 'number') m.scale.setScalar(r); else m.scale.set(r[0], r[1], r[2]);
    if (opt.q) m.quaternion.copy(opt.q); if (opt.rot) m.rotation.set(...opt.rot);
    return m;
  }
  limb(a, b, ra, rb, color, opt = {}) {
    const d = b.clone().sub(a), L = Math.max(0.01, d.length());
    const g = new THREE.CylinderGeometry(rb, ra, L, opt.seg || 12, 1, false);
    const m = this.add(g, color, opt);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    if (!opt.noCap) { this.ball(a, ra, color, opt); this.ball(b, rb, color, opt); }
    return m;
  }
  // ống thon theo đường cong
  tube(pts, radii, color, opt = {}) {
    const seg = opt.seg || 10, n = pts.length, pos = [], idx = [], col = [];
    let up = V(0, 0, 1);
    for (let i = 0; i < n; i++) {
      const t = (i < n - 1 ? pts[i + 1].clone().sub(pts[i]) : pts[i].clone().sub(pts[i - 1])).normalize();
      if (i > 0 && i < n - 1) t.add(pts[i].clone().sub(pts[i - 1]).normalize()).normalize();
      let s = up.clone().cross(t); if (s.lengthSq() < 1e-4) s = V(1, 0, 0).cross(t); s.normalize();
      const u = t.clone().cross(s).normalize(); up = u;
      const r = Array.isArray(radii) ? radii[Math.min(i, radii.length - 1)] : radii(i / (n - 1));
      const rr = Array.isArray(r) ? r : [r, r];
      for (let k = 0; k < seg; k++) {
        const a = k / seg * Math.PI * 2, p = pts[i].clone().addScaledVector(s, Math.cos(a) * rr[0]).addScaledVector(u, Math.sin(a) * rr[1]);
        pos.push(p.x, p.y, p.z);
        if (opt.colorAt) { const c = new THREE.Color(opt.colorAt(i / (n - 1), a, p)); col.push(c.r, c.g, c.b); }
      }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) {
      const a = i * seg + k, b = i * seg + (k + 1) % seg; idx.push(a, b, a + seg, b, b + seg, a + seg);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    if (opt.colorAt) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return this.add(g, opt.colorAt ? 0xffffff : color, { ...opt, vc: !!opt.colorAt });
  }
  // dải vải: hai mép
  strip(L, R, color, opt = {}) {
    const pos = [], idx = [], col = [], n = L.length;
    for (let i = 0; i < n; i++) for (const [p, k] of [[L[i], 0], [L[i].clone().add(R[i]).multiplyScalar(0.5).add(opt.bulge || V()), 0.5], [R[i], 1]]) {
      pos.push(p.x, p.y, p.z);
      if (opt.colorAt) { const c = new THREE.Color(opt.colorAt(i / (n - 1), k)); col.push(c.r, c.g, c.b); }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    if (opt.colorAt) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return this.add(g, opt.colorAt ? 0xffffff : color, { ...opt, vc: !!opt.colorAt });
  }
  box(p, s, color, opt = {}) {
    const m = this.add(new THREE.BoxGeometry(s[0], s[1], s[2]), color, { flat: true, ...opt });
    m.position.copy(p); if (opt.rot) m.rotation.set(...opt.rot); if (opt.q) m.quaternion.copy(opt.q);
    return m;
  }
  // tấm phẳng từ đa giác 2D, dày d, đặt theo khung (gốc, trục x, trục y)
  plate(poly, d, color, o, ax, ay, opt = {}) {
    const sh = new THREE.Shape(poly.map(p => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2);
    const m = this.add(g, color, { flat: true, ...opt });
    const az = ax.clone().cross(ay).normalize(), M = new THREE.Matrix4().makeBasis(ax.clone().normalize(), ay.clone().normalize(), az); M.setPosition(o);
    m.applyMatrix4(M); return m;
  }
  lathe(prof, color, p, opt = {}) {
    const m = this.add(new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(q[0], q[1])), opt.seg || 20), color, opt);
    m.position.copy(p); if (opt.scale) m.scale.set(...opt.scale); if (opt.rot) m.rotation.set(...opt.rot); if (opt.q) m.quaternion.copy(opt.q); return m;
  }
  dispose() { this.geos.forEach(g => g.dispose()); this.mats.forEach(m => m.dispose()); }
}

const LIGHTS = {
  char: { key: [-0.35, 0.8, 0.75], keyI: 2.3, sky: 0xd8d2cc, gnd: 0x4a3a34, hemiI: 1.45, rim: 0xffe2b8, rimI: 0.9 },
  dusk: { key: [-0.6, 0.75, 0.5], keyI: 2.4, sky: 0xb4a89c, gnd: 0x33251f, hemiI: 1.0, rim: 0xffd9a0, rimI: 0.45 },
  cave: { key: [0.4, 0.7, 0.6], keyI: 1.9, sky: 0x8a7a70, gnd: 0x2a1c16, hemiI: 0.95, rim: 0xffa050, rimI: 0.9 },
  sun: { key: [-0.5, 0.85, 0.5], keyI: 3.0, sky: 0xe8dcc4, gnd: 0x6a5238, hemiI: 1.15, rim: 0xffe0a8, rimI: 0.4 },
};

// kết xuất một khung: w×h pixel, gốc toạ độ (chân) tại (ox, oy)
/** HDZ = 1,5: chụp cùng khung nhưng nhiều điểm ảnh hơn, cho máy vẽ WebGL */
export const hd = c => { const z = globalThis.HDZ || 1; return z === 1 ? c : { ...c, w: Math.round(c.w * z), h: Math.round(c.h * z), ox: Math.round(c.ox * z), oy: Math.round(c.oy * z), zoom: (c.zoom || 1) * z }; };
export function snap(model, { w, h, ox, oy, light = 'char', outline = 0x120a08, inner = 0.34, depthEdge = 1.4, pitch = 0, yaw = 0, steps = 0, noOutline = false, zoom = 1 }) {
  const W = w * SS, H = h * SS;
  renderer.setSize(W, H, false);
  const cam = new THREE.OrthographicCamera(-ox / zoom, (w - ox) / zoom, oy / zoom, (oy - h) / zoom, 1, 1600);
  const dir = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  cam.position.copy(dir.clone().multiplyScalar(800)); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  const L = LIGHTS[light], sc = model.scene;
  const ks = [new THREE.HemisphereLight(L.sky, L.gnd, L.hemiI), new THREE.DirectionalLight(0xffffff, L.keyI), new THREE.DirectionalLight(L.rim, L.rimI)];
  ks[1].position.set(...L.key); ks[2].position.set(0.9, 0.35, -0.5); ks.forEach(k => sc.add(k));
  const meshes = []; model.root.traverse(o => { if (o.isMesh) meshes.push(o); });
  const grab = () => { read.width = W; read.height = H; rctx.clearRect(0, 0, W, H); rctx.drawImage(canvas, 0, 0); return rctx.getImageData(0, 0, W, H).data; };
  renderer.setClearColor(0, 0);
  renderer.render(sc, cam); const col = grab();
  // lượt mã nhóm
  const old = meshes.map(m => m.material), idm = [];
  meshes.forEach(m => { const g = m.userData.g; const c = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); c.color.setRGB(((g * 53) % 251 + 4) / 255, ((g * 97) % 241 + 7) / 255, (g * 4 % 256) / 255, THREE.SRGBColorSpace); c.toneMapped = false; m.material = c; idm.push(c); });
  renderer.render(sc, cam); const ids = grab();
  meshes.forEach(m => m.material = depthMat);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.render(sc, cam); const dep = grab(); renderer.outputColorSpace = THREE.SRGBColorSpace;
  meshes.forEach((m, i) => m.material = old[i]); idm.forEach(m => m.dispose()); ks.forEach(k => { sc.remove(k); k.dispose?.(); });
  const n = w * h, C = new Float32Array(n * 3), A = new Uint8Array(n), G = new Uint8Array(n), Z = new Float32Array(n);
  const cnt = new Map();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    cnt.clear(); let cov = 0;
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const q = ((y * SS + j) * W + x * SS + i) * 4; if (col[q + 3] > 127) { cov++; const g = Math.round(ids[q + 2] / 4); cnt.set(g, (cnt.get(g) || 0) + 1); } }
    const p = y * w + x; if (cov < SS * SS * 0.45) continue;
    let bg = 0, bc = -1; for (const [g, c] of cnt) if (c > bc) { bc = c; bg = g; }
    let r = 0, gg = 0, b = 0, z = 0;
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const q = ((y * SS + j) * W + x * SS + i) * 4; if (col[q + 3] > 127 && Math.round(ids[q + 2] / 4) === bg) { r += col[q]; gg += col[q + 1]; b += col[q + 2]; z += dep[q] * 256 + dep[q + 1]; } }
    A[p] = 1; G[p] = bg; C[p * 3] = r / bc; C[p * 3 + 1] = gg / bc; C[p * 3 + 2] = b / bc; Z[p] = z / bc / 65535 * 1600;
  }
  return { w, h, ox, oy, C, A, G, Z, finish(img) { return finish(this, img, { outline, inner, depthEdge, steps, noOutline }); }, cam };
}

function finish(f, _img, o) {
  const { w, h, C, A, G, Z } = f, out = new ImageData(w, h), D = out.data;
  const or = o.outline >> 16 & 255, og = o.outline >> 8 & 255, ob = o.outline & 255;
  const N = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = y * w + x, q = p * 4;
    if (!A[p]) {
      if (o.noOutline) continue;
      for (const [dx, dy] of N) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h && A[Y * w + X]) { D[q] = or; D[q + 1] = og; D[q + 2] = ob; D[q + 3] = 255; break; } }
      continue;
    }
    let k = 1;
    for (const [dx, dy] of N) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const r = Y * w + X; if (A[r] && G[r] !== G[p] && Z[p] - Z[r] > o.depthEdge) { k = o.inner; break; } }
    let r = C[p * 3], g = C[p * 3 + 1], b = C[p * 3 + 2];
    if (o.steps) { const l = Math.max(1, .3 * r + .59 * g + .11 * b), s = 255 / o.steps, bay = ((x & 1) * 2 + ((x ^ y) & 1)) / 4 - .37, l2 = Math.max(4, Math.round(l / s + bay * .55) * s); const m = l2 / l; r *= m; g *= m; b *= m; }
    D[q] = Math.min(255, r * k); D[q + 1] = Math.min(255, g * k); D[q + 2] = Math.min(255, b * k); D[q + 3] = 255;
  }
  return out;
}
export function plot(img, x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= img.width || y >= img.height) return; const q = (y * img.width + x) * 4; img.data[q] = c >> 16 & 255; img.data[q + 1] = c >> 8 & 255; img.data[q + 2] = c & 255; img.data[q + 3] = 255; }

// xếp các khung (cắt sát) vào một atlas
export function pack(frames, maxW = 1024) {
  const items = frames.map((f, i) => {
    const { width: w, height: h, data: d } = f.img; let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 0; }
    return { i, f, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  });
  const order = [...items].sort((a, b) => b.h - a.h); let x = 0, y = 0, row = 0;
  for (const it of order) { if (x + it.w + 1 > maxW) { x = 0; y += row + 1; row = 0; } it.px = x; it.py = y; x += it.w + 1; row = Math.max(row, it.h); }
  const c = document.createElement('canvas'); c.width = maxW; c.height = y + row + 1; const g = c.getContext('2d'), meta = {};
  for (const it of items) {
    const t = document.createElement('canvas'); t.width = it.f.img.width; t.height = it.f.img.height; t.getContext('2d').putImageData(it.f.img, 0, 0);
    g.drawImage(t, it.x0, it.y0, it.w, it.h, it.px, it.py, it.w, it.h);
    (meta[it.f.anim] ||= [])[it.f.n] = [it.px, it.py, it.w, it.h, it.f.ox - it.x0, it.f.oy - it.y0];
  }
  return { png: c.toDataURL('image/png'), meta, canvas: c };
}
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => t * t * (3 - 2 * t);
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function makeNoise(seed) {
  const r = rng(seed), P = new Float32Array(65536); for (let i = 0; i < 65536; i++) P[i] = r();
  const at = (x, y) => P[((y & 255) << 8) | (x & 255)];
  const n2 = (x, y, wx = 256, wy = 256) => { const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi), m = (v, w) => ((v % w) + w) % w; const a = at(m(xi, wx), m(yi, wy)), b = at(m(xi + 1, wx), m(yi, wy)), c = at(m(xi, wx), m(yi + 1, wy)), d = at(m(xi + 1, wx), m(yi + 1, wy)); return lerp(lerp(a, b, fx), lerp(c, d, fx), fy); };
  const fbm = (x, y, o = 4, wx = 256, wy = 256) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * n2(x, y, wx, wy); t += a; a *= .5; x *= 2; y *= 2; wx *= 2; wy *= 2; } return s / t; };
  return { n2, fbm, rand: r };
}
