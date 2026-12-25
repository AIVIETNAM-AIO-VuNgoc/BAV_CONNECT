# 02 — Software Requirements Specification (SRS) v1.0
## 1. Mục đích và actors
Ứng dụng web responsive, tiếng Việt, C2C campus. Thuật ngữ và trạng thái chuẩn tại 03/04; API tại 06.
| Actor | Quyền |
|---|---|
| Guest | Xem listing/post ACTIVE công khai, search; đăng ký/đăng nhập |
| STUDENT chưa verified | Quản lý hồ sơ, xác minh email/sinh viên, lưu yêu thích |
| STUDENT verified | Toàn bộ nghiệp vụ sinh viên nếu tài khoản ACTIVE |
| MODERATOR | Xử lý xác minh/report/nội dung/tranh chấp; không cấp role |
| ADMIN | Quyền moderator + cấu hình danh mục, role/permission, tài khoản, audit, analytics |
| System | Expire offer, ghi notification, tính matching/analytics, retry jobs |
Buyer/seller là vai trò theo giao dịch, không phải RBAC role.

## 2. Functional requirements
| ID | Module / yêu cầu | Ưu tiên | Acceptance criterion |
|---|---|---|---|
| FR-01 | Register/login email, Google OAuth, logout, refresh, reset | P0 | Email normalize unique; token rotate; lỗi không rò tài khoản |
| FR-02 | Xác minh email và sinh viên | P0 | Verified badge chỉ khi email hiện tại được xác minh + student verification APPROVED |
| FR-03 | Profile, block, favorites | P0 | Chỉ sửa profile mình; block ngăn chat/offer/request mới giữa hai bên |
| FR-04 | Listing CRUD, ảnh, category, search/filter | P0 | Guest chỉ thấy ACTIVE, phân trang; chủ bài xem được draft |
| FR-05 | Publish và moderation | P0 | DRAFT→PENDING→ACTIVE/REJECTED; moderator ghi lý do và audit |
| FR-06 | Offer PURCHASE/BARTER/BARTER_WITH_CASH/CLAIM | P0 | Validate loại, ownership, cash, thời hạn; tạo đề nghị mới nếu mặc cả |
| FR-07 | Accept/reject/withdraw offer | P0 | Một offer chỉ sinh một transaction; accept cạnh tranh chỉ một thành công |
| FR-08 | Transaction, meeting, cancellation, dispute | P0 | Hai bên xác nhận; giữ/giải phóng tất cả listing đồng thời |
| FR-09 | Chat 1-1, image, listing reference, read | P0 | Chỉ members xem, persist trước emit; reconnect fetch lịch sử |
| FR-10 | Notification | P0 | Lưu DB, unread/read, không gửi người không liên quan |
| FR-11 | Review | P0 | COMPLETED, một lần mỗi bên, 1–5 sao |
| FR-12 | Reports, verification, admin | P0 | Moderator có queue và audit; admin quản lý RBAC |
| FR-13 | Community post/request | P1 | 8 loại, approve trước publish, chủ chấp nhận/khước từ request |
| FR-14 | Smart Matching | P1 | Gợi ý đối ứng, không tự giao dịch; hiển thị score và lý do |
| FR-15 | Analytics/Green Impact | P1 | Đếm item vật lý của giao dịch COMPLETED, không đếm WANTED |
| FR-16 | Security/testing/release | P0 | AuthZ, race test, deployment smoke, backup & restore test |

