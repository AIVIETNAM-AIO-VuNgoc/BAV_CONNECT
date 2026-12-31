# BAV Connect — Thiết kế database V59

**Đối chiếu:** mã nguồn giao diện prototype V59 (commit 20e60ae), gồm trang Bảng tin, Marketplace, Smart Matching, Cộng đồng, Tin nhắn, Hồ sơ, Thông báo, Điều khoản, Auth và Admin Console.  
**Stack đích:** PostgreSQL 18.x, ExpressJS + Sequelize, frontend Next.js. Đây là thiết kế database mới để đối chiếu với repo hiện tại, không tự động thay thế migration hoặc xóa database cũ.

## 1. Nguyên tắc

- 39 bảng, 16 ENUM, 7 view. Tất cả PK/FK đều dùng kiểu UUID; PK độc lập sinh tại database bằng `gen_random_uuid()`. Bảng mở rộng 1–1 dùng chính UUID của thực thể cha làm PK/FK.
- Tên snake_case, thời gian `timestamptz`, tiền VNĐ nguyên kiểu `bigint`. API nên truyền số tiền dạng string nếu có nguy cơ vượt phạm vi an toàn JavaScript.
- Chuẩn hóa dữ liệu theo 3NF: không lưu mảng ID, không nhân bản bài đăng Marketplace vào Feed, không lưu bộ đếm tương tác; các bản chụp tiêu đề giao dịch và tin nhắn là dữ liệu lịch sử cố ý, không phải bản sao để cập nhật đồng thời.
- Role đúng hai giá trị USER và ADMIN. USER tự đăng ký; tạo admin bằng CLI xác thực của backend.
- Hậu kiểm: đăng ngay ở trạng thái ACTIVE; không có role kiểm duyệt viên hoặc quy trình chờ duyệt. HIDDEN/DELETED là trạng thái hiển thị, tách khỏi trạng thái giao dịch.
- File gốc (avatar, ảnh bìa, ảnh bài đăng, tệp tin nhắn) lưu ở storage; DB chỉ lưu metadata + object_key, không lưu Base64. Ảnh bìa mặc định do FE render gradient.
- Không lưu giao diện pegboard, CSS, animation, bố cục mobile, nhạc giới thiệu, trạng thái typing/presence hay trang Giới thiệu trong database. Không triển khai thanh toán, kết bạn, AI moderation thật.
- Dữ liệu danh mục đào tạo seed minh họa; bổ sung danh mục chính thức trước vận hành.

## 2. Danh sách bảng và quan hệ

### A. Tài khoản và hồ sơ (13 bảng)

| Bảng | Khóa chính | FK và nhiệm vụ |
|---|---|---|
| users | id | Email đăng nhập duy nhất không phân biệt hoa thường, hash mật khẩu, role, trạng thái khóa, xác minh email |
| auth_identities | id | user_id → users; liên kết Google bằng subject ổn định |
| auth_sessions | id | user_id → users; refresh token hash, hết hạn, thu hồi phiên |
| auth_tokens | id | user_id → users; mã/token xác minh và reset, chỉ lưu hash |
| faculties | id | Danh mục khoa |
| majors | id | faculty_id → faculties; ngành thuộc khoa |
| media_assets | id | owner_id → users; key, MIME, kích thước ảnh, độ dài audio, dung lượng |
| avatar_presets | id | 6 nhân vật pixel, mã và đường dẫn asset |
| profiles | user_id | users; faculty_id, major_id, avatar_preset_id, avatar_media_id, cover_media_id; tên, bio, email công khai, mã sinh viên, khóa, xác minh |
| user_preferences | user_id | users; light/dark/system, lựa chọn âm thanh About |
| user_blocks | id | blocker_id, blocked_id → users, cặp duy nhất |
| terms_versions | id | Phiên bản và đường dẫn điều khoản |
| user_term_acceptances | id | user_id → users, terms_version_id → terms_versions; thời điểm đồng ý |

