# Footer và iPhone trong hồ sơ

Đo trên Chrome ở cùng kích thước và vị trí cuộn. D là desktop 1440 × 900, M là mobile giả lập 390 × 844. Ảnh footer chụp từ `/profile`, nơi dùng chung footer với các màn hình trong layout chính. Dữ liệu trong ảnh tham chiếu chỉ có ở prototype.

| Vị trí | V59 | Trước | Sau | Đã sửa hoặc kiểm tra | Khác biệt còn lại |
|---|---|---|---|---|---|
| Các trang có footer · cuối trang | [D](reference/1440/footer.webp) / [M](reference/390/footer.webp) | [D](before/1440/footer.webp) / [M](before/390/footer.webp) | [D](after/1440/footer.webp) / [M](after/390/footer.webp) | Bỏ lề 9 px thêm giữa từng liên kết. Khôi phục trạng thái dưới logo, độ rộng theo chữ và năm bản quyền 2026 của V59. | Nhãn trạng thái ghi rõ API chưa kết nối. Đường dẫn quản trị không có nhãn demo. |
| Footer · đầu khối trên mobile | [M](reference/390/footer-start.webp) | [M](before/390/footer-start.webp) | [M](after/390/footer-start.webp) | Đưa nhóm Khám phá và Tài khoản về đúng hàng bên dưới logo. | Nội dung khác ở dòng trạng thái. |
| Footer · rê chuột | [D](reference/1440/hover.webp) | [D](before/1440/hover.webp) | [D](after/1440/hover.webp) | Áp dụng cùng kiểu liên kết cho nút Hướng dẫn giao dịch. | Nhãn quản trị ngắn hơn. |
| Footer · Hướng dẫn giao dịch | [D](reference/1440/help.webp) / [M](reference/390/help.webp) | [D](before/1440/help.webp) / [M](before/390/help.webp) | [D](after/1440/help.webp) / [M](after/390/help.webp) | Khôi phục câu hỏi thứ tư, kiểm tra mở rộng, Escape và trả focus. | Hướng dẫn báo cáo nêu điều kiện chờ API. |
| `/profile` · iPhone | [D](reference/1440/phone.webp) / [M](reference/390/phone.webp) | [D](before/1440/phone.webp) / [M](before/390/phone.webp) | [D](after/1440/phone.webp) / [M](after/390/phone.webp) | Căn lại hàng cuối, nền đỏ nhạt, biểu tượng, mô tả mặc định, lớp ảnh và chỉ báo dưới màn hình. | Trạng thái khách, không mạo nhận khoa, số lượng hay phiên đăng nhập. Nút cuối là Đăng nhập. |
| `/profile` · cuộn | [D](reference/1440/phone-details.webp) / [M](reference/390/phone-details.webp) | [D](before/1440/phone-details.webp) / [M](before/390/phone-details.webp) | [D](after/1440/phone-details.webp) / [M](after/390/phone-details.webp) | Khôi phục khoảng cách 3 px trước hàng cuối. Cuộn trong khung trên desktop, cuộn theo trang ở mobile. | Chưa có thông tin cá nhân từ API. |
| `/profile` · phóng to | [D](reference/1440/avatar.webp) / [M](reference/390/avatar.webp) | [D](before/1440/avatar.webp) / [M](before/390/avatar.webp) | [D](after/1440/avatar.webp) / [M](after/390/avatar.webp) | Xem ảnh gốc trong hộp thoại. Ảnh đại diện và ảnh bìa dùng vị trí x, y từ DTO nếu có. | Kiểm tra với avatar pixel mặc định. Chưa thể kiểm chứng ảnh cá nhân tải về từ API. |
| `/profiles/[id]` · iPhone công khai | [D](reference/1440/public.webp) / [M](reference/390/public.webp) | [D](before/1440/public.webp) / [M](before/390/public.webp) | [D](after/1440/public.webp) / [M](after/390/public.webp) | Khôi phục ba nút Nhắn tin, Báo cáo và Chặn. Giữ ba hàng dữ liệu công khai. | Không có dữ liệu tài khoản thật. Báo cáo và Chặn chuyển khách đến đăng nhập. Phần nội dung bên cạnh không nằm trong đợt đối chiếu này. |

## Kích thước thực đo

Đơn vị CSS px. Các ô theo thứ tự **trước → sau / V59**.

| Vùng | Desktop | Mobile |
|---|---|---|
| Chiều cao footer | 345,5 → 309,5 / 309,5 | 873,4 → 836,4 / 836,4 |
| Vị trí dòng bản quyền so với đầu footer | 286,5 → 250,5 / 250,5 | 705,4 → 668,4 / 668,4 |
| Chiều cao iPhone | 788 → 788 / 788 | 892,6 → 895,6 / 895,6 |
| Nhóm tác vụ cá nhân | 260 → 263 / 263 | 260 → 263 / 263 |
| Vị trí thông tin so với đầu iPhone | 660,6 → 663,6 / 663,6 | 658,6 → 661,6 / 661,6 |
| Quãng cuộn trong khung | 107 → 110 / 110 | 0 → 0 / 0 |
| Nhóm tác vụ công khai | 104 → 159 / 159 | 104 → 159 / 159 |

## Tương tác

- Kiểm tra mở và đóng từng câu hỏi hướng dẫn trên [desktop](after/1440/faq.json) và [mobile](after/390/faq.json).
- Nhật ký các phép đo và chạm trên [desktop](after/1440/state.json) và [mobile](after/390/state.json). Ảnh chụp bố cục dùng thiết lập giảm chuyển động.
- Kiểm tra riêng khi cho phép chuyển động trên [desktop](after/1440/interactions.json) và [mobile](after/390/interactions.json). Hiệu ứng rê chuột theo cascade của V59. Trên desktop, quy tắc cố định khung của workspace đặt transform về none.
- Giao diện tối của [iPhone desktop](after/1440/dark-phone.webp), [iPhone mobile](after/390/dark-phone.webp), [footer desktop](after/1440/dark-footer.webp) và [footer mobile](after/390/dark-footer.webp).
- Ảnh minh họa vùng dùng chung trên tab `/profile`. Các tab Bài viết, Vật phẩm của tôi, Giao dịch, Đã lưu và Huy hiệu dùng cùng component iPhone. Chưa thử trên thiết bị iOS vật lý.
