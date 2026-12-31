# Đề xuất API cho frontend V59

Tài liệu thiết kế cho giai đoạn backend. Các đường dẫn bên dưới chưa được frontend gọi. `src/services/api.ts` hiện trả về Resource có status `unavailable` và mã BACKEND_UNAVAILABLE, không có dữ liệu hoặc kết quả ghi giả. Có thể thay transport sau khi thống nhất và triển khai contract. Request dùng JSON trừ upload multipart. Kiểu giao tiếp FE nằm trong `src/types/api.ts`.

## Quy ước chung

- Base URL dự kiến `/api/v1`. ID thực thể là UUID, timestamp ISO 8601, tiền VND bigint truyền bằng string. ID bài vật phẩm đồng nhất với listing.post_id.
- List request nhận `cursor`, `limit` từ 1 đến 50, query và bộ lọc theo module. Response `{ items, next_cursor, total }`, total có thể null. Cursor mờ do server sinh và cần thứ tự ổn định theo created_at, id. Frontend áp dụng AbortSignal khi transport HTTP được nối.
- Response đơn `{ data }`. Lỗi `{ error: { code, message, fields?, request_id? } }`. Mã HTTP dự kiến 400/422 validation, 401 hết phiên, 403 thiếu quyền, 404 không tồn tại hoặc không được đọc, 409 xung đột trạng thái, 413 quá kích thước, 429 giới hạn, 503 dịch vụ chưa khả dụng.
- Server xác thực phiên và kiểm tra quyền sở hữu, thành viên, chặn và role. Hai role USER và ADMIN. UI admin mở trực tiếp được dưới dạng shell chưa xác thực, không cấp quyền dữ liệu hay quyền ghi.
- Cần thống nhất session cookie HttpOnly/Secure/SameSite và CSRF với backend. Frontend không lưu token, mật khẩu, hồ sơ hoặc dữ liệu nghiệp vụ vào localStorage/sessionStorage.
- Mọi POST tạo thực thể và thay đổi trạng thái cần chống gửi trùng qua Idempotency-Key hoặc bảo đảm tương đương trên server. FE chỉ báo thành công sau khi nhận kết quả thành công thật.

## Auth

| Method và path dự kiến | Request | Response | Quyền và lỗi đặc thù |
| --- | --- | --- | --- |
| POST /auth/register | email, password, display_name, terms_version_id | user_id, verification_challenge_id, expires_at | Khách, chỉ tạo USER, email trùng và giới hạn gửi |
| POST /auth/login | email, password, remember | user, session_expires_at | Khách, tài khoản bị khóa, thông tin sai |
| GET /auth/session | Không | user, preferences hoặc 401 | Phiên hiện tại |
| POST /auth/logout | Không | Kết quả thu hồi phiên | Phiên hiện tại |
| POST /auth/email/verify | challenge_id, code | verified_at | Code 6 chữ số, dùng một lần, quá hạn hoặc quá số lần thử |
| POST /auth/email/resend | challenge_id | challenge_id, expires_at, resend_after | Rate limit, không trả mã về FE |
| POST /auth/password/forgot | email | challenge_id?, resend_after | Response không tiết lộ email đã đăng ký |
| POST /auth/password/reset | reset_token hoặc challenge_id và code, new_password | Kết quả đổi mật khẩu | Server kiểm tra quyền reset và thu hồi phiên theo chính sách |
| POST /auth/password/change | current_password, new_password | Kết quả đổi mật khẩu | Phiên thật và xác minh mật khẩu hiện tại |
| GET /auth/google/start | return_to đã whitelist | Redirect OAuth | Server quản lý state, nonce và callback |
| GET /auth/google/callback | code, state | Redirect đã kiểm tra | Xác minh provider và liên kết auth_identities |

Các màn auth có URL độc lập. Mở trực tiếp verify/reset khi chưa có challenge vẫn xem được form, submit báo backend chưa kết nối. Khi tích hợp cần báo challenge thiếu/hết hạn và dẫn về yêu cầu mã. Chỉ chuyển sang bước sau sau khi server xác nhận bước hiện tại.

## Profile và media