Hồ sơ có avatar_x/y và cover_x/y từ 0 đến 100, mặc định 50. FE dùng object-position tương ứng, khi mở popup dùng cùng file với object-fit: contain. Nếu chưa chọn avatar, trigger gán một trong 6 preset theo UUID. Khi chọn ảnh tùy chỉnh, đặt avatar_preset_id = NULL; khi trở về preset, đặt avatar_media_id = NULL và chọn preset (hoặc NULL để lấy mặc định). Khi chọn ngành, chỉ lưu major_id, khoa được suy ra theo majors. Nếu chưa có ngành, lưu faculty_id. Không lưu cả hai để tránh dữ liệu mâu thuẫn.

**Quyền riêng tư:** v_public_profiles chỉ trả tên, bio, public_email, khoa, ngành, trạng thái xác minh và ảnh. Không trả email đăng nhập, student_code, cohort, password_hash hay token. Email liên hệ là tùy chọn do người dùng tự công khai.

### B. Feed và Marketplace (11 bảng)

| Bảng | Khóa chính | FK và nhiệm vụ |
|---|---|---|
| categories | id | Danh mục vật phẩm, icon, thứ tự, bật/tắt |
| posts | id | author_id → users; loại bài, tiêu đề, nội dung, trạng thái hậu kiểm |
| listings | post_id | posts (1–1); category_id, wanted_category_id → categories; giá, tình trạng, hình thức, nhu cầu đối ứng |
| post_media | id | post_id → posts, media_id → media_assets; ảnh và thứ tự, ảnh số 0 làm thumbnail |
| post_likes | id | post_id, user_id; mỗi người thích một lần |
| post_bookmarks | id | user_id, post_id; lưu được cả vật phẩm và bài chia sẻ |
| post_shares | id | post_id, user_id (nullable với lượt chia sẻ của khách) |
| comments | id | post_id, author_id, parent_comment_id; trả lời trong cùng bài, xóa mềm |
| comment_likes | id | comment_id, user_id; một lượt thích duy nhất |
| listing_views | id | user_id, listing_id; thời điểm xem gần nhất |
| search_history | id | user_id; từ khóa và thời điểm tìm |

Một bài vật phẩm được tạo bằng INSERT posts (kind LISTING) + INSERT listings dùng cùng UUID + INSERT post_media trong cùng transaction. Bài chia sẻ chỉ cần posts và ảnh tùy chọn. Bảng tin lấy posts, Marketplace lấy v_marketplace. Trạng thái HIDDEN/DELETED đồng bộ vì dùng chung ID; like/comment/bookmark cũng dùng chung post_id.

- SALE: giá > 0 và ít nhất một ảnh.
- EXCHANGE: có nhu cầu đổi (text hoặc danh mục) và ít nhất một ảnh; tiền bù nằm trong đề nghị.
- GIVEAWAY: giá NULL (hiển thị Miễn phí); ảnh không bắt buộc.
- WANTED: ngân sách tùy chọn; nếu FE gửi 0 thì chuyển thành NULL; không có tình trạng vật phẩm.
- Tối đa 5 ảnh vật phẩm, 3 ảnh bài chia sẻ; ảnh phải thuộc chủ bài. Trigger kiểm tra khi COMMIT.
- Không lưu nháp chưa đăng trong DB ở MVP: FE có thể tiếp tục tự lưu bản nháp. Không dùng PENDING cho posts.

### C. Cộng đồng và chat (7 bảng)

| Bảng | Khóa chính | FK và nhiệm vụ |
|---|---|---|
| community_groups | id | owner_id, avatar_media_id; nhóm công khai, chủ đề, mô tả, trạng thái |
| community_members | id | group_id, user_id; tham gia/rời nhóm |
| conversations | id | cặp người dùng UUID đã sắp thứ tự hoặc group_id duy nhất |
| messages | id | conversation_id, sender_id, reply_to_message_id, related_post_id; text/ảnh/voice/file/sticker/post |
| message_media | id | message_id, media_id; file đính kèm |
| message_reactions | id | message_id, user_id; emoji, mỗi người một reaction/tin |
| conversation_reads | id | conversation_id, user_id, last_read_message_id; trạng thái đã đọc |

