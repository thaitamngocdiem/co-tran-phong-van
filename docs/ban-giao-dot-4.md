# Bàn giao đợt 4

Chơi tại https://thaitamngocdiem.github.io/co-tran-phong-van/ (tải lại trang nếu đang mở bản cũ).

## Cách thử nhanh

| Mục | Làm thế nào | Thấy gì |
|---|---|---|
| Ba Lăng Huyện | Sảnh, bấm **Vào trấn** | Đi lại, lại gần người trong trấn rồi bấm nút lớn để nói chuyện |
| Trường Bạch Sơn | Tỷ võ, chọn võ đài Trường Bạch Sơn. Hoặc Đi ải, cột thứ tư (Admin, thẻ Triệu hồi có nút nhảy thẳng tới) | Tuyết bay, thác, lửa trại; boss Tuyết Sơn Ma Tướng |
| Ngắm cảnh | Nút máy ảnh góc phải trên, hoặc phím V | Ẩn nút và thanh máu, vẫn chạy được |
| Võ Đang, choáng quần thể | Nhân vật, chọn Võ Đang, **Theo phái này**. Vào Tỷ võ 3 đấu 3, bấm chiêu 3 | Vòng bát quái hiện 0,6 giây rồi choáng; choáng liên tiếp thì ngắn dần |
| Nam, nữ | Nhân vật, chọn Thiên Vương hoặc Võ Đang, nút Nam / Nữ | Đổi hình và giọng, không đổi chỉ số |
| Thiên Vương không tự lướt, phân thân | Thiên Vương, bấm đánh thường khi đứng xa địch | Đứng yên tại chỗ, ba bóng vàng sát lưng đánh theo (từ đợt 7 là chuỗi năm đòn) |
| Nga Mi trên ngựa | Nga Mi, bấm nút ngựa | Người cân với ngựa |
| Giọng nói, nhạc, tiếng đòn | Cài đặt, ba ô bật tắt riêng; rồi vào trận bấm chiêu | Hô tên chiêu đúng giọng nam, nữ |
| Tống – Kim | Chiến trường, **Công Thành Tống – Kim**, chọn phe | Cổng, tháp canh, xe húc, soái kỳ; nút ba gạch xem công trạng |
| Bãi luyện | Sảnh, **Bãi luyện** | Quái hồi liên tục; nút ba gạch để mời đội, đổi bãi, bật PK |
| Admin Bot | Bấm tên game ở sảnh năm lần (hoặc F2), thẻ **Bot** | Thả, đổi phe, bang, phái, cấp; chạm bản đồ để điều bot; bắt nói |

## File mã đã chạm

(mới) là file thêm trong đợt này.

- `CLAUDE.md`
- `README.md`
- `src/admin/panel.js`: thẻ Bot
- `src/ai/bot.js`: bot Võ Đang, lệnh điều bot, không tự lướt
- `src/combat/stats.js`: chỉ số công trình
- `src/combat/world.js`: bỏ tự lướt, phân thân, kháng choáng, công trình, cổng chặn
- `src/core/assets.js`: tải hình khi cần, dự phòng ảnh nền
- `src/core/audio.js`: nhạc từng bản đồ, tiếng đòn
- `src/core/chatluong.js` (mới): tự hạ chất lượng
- `src/core/input.js`: nút ngắm cảnh, bãi, nói
- `src/core/inventory.js`: đồ Võ Đang, bản nữ
- `src/core/save.js`: bản lưu v3
- `src/core/viewport.js`: lớp HUD riêng, độ nét
- `src/core/voice.js` (mới): giọng hô
- `src/data/base.js`: số liệu phái, bản đồ, ải, bãi, công thành
- `src/data/giangho.js` (mới): sáu bang, 24 bot, câu nói
- `src/data/progress.js`: đồ, cây kỹ năng Võ Đang, nhiệm vụ mới
- `src/data/registry.js`: nhãn Admin, bí danh bản đồ
- `src/main.js`: nối các chế độ
- `src/modes/congthanh.js` (mới): Công Thành Tống – Kim
- `src/modes/farm.js` (mới): bãi luyện
- `src/modes/giangho.js` (mới): thả bot giang hồ, kênh trò chuyện
- `src/modes/modes.js`: bản đồ mới, boss cuối
- `src/modes/tower.js`: chỉ dùng bản đồ có ải
- `src/modes/tran.js` (mới): trấn Ba Lăng
- `src/render/canh.js` (mới): nền chuyển động, thời tiết
- `src/render/scene.js`: phân thân, bong bóng, kho hạt
- `src/render/skillfx.js`: hiệu ứng Võ Đang
- `src/render/terrain.js`: bản đồ mới, lớp trước sau
- `src/render/thanh.js` (mới): vẽ cổng, tháp, xe húc, soái kỳ
- `src/ui/giangho.js` (mới): màn bãi luyện, bang phái
- `src/ui/hud.js`: HUD mới, kênh chat, công thành
- `src/ui/screens.js`: sảnh, chọn phe, cài đặt âm thanh
- `src/ui/start.js`: chọn nam, nữ
- `style.css`: giao diện các màn mới
- `tests/e2e.mjs`: 14 kịch bản chơi thử
- `tests/unit.test.mjs`: 74 bài kiểm tra

## Công cụ dựng hình, giọng

- `tools/bake/beasts.js`
- `tools/bake/outfits.js`
- `tools/bake/run.mjs`
- `tools/bake/vfx.js`
- `tools/canh.py` (mới)
- `tools/gearicons.py`
- `tools/giong.py` (mới)
- `tools/nhanvat.py` (mới)
- `tools/sheetboard.py`
- `tools/sheetlib.py`
- `tools/sheets.py`
- `tools/tiles.py`
- `tools/weapons.py`

## Hình và tiếng

- `assets/asset-manifest.json`: 1 file
- `assets/bg`: 9 file
- `assets/sprites`: 142 file
- `assets/tiles`: 8 file
- `assets/voice`: 52 file
- `tools/bg-goc`, `tools/sheets-goc`: ảnh gốc của bạn

## Chạy kiểm tra

```
npm test                       # 74 bài
npm run e2e                    # 14 kịch bản
node tests/balance.mjs 200     # cân bằng 10 cặp phái
```
