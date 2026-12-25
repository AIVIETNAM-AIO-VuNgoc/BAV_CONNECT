# 04 — Database Design PostgreSQL v1.0
## Quyết định thiết kế
**37 bảng** (đính chính số 36 trong brainstorm); PostgreSQL, UUID v4 DB default, snake_case; PK thống nhất `id` cho mọi bảng, FK `<entity>_id` (thay cho PK tên dài dự kiến). Dùng UUID external URL; business code chỉ hiển thị và tra cứu. Mọi timestamp UTC timestamptz; updated_at set bởi Sequelize/service, không có trigger mặc định. Không soft-delete đại trà: dùng status, hard-delete chỉ dữ liệu phụ chưa tham chiếu/lịch sử theo policy.
- 1NF: ảnh, item, quyền, confirmations tách bảng; không nối danh sách bằng chuỗi. JSONB chỉ payload sự kiện/giải thích/cache/audit không phải nguồn relational identity.
- 2NF: bảng liên kết unique natural tuple; không lưu thuộc tính phụ thuộc một phần khóa.
- 3NF: thông tin người dùng/danh mục ở bảng tương ứng; transaction không lưu lại proposer, owner, price, offer type; review target suy ra từ participant; rating/count tính khi đọc. Cache matching/notification/audit là projection, không dùng làm source of truth. conversation_members lưu membership/read state cho đúng 2 user của canonical pair (derived materialization cần invariant service).
- FK mặc định NO ACTION (không tự cascade lịch sử), xóa ảnh/favorites/token tường minh khi được phép. FK referencing columns nên thêm index nếu query hoặc delete check cần; unique đã tạo index. Tránh hard-delete users/listings/transactions.
- Tiền VND bigint nguyên 0–1 tỷ (giới hạn sản phẩm đề xuất); JSON wire number an toàn trong giới hạn này, Sequelize BIGINT thường trả string nên serialize rõ.
- Mã USR/LST/OFR/TXN/PST/RPT-000001; không truncate khi vượt 6 chữ số; sequence gap hợp lệ.
- Xác minh sinh viên thủ công: proof asset là private, không URL công khai; purge proof sau quyết định theo policy, giữ kết quả tối thiểu. student_code normalize upper/trim ở service.
- SQL dưới đây là reference DDL để chuyển thành migrations; không thay migration bằng chạy tay trên production. Tách migration theo phụ thuộc, down drop reverse order; rollback không drop extension dùng chung.