| Method và path dự kiến | Request | Response | Quyền |
| --- | --- | --- | --- |
| GET /profiles/:id | UUID | PublicProfile | Theo ACL, chỉ trường công khai từ v_public_profiles |
| GET /me/profile | Không | Hồ sơ riêng và thông tin sinh viên | Chủ tài khoản |
| PATCH /me/profile | display_name, bio, public_email, student_code, cohort, major_id hoặc faculty_id, avatar_preset_id hoặc avatar_media_id, cover_media_id, avatar_x/y, cover_x/y | Hồ sơ cập nhật | Chủ tài khoản, tọa độ 0–100 |
| PATCH /me/preferences | theme LIGHT/DARK/SYSTEM, about_sound | Preferences | Chủ tài khoản |
| GET /avatar-presets, /faculties, /majors | faculty_id tùy chọn | List danh mục | Theo chính sách public |
| POST /media | File và mục đích avatar/cover/post/message | Media với UUID, URL phục vụ có quyền phù hợp | Phiên, giới hạn MIME/size và kiểm tra file thật |
| DELETE /media/:id | UUID | Kết quả xóa | Chủ file, kiểm tra tham chiếu |
| POST /me/blocks | blocked_id | Quan hệ chặn | Phiên |
| DELETE /me/blocks/:id, GET /me/blocks | Cursor khi list | Kết quả hoặc list | Chủ tài khoản |

Ảnh ở form FE chỉ là xem trước trong memory. Backend lưu object_key và metadata, FE không gửi Base64 vào profile. Avatar tùy chỉnh và preset loại trừ nhau. Khoa được suy ra từ major khi đã chọn ngành. Hồ sơ công khai loại bỏ email đăng nhập, student_code, cohort, hash và token.

## Feed, listing và comment

| Method và path dự kiến | Request | Response và quy tắc |
| --- | --- | --- |
| GET /posts | kind, query, cursor, limit | PageResult<Post>, lọc HIDDEN/DELETED và chặn theo ACL |
| GET /posts/:id | UUID | Post và engagement |
| POST /posts | kind, title?, body, media_ids | Post ACTIVE ngay, tối đa 3 ảnh chia sẻ |
| PATCH /posts/:id, DELETE /posts/:id | Trường sửa, lý do nếu cần | Chủ bài, xóa mềm |
| GET /listings | kind, category_id, condition, min_price, max_price, sort, query, cursor, limit | PageResult<Listing> từ v_marketplace |
| GET /listings/:id | UUID | Listing gắn cùng Post UUID |
| POST /listings | title, body, kind, category_id, price?, condition?, wanted_category_id?, wanted_description?, media_ids | Tạo posts + listings + media trong transaction, ACTIVE ngay |
| PATCH /listings/:id | Trường sửa | Chủ bài, chặn sửa khi đã giữ chỗ/hoàn thành |
| POST /posts/:id/likes, DELETE /posts/:id/likes/me | Không | Trạng thái thích và engagement chính xác |
| POST /posts/:id/bookmark, DELETE /posts/:id/bookmark | Không | Trạng thái lưu theo user |
| POST /posts/:id/shares | Kênh nếu có | Ghi nhận chia sẻ thật |
| GET /posts/:id/comments | Cursor | Comment và reply trong cùng bài |
| POST /posts/:id/comments | body, parent_comment_id? | Comment thật |
| PATCH /comments/:id, DELETE /comments/:id | body khi sửa | Chủ comment, soft delete |
| POST /comments/:id/likes, DELETE /comments/:id/likes/me | Không | Trạng thái thích comment |
| GET /me/posts, /me/listings, /me/bookmarks | Filter và cursor | Danh sách riêng |

SALE cần price > 0 và ít nhất 1 ảnh. EXCHANGE cần nhu cầu đối ứng và ít nhất 1 ảnh. GIVEAWAY price null. WANTED ngân sách tùy chọn, 0 chuẩn hóa null, không có tình trạng vật phẩm. Listing tối đa 5 ảnh. Backend kiểm tra quyền file và toàn vẹn transaction theo V59.

## Communities, chat và matching

