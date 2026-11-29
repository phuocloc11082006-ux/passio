# Thiết kế Passio Coffee

Giao diện dùng nền kem, chữ nâu đậm, điểm nhấn xanh chanh và xanh lá đậm. Logo dùng tệp `images/logo.webp` có sẵn. Hình cửa hàng Passio xuất hiện ở Trang chủ và Về chúng tôi. Ảnh nước uống minh họa cho từng nhóm. Tiêu đề và nội dung dùng phông hệ thống hỗ trợ dấu tiếng Việt.

Thanh điều hướng và giỏ hàng có mặt trên cả ba trang. Trên màn hình hẹp, ảnh và nội dung xếp dọc, thẻ món thu về một cột. Nút và trường nhập dùng phần tử HTML có thể thao tác bằng bàn phím.

SQLite gồm bảng `products` cho thực đơn, `cart` với khóa món và cỡ, và `orders` lưu đơn thử. Tạo đơn và xóa giỏ chạy trong cùng giao dịch. Sau mỗi lần ghi, ứng dụng xuất dữ liệu SQLite và lưu bản chụp bằng localStorage. Web Locks hỗ trợ tuần tự hóa cập nhật giữa các tab trên trình duyệt tương thích.

Giỏ hiển thị tổng tiền cùng phương thức thanh toán. Các phương thức điện tử tạo QR từ dữ liệu thử ngay trên trình duyệt. Cột payment được bổ sung vào bảng orders khi mở cơ sở dữ liệu cũ.