## Data dictionary
| # | Bảng | Vai trò |
|---:|---|---|
| 1 | `users` | Tài khoản và xác thực email |
| 2 | `roles` | Vai trò hệ thống |
| 3 | `permissions` | Quyền theo resource/action |
| 4 | `user_roles` | N-N user và role |
| 5 | `role_permissions` | N-N role và permission |
| 6 | `oauth_accounts` | Liên kết tài khoản OAuth |
| 7 | `refresh_tokens` | Phiên refresh rotate theo family |
| 8 | `verification_tokens` | Token email/reset một lần |
| 9 | `user_profiles` | Hồ sơ công khai và liên hệ riêng |
| 10 | `student_verifications` | Yêu cầu xác minh sinh viên và lịch sử |
| 11 | `user_blocks` | Chặn người dùng |
| 12 | `categories` | Danh mục vật phẩm |
| 13 | `listings` | Bài đăng vật phẩm hoặc nhu cầu |
| 14 | `listing_images` | Ảnh listing (Cloudinary) |
| 15 | `listing_favorites` | Lưu yêu thích |
| 16 | `exchange_preferences` | Nhu cầu đổi của listing EXCHANGE |
| 17 | `offers` | Đề nghị và điều khoản bất biến |
| 18 | `offer_items` | Vật phẩm proposer cung cấp |
| 19 | `transactions` | Giao dịch từ accepted offer |
| 20 | `transaction_items` | Vật phẩm vật lý của giao dịch |
| 21 | `transaction_confirmations` | Xác nhận của mỗi participant |
| 22 | `transaction_status_histories` | Lịch sử trạng thái giao dịch |
| 23 | `community_categories` | Danh mục kết nối bổ sung (tag chủ đề) |
| 24 | `community_posts` | Bài đăng nhu cầu kết nối |
| 25 | `community_post_images` | Ảnh bài kết nối |
| 26 | `community_requests` | Đề nghị kết nối |
| 27 | `community_favorites` | Lưu bài kết nối |
| 28 | `conversations` | Direct chat: cặp canonical là natural key |
| 29 | `conversation_members` | Membership + read cursor |
| 30 | `messages` | Tin nhắn trực tiếp |
| 31 | `message_attachments` | Ảnh tin nhắn (private access) |
| 32 | `notifications` | Thông báo riêng từng user |
| 33 | `reviews` | Đánh giá participant sau giao dịch |
| 34 | `matching_results` | Cache cặp gợi ý có hướng |
| 35 | `reports` | Báo cáo một đối tượng |
| 36 | `moderation_actions` | Hành động kiểm duyệt có target FK |
| 37 | `audit_logs` | Append-only audit cho security/admin |
## ERD — các quan hệ chính
Mỗi FK trong DDL xác định quan hệ N:1 (nullable = optional); UNIQUE FK là 1:1 tối đa, N-N qua bảng nối. Hai ERD dưới đây là logical overview; toàn bộ FK/cardi­nality chính xác theo DDL.
```mermaid
erDiagram
 USERS ||--o{ USER_ROLES : has
 ROLES ||--o{ USER_ROLES : assigned
 ROLES ||--o{ ROLE_PERMISSIONS : grants
 PERMISSIONS ||--o{ ROLE_PERMISSIONS : contains
 USERS ||--o| USER_PROFILES : has
 USERS ||--o{ STUDENT_VERIFICATIONS : submits
 USERS ||--o{ OAUTH_ACCOUNTS : links
 USERS ||--o{ REFRESH_TOKENS : owns
 USERS ||--o{ VERIFICATION_TOKENS : requests
 USERS ||--o{ LISTINGS : posts
 CATEGORIES ||--o{ LISTINGS : classifies
 LISTINGS ||--o{ LISTING_IMAGES : includes
 LISTINGS ||--o{ LISTING_FAVORITES : saved
 USERS ||--o{ LISTING_FAVORITES : saves
 LISTINGS ||--o{ EXCHANGE_PREFERENCES : wants
 LISTINGS ||--o{ OFFERS : receives
 USERS ||--o{ OFFERS : proposes
 OFFERS ||--o{ OFFER_ITEMS : includes
 LISTINGS ||--o{ OFFER_ITEMS : offered
 OFFERS ||--o| TRANSACTIONS : becomes
 TRANSACTIONS ||--|{ TRANSACTION_ITEMS : contains
 LISTINGS ||--o{ TRANSACTION_ITEMS : reused
 TRANSACTIONS ||--o{ TRANSACTION_CONFIRMATIONS : confirmed
 USERS ||--o{ TRANSACTION_CONFIRMATIONS : confirms
 TRANSACTIONS ||--o{ TRANSACTION_STATUS_HISTORIES : records
 TRANSACTIONS ||--o{ REVIEWS : rated
 USERS ||--o{ REVIEWS : writes
```
```mermaid
erDiagram
 USERS ||--o{ COMMUNITY_POSTS : posts
 COMMUNITY_CATEGORIES o|--o{ COMMUNITY_POSTS : classifies
 COMMUNITY_POSTS ||--o{ COMMUNITY_POST_IMAGES : includes
 COMMUNITY_POSTS ||--o{ COMMUNITY_REQUESTS : receives
 USERS ||--o{ COMMUNITY_REQUESTS : sends
 USERS ||--o{ COMMUNITY_FAVORITES : saves
 COMMUNITY_POSTS ||--o{ COMMUNITY_FAVORITES : saved
 USERS ||--o{ CONVERSATION_MEMBERS : joins
 CONVERSATIONS ||--|{ CONVERSATION_MEMBERS : contains
 CONVERSATIONS ||--o{ MESSAGES : receives
 USERS ||--o{ MESSAGES : sends
 MESSAGES ||--o{ MESSAGE_ATTACHMENTS : includes
 USERS ||--o{ NOTIFICATIONS : receives
 USERS ||--o{ REPORTS : files
 REPORTS o|--o{ MODERATION_ACTIONS : resolves
 USERS ||--o{ MODERATION_ACTIONS : performs
 USERS o|--o{ AUDIT_LOGS : records
 LISTINGS o|--o{ MATCHING_RESULTS : source
 COMMUNITY_POSTS o|--o{ MATCHING_RESULTS : source
 USERS ||--o{ USER_BLOCKS : blocks
```
### ERD đầy đủ theo foreign key (physical relationship view)
Các cạnh cùng cặp bảng biểu thị FK khác nhau qua nhãn cột; quan hệ self-FK có thể được renderer bố trí vòng. PK/FK attributes và unique constraints chính xác trong DDL.
```mermaid
erDiagram
 USERS ||--o{ USER_ROLES : user_id
 ROLES ||--o{ USER_ROLES : role_id
 ROLES ||--o{ ROLE_PERMISSIONS : role_id
 PERMISSIONS ||--o{ ROLE_PERMISSIONS : permission_id
 USERS ||--o{ OAUTH_ACCOUNTS : user_id
 USERS ||--o{ REFRESH_TOKENS : user_id
 REFRESH_TOKENS o|--o{ REFRESH_TOKENS : replaced_by_id
 USERS ||--o{ VERIFICATION_TOKENS : user_id
 USERS ||--o| USER_PROFILES : user_id
 USERS ||--o{ STUDENT_VERIFICATIONS : user_id
 USERS o|--o{ STUDENT_VERIFICATIONS : reviewed_by
 USERS ||--o{ USER_BLOCKS : blocker_id
 USERS ||--o{ USER_BLOCKS : blocked_id
 CATEGORIES o|--o{ CATEGORIES : parent_id
 USERS ||--o{ LISTINGS : user_id
 CATEGORIES ||--o{ LISTINGS : category_id
 LISTINGS ||--o{ LISTING_IMAGES : listing_id
 USERS ||--o{ LISTING_FAVORITES : user_id
 LISTINGS ||--o{ LISTING_FAVORITES : listing_id
 LISTINGS ||--o{ EXCHANGE_PREFERENCES : listing_id
 CATEGORIES o|--o{ EXCHANGE_PREFERENCES : category_id
 LISTINGS ||--o{ OFFERS : listing_id
 USERS ||--o{ OFFERS : proposer_id
 OFFERS ||--o{ OFFER_ITEMS : offer_id
 LISTINGS ||--o{ OFFER_ITEMS : listing_id
 OFFERS ||--o| TRANSACTIONS : offer_id
 TRANSACTIONS ||--o{ TRANSACTION_ITEMS : transaction_id
 LISTINGS ||--o{ TRANSACTION_ITEMS : listing_id
 TRANSACTIONS ||--o{ TRANSACTION_CONFIRMATIONS : transaction_id
 USERS ||--o{ TRANSACTION_CONFIRMATIONS : user_id
 TRANSACTIONS ||--o{ TRANSACTION_STATUS_HISTORIES : transaction_id
 USERS o|--o{ TRANSACTION_STATUS_HISTORIES : actor_id
 USERS ||--o{ COMMUNITY_POSTS : user_id
 COMMUNITY_CATEGORIES o|--o{ COMMUNITY_POSTS : category_id
 COMMUNITY_POSTS ||--o{ COMMUNITY_POST_IMAGES : post_id
 COMMUNITY_POSTS ||--o{ COMMUNITY_REQUESTS : post_id
 USERS ||--o{ COMMUNITY_REQUESTS : requester_id
 USERS ||--o{ COMMUNITY_FAVORITES : user_id
 COMMUNITY_POSTS ||--o{ COMMUNITY_FAVORITES : post_id
 USERS ||--o{ CONVERSATIONS : user_low_id
 USERS ||--o{ CONVERSATIONS : user_high_id
 CONVERSATIONS ||--o{ CONVERSATION_MEMBERS : conversation_id
 USERS ||--o{ CONVERSATION_MEMBERS : user_id
 CONVERSATIONS ||--o{ MESSAGES : conversation_id
 USERS ||--o{ MESSAGES : sender_id
 LISTINGS o|--o{ MESSAGES : listing_id
 MESSAGES ||--o{ MESSAGE_ATTACHMENTS : message_id
 USERS ||--o{ NOTIFICATIONS : user_id
 TRANSACTIONS ||--o{ REVIEWS : transaction_id
 USERS ||--o{ REVIEWS : reviewer_id
 LISTINGS o|--o{ MATCHING_RESULTS : source_listing_id
 LISTINGS o|--o{ MATCHING_RESULTS : target_listing_id
 COMMUNITY_POSTS o|--o{ MATCHING_RESULTS : source_post_id
 COMMUNITY_POSTS o|--o{ MATCHING_RESULTS : target_post_id
 USERS ||--o{ REPORTS : reporter_id
 USERS o|--o{ REPORTS : target_user_id
 LISTINGS o|--o{ REPORTS : listing_id
 COMMUNITY_POSTS o|--o{ REPORTS : post_id
 TRANSACTIONS o|--o{ REPORTS : transaction_id
 MESSAGES o|--o{ REPORTS : message_id
 USERS o|--o{ REPORTS : assigned_to
 USERS ||--o{ MODERATION_ACTIONS : actor_id
 REPORTS o|--o{ MODERATION_ACTIONS : report_id
 USERS o|--o{ MODERATION_ACTIONS : target_user_id
 LISTINGS o|--o{ MODERATION_ACTIONS : listing_id
 COMMUNITY_POSTS o|--o{ MODERATION_ACTIONS : post_id
 TRANSACTIONS o|--o{ MODERATION_ACTIONS : transaction_id
 REVIEWS o|--o{ MODERATION_ACTIONS : review_id
 STUDENT_VERIFICATIONS o|--o{ MODERATION_ACTIONS : verification_id
 USERS o|--o{ AUDIT_LOGS : actor_id
 CONVERSATION_MEMBERS ||--o{ MESSAGES : membership
```