| Method và path dự kiến | Request | Response và quyền |
| --- | --- | --- |
| GET /communities | topic, scope all/joined/mine, query, cursor | PageResult<Community> |
| GET /communities/:id, GET /communities/:id/members | UUID và cursor | Nhóm và thành viên theo ACL |
| POST /communities | name, description, topic, avatar_media_id? | Tạo nhóm, chủ nhóm và group conversation theo transaction/trigger V59 |
| POST /communities/:id/join, DELETE /communities/:id/membership | Không | Kết quả tham gia/rời, chủ nhóm không rời sai quy tắc |
| GET /conversations | kind, query, cursor | Chỉ hội thoại được phép đọc |
| POST /conversations/direct | other_user_id | Tái sử dụng cặp UUID duy nhất |
| GET /conversations/:id/messages | cursor, limit, query? | PageResult<Message>, kiểm tra thành viên và chặn |
| POST /conversations/:id/messages | kind, body?, media_ids?, reply_to_message_id?, related_post_id?, sticker_code? | Message thật, kiểm tra cùng hội thoại và quyền media |
| POST /messages/:id/reaction, DELETE /messages/:id/reaction | emoji | Một reaction/người/tin |
| PUT /conversations/:id/read | last_read_message_id | Trạng thái đã đọc thật |
| GET /matching | listing_id?, cursor, limit | Ứng viên từ category đối ứng và trạng thái, không trả điểm 96% giả |

Realtime tương lai gửi message.created, message.updated và read.updated chỉ cho thành viên hợp lệ. Typing/presence không lưu vào DB và không mô phỏng khi chưa có transport. Upload voice/file theo media API, microphone chỉ bắt đầu sau thao tác người dùng cấp quyền.

## Trades và notifications

| Method và path dự kiến | Request | Response và quy tắc |
| --- | --- | --- |
| GET /me/trades, GET /trades/:id | Filter/cursor | Trade receipt và timeline thật |
| POST /trades | listing_id, offered_listing_id?, price?, message | PENDING, snapshot tiêu đề/hình thức do server |
| POST /trades/:id/accept, /reject, /cancel | Lý do nếu cần | Kiểm tra đúng actor và state, 409 khi bị giữ chỗ |
| POST /trades/:id/confirm | Không nhận actor_id từ FE | Chỉ xác nhận phía của người gọi, hai bên đủ thì COMPLETED |
| POST /trades/:id/reviews | rating 1–5, body? | Chỉ sau khi hoàn thành và một đánh giá/người/giao dịch |
| GET /notifications | kind, unread, cursor | Danh sách của phiên hiện tại |
| PUT /notifications/:id/read, PUT /notifications/read-all | Không | Thời điểm read_at thật |

ACCEPTED với một phía xác nhận hiển thị CONFIRMING theo view, không thêm trạng thái enum. Server xử lý claim và khóa đồng thời, không tin trạng thái gửi từ UI. Không xử lý thanh toán trực tuyến.

## Admin và reports

| Method và path dự kiến | Request | Response và quyền |
| --- | --- | --- |
| POST /reports | Đúng một target user/post/comment/group/message, reason, detail? | Report OPEN của người gửi |
| GET /admin/overview | period | Số liệu tổng hợp thật, ADMIN |
| GET /admin/users, /listings, /communities, /posts, /comments, /trades, /reports, /categories, /audit | query, status, sort, cursor | List theo module, ADMIN |
| GET /admin/:module/:id | UUID | Chi tiết và lịch sử được phép đọc, ADMIN |
| POST /admin/users/:id/suspend, /unsuspend, /verification/revoke | reason, suspended_until? | Thay đổi hợp lệ và audit trong transaction |
| POST /admin/posts/:id/hide, /restore, /delete | reason | Hậu kiểm posts/listings dùng chung ID |
| POST /admin/comments/:id/hide, /restore, /delete | reason | Hậu kiểm comment |
| POST /admin/communities/:id/hide, /restore, /delete | reason | Hậu kiểm nhóm |
| POST /admin/reports/:id/resolve | resolution, action, reason | REVIEWING/RESOLVED/DISMISSED và tác động đối tượng theo quyền |
| POST /admin/trades/:id/notes | body | Ghi chú tranh chấp, không xác nhận thay hai bên |
| POST /admin/categories, PATCH /admin/categories/:id | name, description?, icon, sort_order, enabled | Kiểm tra unique và quan hệ tham chiếu |
| GET /admin/settings, PATCH /admin/settings | max_posts_per_day, reports_enabled | Settings thật và audit |
| GET/POST /admin/moderation-terms, DELETE /admin/moderation-terms/:id | term, enabled | Hậu kiểm theo cấu hình |

Đây là contract đề xuất cần thống nhất naming với backend. Quyền server áp dụng cho mọi endpoint quản trị. Không trả PII không cần thiết, hash mật khẩu hoặc token qua các response FE. Audit không ghi bí mật. Tạo ADMIN qua CLI backend có xác thực ở nhiệm vụ backend sau.
