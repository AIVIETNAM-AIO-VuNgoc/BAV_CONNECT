# BAV Connect v1.0

Campus Marketplace & Community Platform dành cho sinh viên Học viện Ngân hàng. Dự án tham gia Dev Champion với giao diện Futuristic 3D Campus Marketplace.

Đọc [AGENTS.md](AGENTS.md) trước khi chỉnh sửa. [Trạng thái Project Foundation](docs/FOUNDATION-STATUS.md) ghi rõ API, module và việc còn lại. [OpenAPI](docs/openapi.yaml) mô tả các endpoint đã triển khai.

## Trình diễn giao diện

Dùng Node.js theo [`.nvmrc`](.nvmrc) và npm 10 trở lên. Chạy từ thư mục gốc.

```sh
npm ci
npm run dev:demo
```

Mở http://localhost:3000. Demo chạy độc lập và có đủ Marketplace, Trao đổi, Chi tiết, Cộng đồng, Ghép nối, Tin nhắn, Đăng nhập/Đăng ký, Bảng điều khiển, Quản trị, Thông báo và Đã lưu. Dùng danh tính giả định. Dữ liệu mô phỏng được lưu trong trình duyệt theo origin. Có thể đặt lại tại **Bảng điều khiển › Hồ sơ**.

Để chạy bản build demo, dùng `npm run build:demo` rồi `npm run start -w frontend`. Triển khai dữ liệu thật dùng `npm run build` với `NEXT_PUBLIC_APP_MODE=live` hoặc để biến này trống. Cờ frontend được chọn lúc build vì Next.js nhúng các biến `NEXT_PUBLIC_*` vào client bundle. Đặt các mode ở origin riêng khi trình diễn và vận hành song song.

## Chạy với PostgreSQL và Express

Trong `backend/.env`, dùng `DATABASE_URL` cho `bav_connect` và `TEST_DATABASE_URL` cho `bav_connect_test` trên PostgreSQL local. Giữ thông tin kết nối hiện có và điền các biến còn thiếu theo `backend/.env.example`. Có thể dùng `frontend/.env.example` làm mẫu cấu hình frontend.

```powershell
$env:NODE_ENV = 'development'
npm run db:check
npm run db:migrate
npm run db:seed
npm run dev
```

Frontend mặc định tại http://localhost:3000, API tại http://localhost:4000. Kiểm tra `GET /health/live` và `GET /health/ready`. Danh mục hệ thống có dữ liệu từ seed. Bài đăng chỉ xuất hiện khi DB chứa listing `ACTIVE`; database mới chưa có bài đăng.

Xem [hướng dẫn vận hành database](docs/DATABASE-OPERATIONS.md) để kiểm thử rollback, nạp demo và tạo tài khoản quản trị.

## Kiểm tra

```sh
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
npm exec -w frontend -- playwright install chromium
npm run test:e2e
```

Chạy kiểm thử tích hợp trên `bav_connect_test` theo [quy trình test database](docs/DATABASE-OPERATIONS.md#kiểm-thử-postgresql).

## Cấu trúc

```text
AGENTS.md
docs/          Tài liệu v1.0, OpenAPI, trạng thái triển khai
backend/       Express, Sequelize, migration, seed, test
frontend/      Next.js, prototype demo và catalog từ API
scripts/       Kiểm tra tệp thay đổi
package.json   npm workspaces
package-lock.json
```