## Reference DDL — PostgreSQL
Columns NOT NULL bắt buộc, các cột còn lại nullable; defaults do DB. Các enum là varchar CHECK, không dùng native PostgreSQL enum để dễ migration. DDL tạo schema trống.
```sql
BEGIN;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE FUNCTION bav_code(prefix text, seq regclass) RETURNS text
LANGUAGE plpgsql VOLATILE AS $$
DECLARE n text;
BEGIN
  n := nextval(seq)::text;
  RETURN prefix || '-' || lpad(n, greatest(6,length(n)), '0');
END;
$$;

CREATE SEQUENCE users_code_seq AS bigint START WITH 1;
CREATE SEQUENCE listings_code_seq AS bigint START WITH 1;
CREATE SEQUENCE offers_code_seq AS bigint START WITH 1;
CREATE SEQUENCE transactions_code_seq AS bigint START WITH 1;
CREATE SEQUENCE community_posts_code_seq AS bigint START WITH 1;
CREATE SEQUENCE reports_code_seq AS bigint START WITH 1;

-- Tài khoản và xác thực email
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(24) NOT NULL UNIQUE DEFAULT bav_code('USR','users_code_seq'),
  email varchar(254) NOT NULL UNIQUE CHECK (email=lower(btrim(email))),
  password_hash text,
  email_verified_at timestamptz,
  status varchar(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','SUSPENDED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER SEQUENCE users_code_seq OWNED BY users.code;

-- Vai trò hệ thống
CREATE TABLE roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(40) NOT NULL UNIQUE,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Quyền theo resource/action
CREATE TABLE permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(80) NOT NULL UNIQUE,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- N-N user và role
CREATE TABLE user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  role_id uuid NOT NULL REFERENCES roles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id,role_id)
);

-- N-N role và permission
CREATE TABLE role_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id uuid NOT NULL REFERENCES roles(id),
  permission_id uuid NOT NULL REFERENCES permissions(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (role_id,permission_id)
);

-- Liên kết tài khoản OAuth
CREATE TABLE oauth_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  provider varchar(20) NOT NULL CHECK (provider='GOOGLE'),
  provider_subject varchar(255) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider,provider_subject),
  UNIQUE (user_id,provider)
);

-- Phiên refresh rotate theo family
CREATE TABLE refresh_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  family_id uuid NOT NULL,
  token_hash char(64) NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  replaced_by_id uuid REFERENCES refresh_tokens(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON refresh_tokens(user_id,family_id);

-- Token email/reset một lần
CREATE TABLE verification_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  purpose varchar(20) NOT NULL CHECK (purpose IN ('VERIFY_EMAIL','RESET_PASSWORD')),
  token_hash char(64) NOT NULL UNIQUE,
  target_email varchar(254),
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((purpose='VERIFY_EMAIL')=(target_email IS NOT NULL))
);

-- Hồ sơ công khai và liên hệ riêng
CREATE TABLE user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id),
  display_name varchar(100) NOT NULL,
  avatar_url text,
  bio varchar(500),
  faculty varchar(100),
  cohort varchar(20),
  phone varchar(25),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Yêu cầu xác minh sinh viên và lịch sử
CREATE TABLE student_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  student_code varchar(40) NOT NULL,
  proof_asset_id text,
  status varchar(16) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED','REVOKED')),
  reviewed_by uuid REFERENCES users(id),
  reviewed_at timestamptz,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((reviewed_by IS NULL)=(reviewed_at IS NULL)),
  CHECK ((status='PENDING')=(reviewed_at IS NULL))
);
CREATE UNIQUE INDEX uq_verification_current_user ON student_verifications(user_id) WHERE status IN ('PENDING','APPROVED');
CREATE UNIQUE INDEX uq_student_code_verified ON student_verifications(student_code) WHERE status='APPROVED';
CREATE INDEX ON student_verifications(status,created_at);

-- Chặn người dùng
CREATE TABLE user_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_id uuid NOT NULL REFERENCES users(id),
  blocked_id uuid NOT NULL REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (blocker_id,blocked_id),
  CHECK (blocker_id<>blocked_id)
);

-- Danh mục vật phẩm
CREATE TABLE categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(100) NOT NULL,
  slug varchar(100) NOT NULL UNIQUE,
  parent_id uuid REFERENCES categories(id),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (parent_id IS NULL OR parent_id<>id)
);

-- Bài đăng vật phẩm hoặc nhu cầu
CREATE TABLE listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(24) NOT NULL UNIQUE DEFAULT bav_code('LST','listings_code_seq'),
  user_id uuid NOT NULL REFERENCES users(id),
  category_id uuid NOT NULL REFERENCES categories(id),
  type varchar(16) NOT NULL CHECK (type IN ('SALE','EXCHANGE','GIVEAWAY','WANTED')),
  title varchar(150) NOT NULL,
  description varchar(3000) NOT NULL,
  price bigint,
  condition varchar(16) CHECK (condition IN ('NEW','LIKE_NEW','GOOD','FAIR','POOR')),
  status varchar(16) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','PENDING','ACTIVE','REJECTED','RESERVED','COMPLETED','CLOSED','HIDDEN')),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((type='SALE' AND price IS NOT NULL AND price>0) OR (type='GIVEAWAY' AND price IS NOT NULL AND price=0) OR (type='EXCHANGE' AND price IS NULL) OR (type='WANTED' AND (price IS NULL OR price>0))),
  CHECK ((type='WANTED')=(condition IS NULL)),
  CHECK (price IS NULL OR price<=1000000000)
);
ALTER SEQUENCE listings_code_seq OWNED BY listings.code;
CREATE INDEX ON listings(status,category_id,published_at DESC,id);
CREATE INDEX ON listings(user_id,status);
CREATE INDEX ON listings(type,status,price);
CREATE INDEX idx_listings_search ON listings USING gin ((lower(title || ' ' || description)) gin_trgm_ops);

-- Ảnh listing (Cloudinary)
CREATE TABLE listing_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES listings(id),
  asset_id text NOT NULL UNIQUE,
  url text NOT NULL,
  position smallint NOT NULL CHECK (position BETWEEN 0 AND 5),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (listing_id,position)
);

-- Lưu yêu thích
CREATE TABLE listing_favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  listing_id uuid NOT NULL REFERENCES listings(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id,listing_id)
);

-- Nhu cầu đổi của listing EXCHANGE
CREATE TABLE exchange_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES listings(id),
  category_id uuid REFERENCES categories(id),
  keyword varchar(150),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (category_id IS NOT NULL OR nullif(btrim(keyword),'') IS NOT NULL)
);

-- Đề nghị và điều khoản bất biến
CREATE TABLE offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(24) NOT NULL UNIQUE DEFAULT bav_code('OFR','offers_code_seq'),
  listing_id uuid NOT NULL REFERENCES listings(id),
  proposer_id uuid NOT NULL REFERENCES users(id),
  type varchar(20) NOT NULL CHECK (type IN ('PURCHASE','BARTER','BARTER_WITH_CASH','CLAIM')),
  cash_amount bigint NOT NULL DEFAULT 0 CHECK (cash_amount BETWEEN 0 AND 1000000000),
  cash_direction varchar(24) NOT NULL CHECK (cash_direction IN ('NONE','PROPOSER_PAYS_OWNER','OWNER_PAYS_PROPOSER')),
  message varchar(1000),
  status varchar(16) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','ACCEPTED','REJECTED','WITHDRAWN','EXPIRED')),
  expires_at timestamptz NOT NULL DEFAULT (now()+interval '72 hours'),
  responded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((cash_amount=0 AND cash_direction='NONE') OR (cash_amount>0 AND cash_direction<>'NONE')),
  CHECK ((type IN ('BARTER','CLAIM') AND cash_amount=0) OR (type IN ('PURCHASE','BARTER_WITH_CASH') AND cash_amount>0))
);
ALTER SEQUENCE offers_code_seq OWNED BY offers.code;
CREATE UNIQUE INDEX uq_offers_pending ON offers(listing_id,proposer_id) WHERE status='PENDING';
CREATE INDEX ON offers(status,expires_at);
CREATE INDEX ON offers(listing_id,status);
CREATE INDEX ON offers(proposer_id,created_at DESC);

-- Vật phẩm proposer cung cấp
CREATE TABLE offer_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id uuid NOT NULL REFERENCES offers(id),
  listing_id uuid NOT NULL REFERENCES listings(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (offer_id,listing_id)
);
CREATE INDEX ON offer_items(listing_id);

-- Giao dịch từ accepted offer
CREATE TABLE transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(24) NOT NULL UNIQUE DEFAULT bav_code('TXN','transactions_code_seq'),
  offer_id uuid NOT NULL UNIQUE REFERENCES offers(id),
  status varchar(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','DISPUTED','COMPLETED','CANCELLED')),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((status='COMPLETED')=(completed_at IS NOT NULL))
);
ALTER SEQUENCE transactions_code_seq OWNED BY transactions.code;
CREATE INDEX ON transactions(status,completed_at);

-- Vật phẩm vật lý của giao dịch
CREATE TABLE transaction_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id uuid NOT NULL REFERENCES transactions(id),
  listing_id uuid NOT NULL REFERENCES listings(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (transaction_id,listing_id)
);
CREATE INDEX ON transaction_items(listing_id);

-- Xác nhận của mỗi participant
CREATE TABLE transaction_confirmations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id uuid NOT NULL REFERENCES transactions(id),
  user_id uuid NOT NULL REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (transaction_id,user_id)
);

-- Lịch sử trạng thái giao dịch
CREATE TABLE transaction_status_histories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id uuid NOT NULL REFERENCES transactions(id),
  actor_id uuid REFERENCES users(id),
  from_status varchar(16) CHECK (from_status IN ('ACTIVE','DISPUTED','COMPLETED','CANCELLED')),
  to_status varchar(16) NOT NULL CHECK (to_status IN ('ACTIVE','DISPUTED','COMPLETED','CANCELLED')),
  reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON transaction_status_histories(transaction_id,created_at);

-- Danh mục kết nối bổ sung (tag chủ đề)
CREATE TABLE community_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(100) NOT NULL,
  slug varchar(100) NOT NULL UNIQUE,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Bài đăng nhu cầu kết nối
CREATE TABLE community_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(24) NOT NULL UNIQUE DEFAULT bav_code('PST','community_posts_code_seq'),
  user_id uuid NOT NULL REFERENCES users(id),
  category_id uuid REFERENCES community_categories(id),
  type varchar(16) NOT NULL CHECK (type IN ('STUDY','TEAM','ROOMMATE','SKILL','EVENT','LOST','FOUND','OTHER')),
  title varchar(150) NOT NULL,
  description varchar(3000) NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','PENDING','ACTIVE','REJECTED','CLOSED','HIDDEN')),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER SEQUENCE community_posts_code_seq OWNED BY community_posts.code;
CREATE INDEX ON community_posts(status,type,published_at DESC,id);
CREATE INDEX ON community_posts(user_id,status);
CREATE INDEX idx_community_search ON community_posts USING gin ((lower(title || ' ' || description)) gin_trgm_ops);

-- Ảnh bài kết nối
CREATE TABLE community_post_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES community_posts(id),
  asset_id text NOT NULL UNIQUE,
  url text NOT NULL,
  position smallint NOT NULL CHECK (position BETWEEN 0 AND 5),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (post_id,position)
);

-- Đề nghị kết nối
CREATE TABLE community_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES community_posts(id),
  requester_id uuid NOT NULL REFERENCES users(id),
  message varchar(1000) NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','ACCEPTED','REJECTED','WITHDRAWN','EXPIRED')),
  responded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX uq_request_pending ON community_requests(post_id,requester_id) WHERE status='PENDING';

-- Lưu bài kết nối
CREATE TABLE community_favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  post_id uuid NOT NULL REFERENCES community_posts(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id,post_id)
);

-- Direct chat: cặp canonical là natural key
CREATE TABLE conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_low_id uuid NOT NULL REFERENCES users(id),
  user_high_id uuid NOT NULL REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_low_id,user_high_id),
  CHECK (user_low_id<user_high_id)
);

-- Membership + read cursor
CREATE TABLE conversation_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id),
  user_id uuid NOT NULL REFERENCES users(id),
  last_read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (conversation_id,user_id)
);
CREATE INDEX ON conversation_members(user_id);

-- Tin nhắn trực tiếp
CREATE TABLE messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id),
  sender_id uuid NOT NULL REFERENCES users(id),
  client_message_id uuid NOT NULL,
  content varchar(2000),
  listing_id uuid REFERENCES listings(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (sender_id,client_message_id),
  FOREIGN KEY (conversation_id,sender_id) REFERENCES conversation_members(conversation_id,user_id)
);
CREATE INDEX ON messages(conversation_id,created_at DESC,id DESC);

-- Ảnh tin nhắn (private access)
CREATE TABLE message_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL REFERENCES messages(id),
  asset_id text NOT NULL UNIQUE,
  position smallint NOT NULL CHECK (position BETWEEN 0 AND 2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (message_id,position)
);

-- Thông báo riêng từng user
CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  event_key varchar(180) NOT NULL,
  type varchar(40) NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id,event_key)
);
CREATE INDEX ON notifications(user_id,created_at DESC);
CREATE INDEX ON notifications(user_id,created_at DESC) WHERE read_at IS NULL;

-- Đánh giá participant sau giao dịch
CREATE TABLE reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id uuid NOT NULL REFERENCES transactions(id),
  reviewer_id uuid NOT NULL REFERENCES users(id),
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment varchar(1000),
  hidden_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (transaction_id,reviewer_id)
);

-- Cache cặp gợi ý có hướng
CREATE TABLE matching_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_listing_id uuid REFERENCES listings(id),
  target_listing_id uuid REFERENCES listings(id),
  source_post_id uuid REFERENCES community_posts(id),
  target_post_id uuid REFERENCES community_posts(id),
  score numeric(5,2) NOT NULL CHECK (score BETWEEN 0 AND 100),
  explanation jsonb NOT NULL,
  algo_version varchar(30) NOT NULL,
  dismissed_at timestamptz,
  notified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((source_listing_id IS NOT NULL AND target_listing_id IS NOT NULL AND source_listing_id<>target_listing_id AND source_post_id IS NULL AND target_post_id IS NULL) OR (source_post_id IS NOT NULL AND target_post_id IS NOT NULL AND source_post_id<>target_post_id AND source_listing_id IS NULL AND target_listing_id IS NULL))
);
CREATE UNIQUE INDEX uq_match_listing ON matching_results(source_listing_id,target_listing_id) WHERE source_listing_id IS NOT NULL;
CREATE UNIQUE INDEX uq_match_post ON matching_results(source_post_id,target_post_id) WHERE source_post_id IS NOT NULL;

-- Báo cáo một đối tượng
CREATE TABLE reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(24) NOT NULL UNIQUE DEFAULT bav_code('RPT','reports_code_seq'),
  reporter_id uuid NOT NULL REFERENCES users(id),
  target_user_id uuid REFERENCES users(id),
  listing_id uuid REFERENCES listings(id),
  post_id uuid REFERENCES community_posts(id),
  transaction_id uuid REFERENCES transactions(id),
  message_id uuid REFERENCES messages(id),
  reason varchar(1000) NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','IN_REVIEW','RESOLVED','DISMISSED')),
  assigned_to uuid REFERENCES users(id),
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (num_nonnulls(target_user_id,listing_id,post_id,transaction_id,message_id)=1)
);
ALTER SEQUENCE reports_code_seq OWNED BY reports.code;
CREATE INDEX ON reports(status,created_at);

-- Hành động kiểm duyệt có target FK
CREATE TABLE moderation_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL REFERENCES users(id),
  report_id uuid REFERENCES reports(id),
  target_user_id uuid REFERENCES users(id),
  listing_id uuid REFERENCES listings(id),
  post_id uuid REFERENCES community_posts(id),
  transaction_id uuid REFERENCES transactions(id),
  review_id uuid REFERENCES reviews(id),
  verification_id uuid REFERENCES student_verifications(id),
  action varchar(40) NOT NULL,
  reason varchar(1000) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (num_nonnulls(target_user_id,listing_id,post_id,transaction_id,review_id,verification_id)<=1),
  CHECK (report_id IS NOT NULL OR num_nonnulls(target_user_id,listing_id,post_id,transaction_id,review_id,verification_id)=1)
);

-- Append-only audit cho security/admin
CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES users(id),
  action varchar(80) NOT NULL,
  resource_type varchar(40) NOT NULL,
  resource_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  request_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON audit_logs(created_at DESC);
COMMIT;
```

