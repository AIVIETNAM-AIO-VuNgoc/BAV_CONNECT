# BAV Connect V59 — Bàn giao cho Codex

## Mục tiêu và phạm vi

Giữ nguyên trải nghiệm giao diện V59 đang chạy: sinh viên và Admin Console, desktop/mobile, light/dark, bài đăng và vật phẩm, nhóm/chat, hồ sơ avatar/ảnh bìa, giao dịch, giới thiệu, điều khoản. Hoàn thiện kiến trúc frontend và giao diện trước; sau đó triển khai backend ExpressJS + Sequelize + PostgreSQL theo `database/`. Chỉ có hai vai trò USER và ADMIN, bài đăng hiển thị ngay và quản trị theo hậu kiểm. Không tự thêm AI moderation, thanh toán hoặc luồng duyệt bắt buộc.

## Trạng thái thực tế

Ngày 30/12/2026, `frontend/` đã có khung **Next.js 16.5.3 App Router + React + TypeScript + Tailwind CSS**. Đây là bước chuyển tiếp, feature còn dùng template HTML và event DOM đã tách từ prototype. Renderer trang dùng React elements qua `html-react-parser`. Cần tiếp tục chuyển sang JSX, React state và component có kiểu theo feature trước khi nghiệm thu kiến trúc.

Bản gốc ở `frontend/_legacy_prototype/`, chạy bằng `npm run legacy`. Tài nguyên ở `frontend/public/`, CSS gốc được ghép đúng thứ tự vào `src/app/globals.css`. Catalog và một phần fixture ở `src/mocks/`, browser persistence và phiên demo ở `src/services/`. `src/types/database.ts` khai báo 39 row contracts và 16 enum từ SQL V59. Demo vẫn còn ID số và tên từ prototype, việc map sang UUID và quan hệ V59 còn tiếp tục.

Tài khoản, quyền admin, chat, thông báo và giao dịch được mô phỏng trong browser. Xác thực, upload server, realtime và phân quyền server thuộc giai đoạn tích hợp backend. `docs/database/*.sql` là thiết kế PostgreSQL V59, việc thực thi và kiểm thử backend cần xác minh riêng.

### Kiểm tra migration đã thực hiện

- `npm run typecheck` đã qua. TypeScript kiểm tra TS/TSX, module JS chuyển tiếp dùng `allowJs` và `checkJs: false`.
- `npm run build` đã qua, tạo trang App Router tĩnh và khởi tạo phiên demo ở client.
- Đã kiểm tra trực tiếp trang chủ, hash Marketplace, lọc Trao đổi có 3 kết quả, mở Xem nhanh, đóng bằng Escape và đổi theme LIGHT/DARK trong Chrome.
- Đã quan sát Marketplace ở viewport 390 × 844. Ma trận desktop/mobile và so sánh ảnh 1–1 vẫn còn mở tại `frontend/MIGRATION_CHECKLIST.md`.

### Các phần cần tiếp tục

- Chuyển template/parser và event DOM sang JSX/React state theo feature, hoàn thiện lifecycle cleanup và kiểm tra mount/unmount.
- Tách tiếp fixture admin/chat/notifications và áp dụng service với dữ liệu có kiểu V59.
- Hoàn thiện SYSTEM theme. Prototype có nút LIGHT/DARK, enum database có cả SYSTEM.
- Đối chiếu đầy đủ auth, avatar/crop, đăng bài/vật phẩm, nhóm/chat, giao dịch, admin, About/Terms và mọi trạng thái desktop/mobile. Bản hiện tại chưa được nghiệm thu giống 100%.

## Thứ tự triển khai đề xuất

