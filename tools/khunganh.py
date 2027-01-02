"""Xuất khung tư thế (docs/khung-anh) cho quái, boss; danh sách quái, boss cho nhapanh.py. Câu lệnh tạo ảnh viết tay ở docs/cau-lenh-anh.md."""
import json, os
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S = f'{ROOT}/assets/sprites'; K = f'{ROOT}/docs/khung-anh'
QUAI = { # khoá: (tên, mô tả tiếng Anh, nền)
 'mangxa': ('Mãng Xà', 'a large venomous PURPLE python with cream belly scales, amber slit eyes, glossy overlapping scales, coiled lower body, upper body reared up', 'w'),
 'bocap': ('Bọ Cạp', 'a giant desert SCORPION, rust-brown chitin plates with pale orange edges, two heavy pincers, high curled segmented tail with a dark glossy stinger', 'w'),
 'thophi': ('Thổ Phỉ', 'a stocky mountain BANDIT man, dark red head scarf, sleeveless worn brown leather vest over bare arms, bandaged forearms, rough trousers, holding a broad chipped sabre in his right hand', 'w'),
 'nganlang': ('Ngân Lang', 'a lean SILVER-GREY WOLF, thick ruffled neck fur, icy blue eyes, bared fangs, bushy tail', 'w'),
 'thachtang': ('Thạch Tăng', 'a STONE MONK golem, bald cracked grey stone head with glowing thin cracks, heavy rust-orange monk robe over one shoulder, large wooden prayer beads, holding a long wooden staff with bronze end caps', 'w'),
 'bonloi': ('Bôn Lôi', 'a red-skinned FIRE DEMON warrior, flaming orange hair, two short cream horns, black and dark-blue martial clothes with yellow trim, holding a long-handled spiked iron mace glowing like embers', 'w'),
 'camve': ('Cấm Vệ Quân', 'an imperial GUARD soldier, grey steel lamellar armour over a dark red skirt, rounded steel helmet with a red plume, holding a long spear with a red tassel', 'w'),
 'cungthu': ('Cung Thủ', 'a forest ARCHER, brown felt cap with a red feather, olive-brown tunic, quiver on the back, red neckerchief, holding a wooden recurve bow', 'w'),
 'daokhach': ('Đao Khách', 'a wandering BLADESMAN, wide conical straw hat hiding the eyes, long black hair, dark plum robe, holding a slim curved sabre', 'w'),
 'tuyetlang': ('Tuyết Lang', 'a big SNOW WOLF, pure white thick winter fur with pale blue shadows, frost on the muzzle, glowing blue eyes', 'g'),
 'bangtang': ('Băng Tăng', 'an ICE MONK golem, translucent pale-blue ice skin with inner glow, crown of ice spikes, deep blue monk robe, holding a long staff with frozen bronze caps', 'g'),
 'tuyetkhach': ('Tuyết Sơn Khách', 'a SNOW MOUNTAIN swordsman, wide hat covered in snow, long white hair, white and grey fur-trimmed robe with a blue sash, holding a slim curved sabre', 'g')}
BOSS = {
 'mangvuong': ('Cửu U Mãng Vương', 'BOSS: an ancient DRAGON-SERPENT KING, dark emerald scales with golden belly plates, curved ivory horns, spiny crest down the back, long whiskers, glowing orange eyes, massive coiled body, scars and moss on old scales', 'w'),
 'kimcang': ('Kim Cang Hộ Pháp', 'BOSS: a golden temple GUARDIAN DEITY statue come alive, fierce face, blue-and-gold crown, halo of flames behind the head, muscular gold-bronze body, red and teal silk skirts, holding a heavy vajra staff in one hand and a round blue shield in the other', 'w'),
 'tuongquan': ('Trấn Sa Tướng Quân', 'BOSS: an undead DESERT GENERAL, black lacquered armour with gold trim, horned helmet with a red plume, tattered dark red cape, shadowed face with two glowing eyes, holding a huge crescent glaive', 'w'),
 'tuyetvuong': ('Tuyết Sơn Ma Tướng', 'BOSS: a FROST DEMON GENERAL, steel-blue armour crusted with ice, helmet crowned with ice spikes, white fur collar, tattered navy cape rimed with frost, pale blue glowing eyes, holding a huge frozen crescent glaive', 'g')}
NEN = {'w': 'pure flat white (#FFFFFF)', 'g': 'flat neutral mid grey (#808080), because the subject is white'}
STYLE = 'Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.'
LUAT = 'RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background {nen} everywhere. Wide 16:9 image, highest resolution.'

def khung(k, boss):
    """xếp 12 tư thế từ hình đang dùng trong game thành khung 4 x 3, làm xám để chỉ còn dáng"""
    im = Image.open(f'{S}/{k}.png').convert('RGBA'); J = json.load(open(f'{S}/{k}.json')); g = lambda an, t: J[an][min(len(J[an]) - 1, int(t * len(J[an])))]
    F = [g('idle', 0), g('idle', .5), g('run', 0), g('run', .25 if not boss else .5), g('run', .5), g('run', .75), g('wind', .99), g('a1', .4), g('a1', .8), g('a2', .5), g('hurt', 0), g('down', .99)] if not boss else [g('idle', 0), g('idle', .5), g('run', 0), g('run', .5), g('wind', .99), g('a1', .4), g('a1', .8), g('a2', .1), g('a2', .6), g('wind', .4), g('hurt', 0), g('down', .99)]
    W, H = 1344, 756; cw, ch = W // 4, H // 3; mw = max(f[2] for f in F); mh = max(f[3] for f in F); z = min((cw - 40) / mw, (ch - 34) / mh); o = Image.new('RGB', (W, H), (255, 255, 255))
    for i, f in enumerate(F):
        c = im.crop((f[0], f[1], f[0] + f[2], f[1] + f[3])); c = c.resize((round(f[2] * z), round(f[3] * z)), Image.Resampling.LANCZOS); a = np.asarray(c).astype(float); l = a[..., :3] @ [.3, .59, .11]; l = 120 + (l - 110) * .5; a[..., :3] = l[..., None]; c = Image.fromarray(a.clip(0, 255).astype(np.uint8)); x = i % 4 * cw + (cw - c.width) // 2; y = i // 4 * ch + ch - 14 - c.height; o.paste(c, (x, y), c)
    o.save(f'{K}/{k}.png', optimize=True)
def main():
    os.makedirs(K, exist_ok=True); [khung(k, False) for k in QUAI]; [khung(k, True) for k in BOSS]
    Image.open(f'{ROOT}/tools/sheets-goc/vodang.png').convert('RGB').save(f'{K}/mau-phong-cach.png', optimize=True); Image.open(f'{ROOT}/tools/bg-goc/balang.png').convert('RGB').save(f'{K}/mau-nen.png', optimize=True)
if __name__ == '__main__': main()