Tạo nhóm tự động tạo thành viên chủ nhóm và một hội thoại GROUP. Tin nhắn cá nhân DIRECT không cần thêm bảng bạn bè. Người gửi nhóm phải là thành viên đang hoạt động. Trả lời bài đăng lưu related_post_id (dùng cả vật phẩm và chia sẻ); tiêu đề snapshot giúp hiển thị tham chiếu khi bài bị ẩn. Trả lời tin nhắn bằng reply_to_message_id, chỉ trong cùng hội thoại. Tin ảnh/voice/file và metadata đính kèm cần được insert cùng transaction. Chặn người dùng ngăn gửi trực tiếp theo cả hai chiều; API lọc thêm khi truy vấn bảng tin/chat/hồ sơ.

### D. Giao dịch (3 bảng)

| Bảng | Khóa chính | FK và nhiệm vụ |
|---|---|---|
| trade_offers | id | listing_id, proposer_id, offered_listing_id; giá, lời nhắn, trạng thái và thời điểm xác nhận |
| trade_listing_claims | listing_id | listing_id → listings, offer_id → trade_offers; mỗi vật phẩm chỉ thuộc một giao dịch giữ chỗ/hoàn thành |
| trade_reviews | id | offer_id, reviewer_id; 1–5 sao, đánh giá sau khi cả hai xác nhận |

Luồng đề nghị: PENDING → ACCEPTED → COMPLETED. ACCEPTED nhưng một bên đã xác nhận hiện CONFIRMING trong view; khi cả hai xác nhận, trigger tự chuyển COMPLETED. Có REJECTED/CANCELLED. Tại thời điểm chấp nhận, trigger giữ khóa cả vật phẩm đích và vật phẩm đem đổi. Hủy khi đã chấp nhận giải phóng giữ chỗ; giao dịch hoàn thành giữ claim để không bán lại cùng bài. Muốn đăng lại vật phẩm đã hoàn thành thì tạo bài mới.

Người mua gửi đề nghị; chủ vật phẩm chấp nhận/từ chối; mỗi bên chỉ được xác nhận phần của mình. API phải xác thực actor theo JWT, DB không thể tự biết actor nếu kết nối bằng tài khoản service chung. Không có thanh toán online. Snapshot trên trade_offers lưu tiêu đề hai vật phẩm và hình thức lúc gửi, để phiếu giao dịch không mất bối cảnh khi bài thay nội dung.

### E. Quản trị và vận hành (5 bảng)

| Bảng | Khóa chính | FK và nhiệm vụ |
|---|---|---|
| reports | id | reporter_id, assigned_admin_id; đúng một FK đích (user/post/comment/group/message); lý do, trạng thái, kết luận |
| notifications | id | recipient_id, actor_id; đích bài/bình luận/tin/đề nghị/nhóm/báo cáo tùy loại; read_at |
| audit_logs | id | actor_id; hành động, loại thực thể, UUID đích lịch sử, lý do, before/after JSONB |
| system_settings | id | updated_by_id; một dòng cấu hình, giới hạn bài/ngày và bật báo cáo |
| moderation_terms | id | created_by_id; danh sách từ khóa hậu kiểm có thể bật/tắt |

Admin dashboard lấy count theo users/posts/listings/offers/reports, không cần bảng dashboard. Quản trị người dùng khóa/mở và xác minh; vật phẩm và bài chia sẻ cùng posts; quản trị bình luận, nhóm, giao dịch, báo cáo, danh mục, nhật ký và cấu hình có dữ liệu tương ứng. Với audit_logs, entity_id không có FK đa hình có chủ đích để giữ lịch sử ngay cả khi đối tượng bị xóa. JSONB chỉ dành cho bản chụp audit, không dùng thay các bảng nghiệp vụ. Không ghi mật khẩu/token hoặc PII không cần thiết vào audit.

