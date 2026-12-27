# BAV Connect — Soft Campus | Frontend V35

Bản xuất của giao diện demo đã duyệt (Site V35), dành cho monorepo BAV Connect v1.0. Chạy độc lập với dữ liệu giả lập; không yêu cầu PostgreSQL, Express, JWT, Google OAuth, Cloudinary hoặc Socket.IO khi trải nghiệm.

## Khởi chạy

- Dùng Node.js LTS tương thích với repo (khuyến nghị dòng 22; giữ nguyên `.nvmrc` ở root nếu phù hợp). 
- Tại thư mục `frontend/`:

```sh
npm ci
npm run dev
```

Truy cập http://localhost:3000. Với port khác, dùng `npm run dev -- --port 3001`.
Các URL thử nhanh: `/#home`, `/#marketplace`, `/#community`, `/#messages`, `/#dashboard`, `/#about`, `/#terms`, `/#login`.
Không nhập Gmail, mật khẩu hoặc thông tin sinh viên thật vào prototype.

```sh
npm run check:prototype
npm run build
npm run typecheck
npm start
```

Typecheck kiểm tra phần TypeScript/Next. Check:prototype kiểm tra cú pháp runtime JS và asset. Build production phục vụ bằng Next; nếu chỉ muốn xuất HTML tĩnh, tùy chọn `STATIC_EXPORT=true` trong config (không cần cho tích hợp backend).

## Thay frontend cũ trong repository

1. Commit hoặc backup các thay đổi chưa commit của repo; giữ lại frontend cũ ngoài repo hoặc trên branch backup. Không xóa backend, database, migrations, docs, AGENTS.md cấp root, .github, scripts, docker-compose.yml hay .env.
2. Giải nén ZIP: có đúng một thư mục gốc là `frontend/`. Di chuyển frontend cũ ra ngoài repo rồi đặt folder mới tại `<repo>/frontend/`. Không ghi đè chồng lên frontend cũ (dễ sót route/CSS/config hoặc dependencies).
3. Nếu repo dùng npm workspaces (root package.json có `workspaces` chứa frontend), chạy `npm install` tại root để cập nhật root package-lock.json, kiểm tra tên workspace/scripts tương thích. Nếu quản lý package độc lập, dùng `cd frontend && npm ci`.
4. Giữ .env cũ ở nơi an toàn; khôi phục biến FE cần thiết vào `frontend/.env.local` nếu có. `.env.example` chỉ chứa URL dự kiến theo docs v1.0. Không copy JWT secrets/DB password vào FE.
5. Kiểm tra package.json root, Dockerfile/Compose, CI, .nvmrc, script dev/build/lint/test, và cấu hình deploy trỏ đúng app. Bản này cung cấp dev/build/start/typecheck/check:prototype; không tự sửa root lockfile hay pipeline vì repo thật chưa được cung cấp.
6. Chạy build, thử desktop/mobile và các flow demo; sau đó xem git diff trước khi commit. Chỉ xóa backup nếu mọi kiểm tra tích hợp đạt.

## Kiến trúc và tính trung thực của export

