# Hướng dẫn cài đặt và vận hành

## A. Cài đặt
1. Đăng nhập tài khoản Google quản trị được đơn vị cho phép.
2. Truy cập https://script.google.com, tạo dự án mới.
3. Mở tệp `src/Code.gs` trên nhánh `feature/kiem-tra-cu-tru-blao` của GitHub, sao chép toàn bộ mã vào `Code.gs`.
4. Chọn hàm `setupHeThong`, nhấn Run và cấp quyền.
5. Trong Execution log, lấy link Google Form và link Google Sheets.
6. Mở Form kiểm tra đủ 6 trường; gửi thử một vài phiếu.
7. Chia sẻ Sheet cho Ban Chỉ huy ở quyền Viewer; chỉ gửi Form cho CBCS.

## B. CBCS nhập số liệu
- Mở Form trên điện thoại.
- Chọn mã số CSKV.
- Nhập số hộ đã kiểm tra, tổng nhân khẩu, số có mặt, số vắng mặt.
- Mỗi lần/đợt kiểm tra gửi một phiếu riêng.
- Không nhập họ tên, số định danh, địa chỉ hoặc thông tin nhận diện người dân.

## C. Ban Chỉ huy xem Dashboard
- Mở Google Sheets, chọn tab Dashboard.
- Ô B3 là ngày xem. Thay đổi B3 để xem số liệu của ngày bất kỳ.
- B4 tự xác định ngày thứ Sáu đầu tuần chứa ngày đang xem.
- Khối bên trái hiển thị số liệu ngày; khối bên phải hiển thị số liệu tuần.
- Hai bảng bên dưới thể hiện kết quả theo từng CSKV, bao gồm số hồ sơ/tài liệu đã số hoá.
- Các tab Tổng hợp ngày và Tổng hợp tuần là bảng tính nền, được Dashboard tham chiếu tự động.

## D. Đọc cảnh báo và hiểu số liệu
- Tab Dữ liệu nhập, cột Kiểm tra: "Đúng" khi Có mặt + Vắng mặt = Tổng nhân khẩu; "Lệch" khi không bằng nhau.
- "Lượt hộ kiểm tra" và "Lượt nhân khẩu" là tổng các phiếu gửi trong kỳ. Nếu một hộ/nhân khẩu được ghi nhận ở nhiều đợt thì sẽ được cộng nhiều lần; không diễn giải thành số hộ hoặc nhân khẩu duy nhất.
- Kỳ tuần được tính từ thứ Sáu đến hết thứ Năm tuần kế tiếp.

## E. Quản trị và bảo mật
- Không chia sẻ Sheet công khai. Ban Chỉ huy chỉ cần quyền Viewer.
- Quản trị viên giữ quyền Editor; không cấp quyền sửa dữ liệu cho người chỉ xem Dashboard.
- Không đưa dữ liệu thật, mã định danh, token, mật khẩu hoặc ID Google vào repository công khai.
- Không chạy lại `setupHeThong` trên cùng dự án Apps Script sau khi đã tạo Form/Sheet.
- Kiểm tra dữ liệu thử trước khi triển khai chính thức.