1. Chạy prototype, rà từng route/chức năng ở desktop/mobile và ghi lại hành vi hiện có. Đặt baseline screenshot hoặc smoke test cho các luồng chính trước khi đổi framework.
2. Tách module UI và state, giảm `app.js` nguyên khối; giữ asset, font, âm thanh và tương tác. Nếu chuyển Next.js/React, chuyển theo route và so sánh UI sau mỗi bước. Không vừa chuyển framework vừa thay nghiệp vụ hàng loạt.
3. Định nghĩa kiểu dữ liệu và interface API từ SQL. Dùng UUID cho thực thể, map một bài vật phẩm sang `posts` + `listings` cùng ID; feed và Marketplace dùng chung bài gốc.
4. Xây backend riêng `backend/` sau khi FE ổn: ExpressJS, Sequelize, PostgreSQL; migrations tương đương script SQL bao gồm enum/check/FK/unique/index/trigger/view và thứ tự tạo/xóa. Không dùng `sync({alter:true})` để thay migration. Seed dữ liệu demo độc lập, không coi dữ liệu browser là database.
5. Tích hợp API theo lát cắt: auth & profile/media → feed/listings/comments → communities/messages → offers/notifications → reports/admin. Sau mỗi lát cắt, bỏ mock tương ứng và kiểm tra quyền ở server.

## Các quy tắc quan trọng khi nối BE

- JWT/session, upload, giới hạn file, hash mật khẩu, role USER/ADMIN và quyền chủ sở hữu phải kiểm tra ở backend. UI ẩn nút không phải bảo mật.
- Avatar và ảnh bìa lưu media tham chiếu user; cập nhật một nguồn dữ liệu profile để đồng bộ ở header, bài đăng, chat, hồ sơ và admin. Giữ 6 nhân vật pixel mặc định ở FE; DB chỉ cần lựa chọn/avatar media theo thiết kế.
- Post LISTING, listing và ảnh được tạo trong một transaction. SALE/EXCHANGE bắt buộc ảnh, GIVEAWAY/WANTED theo luật trong tài liệu CSDL. Ẩn/xóa bài ảnh hưởng cả feed và Marketplace.
- Comment, bookmark, like và share gắn `post_id`. Chat gửi từ bài viết gắn `related_post_id`; tin nhắn và nhóm kiểm tra tư cách thành viên, chặn, quyền truy cập.
- Đề nghị giao dịch và xác nhận hai bên phải theo state machine/claim trong SQL; không tin trạng thái gửi từ FE. Admin xử lý report, category, setting và ghi audit log; hậu kiểm, không tạo trạng thái chờ duyệt bắt buộc.
- Trigger/check trong SQL có thể cần migration SQL thô bên cạnh Sequelize. Kiểm thử trên PostgreSQL thật và thực hiện migrate/rollback/migrate + smoke test trước khi nối FE.

## Cấu trúc repo mục tiêu gọn

```text
BAV_CONNECT/
  frontend/       # nguồn giao diện và package riêng
  backend/        # tạo sau, package và config riêng
  docs/           # thiết kế, API contract, quyết định kỹ thuật
  .gitignore
  README.md
```

Không đưa `node_modules`, `dist`, cache hoặc `.env` thật lên Git. File env đặt trong thư mục riêng theo từng ứng dụng nếu framework/tooling hỗ trợ và có `.env.example`; lưu ý Next.js/Vite/Sequelize thường mặc định tìm env/config tại app root nên phải cấu hình loader tương ứng, không tự di chuyển rồi mong tool nhận.

## Tiêu chí hoàn tất FE trước BE

- Tất cả màn chính và admin hoạt động ở desktop/mobile, không lỗi console hay vỡ layout.
- UI state và mock data tập trung, dễ thay bằng API; không đặt dữ liệu người dùng trong chuỗi HTML không escape.
- Form có validation và trạng thái loading/error/empty; modal, điều hướng bàn phím và focus dùng được.
- Build chạy được; tài liệu ghi rõ phần demo còn giả lập.

## Lưu ý nguồn

Bản SQL và tài liệu trong `database/` là snapshot V59. Nếu sửa schema, cập nhật đồng bộ script, từ điển, migrations và API contract theo một phiên bản mới. Không sử dụng bản backend cũ trong gói bàn giao này.