- Next.js App Router 15.5.12, React 19, TypeScript strict ở app shell; Tailwind v4 sẵn cho component mới (không bật Preflight để không làm đổi CSS V35).
- Giao diện/logic V35 nguyên gốc vẫn chạy bằng ES modules JavaScript trong `src/features/prototype/runtime/`. TS client shell tải runtime **chỉ trên browser** sau hydration. V35 dùng hash navigation, không phải từng route React độc lập. Không gọi đây là bản rewrite React/TypeScript hoàn chỉnh.
- Giữ nguyên CSS V35, pixel font, ảnh minh họa, pegboard, light/dark, mobile floating pill dock, auth, chat nhanh, profile điện thoại, điều khoản khung thiết bị, About scroll/wifi. Phần About dùng camera ảo/canvas/CSS hiện hữu; không chuyển qua React Three Fiber. R3F/Drei/Motion/lucide/three có trong dependency baseline bản export trước để tiện phát triển, chưa được dùng bởi runtime V35.
- Không cấu hình shadcn/ui, React Hook Form, Zod, TanStack Query/Zustand hay các API thật trong runtime. Các thư viện/kiến trúc đó thuộc bước refactor/tích hợp theo docs v1.0, không giả vờ đã dùng.
- Không có Express/Sequelize bên trong FE. Không yêu cầu tạo lại 37 bảng đã hoàn thành tại Phase 02. Mọi API production phải nằm trong Express, server là nguồn sự thật cho RBAC/ownership/validation/state machine.
- Demo sử dụng dữ liệu local trong trình duyệt, email/password/Google/OTP/permissions/trade/realtime đều mô phỏng. Không có xác thực thực tế, upload server hoặc giao dịch thực. Reset demo sẽ xóa tiến độ demo. Hình ảnh sản phẩm là minh họa trừ khi người dùng tự upload local. Thông tin 5 thành viên About là placeholder cần thay bằng dữ liệu được duyệt.
- Dev mode: sau khi sửa file runtime JS, reload tab để tránh giữ listener từ HMR.

## File map

```text
frontend/
  src/
    app/
      layout.tsx            # metadata, viewport và thứ tự CSS
      page.tsx              # Next entry route
      globals.css           # Tailwind theme + utilities (không reset)
    features/prototype/
      prototype-shell.tsx   # React boundary sở hữu ba mount containers
      runtime/
        app.js              # state/mocks/routing/home/market/chat/auth/admin...
        about.js            # device tour, camera & wifi
        terms.js            # rulebook, tabs, progress
        scene.js            # voxel canvas renderer cũ (tham chiếu)
    lib/prototype-route.ts
    types/prototype.ts
  public/
    assets/                # ảnh, sprite, pixel font V35
    style.css
    ux.css
    about.css
    mobile.css
  scripts/check-prototype.mjs
  package.json
  package-lock.json
  next.config.mjs
  postcss.config.mjs
  tsconfig.json
  .env.example
```

## Định hướng Codex sau khi import

Đọc AGENTS.md và docs ở root trước. Không thay đổi thiết kế giao diện, tương tác hoặc asset đã duyệt nếu chưa được yêu cầu. Tách dần runtime thành từng feature React/TS với native Next routes và UI components dùng lại CSS/tokens hiện hữu; giữ snapshot/behavior demo làm chuẩn. Tách mock repository sang typed service adapters trước khi nối API. Auth & refresh/RBAC trước, tiếp theo listings, uploads, offers/transactions, community/conversations/messages/notifications, matching, moderation. Giữ mock mode tách khỏi server mode; không đưa thông tin đăng nhập thật vào prototype. Đồng bộ tên DTO/status/permissions với docs v1.0 và 37 model/migration đã có. Chạy typecheck, build, lint và E2E khi chúng được cấu hình, không ghi nhận bước chưa kiểm tra là đã đạt.

## Kiểm chứng bản xuất V35

- npm ci (115 packages), npm run check:prototype, npm run build, npm run typecheck: PASS.
- Next production server trả HTTP 200 cho trang chủ và các CSS/font/ảnh đã kiểm tra; chunk tương tác V35 được build.
- Static export Next.js: PASS; mở trực tiếp trên trình duyệt đã kiểm tra trang chủ, Marketplace/pegboard, popup tìm kiếm và dock pill mobile 390px.
- Các runtime ES modules, 4 CSS và mọi asset được so sánh byte-for-byte với mã nguồn Site V35 tại commit acda4e6a7de4cecae7d8cdf868bf8311feda986d.
- Chưa kiểm thử toàn bộ nghiệp vụ E2E, chưa chạy trong GitHub monorepo thật, chưa tích hợp API/DB, chưa viết lại toàn bộ runtime thành React components/TypeScript.
