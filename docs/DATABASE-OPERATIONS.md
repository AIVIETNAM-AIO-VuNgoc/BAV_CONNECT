# Vận hành Database Foundation

Schema nguồn nằm trong [Database Design v1.0](04-DATABASE-DESIGN.md). Sáu migration CommonJS quản lý 37 bảng nghiệp vụ. Sequelize CLI 6.6.5 đọc cấu hình tại `backend/.sequelizerc.cjs` và `backend/src/config/sequelize.cjs`. Model registry tại `backend/src/database/models/index.js` khởi tạo toàn bộ model trên cùng Sequelize instance.

## PostgreSQL local

Giữ kết nối hiện hành trong `backend/.env`. `DATABASE_URL` trỏ tới `bav_connect` và `TEST_DATABASE_URL` trỏ tới `bav_connect_test`. Các lệnh chọn biến theo `NODE_ENV` và xác minh lại tên database cùng schema `public` sau khi kết nối. Lệnh local yêu cầu hostname loopback. PostgreSQL phải cho phép `pgcrypto` và `pg_trgm`. Pool mặc định tối đa 5 kết nối trên mỗi Sequelize instance. Production dùng `DATABASE_SSL=true` và CA tin cậy của Node.

Chạy từ thư mục gốc bằng Node 22 theo `.nvmrc`.

```powershell
$env:NODE_ENV = 'development'
npm run db:check
npm run db:migrate:status
npm run db:migrate
npm run db:seed
npm run db:check
```

Seed hệ thống khởi tạo 3 role, 22 quyền, 39 ánh xạ quyền mặc định, 5 danh mục Marketplace và 3 danh mục Community. Chạy lại giữ nguyên ánh xạ đã được thiết lập và danh mục có cùng slug. Dùng `db:check` để thấy số quyền mặc định hiện có.

## Kiểm thử PostgreSQL

Chạy vòng lên → hoàn tác → lên trên database thử nghiệm trống trước khi nạp demo.

```powershell
$env:NODE_ENV = 'test'
npm run db:check
npm run db:migrate
npm run db:seed
npm run test:integration
$env:ALLOW_DB_ROLLBACK = 'true'
try {
  npm run db:migrate:undo
} finally {
  Remove-Item Env:ALLOW_DB_ROLLBACK
}
npm run db:migrate
npm run db:seed
$env:DEMO_MODE = 'true'
try {
  npm run db:seed:demo
  npm run test:integration
} finally {
  Remove-Item Env:DEMO_MODE
}
Remove-Item Env:NODE_ENV
```

Rollback xác minh lịch sử migration, khóa các bảng và kiểm tra dữ liệu trong cùng giao dịch ở `bav_connect_test`. Lệnh cho phép schema trống về nghiệp vụ cùng dữ liệu seed hệ thống nhận diện được. Khi bảng có dữ liệu demo, dữ liệu ngoài seed hoặc schema khác thiết kế, rollback dừng và giữ lại dữ liệu. Kiểm thử đối chiếu DDL tạo schema tham chiếu trong một giao dịch trên database test, rồi hoàn tác giao dịch đó.

Demo seed là thao tác riêng. Chạy lại giữ kịch bản đã có. Seed tạo tài khoản tổng hợp, bài bán/trao đổi/tặng/cần tìm, đề nghị, giao dịch hai xác nhận, tin nhắn, thông báo, Community và đánh giá. Cặp listing đối ứng và hai vật phẩm đã hoàn tất giao dịch là dữ liệu đầu vào cho Matching và Green Impact. Ảnh dùng sprite do frontend cung cấp. Database demo và demo dùng localStorage ở frontend là hai nguồn dữ liệu phục vụ các mục đích khác nhau.

## Tạo quản trị viên

Chạy system seed trước. Lệnh tạo tài khoản và hồ sơ mới, hash mật khẩu bằng bcrypt rồi gán role `ADMIN` trong một giao dịch. Lệnh từ chối email đã tồn tại. Chuẩn bị tên hiển thị, email và mật khẩu ít nhất 12 ký tự, tối đa 72 byte UTF-8. Nhập mật khẩu qua prompt ẩn của PowerShell.

```powershell
$env:NODE_ENV = 'development'
$env:BAV_ADMIN_EMAIL = Read-Host 'Email quản trị'
$env:BAV_ADMIN_DISPLAY_NAME = Read-Host 'Tên hiển thị'
$secret = Read-Host 'Mật khẩu quản trị' -AsSecureString
try {
  $env:BAV_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $secret).Password
  npm run admin:create
} finally {
  Remove-Item Env:BAV_ADMIN_PASSWORD, Env:BAV_ADMIN_EMAIL, Env:BAV_ADMIN_DISPLAY_NAME -ErrorAction SilentlyContinue
  $secret.Dispose()
}
```

## Mapping và vòng đời schema

- PostgreSQL sinh UUID, business code và các default. Model để PostgreSQL áp dụng `DEFAULT` khi bỏ qua giá trị lúc ghi. Sáu sequence cấp mã thuộc `users`, `listings`, `offers`, `transactions`, `community_posts` và `reports`.
- Sequelize v6 truy vấn các FK đơn qua association và dùng bảng nối đã định nghĩa cho quan hệ nhiều-nhiều. Dùng `findMessageMembership` khi cần tra membership theo cả `conversation_id` và `sender_id`. FK ghép được PostgreSQL kiểm tra.
- Kiểm soát quyền theo tài nguyên, vòng đời refresh token và các chuyển trạng thái liên bảng thuộc các module tiếp theo. Migration đã áp dụng được giữ nguyên. Mọi thay đổi schema tiếp theo dùng migration mới.
