# Trạng thái Project Foundation

Nguồn chuẩn nghiệp vụ và API là bộ tài liệu v1.0. [OpenAPI](openapi.yaml) liệt kê phạm vi endpoint có mã nguồn hiện tại.

| Module                                   | API nền tảng                                                     | Giao diện và việc còn lại                                                                                                                                        |
| ---------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Health                                   | `GET /health/live`, `GET /health/ready`                          | Probe Express và kết nối PostgreSQL                                                                                                                              |
| Danh mục                                 | `GET /api/v1/categories`                                         | Marketplace đọc cây danh mục hoạt động. Quản lý danh mục theo BAV-14                                                                                             |
| Marketplace, Exchange                    | `GET /api/v1/listings`, `GET /api/v1/listings/:id` đọc công khai | Home, Marketplace, Exchange và Chi tiết đọc dữ liệu thật. CRUD, ảnh, yêu thích, publish và hiển thị theo quyền đối với bài ở trạng thái riêng tư thuộc BAV-06/07 |
| Auth, profile, xác minh, RBAC            | Xác thực access JWT cho Socket.IO, seed roles/permissions        | Demo có đăng nhập và tài khoản mô phỏng. BAV-03/04/05 cần issuer JWT, refresh rotation, phối hợp tab, OAuth, email, hồ sơ và RBAC server cho HTTP                |
| Đề nghị và giao dịch                     | Chờ BAV-08/09                                                    | Demo có gửi, chấp nhận và xác nhận. BAV-10 kết nối nghiệp vụ thật                                                                                                |
| Chat và thông báo                        | Socket.IO có xác thực JWT và phòng cá nhân                       | Demo hoạt động cục bộ. Lịch sử, chat membership, đọc, reconnect, sự kiện thật thuộc BAV-11/12/13                                                                 |
| Community                                | Chờ BAV-16/17                                                    | Demo đăng nhu cầu và kết nối                                                                                                                                     |
| Smart Matching và Green Impact           | Chờ BAV-18/19                                                    | Demo dùng điểm và số liệu mô phỏng                                                                                                                               |
| Admin, báo cáo và kiểm duyệt             | Chờ BAV-14/15                                                    | Dashboard và quyền demo chỉ hiển thị trong chế độ demo                                                                                                           |
| Favorites                                | Chờ BAV-06/07 và BAV-16/17                                       | Demo lưu trên trình duyệt                                                                                                                                        |
| Seed demo backend, tạo admin, triển khai | Có demo seed cách ly và lệnh tạo ADMIN                           | Database chuẩn bị cho BAV-03. Staging và kịch bản trình diễn thuộc BAV-21/22                                                                                     |

## Database

- Sáu migration tạo 37 bảng theo DDL của 04, theo thứ tự Identity → Marketplace → Offers/Transactions → Community → Messaging → Moderation. UUID và business code được PostgreSQL tạo.
- Sequelize ánh xạ đủ 37 model và các quan hệ cơ sở dữ liệu. Repository và transaction nghiệp vụ bổ sung theo từng module.
- Seed hệ thống và demo có lệnh riêng. Xem [hướng dẫn vận hành database](DATABASE-OPERATIONS.md) để kiểm tra schema, nạp seed và tạo ADMIN.
- Schema Prisma từ hai commit cũ có bảng, enum, cookie và response envelope khác v1.0. Dùng một database v1 mới. Cần thiết kế chuyển dữ liệu riêng nếu dữ liệu cũ phải được giữ trong hệ thống mới.

## Phạm vi và quyết định hội nhập

- Màu sắc và bố cục lấy từ prototype đã duyệt. Tài liệu UI/UX v1.0 vẫn là tham chiếu route và trạng thái nghiệp vụ. Next App Router phục vụ các đường dẫn riêng và giữ shell demo sống qua các lần chuyển trang. Next server hỗ trợ deep link cho cả ID demo tạo trong trình duyệt.
- Workspace dùng một lockfile tại root. Các bước `npm ci` riêng lẻ và giả định CSS/token trong tài liệu v1.0 là bối cảnh lập kế hoạch. README gốc mô tả lệnh thực tế.
- Mode live là mặc định. API lỗi hiển thị trạng thái lỗi và nút thử lại. Các route nghiệp vụ chưa triển khai hiển thị trạng thái chưa khả dụng. Khi xác thực và giao dịch được triển khai, cần kiểm thử quyền, retry, transaction, upload, dữ liệu riêng tư và hai trình duyệt trước khi pilot.

## Tiếp theo

1. BAV-03 và BAV-05. Hoàn thiện account, refresh session, xác minh và kiểm tra quyền phía Express.
2. BAV-06, BAV-07 và BAV-14. Thêm quy trình nháp, ảnh, kiểm duyệt, publish và yêu thích trên schema v1.
3. BAV-08 đến BAV-13. Triển khai khóa giao dịch, chat và thông báo, sau đó chạy E2E qua hai tài khoản.
4. BAV-16 đến BAV-22. Nối Community, Matching, Green Impact và chuẩn bị staging cùng kịch bản thi.
