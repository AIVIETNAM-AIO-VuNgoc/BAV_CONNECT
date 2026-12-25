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

1. Sao chép `.env.example` thành `.env`, `backend/.env.example` thành `backend/.env` và `frontend/.env.example` thành `frontend/.env.local`.
2. Đặt mật khẩu PostgreSQL local trong `.env`. Điền `DATABASE_URL` trong `backend/.env` theo cùng user, mật khẩu đã URL-encode, database và cổng. Giữ hostname nhất quán giữa URL frontend, `FRONTEND_ORIGIN` và URL mở trong trình duyệt.
3. Điền `JWT_SECRET` từ giá trị mới tạo bằng lệnh dưới đây. Các biến công khai phía frontend trỏ tới Express trực tiếp.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
docker compose up -d db
npm run db:migrate
npm run db:seed
npm run dev
```

Frontend mặc định tại http://localhost:3000, API tại http://localhost:4000. Kiểm tra `GET /health/live` và `GET /health/ready`. Danh mục hệ thống có dữ liệu từ seed. Bài đăng chỉ xuất hiện khi DB chứa listing `ACTIVE`; database mới chưa có bài đăng.

Compose dùng PostgreSQL 16 và volume dành riêng cho v1.0. Nếu cổng 5432 đang được dùng bởi PostgreSQL cũ, đặt `POSTGRES_PORT` và sửa `DATABASE_URL` tương ứng. Schema Prisma cũ nằm trong Git history. Việc chuyển dữ liệu từ schema cũ cần một đợt riêng với backup và ánh xạ được duyệt.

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

Để kiểm tra tích hợp, trỏ `DATABASE_URL` và `TEST_DATABASE_URL` tới cùng DB thử nghiệm loopback có tên kết thúc bằng `_test`. Dùng `NODE_ENV=test`, chạy `npm run db:migrate`, `npm run db:seed`, rồi `npm run test:integration`. CI chạy migrate → rollback → migrate trên PostgreSQL mới. Rollback thủ công chỉ bật bằng `ALLOW_DB_ROLLBACK=true` trên DB cách ly theo điều kiện trên.

## Cấu trúc

```text
AGENTS.md
docs/          Tài liệu v1.0, OpenAPI, trạng thái triển khai
backend/       Express, Sequelize, migration, seed, test
frontend/      Next.js, prototype demo và catalog từ API
.github/       CI và kiểm tra pull request
scripts/       Kiểm tra tệp thay đổi
package.json   npm workspaces
package-lock.json
docker-compose.yml
```
