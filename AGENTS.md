# AGENTS.md — BAV Connect v1.0
Áp dụng cho toàn bộ repository và mọi AI coding agent. Ngôn ngữ tài liệu/UI mặc định: tiếng Việt; code, identifier, commit: tiếng Anh.

## Mission
Campus Marketplace & Community Platform cho sinh viên Học viện Ngân hàng. Ưu tiên sản phẩm chạy thật, demo hoàn chỉnh, bảo mật, dữ liệu nhất quán. Không xây payment, shipping, inventory, social graph, microservices trong v1.

## Đọc trước khi code
1. [Product Vision](docs/01-PRODUCT-VISION.md), [SRS](docs/02-SRS.md) và [Business Rules](docs/03-BUSINESS-RULES.md).
2. [Database Design](docs/04-DATABASE-DESIGN.md) là nguồn chuẩn tên bảng, cột, constraint, trạng thái.
3. [Architecture](docs/05-SYSTEM-ARCHITECTURE.md), [API](docs/06-API-SPECIFICATION.md) là contract giữa FE/BE.
4. [UI/UX](docs/07-UI-UX-GUIDELINES.md), [Conventions](docs/08-CODING-CONVENTIONS.md).
5. [Backlog](docs/09-PRODUCT-BACKLOG.md), [Deployment](docs/10-DEPLOYMENT-GUIDE.md).

## Quy tắc bắt buộc
- Next.js App Router/TypeScript; Express JS ESM; Sequelize/PostgreSQL; migrations/seeders CommonJS .cjs nếu dùng sequelize-cli. Monorepo backend/ frontend/. Không dùng Next API thay backend.
- Không tự ý đổi public contract, DB, role, status hoặc phạm vi. Nếu phát hiện mâu thuẫn: ghi rõ, đề xuất patch đồng bộ tất cả tài liệu liên quan trước khi sửa. Không thêm dependency trùng chức năng; ghi lý do cho dependency mới.
- PK UUID; business code sequence ở DB, không dùng COUNT/MAX+1. Migration reversible; không dùng sync({alter:true}) hoặc force trong môi trường có dữ liệu.
- Router → middleware → controller → service → repository → model. Mọi kiểm tra quyền/ownership và trạng thái ở server. Không tin user_id/role từ client.
- Các chuyển trạng thái giao dịch phải atomic, khóa tất cả listing liên quan theo thứ tự UUID, chống giao dịch kép; emit socket sau commit.
- Không log token, mật khẩu, thông tin xác minh; không commit .env; không tự triển khai production hoặc chạy lệnh phá dữ liệu.
- Validate Zod, lỗi chuẩn API; pagination, không N+1, index phù hợp. UI responsive, loading/empty/error, accessibility.
- Không giả định email trường/domain, credentials, deadline hay dữ liệu thực. Dữ liệu demo phải giả lập và có cờ demo; tách môi trường.

## Workflow mỗi task
1. Đọc task và docs liên quan; kiểm tra repo hiện trạng; xác định acceptance criteria, phạm vi.
2. Implement vertical slice nhỏ nhất có đầy đủ migration/model/API/UI/test nếu cần. Tái sử dụng những gì đã có.
3. Chạy lint, test, build phù hợp; kiểm tra migration up/down trên DB thử nghiệm, phân quyền, lỗi và concurrency. Không báo pass nếu chưa chạy.
4. Cập nhật docs khi contract thay đổi được duyệt; báo files, migration, env mới, kết quả test và vướng mắc.
5. Không tự merge/push/deploy nếu không được yêu cầu.

## Definition of Done
Acceptance criteria đạt; API/DB/UI thống nhất; kiểm thử happy path, lỗi, forbidden; không secret hoặc mock ngầm trong production; kiểm tra responsive; PR có hướng dẫn test, rollback, screenshot nếu UI. Nếu môi trường không hỗ trợ chạy test, ghi rõ và cung cấp lệnh.
