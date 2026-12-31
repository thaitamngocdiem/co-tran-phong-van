import { V, THREE } from './core.js';
const S1 = [-1, 1];

// mũ miện, búi tóc, trâm... vẽ trong hệ toạ độ đầu
const HEAD = {
  thienvuong(m, k) { // miện bạc sừng nhọn + tua đỏ
    const { h, C } = k; m.group = 6; m.ball(h(0, 15, -4), [4.6, 4.2, 4.4], C.hair);
    m.group = 7; m.limb(h(-6, 13.6, 2.5), h(6, 13.6, 2.5), 1.9, 1.9, 0x9aa3b2);
    for (const s of S1) { m.tube([h(s * 4, 14, 2.5), h(s * 9, 17, 1), h(s * 10.6, 22.5, -1)], t => 2 * (1 - t * .85), 0xd5dbe6); m.tube([h(s * 1.6, 15, 3), h(s * 3.6, 19, 2.5), h(s * 2, 23.5, 1)], t => 1.7 * (1 - t * .85), 0xd5dbe6); m.tube([h(s * 6, 14, -2), h(s * 13, 12, -7), h(s * 15, 4, -12)], t => 1.6 * (1 - t * .8), 0xb3323a); }
    m.ball(h(0, 14.6, 4.2), 2.1, 0xd23a3a, { glow: 0x500808 });
  },
  duongmon(m, k) { // băng trán + đuôi tóc buộc cao
    const { h, C, hq } = k; m.group = 6; m.lathe([[14, -1.5], [14.5, 0], [14, 1.5]], 0x3f8f74, h(0, 6.6, -2), { q: hq, seg: 24, scale: [1, 1, .95] });
    m.group = 7; m.ball(h(0, 7.4, 12), [3, 2.4, 1.4], 0xd9c27a, { q: hq }); m.group = 6; m.ball(h(0, 15, -6), [4.4, 4, 4.4], C.hair); m.group = 7; m.limb(h(-4.4, 14.4, -6), h(4.4, 14.4, -6), 1.8, 1.8, 0xd9c27a);
  },
  ngami(m, k) { // hai búi thấp, trâm hoa
    const { h, C } = k; m.group = 6; m.ball(h(0, 13.4, -4), [5.6, 5, 5], C.hair); m.group = 9; m.ball(h(-1, 17, -5), [3.6, 3.2, 3.4], C.hair);
    m.group = 7; m.limb(h(-9, 12.5, 0), h(7, 15.5, -5), .8, .8, 0xf5dc8a); m.ball(h(-8.4, 11.6, 4), 2.1, 0xf2a0bb); m.ball(h(-6.4, 13.4, 5), 1.5, 0xfbd0de); m.ball(h(-10, 9.6, 4), 1.4, 0xfbd0de);
    m.limb(h(-9.2, 9, 4.6), h(-9.8, 3, 5), .55, .55, 0xf5dc8a);
  },
  thophi(m, k) { const { h, C, hq } = k; m.group = 6; m.ball(h(0, 3.8, -1.2), [12.9, 10.6, 12.4], 0x8f3a2c, { q: hq }); m.group = 7; m.limb(h(-11, 4, -5), h(-17, -1, -8), 2.4, 1, 0x8f3a2c); m.limb(h(-11, 3, -5), h(-15, -5, -8), 2, .8, 0x74301f); },
  camve(m, k) { const { h, hq } = k; m.group = 6; m.ball(h(0, 3.2, -1), [12.8, 11.2, 12.4], 0x8d97a4, { q: hq }); m.lathe([[12.8, -1.6], [15.6, -2.6], [15.2, -.4], [12.6, 1]], 0x6a737f, h(0, 3.4, -.6), { q: hq }); m.group = 7; for (const s of S1) m.ball(h(s * 10.8, -4, -1), [3, 7, 6], 0x737c88, { q: hq }); m.limb(h(0, 13, -1), h(0, 19, -2), 1.4, .8, 0xd0a94a); m.group = 9; m.tube([h(0, 19, -2), h(-5, 20, -5), h(-9, 14, -8)], t => 2.6 * (1 - t * .6), 0xb3282e); },
  cungthu(m, k) { const { h, C, hq } = k; m.group = 6; m.ball(h(0, 3.6, -1.4), [12.8, 10.8, 12.2], 0x5b4a33, { q: hq }); m.lathe([[12.4, 0], [13.6, 1], [13.2, 3.4], [12, 3.6]], 0x9a8260, h(0, 1.8, -1), { q: hq }); m.group = 7; m.tube([h(8, 8, -4), h(12, 16, -8), h(10, 23, -13)], t => 1.7 * (1 - t * .7), 0xc9553a); },
  daokhach(m, k) { const { h, hq } = k; m.group = 6; m.lathe([[0, 9.5], [4, 7.4], [13, 1.6], [19, -1.6], [18.4, -2.6], [12, .4]], 0xb99a62, h(0, 4.4, 0), { q: hq, seg: 22 }); m.group = 7; m.lathe([[9.6, 3.5], [10.4, 3.2], [8.6, 4.8]], 0x7a2a24, h(0, 4.6, 0), { q: hq }); },
  thachtang(m, k) { const { h } = k; m.group = 7; for (let i = 0; i < 6; i++) m.ball(h(-2.4 + (i % 2) * 4.8, 8.4 - Math.floor(i / 2) * 1.8, 7.4 + Math.floor(i / 2) * 1.2), .8, 0x4a4038); m.group = 9; for (let i = 0; i < 11; i++) { const a = -.6 + i * .43; m.ball(k.J.neck.clone().add(V(Math.cos(a) * 8, -4.4 + Math.sin(a) * -4.5, 5)), 2, 0x5a4030); } },
  bonloi(m, k) { const { h, hq } = k; m.group = 7; for (const s of S1) m.tube([h(s * 6, 9, 3), h(s * 10, 15, 2), h(s * 7.4, 21, 1)], t => 2.4 * (1 - t * .9), 0xe8d8b0); m.group = 4; for (let i = 0; i < 9; i++) { const a = -1.4 + i * .35; m.limb(h(Math.sin(a) * 9, 7, -5), h(Math.sin(a) * 19, 11 + Math.cos(a) * 8, -10), 4, .4, i % 2 ? 0xd9542a : 0xf08a38, { glow: 0x3a0c00 }); } },
  kimcang(m, k) { const { h, hq } = k; // tượng Kim Cang: mũ báu, hào quang lửa
    m.group = 8; m.lathe([[15, -1], [20, -1], [20, 1], [15, 1]], 0xf0a030, h(0, 3, -10), { q: hq.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2)), seg: 22 }); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; m.limb(h(Math.cos(a) * 19, 3 + Math.sin(a) * 19, -10), h(Math.cos(a + .14) * 27, 3 + Math.sin(a + .14) * 27, -11), 3, .3, i % 2 ? 0xff7a20 : 0xffc040, { glow: 0x6a2000 }); }
    m.group = 6; m.ball(h(0, 5, -1.5), [12.4, 9, 12], 0x2c3a5a, { q: hq }); m.group = 7; for (let i = -2; i <= 2; i++) m.limb(h(i * 4.4, 8, 8 - Math.abs(i) * 2), h(i * 5.2, 17 - Math.abs(i) * 1.6, 7 - Math.abs(i) * 2), 2.4, .5, 0xf6cf62, { glow: 0x3a2000 }); m.ball(h(0, 9, 10), 2, 0xd23a3a, { glow: 0x600 });
    m.group = 4; for (const s of S1) { m.limb(h(s * 2, 2.4, 10.6), h(s * 7.4, 4.6, 8.6), 1.3, .9, 0x4a2414); m.ball(h(s * 4.4, .2, 9.6), [1.9, 1.4, 1.2], 0xffffff, { glow: 0x664020, q: hq }); m.ball(h(s * 4.2, .1, 10.6), .9, 0x2a0804); } m.limb(h(-3.6, -5.6, 9.6), h(3.6, -5.6, 9.6), 1.1, 1.1, 0x5a1c12); m.ball(h(0, -1.6, 10.6), [1.6, 1.6, 1.8], 0xd89a4a, { q: hq }); for (const s of S1) m.limb(h(s * 2.8, -5.2, 10), h(s * 3, -3.2, 10.4), .7, .2, 0xffffff); },
  tuongquan(m, k) { const { h, hq } = k; m.group = 6; m.ball(h(0, 3, -1), [13, 12, 12.6], 0x3e3a44, { q: hq }); m.lathe([[12.8, -2], [17, -3.4], [16.4, -.8], [12.6, 1]], 0xd0a24a, h(0, 3, -.6), { q: hq }); m.group = 7; for (const s of S1) { m.tube([h(s * 6, 9, 4), h(s * 14, 16, 2), h(s * 15, 27, -2)], t => 2.6 * (1 - t * .88), 0xe0b34a); m.ball(h(s * 11, -4.6, 0), [3, 8, 7], 0x2f2c36, { q: hq }); } m.ball(h(0, 8, 10), [3, 3.4, 1.8], 0xe0b34a, { q: hq }); m.ball(h(0, 8, 11.4), 1.2, 0xd23a3a, { glow: 0x600 });
    m.group = 4; m.ball(h(0, -4.4, 6), [8, 5.4, 6.6], 0x5a5260, { q: hq }); m.limb(h(-3, -4.4, 12.4), h(3, -4.4, 12.4), .9, .9, 0x1c1418); for (const s of S1) { m.ball(h(s * 4.6, 1, 10.6), [2.6, 1.5, 1.6], 0xffe070, { glow: 0xffa020, q: hq }); m.limb(h(s * 1.6, 2.6, 11.4), h(s * 7.6, 5, 9.4), 1.3, .8, 0xe0b34a); m.limb(h(s * 2.8, -4.6, 12.4), h(s * 3.4, -8.8, 11.6), 1.1, .2, 0xf4ecdc); } m.group = 9; m.tube([h(0, 14, -3), h(-7, 20, -8), h(-17, 14, -12), h(-22, 4, -13)], t => 3.6 * (1 - t * .6), 0xc03028); },
};

