// Tự hạ chất lượng khi máy đuối: dưới 45 hình/giây suốt 4 giây thì giảm nét chữ, vẫn đuối thì giảm hạt và bóng.
// Hạ rồi mà không khá hơn (máy bị khoá 30 hình khi tiết kiệm pin chẳng hạn) thì trả lại như cũ và thôi thử.
export const NGUONG = 45, CHO = 4;
export class TuHa {
  constructor() { this.muc = 0; this.thoi = false; this.t = this.n = 0; this.gom = []; this.goc = 0; }
  /** dt: giây thật giữa hai khung. Trả về mức mới khi cần đổi, không thì null */
  khung(dt) {
    if (this.thoi || !(dt > 0) || dt > .25) return null; this.t += dt; this.n++; if (this.t < 1) return null; this.gom.push(this.n / this.t); this.t = this.n = 0; if (this.gom.length > CHO) this.gom.shift(); if (this.gom.length < CHO) return null;
    const tb = this.gom.reduce((a, b) => a + b, 0) / CHO; this.tb = tb; if (!this.gom.every(f => f < NGUONG)) { if (tb >= NGUONG) this.goc = 0; return null; }
    if (this.muc < 2) { if (!this.goc) this.goc = tb; return this.doi(this.muc + 1); }
    if (this.goc && tb < this.goc * 1.12) { this.thoi = true; return this.doi(0); } this.goc = 0; return null;
  }
  doi(m) { this.muc = m; this.gom = []; this.t = this.n = 0; return m; }
  /** vào trận mới: trận trước chạy mượt thì thử nâng lại một mức */
  tranMoi() { const ok = this.muc > 0 && this.tb >= 57; this.gom = []; this.t = this.n = 0; this.goc = 0; return ok ? this.doi(this.muc - 1) : null; }
}