## 3. Sơ đồ quan hệ lõi

```mermaid
erDiagram
    USERS ||--|| PROFILES : owns
    USERS ||--o{ POSTS : authors
    USERS ||--o{ AUTH_SESSIONS : logs_in
    USERS ||--o{ USER_BLOCKS : blocks
    FACULTIES ||--o{ MAJORS : contains
    MAJORS o|--o{ PROFILES : studies
    MEDIA_ASSETS o|--o{ PROFILES : avatar_cover
    POSTS ||--o| LISTINGS : subtype
    CATEGORIES ||--o{ LISTINGS : classifies
    POSTS ||--o{ POST_MEDIA : images
    MEDIA_ASSETS ||--o{ POST_MEDIA : links
    POSTS ||--o{ COMMENTS : discussion
    COMMENTS o|--o{ COMMENTS : reply
    POSTS ||--o{ POST_LIKES : likes
    POSTS ||--o{ POST_BOOKMARKS : saved
    USERS ||--o{ COMMUNITY_GROUPS : creates
    COMMUNITY_GROUPS ||--o{ COMMUNITY_MEMBERS : includes
    COMMUNITY_GROUPS o|--|| CONVERSATIONS : group_chat
    CONVERSATIONS ||--o{ MESSAGES : contains
    USERS ||--o{ MESSAGES : sends
    POSTS o|--o{ MESSAGES : related_post
    MESSAGES ||--o{ MESSAGE_MEDIA : attachments
    LISTINGS ||--o{ TRADE_OFFERS : receives
    USERS ||--o{ TRADE_OFFERS : proposes
    TRADE_OFFERS ||--o{ TRADE_LISTING_CLAIMS : reserves
    LISTINGS ||--o| TRADE_LISTING_CLAIMS : reserved_once
    TRADE_OFFERS ||--o{ TRADE_REVIEWS : rated
    USERS ||--o{ REPORTS : reports
    USERS ||--o{ NOTIFICATIONS : receives
```

## 4. Các view API

| View | Dùng ở đâu |
|---|---|
| v_public_profiles | Hồ sơ công khai; đã loại bỏ thông tin riêng |
| v_marketplace | Marketplace, lọc vật phẩm theo trạng thái, tìm kiếm |
| v_post_engagement | Tổng like, comment, share, bookmark — không lưu count trùng |
| v_trade_receipts | Giao dịch, trạng thái CONFIRMING, phiếu và timeline |
| v_trade_reviews | Xác định người nhận đánh giá |
| v_user_badges | VERIFIED_STUDENT, GREEN_STARTER, CAMPUS_CONNECTOR dựa trên điều kiện |
| v_matching_candidates | Ghép danh mục đối ứng EXCHANGE/EXCHANGE hoặc WANTED/SALE, loại bỏ người bị chặn |

Smart Matching sử dụng dữ liệu category thực; muốn đối chiếu nhu cầu văn bản thì bổ sung service tìm kiếm theo wanted_description. Không lưu % 96 giả lập và không tạo bảng AI khi chưa triển khai.

## 5. Cách chạy trên pgAdmin / psql

1. Tạo database mới: `CREATE DATABASE bav_connect_v59 WITH ENCODING 'UTF8';` (chạy từ database postgres ngoài transaction).
2. Chọn bav_connect_v59 → Query Tool → mở file schema SQL → Execute.
3. Mở file Smoke Test SQL và Execute ở đúng database mới để kiểm tra; script rollback toàn bộ dữ liệu thử cuối cùng. Nếu gặp lỗi, chạy ROLLBACK rồi xem thông báo.
4. Kiểm kê: `SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE';` → dự kiến 39 bảng trên database trống.
5. Không chạy schema lần 2 trên database đã tạo; file cố ý không DROP hay IF NOT EXISTS đại trà để tránh che lỗi migration. Không chạy đè lên bav_connect hiện có.

