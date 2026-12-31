# Project Rules: BAV Connect Backend

## Reference Documents
- Database Schema (PostgreSQL V59 - 39 tables): `../docs/database/BAV_Connect_V59_PostgreSQL.sql`
- Database Design & Data Dictionary: `../docs/database/BAV_Connect_V59_Database_Design.md` (hoặc file `.md` tương ứng trong `../docs/database/`)
- Handoff & Context: `../docs/HANDOFF_CODEX.md`
- Frontend Source: `../frontend`

## Tech Stack
- Runtime: Node.js (ESM `"type": "module"`), Express.js
- Database: PostgreSQL + Sequelize ORM (tắt hoàn toàn `sequelize.sync()`)
- Validation: Zod
- Auth: JWT + `POST /api/auth/dev-login` (cho phép test email `@hvnh.edu.vn` khi `NODE_ENV=development` trước khi gắn Google OAuth)
- AI: `@google/genai` (model `gemini-3.5-flash-lite`) cho kiểm duyệt bài đăng & gợi ý ghép nối sản phẩm/trọ
- Realtime: Socket.IO

## Database & Sequelize Rules
- Bảng đã được tạo sẵn trong PostgreSQL từ script V59. CẤM dùng `sequelize.sync()`.
- Giữ thư mục `src/migrations/` trống (kèm `.gitkeep`) chỉ dùng cho các thay đổi schema phát sinh sau V59.
- Mọi Sequelize Model phải map chính xác tên bảng, cột `snake_case` (`underscored: true`), khóa chính `UUIDV4`, và ENUM viết HOA (`'USER'`, `'ADMIN'`, `'ACTIVE'`, `'SHARE'`, `'LISTING'`, `'SALE'`, `'WANTED'`, `'EXCHANGE'`, `'GIVEAWAY'`, `'DIRECT'`, `'GROUP'`, `'POST'`, `'TEXT'`).
- Tôn trọng các DB Triggers & Constraints của V59:
  1. `profiles`: không tự gán avatar mặc định nếu user chưa chọn để trigger DB tự gán từ `avatar_presets`.
  2. `conversations`: khi tạo chat `DIRECT`, luôn sắp xếp `direct_user_a_id < direct_user_b_id` theo thứ tự chuỗi UUID.

## 6-Layer Architecture
`src/routes -> src/validators -> src/controllers -> src/services -> src/repositories -> src/models`
- `src/utils/`: chứa `ApiError`, `jwt.js`, helpers dùng chung.
- `src/middlewares/`: chứa `requireAuth`, `requireAdmin`, `validate` (Zod), `upload`, `errorHandler`.
- `src/sockets/`: tách riêng toàn bộ Socket.IO nhưng gọi lại `services/`.
