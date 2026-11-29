# BÁO CÁO ĐỒ ÁN CUỐI KHÓA
## Xây dựng website Passio Coffee

| Thông tin | Nội dung |
| --- | --- |
| Họ và tên | … |
| Lớp | … |
| Ngày nộp theo đề | 29/11/2026 |
| Website | [Passio Coffee trên Sites](https://passio-coffee-do-an.nettedflour4.chatgpt.site) |
| GitHub công khai | Chưa có đường dẫn |

## 1. Giới thiệu dự án

Passio Coffee là website đồ án trong lĩnh vực quán nước, lấy chủ đề từ thương hiệu cà phê mang đi Passio Coffee. Người dùng có thể xem thực đơn, tìm món, chọn kích cỡ và thực hành quy trình đặt đồ uống từ giỏ hàng đến bước xác nhận thanh toán.

Website dùng logo `images/logo.webp` được cung cấp trong thư mục dự án, ảnh quầy pha chế của Passio và ảnh minh họa theo nhóm đồ uống. Giao diện phối nền kem, chữ nâu đậm và điểm nhấn xanh lá. Thực đơn gồm 11 món thuộc ba nhóm cà phê, trà trái cây và đá xay. Giá và đơn hàng là dữ liệu phục vụ đồ án.

## 2. Các trang và cách điều hướng

| Trang | Tệp | Nội dung |
| --- | --- | --- |
| Trang chủ | `index.html` | Giới thiệu quán, hiển thị thực đơn, tìm món và lọc theo nhóm. |
| Về chúng tôi | `about.html` | Giới thiệu Passio, nhúng video YouTube về rang cà phê và Google Maps của cửa hàng tại 24C Phan Đăng Lưu, Bình Thạnh, TP.HCM. Có liên kết mở chỉ đường. |
| Chi tiết món | `detail.html?id=bac-xiu` (ví dụ) | Đọc thông tin món theo mã, hiển thị mô tả và giá theo cỡ S, M hoặc L, cho phép thêm vào giỏ. |
| Cửa hàng | `stores.html` | Hiển thị địa chỉ 24C Phan Đăng Lưu, Bình Thạnh, TP.HCM, bản đồ Google Maps, liên kết chỉ đường và nút xem thực đơn. |
| Hỏi đáp | `faq.html` | Giải đáp năm câu hỏi về chọn món, sửa giỏ hàng, phương thức thanh toán thử, lịch sử đơn và địa chỉ cửa hàng. |

Thanh điều hướng và nút Giỏ hàng xuất hiện trên cả năm trang. Từ Trang chủ, người dùng mở chi tiết bằng nút **Chọn món**. Trang Chi tiết có liên kết **Về thực đơn** để tiếp tục chọn món.

## 3. Chức năng đã thực hiện

1. **Tìm và lọc món.** Có thể gõ “bac xiu” để tìm “Bạc xỉu”, hoặc lọc thực đơn theo nhóm.
2. **Chọn cỡ và thêm vào giỏ.** Cùng một món ở hai kích cỡ được lưu thành hai dòng riêng, với giá tương ứng.
3. **Chỉnh sửa giỏ hàng.** Tăng, giảm hoặc xóa món. Tổng tiền thay đổi theo số lượng và kích cỡ.
4. **Tạo đơn và chọn phương thức thanh toán.** Người dùng nhập tên, chọn Mang đi hoặc Dùng tại quán, rồi chọn tiền mặt tại quầy, QR ngân hàng, MoMo hoặc ZaloPay. Các lựa chọn điện tử tạo mã QR chứa phương thức và số tiền thử. Nút **Xác nhận thanh toán** lưu đơn thử trên trình duyệt. Quy trình này không phát sinh giao dịch thật.
5. **Xem lịch sử đơn.** Lịch sử hiển thị mã đơn, các món, tổng tiền, hình thức nhận và phương thức thanh toán đã chọn. Dữ liệu được giữ khi tải lại website trên cùng trình duyệt.

## 4. Công nghệ và cơ sở dữ liệu

Website dùng HTML để tạo cấu trúc trang, CSS để định dạng giao diện và JavaScript thuần để xử lý tương tác. Thư viện sql.js chạy SQLite ngay trong trình duyệt qua WebAssembly. Sau mỗi lần ghi, ứng dụng xuất bản chụp cơ sở dữ liệu và lưu vào `localStorage`. Website triển khai tĩnh và không cần backend.

| Bảng SQLite | Dữ liệu lưu |
| --- | --- |
| `products` | Mã món, tên, nhóm, giá cơ bản, mô tả và ảnh. |
| `cart` | Mã món, cỡ và số lượng. Mã món kết hợp với cỡ để phân biệt từng dòng. |
| `orders` | Mã đơn, thời điểm tạo, tên người đặt, hình thức nhận, danh sách món, tổng tiền và phương thức thanh toán. |

| Thao tác | Ví dụ trong website |
| --- | --- |
| `SELECT` | Đọc thực đơn, chi tiết món, giỏ hàng và lịch sử. |
| `INSERT` | Thêm món vào giỏ hoặc tạo đơn mới. |
| `UPDATE` | Điều chỉnh số lượng món trong giỏ. |
| `DELETE` | Xóa món hoặc dọn giỏ sau khi tạo đơn. |

Việc ghi đơn và dọn giỏ diễn ra trong cùng một giao dịch SQLite. Khi cập nhật cơ sở dữ liệu cũ, ứng dụng bổ sung cột phương thức thanh toán và giữ các đơn đã lưu.

## 5. Vai trò của các tệp Markdown

| Tệp | Vai trò |
| --- | --- |
| [README.md](README.md) | Hướng dẫn chạy website và thử các chức năng. |
| [PRD.md](PRD.md) | Xác định mục tiêu, phạm vi chức năng và yêu cầu kỹ thuật của dự án. |
| [DESIGN.md](DESIGN.md) | Mô tả bố cục, màu sắc, khả năng thích ứng theo kích thước màn hình và cấu trúc lưu trữ. |
| [REPORT.md](REPORT.md) | Tổng hợp sản phẩm, chức năng, kết quả kiểm tra, quá trình thực hiện và nguồn tư liệu. |

## 6. Thứ tự prompt và kết quả

| STT | Prompt hoặc nội dung chính | Kết quả |
| --- | --- | --- |
| 1 | “đoc hiểu trước” | Đọc ảnh đề bài và tóm tắt các tiêu chí, nội dung báo cáo, cách nộp và hạn nộp. |
| 2 | “mày nhắm làm được bài này không” | Xác định các phần có thể thực hiện gồm website, dữ liệu, tài liệu và triển khai. |
| 3 | “vậy mày làm website lĩnh vực” | Làm rõ lĩnh vực và tên thương hiệu cần dùng. |
| 4 | Làm website quán nước Passio Coffee bằng HTML, CSS, JavaScript thuần, không backend, dùng SQLite và logo trong thư mục images. | Xây dựng ba trang, thực đơn, giỏ hàng, đơn thử, nội dung nhúng YouTube và bộ tài liệu Markdown. Triển khai bản xem thử lên Sites. |
| 5 | Sửa chính tả, thêm món và bổ sung thanh toán bằng QR, MoMo, ZaloPay. | Chỉnh cách hiển thị dấu tiếng Việt, thêm bốn món và xây luồng thanh toán mô phỏng với bốn phương thức. |
| 6 | Bỏ chữ “mô phỏng” trong tên nút xác nhận và nhúng Google Maps của một quán tại TP.HCM. | Đổi nhãn thành “Xác nhận thanh toán” và nhúng bản đồ cửa hàng Passio tại 24C Phan Đăng Lưu. |
| 7 | “làm nội dung báo cáo” | Hoàn thiện nội dung báo cáo, đối chiếu các chức năng và ghi lại thứ tự prompt. |
| 8 | “thêm trang mới” | Thêm trang Cửa hàng và Hỏi đáp, đồng thời bổ sung liên kết đến hai trang trên thanh điều hướng. |
| 9 | “sửa lại cái report cho giốg” | Cập nhật báo cáo để phản ánh đủ năm trang và các chức năng hiện có. |

## 7. Kết quả kiểm tra và tình trạng nộp bài

Đã kiểm tra bằng SQLite các thao tác thêm, đổi số lượng, xóa món, đọc lại dữ liệu đã lưu, tạo đơn và đọc lịch sử. Bản cập nhật thanh toán đã được kiểm tra với cả bốn phương thức, tổng tiền và dữ liệu của phiên bản trước. Mã nhúng Google Maps và liên kết chỉ đường đã được kiểm tra trong bản đóng gói. Bản đóng gói cũng đã được kiểm tra về liên kết đến hai trang mới, mã nhúng bản đồ và năm mục hỏi đáp. Phần hiển thị bản đồ chưa được xác minh trực tiếp trên trình duyệt.

Bản website đã triển khai lên Sites ở chế độ riêng tư. Để hoàn tất hồ sơ nộp theo đề, cần đường dẫn GitHub công khai chứa mã nguồn và báo cáo, cùng đường dẫn website mà giảng viên có quyền truy cập.

## 8. Nguồn tư liệu

- Logo Passio Coffee từ tệp `images/logo.webp` do người dùng cung cấp.
- Thông tin thương hiệu và ảnh quầy pha chế. [Passio Coffee](https://passio.jobday.vn/) · [Ảnh cửa hàng trên Tripadvisor](https://www.tripadvisor.com/Restaurant_Review-g293925-d26835799-Reviews-Passio_D_Di_n_Bien_Ph-Ho_Chi_Minh_City.html)
- Địa chỉ cửa hàng tại 24C Phan Đăng Lưu. [Foody](https://www.foody.vn/ho-chi-minh/passio-coffee-24c-phan-dang-luu)
- Video nhúng về rang và pha cà phê. [Passio Coffee Vietnam, Bühler Group](https://www.youtube.com/watch?v=4LYHo-kXTuk)
- Ảnh minh họa đồ uống từ Unsplash. [Cà phê](https://images.unsplash.com/photo-1461023058943-07fcbe16d735) · [Trà](https://images.unsplash.com/photo-1556679343-c7306c1976bc) · [Đá xay](https://images.unsplash.com/photo-1572490122747-3968b75cc699)
- Thư viện dùng trong dự án. [sql.js](https://github.com/sql-js/sql.js/) · [QR Code Generator](https://github.com/kazuhikoarase/qrcode-generator)