## 3. Use cases (luồng chính và thay thế)
| UC | Actor / Trigger | Precondition | Main flow | Alternative / Postcondition |
|---|---|---|---|---|
| UC-01 Đăng ký | Guest gửi form | Email hợp lệ | Validate → hash → tạo user STUDENT + profile → gửi link | Trùng email: phản hồi chung; post: account chưa verify |
| UC-02 Login | Guest submit hoặc Google | Không suspended | Check password hoặc xác minh OAuth state/PKCE/token → cấp access & refresh | Sai thông tin: 401; rate-limit 429; post: session |
| UC-03 Xác minh | Student gửi yêu cầu | Email verified | Upload chứng cứ riêng tư → PENDING → moderator review | REJECTED có reason; gửi lại yêu cầu; post: badge sau APPROVED |
| UC-04 Listing | Verified tạo draft | ACTIVE user | Type/category/title/description/price/ảnh → save draft → publish → PENDING → approve | Validation 422/REJECTED có reason; post: ACTIVE/searchable |
| UC-05 Tìm kiếm | Guest hoặc user search | Không | Filter type/category/price/condition/q → sort/pagination → xem chi tiết | Empty state; listing không ACTIVE trả 404 cho người ngoài |
| UC-06 Offer | Verified mở listing | Không phải owner; active/unblocked | Chọn loại, giá, item và cash direction → submit → notify chủ | Loại sai/outdated 409 hoặc 422; post: PENDING |
| UC-07 Chấp nhận | Chủ listing bấm accept | Offer PENDING, chưa hết hạn | Lock listing/offer → revalidate → tạo transaction + items → RESERVED → expire/reject offer xung đột | Conflict 409; retry idempotent trả transaction cũ; post: ACTIVE transaction |
| UC-08 Hoàn thành | Hai participants | Transaction ACTIVE | Thống nhất cách gặp qua chat → từng bên xác nhận → COMPLETED khi đủ 2 | Cancel trước xác nhận; dispute nếu có bất đồng; post: item COMPLETED, review available |
| UC-09 Chat | Verified chọn liên hệ | Không block, đối tác hợp lệ | Create/reuse direct conversation → send content/image/reference → persist → emit → mark read | Nonmember 404; reconnect REST; post: message tồn tại |
| UC-10 Review | Participant | Transaction COMPLETED | Score/comment → validate unique → save → notify | Lặp 409; post: rating aggregate cập nhật khi đọc |
| UC-11 Community | Verified tạo post/request | Post ACTIVE để request | Draft → review → ACTIVE → request → owner accept/reject → chat | Owner đóng bài → withdraw/expire pending requests; post CLOSED |
| UC-12 Matching | System hoặc verified mở matches | Có listing/post ACTIVE của mình | Filter opposite type → score → top 10 → lý do → hiển thị | Không có kết quả: empty, không fabricate; post: suggestion only |
| UC-13 Moderation | Student report / moderator review | Đối tượng truy cập được | Report → queue → IN_REVIEW → action → RESOLVED/DISMISSED + audit | Conflict 409 nếu đã xử lý; không truy cập thông tin ngoài mục đích |
| UC-14 Admin | ADMIN mở dashboard | Permission | Filter user/report/transaction/category/analytics → update có audit | Action invalid 403/409; không sửa giao dịch bằng CRUD tùy ý |

## 4. Non-functional requirements (mục tiêu kiểm thử)
- Security: JWT access ngắn hạn, opaque refresh hash, cookie HttpOnly/Secure production, CSRF/origin check; SQL params, Zod, authorization theo resource; rate limit auth/upload/report/chat. Không mặc định lộ student_code, email, phone hoặc bằng chứng xác minh.
- Performance: mục tiêu p95 API list/detail <500ms trên môi trường kiểm thử 100 users đồng thời, 10k listings; exclude upload/OAuth. Đo và ghi cấu hình, không tuyên bố đạt trước benchmark. Page size tối đa 100, default 20.
- Reliability: persist trước socket; reconnect bằng REST history; giao dịch ACID; graceful shutdown; backup/restore.
- Usability: mobile 360px trở lên, keyboard navigation, labels, error states, VNĐ nguyên, timezone Asia/Ho_Chi_Minh hiển thị.
- Maintainability: migrations/seeds, versioned /api/v1, module boundaries, PR và CI.
- Privacy: chứng cứ student verification private, chỉ moderator có permission; hạn lưu đề xuất 30 ngày sau quyết định; cần công bố policy và implement purge job trước pilot.

## 5. Release acceptance
Demo A/B thực hiện swap → matching → offer → accept → chat → 2 confirmations → review → Green Impact. Demo guest/search, WANTED purchase, lost/found, moderator report. Chạy test RBAC/IDOR, blocked user, email verification, offer race, duplicate confirm, rollback, uploads, mobile. UAT ít nhất 5 người (mục tiêu); không release nếu còn lỗi P0.
