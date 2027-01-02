# Câu lệnh tạo ảnh

Mọi ảnh bạn gửi đã vào game, kể cả mũ nam. Không còn món nào bắt buộc.

Phần dưới đây là **tùy chọn**, để nhân vật đẹp hẳn lên: tấm nhân vật **tay không**. Trong các tấm đang dùng, vũ khí được vẽ liền vào tay, nên tôi phải xóa rồi vá phần áo phía sau. Có tấm tay không thì khỏi vá: áo, tóc, tay giữ nguyên nét vẽ của bạn.

**Cách làm**
1. Mở banana, đính kèm **đúng tấm gốc** của nhân vật đó làm ảnh 1 (cột "Ảnh đính kèm" ở bảng dưới).
2. Dán câu lệnh bên dưới, tạo ở cỡ lớn nhất.
3. Đặt tên file theo bảng rồi gửi tôi. Gửi từng tấm cũng được, tấm nào tới tôi thay tấm đó.

## Câu lệnh (dùng chung cho cả 14 tấm)
```
IMAGE 1 is my finished sprite sheet. Make an EDITED COPY of it. Do not redesign anything.
REMOVE from every cell: all weapons (sword, halberd, staff, crossbow, darts), tassels hanging from weapons, slash arcs, lightning, fire, smoke, dust, glow, speed lines, floating papers and every other effect.
REDRAW what was hidden behind them: the clothes, armour, hair, cape, belt and body, continuing the same folds, pattern, colours and outline so that nothing looks patched. Hands that held a weapon stay in exactly the same place as closed, empty fists.
KEEP IDENTICAL: the number of cells, the position and size of every figure inside the sheet, every pose, every leg and arm position, every face and expression, the costume and its colours, the crisp dark outline and the soft cel shading.
Do NOT move, resize, re-centre, rotate, add or remove any figure. If IMAGE 2 were laid over IMAGE 1, every head, hand and foot must line up.
Background pure flat white (#FFFFFF). NO text, NO numbers, NO grid lines, NO shadows on the ground, NO watermark. Same aspect ratio as IMAGE 1, highest resolution.
```

## Bảng tên file

Nên làm bảy tấm đi bộ trước, vì thấy nhiều nhất.

| Nhân vật | Ảnh đính kèm | Tên file gửi tôi |
|---|---|---|
| Thiên Vương nam | `tools/sheets-goc/thienvuong.png` | `nv-thienvuong.png` |
| Thiên Vương nữ | `tools/sheets-goc/thienvuong_nu.png` | `nv-thienvuong-nu.png` |
| Võ Đang nam | `tools/sheets-goc/vodang.png` | `nv-vodang.png` |
| Võ Đang nữ | `tools/sheets-goc/vodang_nu.png` | `nv-vodang-nu.png` |
| Nga Mi | `tools/sheets-goc/ngami.png` | `nv-ngami.png` |
| Cái Bang | `tools/sheets-goc/caibang.png` | `nv-caibang.png` |
| Đường Môn | `tools/sheets-goc/duongmon.png` | `nv-duongmon.png` |
| Cưỡi ngựa, từng phái | `tools/sheets-goc/ride_<tên>.png` | `nv-ngua-<tên>.png`, ví dụ `nv-ngua-vodang-nu.png` |

## Xem nhanh trước khi gửi

- Đặt hai tấm cạnh nhau: đầu, tay, chân phải ở đúng chỗ cũ. Công cụ của tôi đo lại từng ô, ô nào lệch quá thì báo.
- Còn sót vũ khí ở một hai ô thì nhắn: `Keep everything else identical. Only redraw cell (row 2, column 3): remove the weapon.`
- Dấu sao nhỏ ở góc thì không sao, tôi xóa.
