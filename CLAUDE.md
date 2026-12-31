# Cổ Trấn Phong Vân

For any game-development task, load the `router` skill first and follow the skill it points to.

- Game web thuần: ES modules + Canvas 2D, không bước build, không thư viện lúc chạy. `npm start` rồi mở địa chỉ in ra.
- Mọi chữ người chơi thấy đều bằng tiếng Việt có dấu.
- `src/combat`, `src/ai`, `src/modes`, `src/data` không được đụng tới DOM: test và cân bằng chạy thẳng trong node.
- Số liệu gốc ở `src/data/base.js`, đọc qua `src/data/registry.js`. Thêm trường số mới thì thêm nhãn và khoảng vào `FIELD` để bảng Admin tự có ô nhập.
- Hình ảnh trong `assets/sprites` và `assets/tiles` là file sinh ra. Sửa nguồn ở `tools/bake/*.js`, `tools/tiles.py` rồi chạy `npm run bake <tên>`.
- Trước khi giao: `npm test`, `npm run e2e`, và `node tests/balance.mjs 200` nếu đụng tới số liệu (mỗi cặp phái giữ trong 40-60% ở mức Cao Thủ).
