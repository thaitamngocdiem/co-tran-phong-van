# Giọng hô trong game

Mỗi câu là một file `assets/voice/<tên>.mp3`. Muốn thay bằng giọng của bạn: thu câu đó, lưu đúng tên (mp3, m4a hoặc wav, một kênh, nên dưới 1,5 giây), chép đè vào thư mục rồi đẩy lên. Không cần sửa mã. Nếu thêm file đuôi khác thì xóa file mp3 cùng tên.

**Giọng hiện tại:** giọng miền Nam, 9 người đọc (4 nam, 5 nữ), phân cho 24 vai, đủ 121 câu. Tạo ngoại tuyến bằng [VietTiny-TTS](https://github.com/quzanh1130/VietTiny-TTS), giấy phép Apache 2.0: **được dùng cả thương mại**. Tạo lại hoặc đổi người đọc, cao độ, nhịp của một vai: sửa bảng `VAI` rồi chạy `python3 -B tools/giongnam.py <thư mục VietTiny-TTS> <mô hình nhận dạng> [vai,...]`. Mỗi câu được đọc nhiều cách, nghe lại bằng máy và giữ bản rõ nhất.

**Giọng bạn tự tạo:** câu lệnh Gemini ở `docs/thu-giong.md`, mỗi vai một file đọc liền. Nhận file thì chạy `python3 -B tools/nhapgiong.py <mô hình nhận dạng> <thư mục file>`: tự cắt, ghép đúng câu, báo câu thiếu hoặc nghe không rõ. Câu đã thay ghi ở mục `moi` trong `voice.json` và không bị `giongnam.py` đè lên.

Thiếu file nào thì game dùng giọng đọc tiếng Việt có sẵn của máy, máy không có thì im lặng.

## Thiên Vương, nam

| Tên file | Câu | Khi nào |
|---|---|---|
| `thienvuong_nam_s1` | Hoành tảo! | chiêu 1 |
| `thienvuong_nam_s2` | Phá trận! | chiêu 2 |
| `thienvuong_nam_s3` | Thiên nhãn! | chiêu 3 |
| `thienvuong_nam_s4` | Long quyển kích! | tuyệt kỹ |

## Thiên Vương, nữ

| Tên file | Câu | Khi nào |
|---|---|---|
| `thienvuong_nu_s1` | Hoành tảo! | chiêu 1 |
| `thienvuong_nu_s2` | Phá trận! | chiêu 2 |
| `thienvuong_nu_s3` | Thiên nhãn! | chiêu 3 |
| `thienvuong_nu_s4` | Long quyển kích! | tuyệt kỹ |

## Võ Đang, nam

| Tên file | Câu | Khi nào |
|---|---|---|
| `vodang_nam_s1` | Vô cực kiếm! | chiêu 1 |
| `vodang_nam_s2` | Thái cực quyền! | chiêu 2 |
| `vodang_nam_s3` | Bát quái trận! | chiêu 3 |
| `vodang_nam_s4` | Lưỡng nghi kiếm trận! | tuyệt kỹ |

## Võ Đang, nữ

| Tên file | Câu | Khi nào |
|---|---|---|
| `vodang_nu_s1` | Vô cực kiếm! | chiêu 1 |
| `vodang_nu_s2` | Thái cực quyền! | chiêu 2 |
| `vodang_nu_s3` | Bát quái trận! | chiêu 3 |
| `vodang_nu_s4` | Lưỡng nghi kiếm trận! | tuyệt kỹ |

## Nga Mi, nữ

| Tên file | Câu | Khi nào |
|---|---|---|
| `ngami_nu_s1` | Băng phách kiếm! | chiêu 1 |
| `ngami_nu_s2` | Liên hoa bộ! | chiêu 2 |
| `ngami_nu_s3` | Phật quang phổ chiếu! | chiêu 3 |
| `ngami_nu_s4` | Vạn kiếm quy tông! | tuyệt kỹ |

## Đường Môn, nam

| Tên file | Câu | Khi nào |
|---|---|---|
| `duongmon_nam_s1` | Mãn thiên hoa vũ! | chiêu 1 |
| `duongmon_nam_s2` | Độc tật lê! | chiêu 2 |
| `duongmon_nam_s3` | Ảnh độn! | chiêu 3 |
| `duongmon_nam_s4` | Bạo vũ lê hoa! | tuyệt kỹ |

## Cái Bang, nam

| Tên file | Câu | Khi nào |
|---|---|---|
| `caibang_nam_s1` | Đả cẩu bổng! | chiêu 1 |
| `caibang_nam_s2` | Hỏa long xuất động! | chiêu 2 |
| `caibang_nam_s3` | Túy tửu! | chiêu 3 |
| `caibang_nam_s4` | Thiên hạ vô cẩu! | tuyệt kỹ |

## Câu chung

Mỗi phái tự đọc sáu câu này bằng giọng của mình: thêm đuôi vào tên vai, ví dụ `vodang_nu_don1`.

| Đuôi | Câu | Khi nào |
|---|---|---|
| `don1` | Đỡ này! | đòn thứ ba, thỉnh thoảng |
| `don2` | Xem chiêu! | đòn thứ ba, thỉnh thoảng |
| `dau` | Khá lắm! | trúng đòn chí mạng |
| `nga` | Ta thua rồi! | ngã xuống |
| `cap` | Lên cấp rồi! | lên cấp |
| `thang` | Thắng rồi! | thắng trận |

## Người trong trấn

Lời ở `src/data/thoai.js`, câu thứ i là `npc_<id>_<i>`. Nói khi trò chuyện.

## Trùm

| Tên file | Câu | Khi nào |
|---|---|---|
| `boss_kimcang_den` | Đại điện này, phàm nhân không được vào. | trùm xuất hiện |
| `boss_kimcang_no` | Nếm lửa của ta đi! | trùm nổi giận |
| `boss_mangvuong_den` | Kẻ nào dám vào tổ của ta? | trùm xuất hiện |
| `boss_mangvuong_no` | Ta nuốt sống ngươi! | trùm nổi giận |
| `boss_tuongquan_den` | Thành còn, ta còn. | trùm xuất hiện |
| `boss_tuongquan_no` | Toàn quân, xung trận! | trùm nổi giận |
| `boss_tuyetvuong_den` | Nơi này là mồ chôn của ngươi. | trùm xuất hiện |
| `boss_tuyetvuong_no` | Bão tuyết, nổi lên! | trùm nổi giận |

## Loa báo Công Thành

| Tên file | Câu | Khi nào |
|---|---|---|
| `loa_cong1` | Cổng ngoài đã vỡ! | vỡ cổng ngoài |
| `loa_cong2` | Cổng trong đã vỡ! | vỡ cổng trong |
| `loa_xe` | Xe húc xuất trận! | xe húc ra trận |
