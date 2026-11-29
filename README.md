# Passio Coffee

Website đồ án quán nước. Trang chủ, trang Về chúng tôi và trang Chi tiết món được triển khai bằng HTML, CSS và JavaScript thuần. SQLite chạy trên trình duyệt bằng sql.js và WebAssembly.

## Chạy tại máy

Mở website qua HTTP để trình duyệt tải được tệp WebAssembly. Nếu có Python 3, chạy `python -m http.server 8000` trong thư mục dự án rồi mở `http://localhost:8000/`. Có thể dùng Live Server trong VS Code. Thư mục chứa `index.html` là gốc của website.

1. Mở Trang chủ, tìm `bac xiu` hoặc lọc theo nhóm.
2. Chọn một món, chọn cỡ M rồi thêm vào giỏ.
3. Mở giỏ để tăng/giảm số lượng hoặc xóa món. Tải lại trang để kiểm tra dữ liệu được giữ.
4. Thêm món, nhập tên thử và tạo đơn. Mở lịch sử để xem đơn đã lưu. Đơn thử chỉ tồn tại trong trình duyệt, ở cùng địa chỉ website.
5. Mở Về chúng tôi và thử video YouTube. Video cần mạng.

Xem [yêu cầu](PRD.md), [thiết kế](DESIGN.md) và [báo cáo](REPORT.md).

Trong giỏ, chọn tiền mặt tại quầy, QR ngân hàng, MoMo hoặc ZaloPay rồi xác nhận mô phỏng. Mã QR chỉ chứa tên phương thức và số tiền thử. Lịch sử hiển thị phương thức đã chọn.