export const OUTFITS = {
  thienvuong: { weapon: 'kich', armor: true, pauldron: true, fur: true, skirt: 15, flare: 8.8, tabard: true, cape: true, capeW: 10.5, shoulder: 8.4, capeTrim: 0xc48a3a, longHair: 6, hairW: 6.4, face: 'fierce',
    col: { skin: 0xf0bd98, hair: 0x23212b, robe: 0x33456e, sleeve: 0x364a78, armor: 0x5a6378, trim: 0xc9d0dc, belt: 0x4a3030, pants: 0x262b3c, boot: 0x35333c, greave: 0x7d8696, bracer: 0x8a93a4, tabard: 0x5a6488, cape: 0x9c2b36, fur: 0xb5aa9c, gem: 0x9fd0ff } },
  duongmon: { weapon: 'phitieu', skirt: 11, flare: 6.8, ribbons: 2, longHair: 4, hairW: 4, scarf: true, face: 'mask', maskC: 0x2c5a4c, arm: 9.4,
    col: { skin: 0xecc09c, hair: 0x33302a, robe: 0x33685a, sleeve: 0x3b7564, armor: 0x3a4a44, trim: 0xd9c27a, belt: 0x7a4a2a, pants: 0x243430, boot: 0x2b2a28, greave: 0x4a6a58, bracer: 0x9a7a42, tabard: 0x3f7a66, ribbon: 0x5fc79c } },
  ngami: { weapon: 'kiem', skirt: 17, flare: 9.4, tabard: true, wideSleeve: true, ribbons: 2, longHair: 5, hairW: 5, face: 'lady', shoulder: 6.6,
    col: { skin: 0xf8d2b6, hair: 0x2c2432, robe: 0xdfe8f2, sleeve: 0xeaf0f7, trim: 0x7fa6dc, belt: 0xe08aa6, pants: 0xb8c6da, boot: 0x7a8fb8, tabard: 0x9fc0ea, ribbon: 0xf0a6c0 } },
  thophi: { weapon: 'dao', bare: true, skirt: 8, flare: 7, bald: true, face: 'fierce', col: { skin: 0xc98a62, hair: 0x2a1c16, robe: 0x7a5a3c, sleeve: 0xc98a62, trim: 0x5a3a26, belt: 0x8f3a2c, pants: 0x4e4034, boot: 0x2e241e, bracer: 0x5a3a26 } },
  camve: { weapon: 'thuong', armor: true, pauldron: true, helmet: true, skirt: 11, face: 'calm', col: { skin: 0xdba983, hair: 0x2a1c16, robe: 0x7e3b30, sleeve: 0x7e3b30, armor: 0x8d97a4, trim: 0xc8b074, belt: 0x4a2c22, pants: 0x4c3c38, boot: 0x33292a, greave: 0x7a838f, bracer: 0x7a838f } },
  cungthu: { weapon: 'cung', skirt: 10, helmet: true, face: 'calm', scarf: true, col: { skin: 0xd8a57c, hair: 0x2a1c16, robe: 0x9a7a4e, sleeve: 0xa98a5c, trim: 0x5a4228, belt: 0x5a3422, pants: 0x5a4a38, boot: 0x3a2c22, bracer: 0x6a4a2e, ribbon: 0xc9553a } },
  daokhach: { weapon: 'dao', skirt: 14, tabard: true, face: 'fierce', longHair: 4, hairW: 3.6, scarf: true, bangs: [[-6, 8, 7, -8, -1, 9], [6, 8, 7, 8, -1, 9]], col: { skin: 0xdcaa84, hair: 0x2a2224, robe: 0x4a3a44, sleeve: 0x54424c, trim: 0xb08a5a, belt: 0x8a3428, pants: 0x35303a, boot: 0x2a2426, tabard: 0x6a4a50, ribbon: 0x8a3428, bracer: 0x5a4a48 } },
  thachtang: { weapon: 'con', bare: true, bald: true, skirt: 13, tabard: true, face: 'fierce', brow: 0x3a3028, skinSh: 0x6a6258, noSkinPaint: true, col: { skin: 0x9a9284, hair: 0x3a3028, robe: 0x8a4a2a, sleeve: 0x9a9284, trim: 0xb0803a, belt: 0x5a3422, pants: 0x6a3a26, boot: 0x7a7266, tabard: 0xa85a30 } },
  bonloi: { weapon: 'chuy', bare: true, bald: true, skirt: 9, face: 'fierce', ears: true, ribbons: 2, col: { skin: 0xc4553a, hair: 0xd9542a, robe: 0x3a3450, sleeve: 0xc4553a, trim: 0xf0c050, belt: 0xe0a040, pants: 0x3a3450, boot: 0x2a2430, bracer: 0xf0c050, ribbon: 0xf0c050 }, skinSh: 0x8a3020 },
  kimcang: { weapon: 'con', bare: true, bald: true, shield: true, shieldC: 0x24283e, skirt: 15, flare: 9.5, tabard: true, ribbons: 2, noFace: true, pauldron: true, col: { skin: 0xe0a850, hair: 0x2c3a5a, robe: 0xa83c28, sleeve: 0xe0a850, armor: 0xb07a2c, trim: 0xf6cf62, belt: 0x2a6a5a, pants: 0x2a5a6a, boot: 0xb07a2c, greave: 0xf0c050, bracer: 0xf0c050, tabard: 0x2a7a6a, ribbon: 0xff8a30 } },
  tuongquan: { weapon: 'daidao', armor: true, helmet: true, ears: false, pauldron: true, spike: true, fur: true, skirt: 15, flare: 9, tabard: true, cape: true, capeW: 11, capeTrim: 0xe0b34a, noFace: true, col: { skin: 0x9a6a50, hair: 0x221c20, robe: 0x4a2a28, sleeve: 0x3c343c, armor: 0x4a4450, trim: 0xe0b34a, belt: 0x7a2a22, pants: 0x2c2830, boot: 0x2a262c, greave: 0x6a6270, bracer: 0x6a6270, tabard: 0x8a2a24, cape: 0x7a1f1c, fur: 0x6a5a4c, gem: 0xff5040 } },
};
for (const k in OUTFITS) OUTFITS[k].head = HEAD[k];
