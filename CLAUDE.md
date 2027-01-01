# Cổ Trấn Phong Vân

For any game-development task, load the `router` skill first and follow the skill it points to.

- Game web thuần: ES modules + Canvas 2D, không bước build, không thư viện lúc chạy. `npm start` rồi mở địa chỉ in ra.
- Mọi chữ người chơi thấy đều bằng tiếng Việt có dấu.
- `src/combat`, `src/ai`, `src/modes`, `src/data` không được đụng tới DOM: test và cân bằng chạy thẳng trong node.
- Số liệu gốc ở `src/data/base.js` và `src/data/progress.js` (trang bị, cây kỹ năng, tháp, nhiệm vụ), đọc qua `src/data/registry.js`. Thêm trường số mới thì thêm nhãn và khoảng vào `FIELD` để bảng Admin tự có ô nhập; `npm test` báo nếu thiếu.
- Hình ảnh trong `assets/sprites` và `assets/tiles` là file sinh ra. Quái: sửa `tools/bake/*.js` rồi `npm run bake <tên>`. Ba phái: `tools/sheets.py` cắt từ `tools/sheets-goc`, chạy `npm run sheets`. Mặt đất: `tools/tiles.py`.
- Nhân vật vẽ hai lớp: `<phái>_ao1..3` và `<phái>_vk1..5` (thêm `ride_` khi cưỡi ngựa), cùng số khung ở mọi động tác. Nga Mi luôn là nữ và luôn cầm kiếm.
- Bản lưu có phiên bản (`save.js`): đổi cấu trúc thì tăng `v` và viết chuyển đổi trong `clean()`, không làm mất tiến trình cũ.
- Tỷ võ và chiến trường không tính cấp, trang bị, cây kỹ năng.
- Hỏi chủ dự án trước khi thêm tính năng ngoài yêu cầu.
- Trước khi giao: `npm test`, `npm run e2e`, và `node tests/balance.mjs 200` nếu đụng tới số liệu (mỗi cặp phái giữ trong 40-60% ở mức Cao Thủ).
