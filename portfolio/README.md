# Newton Quest

## Chạy trên Windows
Chuột phải file ZIP → Extract All → mở thư mục → bấm đúp `index.html` (Chrome/Edge). Không cần cài gì. Mất mạng chỉ đổi sang font dự phòng.
Intro chạy một lần mỗi phiên; xem lại bằng nút "Replay Intro" ở cuối trang (code: js/intro.js, css/intro.css).

## Chỉnh sửa (js/data.js)
- Thông tin: thay các chỗ trong `[...]`.
- Ảnh: chép vào `assets/images/`, sửa `avatar`.
- CV: chép vào `assets/`, sửa `cv`.
- Dự án: thêm/xóa một dòng `{name, tags, desc, tech, features, role, github, demo}` trong `projects`. Link phải bắt đầu bằng http.

## Đối chiếu rubric
| Tiêu chí | Vị trí |
|---|---|
| Header, menu | index.html header, nav |
| Giới thiệu, mục tiêu, kỹ năng, học vấn | #about, #goal, #skills, #education |
| Dự án, thành tích | #projects, #achievements |
| HTML semantic, form, alt | index.html |
| Layout, thẩm mỹ, responsive, CSS3 | css/style.css |
| JavaScript, tương tác | js/ui.js, js/game.js |
| Kiểm tra form | js/ui.js (gửi qua mailto) |
| Clean code, tổ chức | css/, js/, assets/ |
| Sáng tạo | bản đồ, quest, huy hiệu, phòng bí mật, arcade |

## Giới hạn của bản này
Sprite và công trình vẽ bằng code (js/art.js). Chưa có NPC, camera zoom, chuyển cảnh riêng giữa các khu, CRT bật/tắt và nhạc nền. Ảnh dự án là hình minh họa.
