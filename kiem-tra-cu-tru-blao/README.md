# Theo dõi kiểm tra cư trú - Công an phường B'Lao

Bộ công cụ tạo Google Form và Google Sheets để 10 CSKV nhập số liệu sau mỗi lần/đợt kiểm tra cư trú.

## Chỉ tiêu nhập liệu
1. Mã số CSKV (01-10)
2. Số hộ đã kiểm tra
3. Tổng số nhân khẩu
4. Số nhân khẩu có mặt
5. Số nhân khẩu vắng mặt

Thời gian gửi được Google Form tự ghi nhận. Mỗi lần gửi là một bản ghi; dữ liệu được cộng dồn theo tuần (Thứ Hai đến Chủ nhật).

## Danh sách mã CSKV
| Mã | Họ tên |
|---|---|
| 01 | Trương Hồng Quang |
| 02 | Vũ Mạnh Đông |
| 03 | Vũ Việt Đức |
| 04 | Đặng Đình Đức |
| 05 | Đinh Gia Bảo |
| 06 | Hoàng Xuân Trường |
| 07 | Trần Mạnh Hà |
| 08 | Lương Minh Thiện Hoàng |
| 09 | Nguyễn Đăng Quyền |
| 10 | Phan Văn Thảo |

## Cài đặt
1. Mở https://script.google.com bằng tài khoản Google dùng để quản lý biểu mẫu.
2. Tạo dự án Apps Script mới.
3. Sao chép toàn bộ nội dung `src/Code.gs` vào tệp `Code.gs`.
4. Chọn hàm `setupHeThong` và nhấn Run.
5. Cấp quyền cho Google Forms, Google Sheets và Google Drive khi được yêu cầu.
6. Mở Execution log để lấy link Google Form và Google Sheets.
7. Gửi link Form cho 10 CSKV. Chia sẻ Google Sheets cho Ban Chỉ huy ở quyền Viewer (Người xem).

## Lưu ý
- Không bật chia sẻ công khai cho bất kỳ ai có đường link nếu không cần thiết. Chỉ chia sẻ Sheet cho tài khoản Google được Ban Chỉ huy cho phép.
- Không thu thập họ tên người dân, số định danh, địa chỉ hoặc nội dung vụ việc trong Form.
- Cột kiểm tra tự đối chiếu: Có mặt + Vắng mặt = Tổng nhân khẩu. Dòng lệch cần rà soát.
- Mã nguồn không chứa ID biểu mẫu, ID bảng tính, mật khẩu hoặc token.
- Đây là phiên bản khởi tạo; sau khi chạy cần kiểm thử một vài bản ghi mẫu trước khi đưa vào sử dụng chính thức.