### Invariant ngoài CHECK (service + transaction + test tích hợp)
- User roles: seed role, permissions; least privilege; last active admin invariant với lock role ADMIN. Category tree không cycle (recursive check).
- Profile create cùng user; OAuth-only password hash NULL, không cho xóa last auth method; token hash SHA-256 vì token ngẫu nhiên entropy cao. Password bcrypt.
- Chỉ owner immutable từ lúc tạo listing/post; type/category/price có thể sửa trước reserve theo BR; required images, condition, exchange preferences; không sửa completed. Listing type không đổi một khi có offer history, để giữ nghĩa lịch sử.
- Offer ownership, target type, item count, cash direction theo bảng 03; check tất cả impacted listings và pending offers trong lock transaction. Khi các offer liên quan chứa item ngoài tập ban đầu, khóa toàn bộ listing liên quan theo thứ tự trước khi đổi trạng thái; retry khi tập thay đổi. Không dùng ORM hooks làm guard duy nhất.
- Transaction target và offer_items -> physical transaction_items (bỏ WANTED); tất cả locks; confirmations participant distinct, state transition, history. Review target tính từ participant. Confirmations khi reopen dispute được xóa trong transaction; audit lịch sử reset.
- Direct pair canonical UUID order, create exactly 2 membership rows cùng transaction. Members không editable trực tiếp; last_read_at monotonic, <= message created_at mới nhất; timestamp read cursor precision theo DB. Message content/attachment/reference invariant kiểm tra cùng transaction.
- Reports chỉ một target; action đúng target/type, actor permission, không xử lý report mình. Audit JSON chỉ allowlisted metadata; không token, proof, phone.
- Meeting arrangements nằm trong chat, không cần bảng riêng. Notification event_key stable ví dụ offer:<uuid>:accepted; payload chứa entity ids + safe preview, recheck authorization khi mở link.
- Matching directed pair unique (coalesce không cần); invalidate khi listing/post thay đổi hoặc block, giữ dismissed/notified metadata; không lưu duplicated user_id.
- Search index trigram đúng expression lower(title || ' ' || description), query dùng parameter. Thêm B-tree cho FK reverse truy vấn quan trọng theo EXPLAIN. Page limit 100; offset MVP, message history cursor.
- Seed thứ tự roles, permissions, role_permissions, categories, community_categories; admin qua command có secret env, demo seed tách riêng.
- Migration down reverse FK dependencies; sequence owned by column drop theo table; drop function sau tables. Chạy migration up/down/up trên DB riêng trước merge.
