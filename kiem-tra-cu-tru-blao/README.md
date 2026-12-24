# Theo dõi kiểm tra cư trú - Công an phường B'Lao

Bộ công cụ tạo Google Form và Google Sheets để 10 CSKV nhập số liệu sau mỗi lần/đợt kiểm tra cư trú. Mã nguồn được quản lý theo nhánh Git riêng; dữ liệu thật chỉ lưu trong Google Sheets của đơn vị.

## Chức năng
- Google Form tối giản: mã CSKV, số hộ, tổng nhân khẩu, có mặt, vắng mặt, số hồ sơ/tài liệu đã số hoá.
- Mỗi lần/đợt kiểm tra gửi một phiếu; không ghi đè dữ liệu cũ.
- Google Sheets tự ghi thời gian, tự nhận diện họ tên CSKV, tính tuần từ thứ Sáu đến thứ Năm.
- Dashboard có số liệu trong ngày và trong tuần; đổi ngày xem tại ô `Dashboard!B3`.
- Bảng chi tiết theo từng CSKV cho cả ngày và tuần, có tổng số hồ sơ/tài liệu đã số hoá.
- Cột kiểm tra cảnh báo khi Có mặt + Vắng mặt khác Tổng nhân khẩu.
- Dữ liệu tổng hợp là tổng lượt ghi nhận; không phải số hộ/nhân khẩu duy nhất nếu một địa bàn được kiểm tra nhiều lần.

## Mã số CSKV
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

## Cài đặt lần đầu
1. Mở https://script.google.com bằng tài khoản Google được đơn vị giao quản trị.
2. Tạo dự án Apps Script mới.
3. Sao chép toàn bộ `src/Code.gs` vào tệp `Code.gs`.
4. Chọn hàm `setupHeThong` và nhấn Run.
5. Cấp quyền Google Forms, Google Sheets và Google Drive khi được yêu cầu.
6. Mở Execution log để lấy link Google Form và Google Sheets.
7. Gửi link Form cho 10 CSKV. Chia sẻ Google Sheets cho Ban Chỉ huy ở quyền Viewer (Người xem).

## Phân quyền và an toàn dữ liệu
- CBCS chỉ nhận link Google Form; không cần quyền mở bảng dữ liệu.
- Ban Chỉ huy được chia sẻ Google Sheets ở quyền Viewer; quản trị viên giữ quyền Editor.
- Không bật chế độ công khai "Anyone with the link" nếu không có phê duyệt.
- Không thu thập họ tên người dân, số định danh, địa chỉ hoặc nội dung vụ việc trong Form.
- Repository hiện tại là public: tuyệt đối không commit dữ liệu thực tế, ID biểu mẫu/bảng tính, token, mật khẩu hoặc thông tin tài khoản.
- Hàm `setupHeThong` chỉ chạy một lần cho mỗi dự án Apps Script. Không chạy lại sau khi đã tạo hệ thống.

## Kiểm thử trước khi sử dụng
Gửi một vài phiếu thử; kiểm tra timestamp, tên CSKV, tổng hợp ngày/tuần, bảng Dashboard và cảnh báo "Lệch". Sau khi kiểm thử, xóa các dòng dữ liệu thử trong bảng tính hoặc tạo biểu mẫu chính thức mới theo quy trình quản trị của đơn vị.