Terminal thay thế:

```bash
createdb -U postgres -E UTF8 bav_connect_v59
psql -X -v ON_ERROR_STOP=1 -U postgres -d bav_connect_v59 -f BAV_Connect_V59_PostgreSQL.sql
psql -X -v ON_ERROR_STOP=1 -U postgres -d bav_connect_v59 -f BAV_Connect_V59_Smoke_Test.sql
```

**Trạng thái kiểm tra:** đã rà soát mã UI V59, kiểm tra cấu trúc định danh UUID, các FK tham chiếu bảng đã khai báo, số bảng/kiểu/view và delimiters. Môi trường tạo tài liệu không có PostgreSQL server/psql; chưa chạy thực thi DDL hoặc smoke test trên PostgreSQL thật. Vì vậy kiểm tra Query Tool ở database mới trước khi đồng bộ với repo.

## 6. Kế hoạch tích hợp Express/Sequelize

- Giữ nguyên frontend V59; không sửa trực tiếp database hiện tại 37 bảng trước khi đối chiếu migration/ERD. Tách database dev/test hiện có và database dùng để thử schema V59.
- Nếu bắt đầu mới, dùng SQL này làm baseline migration hoặc chia theo 5 module đúng thứ tự trên. Không dùng `sequelize.sync({ force: true })`; enum, view, partial indexes và các trigger viết qua migration SQL.
- Models: `DataTypes.UUID`, defaultValue `DataTypes.UUIDV4` nếu sinh phía ORM, hoặc DB default; PK dùng `id` ngoại trừ bảng 1–1 dùng `user_id` / `post_id` và claim dùng `listing_id`. Đặt `underscored: true`, cấu hình timestamps đúng từng bảng.
- Tài khoản đăng ký chỉ ROLE USER; middleware validate JWT/refresh, role/suspension/ownership. OAuth chỉ liên kết khi xác thực provider; hash Argon2id/bcrypt, OTP/reset dùng HMAC với secret hoặc cơ chế tương đương + rate limit, không lưu OTP/token thô.
- Đăng/sửa bài với Sequelize transaction; ràng buộc ảnh, MIME, upload giới hạn kích thước và kiểm tra file thật, storage private/signed URLs theo loại nội dung. Cần rollback/cleanup object storage nếu transaction thất bại.
- Tạo direct conversation dùng UUID đã sắp thứ tự, dùng unique để tránh trùng. Với group không tạo conversation/member chủ nhóm lần nữa vì trigger đã làm. Sử dụng WebSocket/Socket.IO cho realtime, typing/presence không lưu bền.
- Mọi thao tác chấp nhận/xác nhận/hủy giao dịch phải qua service bảo đảm đúng actor, kiểm tra trạng thái và khớp giá/hình thức; không ghi trade_listing_claims trực tiếp. Không sửa vật phẩm đã giữ chỗ/hoàn thành.
- Giới hạn số bài trong 24h, lọc từ khóa, phân quyền đọc ảnh/chat/hồ sơ, ẩn bài bị chặn, account suspension theo thời gian, cập nhật notification và audit cùng transaction: thuộc service. Tạo admin và phiên bản điều khoản bằng seed/CLI tách riêng. Không ghi dữ liệu thật hay mật khẩu vào demo.
- Xóa mềm bài/bình luận/nhóm/tài khoản; giữ FK lịch sử. Các thao tác xóa cứng/ẩn danh và chính sách lưu trữ cần thiết kế riêng khi thực sự triển khai production.
- Thông báo và báo cáo lưu theo user, không lưu toàn bộ localStorage demo. Lập integration test PostgreSQL cho concurrent accept, token/session, ACL, upload, thử rollback và migrate trên database test.

