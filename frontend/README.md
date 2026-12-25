# BAV Connect frontend

Giao diện Futuristic 3D Campus Marketplace cho Dev Champion. Chạy các lệnh ở [README gốc](../README.md) để dùng npm workspace.

- `src/app/` cung cấp các route App Router. Các deep link demo cũ như `/#product/2` điều hướng sang `/marketplace/2`.
- `src/components/`, `src/features/` và `public/` giữ prototype, ảnh cục bộ, scene React Three Fiber tải động, CSS fallback, các chế độ sáng/tối và tương tác demo.
- `src/hooks/use-demo-app.tsx` giữ phiên demo dùng chung qua các route. Dữ liệu demo dùng khóa trình duyệt `bav-connect-proto-v1`. Form demo phục vụ trình diễn bằng thông tin giả định.
- `src/services/`, `src/schemas/`, `src/stores/` và `src/lib/api.ts` cung cấp catalog API và chuẩn bị phiên JWT trong bộ nhớ cùng Socket.IO.

Dùng `npm run dev:demo` ở thư mục gốc để trình diễn độc lập. Chi tiết phần live và các màn hình đang chờ API nằm trong [trạng thái Foundation](../docs/FOUNDATION-STATUS.md).
