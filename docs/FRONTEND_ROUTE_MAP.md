# Đối chiếu route V59

Kiểm kê từ `_legacy_prototype/app.js`, `admin.js`, `social.js`, `about.js`, `terms.js` và checklist. Cây route dưới đây được chốt sau khi kiểm kê các nhánh render, authRoutes, menu admin, tab hồ sơ và modal. Trạng thái ghi nhận trước khi chuyển source.

| Màn hình/chức năng V59 | URL/hash cũ | URL Next.js | page.tsx trong src/app | Trạng thái | Ghi chú khác biệt |
| --- | --- | --- | --- | --- | --- |
| Trang chủ | /#home, / | / | (main)/page.tsx | Cần chuyển | Hero và bảng tin |
| Bảng tin Campus | /#home, section campus-feed | /feed | (main)/feed/page.tsx | Cần chuyển | Bổ sung URL cho section độc lập |
| Marketplace | /#marketplace | /marketplace | (main)/marketplace/page.tsx | Cần chuyển | Giữ bộ lọc |
| Trao đổi | /#exchange | /marketplace?type=EXCHANGE | (main)/marketplace/page.tsx | Cần chuyển | Cùng màn Marketplace, bộ lọc khác |
| Chi tiết vật phẩm | /#product/:id | /marketplace/[id] | (main)/marketplace/[id]/page.tsx | Cần chuyển | ID thực từ API tương lai |
| Đăng vật phẩm | Modal new, 3 bước | /marketplace/new | (main)/marketplace/new/page.tsx | Cần chuyển | Modal mở cùng component form |
| Sửa vật phẩm | Modal edit-listing | /marketplace/[id]/edit | (main)/marketplace/[id]/edit/page.tsx | Cần chuyển | Cần tải dữ liệu thật trước khi sửa |
| Chi tiết bài viết | /#post/:id | /posts/[id] | (main)/posts/[id]/page.tsx | Cần chuyển | Comment và share |
| Đăng bài | Modal social-compose | /posts/new | (main)/posts/new/page.tsx | Cần chuyển | Giữ lựa chọn chủ đề |
| Sửa bài | Modal social-edit | /posts/[id]/edit | (main)/posts/[id]/edit/page.tsx | Cần chuyển | Cần dữ liệu thật |
| Cộng đồng | /#community | /groups | (main)/groups/page.tsx | Cần chuyển | Danh sách và pane nhóm |
| Nhóm được chọn | community-select, group-info | /groups/[id] | (main)/groups/[id]/page.tsx | Cần chuyển | Có URL mở trực tiếp |
| Tạo nhóm | Modal new-group | /groups/new | (main)/groups/new/page.tsx | Cần chuyển | Form và validation |
| Tin nhắn | /#messages | /messages | (main)/messages/page.tsx | Cần chuyển | Direct và group |
| Hội thoại | contact, quick-contact | /messages/[id] | (main)/messages/[id]/page.tsx | Cần chuyển | Popup là giao diện phụ |
| Ghép nối | /#matches | /matching | (main)/matching/page.tsx | Cần chuyển | Bỏ điểm ghép giả |
| Thông báo | /#notifications | /notifications | (main)/notifications/page.tsx | Cần chuyển | Popup vẫn mở được |
| Hồ sơ của tôi | /#dashboard | /profile | (main)/profile/page.tsx | Cần chuyển | Khung điện thoại |
| Hồ sơ công khai | /#profile/:name | /profiles/[id] | (main)/profiles/[id]/page.tsx | Cần chuyển | Liên kết tên cũ cần BE resolve |
| Vật phẩm của tôi | dashboard tab items | /profile/items | (main)/profile/items/page.tsx | Cần chuyển | Bộ lọc trạng thái |
| Bài viết của tôi | dashboard tab posts | /profile/posts | (main)/profile/posts/page.tsx | Cần chuyển | Danh sách riêng |
| Đã lưu | /#favorites, dashboard tab saved | /favorites | (main)/favorites/page.tsx | Cần chuyển | Vật phẩm và bài viết |
| Huy hiệu và đã chặn | dashboard tab badge | /profile/badges | (main)/profile/badges/page.tsx | Cần chuyển | Bỏ huy hiệu giả |
| Sửa hồ sơ | Modal edit-profile | /profile/edit | (main)/profile/edit/page.tsx | Cần chuyển | 6 preset, ảnh và crop |
| Bảo mật | Modal security-demo | /profile/security | (main)/profile/security/page.tsx | Cần chuyển | Google và đổi mật khẩu |
| Đổi mật khẩu | Modal change-password | /change-password | (auth)/change-password/page.tsx | Cần chuyển | Bỏ mật khẩu demo |
| Giao dịch | /#offers, dashboard tab trades | /trades | (main)/trades/page.tsx | Cần chuyển | Bỏ giao dịch mẫu |
| Phiếu giao dịch | receipt trong offers | /trades/[id] | (main)/trades/[id]/page.tsx | Cần chuyển | Timeline và xác nhận chờ API |
| Đăng nhập | /#login | /login | (auth)/login/page.tsx | Cần chuyển | Validation, hiện mật khẩu |
| Đăng ký | /#register | /register | (auth)/register/page.tsx | Cần chuyển | Không tạo user giả |
| Quên mật khẩu | /#forgot-password | /forgot-password | (auth)/forgot-password/page.tsx | Cần chuyển | Không giả gửi email |
| Xác minh email | /#verify-email | /verify-email | (auth)/verify-email/page.tsx | Cần chuyển | 6 ô, paste, phím mũi tên và Backspace |
| Đặt lại mật khẩu | /#reset-password | /reset-password | (auth)/reset-password/page.tsx | Cần chuyển | Không ghi mật khẩu vào browser |
| Google OAuth | /#google-demo | /google | (auth)/google/page.tsx | Cần chuyển | Giữ màn, bỏ danh tính giả |
| Vào Campus | /#demo-access | /demo-access | (auth)/demo-access/page.tsx | Cần chuyển | Giữ đích cũ, bỏ selector tài khoản demo |
| Giới thiệu | /#about | /about | (main)/about/page.tsx | Cần chuyển | Thiết bị 3D, audio gốc |
| Điều khoản | /#terms | /terms | (main)/terms/page.tsx | Cần chuyển | Nội dung tĩnh gốc, tìm kiếm và scroll |
| Ngoại tuyến | /#offline | /offline | (main)/offline/page.tsx | Cần chuyển | Trạng thái kết nối trung thực |
| Cấm truy cập | Render errorPage 403 | /forbidden | (main)/forbidden/page.tsx | Cần chuyển | Phân quyền thật do server |
| Lỗi hiển thị | Render errorPage 500 | /system-error | (main)/system-error/page.tsx | Cần chuyển | Cùng app/error.tsx |
| Không tìm thấy | Hash không hợp lệ | URL bất kỳ | not-found.tsx | Cần chuyển | Next not-found |
| Admin tổng quan | /#admin, /#admin/overview | /admin | admin/page.tsx | Cần chuyển | Chỉ hiển thị shell chưa có phiên server |
| Admin người dùng | /#admin/users | /admin/users | admin/users/page.tsx | Cần chuyển | Bỏ tài khoản mẫu |
| Admin vật phẩm | /#admin/listings | /admin/listings | admin/listings/page.tsx | Cần chuyển | Hậu kiểm |
| Admin nhóm | /#admin/community | /admin/community | admin/community/page.tsx | Cần chuyển | Giữ nhãn Cộng đồng |
| Admin bài viết | /#admin/social | /admin/social | admin/social/page.tsx | Cần chuyển | Hậu kiểm |
| Admin bình luận | /#admin/comments | /admin/comments | admin/comments/page.tsx | Cần chuyển | Hậu kiểm |
| Admin giao dịch | /#admin/transactions | /admin/transactions | admin/transactions/page.tsx | Cần chuyển | Không xác nhận thay hai bên |
| Admin báo cáo | /#admin/reports | /admin/reports | admin/reports/page.tsx | Cần chuyển | Lý do và xác nhận |
| Admin danh mục | /#admin/categories | /admin/categories | admin/categories/page.tsx | Cần chuyển | Form thêm/sửa |
| Admin nhật ký | /#admin/audit | /admin/audit | admin/audit/page.tsx | Cần chuyển | Bỏ log mẫu |
| Admin cài đặt | /#admin/settings | /admin/settings | admin/settings/page.tsx | Cần chuyển | Không giả cấu hình đã lưu |

Modal và tương tác phụ được giữ trong component, gồm tìm kiếm toàn cục, xem nhanh, phóng ảnh, bình luận/trả lời, chia sẻ, báo cáo, đề nghị giao dịch, quản lý nhóm, tùy chọn chat, thông báo, xác nhận quản trị và hướng dẫn giao dịch. Các modal xử lý một thao tác có thể dùng chung component với trang độc lập tương ứng.

Hash cũ được đổi sang URL mới bằng router.replace ở client. Liên kết hồ sơ dùng tên từ prototype chỉ là tham số tương thích, không suy diễn thành tài khoản thật. Mọi trang có thể mở trực tiếp khi chưa có backend và hiển thị trạng thái tương ứng.
