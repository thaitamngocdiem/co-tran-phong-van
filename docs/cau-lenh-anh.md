# Câu lệnh tạo 27 ảnh

Mỗi mục là một ảnh. Mở banana, đính kèm đúng các ảnh ghi ở dòng "Đính kèm" (đều nằm trong `docs/khung-anh`), dán nguyên khối chữ, tạo, rồi gửi ảnh cho tôi. Gửi dần cũng được, ảnh nào về trước tôi lắp trước.

## Xem nhanh trước khi gửi

- Đủ số ô, mỗi ô một hình, không hình nào chạm hình bên cạnh.
- Cùng một con, cùng áo, cùng vũ khí ở mọi ô, và quay mặt sang **phải**.
- Không có vệt chém, khói, bóng đổ dưới chân, chữ, đường kẻ ô.
- Nền phẳng một màu. Dấu sao nhỏ ở góc thì không sao, tôi xóa.

Sai một hai ô thì nhắn thêm với banana: `Keep everything else identical. Only redraw cell (row 2, column 3): ...`. Sai nhiều thì tạo lại.

Nên làm theo thứ tự: 4 boss, rồi trang bị, NPC, quái, cuối cùng là nền.

## 1. Bốn boss

### Cửu U Mãng Vương (`mangvuong.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/mangvuong.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: BOSS: an ancient DRAGON-SERPENT KING, dark emerald scales with golden belly plates, curved ivory horns, spiny crest down the back, long whiskers, glowing orange eyes, massive coiled body, scars and moss on old scales.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle, menacing; (2) idle, slight breathing variation; (3) heavy walk, contact step; (4) heavy walk, opposite step.
Row 2: (1) wind-up just before a heavy attack; (2) attack, middle of the swing; (3) attack, fully extended follow-through; (4) second attack, crouched before leaping.
Row 3: (1) second attack, slamming down; (2) roaring, chest out, power gathering (no effects drawn); (3) hurt, staggered; (4) defeated, collapsed on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

### Kim Cang Hộ Pháp (`kimcang.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/kimcang.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: BOSS: a golden temple GUARDIAN DEITY statue come alive, fierce face, blue-and-gold crown, halo of flames behind the head, muscular gold-bronze body, red and teal silk skirts, holding a heavy vajra staff in one hand and a round blue shield in the other.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle, menacing; (2) idle, slight breathing variation; (3) heavy walk, contact step; (4) heavy walk, opposite step.
Row 2: (1) wind-up just before a heavy attack; (2) attack, middle of the swing; (3) attack, fully extended follow-through; (4) second attack, crouched before leaping.
Row 3: (1) second attack, slamming down; (2) roaring, chest out, power gathering (no effects drawn); (3) hurt, staggered; (4) defeated, collapsed on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

### Trấn Sa Tướng Quân (`tuongquan.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/tuongquan.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: BOSS: an undead DESERT GENERAL, black lacquered armour with gold trim, horned helmet with a red plume, tattered dark red cape, shadowed face with two glowing eyes, holding a huge crescent glaive.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle, menacing; (2) idle, slight breathing variation; (3) heavy walk, contact step; (4) heavy walk, opposite step.
Row 2: (1) wind-up just before a heavy attack; (2) attack, middle of the swing; (3) attack, fully extended follow-through; (4) second attack, crouched before leaping.
Row 3: (1) second attack, slamming down; (2) roaring, chest out, power gathering (no effects drawn); (3) hurt, staggered; (4) defeated, collapsed on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

