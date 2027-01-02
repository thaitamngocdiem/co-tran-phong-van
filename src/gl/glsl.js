// Đoạn mã GLSL dùng chung: nhiễu, phép chiếu sân khấu, trời.
export const NHIEU = `
float bam(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y); }
vec2 bam2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float nhieu(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(bam(i), bam(i + vec2(1, 0)), f.x), mix(bam(i + vec2(0, 1)), bam(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * nhieu(p); p = p * 2.03 + vec2(17.1, 9.2); a *= .5; } return s; }
float fbm3(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 3; i++) { s += a * nhieu(p); p = p * 2.03 + vec2(17.1, 9.2); a *= .5; } return s * 1.14; }
/* bản lặp liền mép theo chu kỳ c */
float nhieuL(vec2 p, float c) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 a = mod(i, c), b = mod(i + 1., c); return mix(mix(bam(a), bam(vec2(b.x, a.y)), f.x), mix(bam(vec2(a.x, b.y)), bam(b), f.x), f.y); }
float fbmL(vec2 p, float c) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * nhieuL(p, c); p *= 2.; c *= 2.; a *= .5; } return s; }
/* ô đá: x = khoảng tới mép ô, y = mã ô, zw = toạ độ trong ô */
vec4 oda(vec2 p, float c, float lech) { vec2 i = floor(p), f = fract(p), mg, mr; float md = 9., id = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = (bam2(mod(i + g, c)) - .5) * lech + .5, r = g + o - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; id = bam(mod(i + g, c) + 7.3); } } float e = 9.; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 g = mg + vec2(x, y), o = (bam2(mod(i + g, c)) - .5) * lech + .5, r = g + o - f; if (dot(mr - r, mr - r) > 1e-5) e = min(e, dot(.5 * (mr + r), normalize(r - mr))); } return vec4(e, id, -mr); }
vec3 mau3(vec3 a, vec3 b, vec3 c, float t) { return t < .5 ? mix(a, b, t * 2.) : mix(b, c, t * 2. - 1.); }
vec3 tt(vec3 c) { return c * c * (c * .305306011 + .682171111) + c * .012522878; }
`;
/** như NHIEU nhưng fbm3 tra từ ảnh nhiễu dựng sẵn (uNh, lặp mỗi 64 đơn vị): nhẹ hơn hẳn trên GPU điện thoại */
export const NHIEU_ANH = NHIEU.replace(/float fbm3\(vec2 p\) \{.*?return s \* 1\.14; \}/, 'uniform sampler2D uNh; float fbm3(vec2 p) { return texture(uNh, p / 64.).r; }');
export const NHIEU_FS = `in vec2 uv; layout(location=0) out vec4 o; ${NHIEU} void main() { vec2 p = uv * 64.; float s = 0., a = .5, c = 64.; for (int i = 0; i < 3; i++) { s += a * nhieuL(p, c); p *= 2.; c *= 2.; a *= .5; } o = vec4(s * 1.14); }`;
/** camera sân khấu: uCam = (x, y, tiêu cự, hàng chân trời), uV = (rộng, cao) của khung ảo */
export const CHIEU = `
uniform vec4 uCam; uniform vec2 uV;
vec4 chieu(vec3 p) { float s = uCam.z / (uCam.z + p.z), x = uV.x * .5 + (p.x - uCam.x - uV.x * .5) * s, y = uCam.w + (p.y - uCam.y - uCam.w) * s, w = 1. / s, d = clamp((p.z + 420.) / 3200., 0., 1.); return vec4((x / uV.x * 2. - 1.) * w, (1. - y / uV.y * 2.) * w, (d * 2. - 1.) * w, w); }
`;
/** mã hoá chất liệu: loại * 16 + lượng. 0 thường, 1 da, 2 lá, 3 tuyết băng, 4 kim loại, 5 tranh, 6 đất, 7 nước, 8 tự sáng */
export const LOAI = `float ma(float loai, float luong) { return (loai * 16. + floor(clamp(luong, 0., 1.) * 15. + .5)) / 255.; }`;
/** trời HDR sinh bằng công thức. d: hướng nhìn (x phải, y lên, z vào trong) */
export const TROI = `
uniform vec3 uTroiCao, uTroiThap, uTroiDat, uNang, uMayS, uMayT; uniform vec3 uHuong; uniform vec4 uMay; /* lượng mây, độ mờ, tốc độ, cỡ mặt trời */
vec3 troiNen(vec3 d) { float h = clamp(d.y, -1., 1.); vec3 c = h > 0. ? mix(uTroiThap, uTroiCao, 1. - exp(-h * 3.2)) : mix(uTroiThap, uTroiDat, 1. - exp(h * 5.)); float m = max(dot(d, uHuong), 0.); return c + uNang * (pow(m, 6.) * .1 + pow(m, 48.) * .22); }
`;
