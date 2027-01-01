# Giọng hô trong game

Mỗi câu là một file `assets/voice/<tên>.mp3`. Muốn thay bằng giọng của bạn: thu câu đó, lưu đúng tên (mp3, m4a hoặc wav, một kênh, nên dưới 1,5 giây), chép đè vào thư mục rồi đẩy lên. Không cần sửa mã. Nếu thêm file đuôi khác thì xóa file mp3 cùng tên.

**Giọng miền Nam:** câu lệnh tạo bằng Gemini ở `docs/thu-giong.md`, mỗi người một file đọc liền. Nhận file thì chạy `python3 -B tools/nhapgiong.py <mô hình nhận dạng> <thư mục file>`: tự cắt, ghép đúng câu, báo câu thiếu hoặc nghe không rõ. Câu đã thay ghi ở mục `moi` trong `voice.json`. Mỗi phái có câu chung riêng (`vodang_nu_don1`...), chưa có thì mượn `chung_nu_don1`.

Thiếu file nào thì game dùng giọng đọc tiếng Việt có sẵn của máy, máy không có thì im lặng.

**Giấy phép giọng hiện tại:** tạo bằng Piper với bộ giọng VIVOS (AILAB, ĐH Khoa học Tự nhiên TP.HCM), CC BY-NC-SA 4.0. Chỉ được dùng **phi thương mại**. Nếu kiếm tiền từ game thì phải thay hết giọng này.

Tạo lại: `python3 tools/giong.py <mô hình Piper> <mô hình nhận dạng>` (xem đầu file).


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

## Câu chung, nam

| Tên file | Câu | Khi nào |
|---|---|---|
| `chung_nam_cap` | Lên cấp rồi! | lên cấp |
| `chung_nam_dau` | Khá lắm! | trúng đòn chí mạng |
| `chung_nam_don1` | Đỡ này! | đòn thứ ba, thỉnh thoảng |
| `chung_nam_don2` | Xem chiêu! | đòn thứ ba, thỉnh thoảng |
| `chung_nam_nga` | Ta thua rồi! | ngã xuống |
| `chung_nam_thang` | Thắng rồi! | thắng trận |

## Câu chung, nữ

| Tên file | Câu | Khi nào |
|---|---|---|
| `chung_nu_cap` | Lên cấp rồi! | lên cấp |
| `chung_nu_dau` | Khá lắm! | trúng đòn chí mạng |
| `chung_nu_don1` | Đỡ này! | đòn thứ ba, thỉnh thoảng |
| `chung_nu_don2` | Xem chiêu! | đòn thứ ba, thỉnh thoảng |
| `chung_nu_nga` | Ta thua rồi! | ngã xuống |
| `chung_nu_thang` | Thắng rồi! | thắng trận |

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