### Tuyết Sơn Ma Tướng (`tuyetvuong.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/tuyetvuong.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: BOSS: a FROST DEMON GENERAL, steel-blue armour crusted with ice, helmet crowned with ice spikes, white fur collar, tattered navy cape rimed with frost, pale blue glowing eyes, holding a huge frozen crescent glaive.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle, menacing; (2) idle, slight breathing variation; (3) heavy walk, contact step; (4) heavy walk, opposite step.
Row 2: (1) wind-up just before a heavy attack; (2) attack, middle of the swing; (3) attack, fully extended follow-through; (4) second attack, crouched before leaping.
Row 3: (1) second attack, slamming down; (2) roaring, chest out, power gathering (no effects drawn); (3) hurt, staggered; (4) defeated, collapsed on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background flat neutral mid grey (#808080), because the subject is white everywhere. Wide 16:9 image, highest resolution.
```

## 2. Năm ảnh trang bị

### Mũ nam, khăn, trâm (`mu-nam.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`

```
Create an item sheet of men’s wuxia headgear, exactly 5 columns x 2 rows = 10 cells, one item per cell, from humble (left) to legendary (right).
IMAGE 1 is the style reference for line, shading and proportions: the items must fit that chibi character.
Row 1: (1) plain grey cloth headband with two short tails; (2) dark leather headband with a bronze plate; (3) silver topknot crown with a pin; (4) black and gold general’s crown with small wings; (5) legendary golden dragon crown with a glowing blue gem.
Row 2: (1) rough straw conical hat; (2) blue scholar cloth cap; (3) steel half-helm with a cheek strap; (4) jade crown with long ribbons; (5) phoenix-flame helm of dark steel and gold.
Each item is drawn ALONE, no head and no hair, three-quarter view facing RIGHT, exactly as it would sit on the head of the character in IMAGE 1, with the opening for the hair bun visible.
Chibi wuxia pixel-art, crisp dark outline, soft cel shading, light from the upper left. Each item large, centred, filling about 70% of its cell, clear empty space around it. NO text, NO numbers, NO grid lines, NO shadows, NO watermark. Background flat neutral mid grey (#808080). Wide 16:9 image, highest resolution.
```

### Mũ nữ, trâm, bộ diêu (`mu-nu.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`

```
Create an item sheet of women’s wuxia hair ornaments, exactly 5 columns x 2 rows = 10 cells, one item per cell, from humble (left) to legendary (right).
IMAGE 1 is the style reference for line, shading and proportions: the items must fit that chibi character.
Row 1: (1) simple wooden hairpin; (2) pink cloth flower with a ribbon; (3) silver hairpin with dangling pearls; (4) golden phoenix tiara; (5) legendary lotus crown of white jade with glowing petals.
Row 2: (1) light blue hair ribbon; (2) bronze butterfly pin; (3) jade comb with green tassels; (4) moon-shaped silver headpiece with a thin veil; (5) sun-ray golden crown with red gems.
Each item is drawn ALONE, no head and no hair, three-quarter view facing RIGHT, exactly as it would sit on the head of a chibi woman.
Chibi wuxia pixel-art, crisp dark outline, soft cel shading, light from the upper left. Each item large, centred, filling about 70% of its cell, clear empty space around it. NO text, NO numbers, NO grid lines, NO shadows, NO watermark. Background flat neutral mid grey (#808080). Wide 16:9 image, highest resolution.
```

### Áo choàng và cánh (`choang-canh.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`

```
Create an item sheet of back accessories, exactly 5 columns x 2 rows = 10 cells, one item per cell, from humble (left) to legendary (right).
IMAGE 1 is the style reference for line, shading and proportions: the items must fit that chibi character.
Row 1: (1) short torn brown travel cloak; (2) dark green wool cloak with a hood; (3) deep blue silk cape with silver trim; (4) crimson war cape with gold embroidery and fur collar; (5) legendary black cape with a glowing golden dragon.
Row 2: (1) folded pair of white crane wings; (2) bamboo and paper glider wings; (3) blue crystal butterfly wings; (4) dark raven wings with purple sheen; (5) legendary golden phoenix wings with glowing feather tips.
First row: capes hanging straight down, seen from the back, collar on top. Second row: ONE complete pair of wings each, half open, seen from the back, symmetrical. Drawn ALONE, no person.
Chibi wuxia pixel-art, crisp dark outline, soft cel shading, light from the upper left. Each item large, centred, filling about 70% of its cell, clear empty space around it. NO text, NO numbers, NO grid lines, NO shadows, NO watermark. Background flat neutral mid grey (#808080). Wide 16:9 image, highest resolution.
```

### Giày và bảo vệ chân (`giay.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`

```
Create an item sheet of wuxia footwear, exactly 5 columns x 2 rows = 10 cells, one item per cell, from humble (left) to legendary (right).
IMAGE 1 is the style reference for line, shading and proportions: the items must fit that chibi character.
Row 1: (1) straw sandals; (2) black cloth shoes; (3) brown leather boots; (4) steel-plated boots with red lining; (5) legendary cloud-treading boots with glowing blue soles.
Row 2: (1) cloth leg wraps; (2) bamboo shin guards; (3) leather greaves with bronze studs; (4) silver engraved greaves; (5) legendary golden dragon-scale greaves.
Each item is a SINGLE piece (one shoe or one shin guard), pure side view, toe pointing RIGHT. Drawn ALONE, no leg.
Chibi wuxia pixel-art, crisp dark outline, soft cel shading, light from the upper left. Each item large, centred, filling about 70% of its cell, clear empty space around it. NO text, NO numbers, NO grid lines, NO shadows, NO watermark. Background flat neutral mid grey (#808080). Wide 16:9 image, highest resolution.
```

### Ngọc bội và đai lưng (`ngoc-dai.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`

```
Create an item sheet of waist accessories, exactly 5 columns x 2 rows = 10 cells, one item per cell, from humble (left) to legendary (right).
IMAGE 1 is the style reference for line, shading and proportions: the items must fit that chibi character.
Row 1: (1) plain wooden charm on a cord; (2) white jade ring pendant with a green tassel; (3) carved green jade fish pendant with a blue tassel; (4) red gem pendant in gold with a gold tassel; (5) legendary glowing blue dragon pearl pendant with a silver tassel.
Row 2: (1) rope belt; (2) leather belt with an iron buckle; (3) blue silk sash with a jade clasp; (4) armoured belt with a lion-face buckle; (5) legendary golden belt with glowing runes.
First row: pendants hanging straight down. Second row: belts seen from the front, as worn, slightly curved. Drawn ALONE, no person.
Chibi wuxia pixel-art, crisp dark outline, soft cel shading, light from the upper left. Each item large, centred, filling about 70% of its cell, clear empty space around it. NO text, NO numbers, NO grid lines, NO shadows, NO watermark. Background flat neutral mid grey (#808080). Wide 16:9 image, highest resolution.
```

## 3. Ba ảnh NPC

### Người gác ải, Thủ tháp, Chủ lôi đài, Tướng tuyển quân (`npc-1.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`

```
Create a game sprite sheet of 4 different town characters, exactly 4 columns x 3 rows = 12 cells. Each COLUMN is one character, each ROW is a pose.
IMAGE 1 is the style reference.
Column 1: a sturdy middle-aged male gatekeeper in a leather cap and padded brown armour, holding a lantern.
Column 2: an old male tower keeper with a long white beard, grey-blue robe, leaning on a bamboo cane with a ring of keys.
Column 3: a confident female arena host, high ponytail, red and black sleeveless martial outfit, holding a small gong.
Column 4: a male recruiting general, dark iron armour, red cape, short beard, holding a scroll.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: standing relaxed. Row 2: the same character, slight breathing variation, eyes closed in a blink. Row 3: the same character talking with a welcoming hand gesture, mouth open.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

### Sứ giả Biện Kinh, Quản sự bang hội, Phu xe, Thợ rèn (`npc-2.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`

```
Create a game sprite sheet of 4 different town characters, exactly 4 columns x 3 rows = 12 cells. Each COLUMN is one character, each ROW is a pose.
IMAGE 1 is the style reference.
Column 1: an elegant male imperial envoy, tall black official hat, deep blue silk robe with gold embroidery, holding a jade tablet.
Column 2: a graceful female guild steward, hair in two loops with gold pins, teal hanfu, holding an account book and brush.
Column 3: a cheerful old male cart driver, conical straw hat, patched brown short jacket, rolled trousers, holding a whip.
Column 4: a muscular male blacksmith, bare arms, soot-stained leather apron, headband, holding a heavy hammer.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: standing relaxed. Row 2: the same character, slight breathing variation, eyes closed in a blink. Row 3: the same character talking with a welcoming hand gesture, mouth open.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

### Thợ may, Thầy đồ, Sư phụ, Sử quan (`npc-3.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`

```
Create a game sprite sheet of 4 different town characters, exactly 4 columns x 3 rows = 12 cells. Each COLUMN is one character, each ROW is a pose.
IMAGE 1 is the style reference.
Column 1: a gentle female tailor, pink and cream hanfu, measuring ribbon around the neck, holding folded silk.
Column 2: a thin male scholar with a goatee, grey scholar robe and square cap, holding an open book.
Column 3: a calm elderly female martial master, silver hair in a bun, white and lavender robe, one hand behind her back.
Column 4: a plump male court historian, green official robe, black winged hat, holding a long scroll and a brush.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: standing relaxed. Row 2: the same character, slight breathing variation, eyes closed in a blink. Row 3: the same character talking with a welcoming hand gesture, mouth open.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

## 4. Mười hai quái

### Mãng Xà (`mangxa.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/mangxa.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: a large venomous PURPLE python with cream belly scales, amber slit eyes, glossy overlapping scales, coiled lower body, upper body reared up.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle; (2) idle, slight breathing variation; (3) walk, contact step; (4) walk, passing step.
Row 2: (1) walk, opposite contact step; (2) walk, opposite passing step; (3) wind-up just before attacking, weight pulled back; (4) attack, middle of the swing.
Row 3: (1) attack, fully extended follow-through; (2) second attack, a different lunging strike; (3) hurt, knocked backwards; (4) defeated, lying on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

### Bọ Cạp (`bocap.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/bocap.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: a giant desert SCORPION, rust-brown chitin plates with pale orange edges, two heavy pincers, high curled segmented tail with a dark glossy stinger.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle; (2) idle, slight breathing variation; (3) walk, contact step; (4) walk, passing step.
Row 2: (1) walk, opposite contact step; (2) walk, opposite passing step; (3) wind-up just before attacking, weight pulled back; (4) attack, middle of the swing.
Row 3: (1) attack, fully extended follow-through; (2) second attack, a different lunging strike; (3) hurt, knocked backwards; (4) defeated, lying on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

### Thổ Phỉ (`thophi.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/thophi.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: a stocky mountain BANDIT man, dark red head scarf, sleeveless worn brown leather vest over bare arms, bandaged forearms, rough trousers, holding a broad chipped sabre in his right hand.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle; (2) idle, slight breathing variation; (3) walk, contact step; (4) walk, passing step.
Row 2: (1) walk, opposite contact step; (2) walk, opposite passing step; (3) wind-up just before attacking, weight pulled back; (4) attack, middle of the swing.
Row 3: (1) attack, fully extended follow-through; (2) second attack, a different lunging strike; (3) hurt, knocked backwards; (4) defeated, lying on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

### Ngân Lang (`nganlang.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/nganlang.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: a lean SILVER-GREY WOLF, thick ruffled neck fur, icy blue eyes, bared fangs, bushy tail.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle; (2) idle, slight breathing variation; (3) walk, contact step; (4) walk, passing step.
Row 2: (1) walk, opposite contact step; (2) walk, opposite passing step; (3) wind-up just before attacking, weight pulled back; (4) attack, middle of the swing.
Row 3: (1) attack, fully extended follow-through; (2) second attack, a different lunging strike; (3) hurt, knocked backwards; (4) defeated, lying on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

### Thạch Tăng (`thachtang.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/thachtang.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: a STONE MONK golem, bald cracked grey stone head with glowing thin cracks, heavy rust-orange monk robe over one shoulder, large wooden prayer beads, holding a long wooden staff with bronze end caps.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle; (2) idle, slight breathing variation; (3) walk, contact step; (4) walk, passing step.
Row 2: (1) walk, opposite contact step; (2) walk, opposite passing step; (3) wind-up just before attacking, weight pulled back; (4) attack, middle of the swing.
Row 3: (1) attack, fully extended follow-through; (2) second attack, a different lunging strike; (3) hurt, knocked backwards; (4) defeated, lying on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

### Bôn Lôi (`bonloi.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/bonloi.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: a red-skinned FIRE DEMON warrior, flaming orange hair, two short cream horns, black and dark-blue martial clothes with yellow trim, holding a long-handled spiked iron mace glowing like embers.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle; (2) idle, slight breathing variation; (3) walk, contact step; (4) walk, passing step.
Row 2: (1) walk, opposite contact step; (2) walk, opposite passing step; (3) wind-up just before attacking, weight pulled back; (4) attack, middle of the swing.
Row 3: (1) attack, fully extended follow-through; (2) second attack, a different lunging strike; (3) hurt, knocked backwards; (4) defeated, lying on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

### Cấm Vệ Quân (`camve.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/camve.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: an imperial GUARD soldier, grey steel lamellar armour over a dark red skirt, rounded steel helmet with a red plume, holding a long spear with a red tassel.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle; (2) idle, slight breathing variation; (3) walk, contact step; (4) walk, passing step.
Row 2: (1) walk, opposite contact step; (2) walk, opposite passing step; (3) wind-up just before attacking, weight pulled back; (4) attack, middle of the swing.
Row 3: (1) attack, fully extended follow-through; (2) second attack, a different lunging strike; (3) hurt, knocked backwards; (4) defeated, lying on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

### Cung Thủ (`cungthu.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/cungthu.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: a forest ARCHER, brown felt cap with a red feather, olive-brown tunic, quiver on the back, red neckerchief, holding a wooden recurve bow.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle; (2) idle, slight breathing variation; (3) walk, contact step; (4) walk, passing step.
Row 2: (1) walk, opposite contact step; (2) walk, opposite passing step; (3) wind-up just before attacking, weight pulled back; (4) attack, middle of the swing.
Row 3: (1) attack, fully extended follow-through; (2) second attack, a different lunging strike; (3) hurt, knocked backwards; (4) defeated, lying on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

### Đao Khách (`daokhach.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/daokhach.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: a wandering BLADESMAN, wide conical straw hat hiding the eyes, long black hair, dark plum robe, holding a slim curved sabre.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle; (2) idle, slight breathing variation; (3) walk, contact step; (4) walk, passing step.
Row 2: (1) walk, opposite contact step; (2) walk, opposite passing step; (3) wind-up just before attacking, weight pulled back; (4) attack, middle of the swing.
Row 3: (1) attack, fully extended follow-through; (2) second attack, a different lunging strike; (3) hurt, knocked backwards; (4) defeated, lying on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background pure flat white (#FFFFFF) everywhere. Wide 16:9 image, highest resolution.
```

### Tuyết Lang (`tuyetlang.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/tuyetlang.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: a big SNOW WOLF, pure white thick winter fur with pale blue shadows, frost on the muzzle, glowing blue eyes.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle; (2) idle, slight breathing variation; (3) walk, contact step; (4) walk, passing step.
Row 2: (1) walk, opposite contact step; (2) walk, opposite passing step; (3) wind-up just before attacking, weight pulled back; (4) attack, middle of the swing.
Row 3: (1) attack, fully extended follow-through; (2) second attack, a different lunging strike; (3) hurt, knocked backwards; (4) defeated, lying on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background flat neutral mid grey (#808080), because the subject is white everywhere. Wide 16:9 image, highest resolution.
```

### Băng Tăng (`bangtang.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/bangtang.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: an ICE MONK golem, translucent pale-blue ice skin with inner glow, crown of ice spikes, deep blue monk robe, holding a long staff with frozen bronze caps.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle; (2) idle, slight breathing variation; (3) walk, contact step; (4) walk, passing step.
Row 2: (1) walk, opposite contact step; (2) walk, opposite passing step; (3) wind-up just before attacking, weight pulled back; (4) attack, middle of the swing.
Row 3: (1) attack, fully extended follow-through; (2) second attack, a different lunging strike; (3) hurt, knocked backwards; (4) defeated, lying on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background flat neutral mid grey (#808080), because the subject is white everywhere. Wide 16:9 image, highest resolution.
```

### Tuyết Sơn Khách (`tuyetkhach.png`)

Đính kèm: ảnh 1 `mau-phong-cach.png`, ảnh 2 `khung-anh/tuyetkhach.png`

```
Create a game sprite sheet, exactly 4 columns x 3 rows = 12 cells.
IMAGE 1 is the style reference. IMAGE 2 is the pose layout: redraw the same 12 poses at the same positions, but replace the crude grey dummy with a richly detailed character.
SUBJECT: a SNOW MOUNTAIN swordsman, wide hat covered in snow, long white hair, white and grey fur-trimmed robe with a blue sash, holding a slim curved sabre.
Match EXACTLY the art style of IMAGE 1: chibi wuxia pixel-art sprite, big head and small body, crisp dark outline, soft cel shading with fine detail, light from the upper left, same level of detail and same eye style.
Row 1: (1) idle; (2) idle, slight breathing variation; (3) walk, contact step; (4) walk, passing step.
Row 2: (1) walk, opposite contact step; (2) walk, opposite passing step; (3) wind-up just before attacking, weight pulled back; (4) attack, middle of the swing.
Row 3: (1) attack, fully extended follow-through; (2) second attack, a different lunging strike; (3) hurt, knocked backwards; (4) defeated, lying on the ground.
RULES: same character, same colours, same outfit, same weapon and same size in every cell. Everyone faces RIGHT. Feet on the same invisible baseline inside each row. Full body inside its cell with clear empty space around it, nothing touching or overlapping a neighbour. NO motion trails, NO slash effects, NO shadows on the ground, NO grid lines, NO text, NO numbers, NO watermark. Background flat neutral mid grey (#808080), because the subject is white everywhere. Wide 16:9 image, highest resolution.
```

## 5. Ba tranh nền

### Phế Trấn (`nen-phetran.png`)

Đính kèm: ảnh 1 là tranh Ba Lăng Huyện bạn đã tạo (`mau-nen.png`)

```
Create a panoramic side-scrolling game background, ultra-wide 21:9, in EXACTLY the same painted wuxia pixel-art style, detail and camera height as IMAGE 1.
SCENE: an abandoned frontier town at a dusty dusk: broken clay houses with collapsed tiled roofs, a leaning watchtower, dead twisted trees, torn banners, a dry well, a cracked stone arch gate, distant brown hills, drifting dust, faint smoke.
PALETTE: warm grey-brown and dusty orange.
COMPOSITION: eye-level side view. Clear depth in layers: sky in the top quarter, far scenery, then buildings and trees in the middle, then a walkable ground area across the whole bottom third, lit consistently from the upper left. Objects well separated from each other so they can be cut out. NO people, NO animals, NO text, NO watermark, NO frame. Highest resolution.
```

### Thạch Động Thiên Phật (`nen-thachdong.png`)

Đính kèm: ảnh 1 là tranh Ba Lăng Huyện bạn đã tạo (`mau-nen.png`)

```
Create a panoramic side-scrolling game background, ultra-wide 21:9, in EXACTLY the same painted wuxia pixel-art style, detail and camera height as IMAGE 1.
SCENE: the inside of a vast Dunhuang-style cave temple: on the left a rocky cave entrance with light shafts, in the middle walls of a thousand small carved Buddha niches with faded turquoise and ochre murals, on the right a grand hall with a colossal seated Buddha, hundreds of candles, bronze lamps, carved pillars.
PALETTE: deep brown, ochre, turquoise, warm candle gold.
COMPOSITION: eye-level side view. Clear depth in layers: sky in the top quarter, far scenery, then buildings and trees in the middle, then a walkable ground area across the whole bottom third, lit consistently from the upper left. Objects well separated from each other so they can be cut out. NO people, NO animals, NO text, NO watermark, NO frame. Highest resolution.
```

### Cổ Tháp Ốc Đảo (`nen-ocdao.png`)

Đính kèm: ảnh 1 là tranh Ba Lăng Huyện bạn đã tạo (`mau-nen.png`)

```
Create a panoramic side-scrolling game background, ultra-wide 21:9, in EXACTLY the same painted wuxia pixel-art style, detail and camera height as IMAGE 1.
SCENE: a desert oasis at golden hour: an ancient sandstone pagoda half buried in dunes, palm trees, a clear blue pond with reeds, merchant tents with coloured cloth, camels’ resting place with jars and carpets, ruined mud-brick walls, far dunes, bright hazy sky.
PALETTE: golden sand, turquoise water, soft peach sky.
COMPOSITION: eye-level side view. Clear depth in layers: sky in the top quarter, far scenery, then buildings and trees in the middle, then a walkable ground area across the whole bottom third, lit consistently from the upper left. Objects well separated from each other so they can be cut out. NO people, NO animals, NO text, NO watermark, NO frame. Highest resolution.
```
