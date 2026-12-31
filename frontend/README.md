# BAV Connect V59 · Frontend

Ứng dụng dùng Next.js App Router, React và TypeScript. Mỗi màn có `page.tsx` trong `src/app`. Các URL như `/marketplace`, `/groups` và `/admin/users` mở trực tiếp được. Liên kết hash V59 cũ được chuyển sang route tương ứng.

## Chạy local

Từ thư mục `frontend/`, chạy `npm ci` rồi `npm run dev`. Mở [localhost:3000](http://localhost:3000). Để chạy bản production, dùng `npm run typecheck`, `npm run build` và `npm start`. Mở prototype ở [localhost:5173](http://localhost:5173) bằng `npm run legacy` trong terminal khác.

## Đối chiếu giao diện

[Bảng đối chiếu giao diện trên desktop và mobile](../docs/v59-ui/README.md) có ảnh prototype, ảnh trước/sau và các giới hạn của từng phép so sánh. `_legacy_prototype/` là bản tham chiếu độc lập. Tài nguyên ảnh, font pixel, sáu avatar và audio dùng trong Next.js nằm trong `public/assets/`.

Bộ ảnh bổ sung gồm [footer và iPhone trong hồ sơ](../docs/v59-ui/footer-phone/README.md), [22 đường dẫn hồ sơ, quản trị và kiểm tra đổi chế độ màu](../docs/v59-ui/workspace/README.md) cùng [15 cảnh và 8 mốc chuyển động trên trang Giới thiệu](../docs/v59-ui/about/README.md). Các tab `/profile/posts`, `/profile/items`, `/profile/trades`, `/profile/saved` và `/profile/badges` dùng chung layout hồ sơ. Hai đường dẫn độc lập `/trades` và `/favorites` vẫn dùng được từ menu ba chấm.

`src/app/globals.css` chứa chín stylesheet V59 theo thứ tự trong `index.html`. Tailwind ở entry này chỉ nạp utilities. `native.css` bổ sung quy tắc cho component React. Các form tạo và chỉnh sửa vật phẩm, bài viết, tạo nhóm, chỉnh hồ sơ, bảo mật và đổi mật khẩu dùng dialog với URL riêng. Mở `/posts/new` để chọn loại bài hoặc `/posts/new?type=TEAM` để mở trực tiếp form tìm đồng đội.

## Dữ liệu

`src/services/api.ts` mô tả trạng thái `unavailable` với mã `BACKEND_UNAVAILABLE`. Danh sách và số liệu chờ API. Form vẫn kiểm tra đầu vào, ảnh chỉ được xem trước trong phiên chỉnh sửa. Trình duyệt lưu lựa chọn theme dưới khóa `bav-ui-theme`.

DTO frontend ở `src/types/api.ts` và kiểu giá trị từ SQL ở `src/types/database.ts`. Quy ước dữ liệu và giá trị enum được đối chiếu với [thiết kế V59](../docs/database/BAV_Connect_V59_Database_Design.md) và [SQL V59](../docs/database/BAV_Connect_V59_PostgreSQL.sql).
