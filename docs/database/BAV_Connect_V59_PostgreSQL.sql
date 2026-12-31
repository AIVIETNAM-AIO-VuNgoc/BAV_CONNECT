-- BAV CONNECT V59 | PostgreSQL 18.x | UUID / 3NF
-- Chạy một lần trên database bav_connect_v59 trống, bằng Query Tool.
-- Tạo database riêng trước (ngoài transaction, kết nối database postgres):
-- CREATE DATABASE bav_connect_v59 WITH ENCODING 'UTF8';
-- Không DROP database/schema, không chứa tài khoản hoặc mật khẩu demo.
BEGIN;
SET LOCAL search_path TO public;

-- 1. Kiểu dữ liệu nghiệp vụ (giá trị ổn định, không phải ID)
CREATE TYPE user_role AS ENUM ('USER','ADMIN');
CREATE TYPE account_status AS ENUM ('ACTIVE','SUSPENDED','DELETED');
CREATE TYPE auth_provider AS ENUM ('GOOGLE');
CREATE TYPE auth_token_purpose AS ENUM ('EMAIL_VERIFY','PASSWORD_RESET');
CREATE TYPE campus_theme AS ENUM ('LIGHT','DARK','SYSTEM');
CREATE TYPE visibility_status AS ENUM ('ACTIVE','HIDDEN','DELETED');
CREATE TYPE post_kind AS ENUM ('LISTING','SHARE','TEAM','STUDY','FOUND','WANTED');
CREATE TYPE listing_kind AS ENUM ('SALE','EXCHANGE','GIVEAWAY','WANTED');
CREATE TYPE item_condition AS ENUM ('LIKE_NEW','GOOD','USED');
CREATE TYPE group_topic AS ENUM ('TEAM','STUDY','FOUND','HOBBY','OTHER');
CREATE TYPE conversation_kind AS ENUM ('DIRECT','GROUP');
CREATE TYPE message_kind AS ENUM ('TEXT','IMAGE','VOICE','FILE','STICKER','POST');
CREATE TYPE offer_status AS ENUM ('PENDING','ACCEPTED','COMPLETED','REJECTED','CANCELLED');
CREATE TYPE notification_kind AS ENUM ('TRADE','SOCIAL','CHAT','LISTING','SYSTEM');
CREATE TYPE report_reason AS ENUM ('SPAM','INAPPROPRIATE','HARASSMENT','MISLEADING','OTHER');
CREATE TYPE report_status AS ENUM ('OPEN','REVIEWING','RESOLVED','DISMISSED');

-- 2. Tài khoản, xác thực, hồ sơ
CREATE TABLE users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email varchar(254) NOT NULL,
    password_hash text, -- Argon2id/bcrypt hash do backend sinh; nullable cho OAuth-only
    role user_role NOT NULL DEFAULT 'USER',
    status account_status NOT NULL DEFAULT 'ACTIVE',
    email_verified_at timestamptz,
    suspended_until timestamptz,
    last_login_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (email = btrim(email) AND email <> ''),
    CHECK (status = 'SUSPENDED' OR suspended_until IS NULL)
);
CREATE UNIQUE INDEX uq_users_email_ci ON users (lower(email));

CREATE TABLE auth_identities (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    provider auth_provider NOT NULL,
    provider_subject varchar(255) NOT NULL,
    linked_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (provider, provider_subject),
    UNIQUE (user_id, provider)
);
CREATE TABLE auth_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    refresh_token_hash text NOT NULL UNIQUE,
    user_agent text,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    revoked_at timestamptz,
    CHECK (expires_at > created_at),
    CHECK (revoked_at IS NULL OR revoked_at >= created_at)
);
CREATE INDEX ix_sessions_user ON auth_sessions(user_id, expires_at DESC);
CREATE TABLE auth_tokens (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    purpose auth_token_purpose NOT NULL,
    token_hash text NOT NULL UNIQUE, -- OTP/token đã băm; không lưu OTP/mật khẩu thuần
    failed_attempts smallint NOT NULL DEFAULT 0 CHECK (failed_attempts BETWEEN 0 AND 10),
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    consumed_at timestamptz,
    CHECK (expires_at > created_at),
    CHECK (consumed_at IS NULL OR consumed_at >= created_at)
);
CREATE INDEX ix_auth_tokens_user_purpose ON auth_tokens(user_id, purpose, created_at DESC);

CREATE TABLE faculties (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code varchar(30) NOT NULL UNIQUE,
    name varchar(150) NOT NULL UNIQUE,
    is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE majors (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    faculty_id uuid NOT NULL REFERENCES faculties(id) ON DELETE RESTRICT,
    code varchar(30) NOT NULL UNIQUE,
    name varchar(150) NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    UNIQUE (faculty_id, name)
);
CREATE TABLE media_assets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    object_key text NOT NULL UNIQUE, -- path/key của file storage; KHÔNG lưu base64
    original_filename text NOT NULL,
    mime_type varchar(100) NOT NULL,
    byte_size bigint NOT NULL CHECK (byte_size > 0),
    width_px integer CHECK (width_px > 0),
    height_px integer CHECK (height_px > 0),
    duration_ms integer CHECK (duration_ms >= 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (btrim(object_key) <> ''),
    CHECK ((width_px IS NULL) = (height_px IS NULL))
);
CREATE INDEX ix_media_owner ON media_assets(owner_id, created_at DESC);

CREATE TABLE avatar_presets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code varchar(20) NOT NULL UNIQUE,
    name varchar(60) NOT NULL,
    asset_path text NOT NULL UNIQUE,
    sort_order smallint NOT NULL UNIQUE CHECK (sort_order BETWEEN 1 AND 6)
);
CREATE TABLE profiles (
    user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
    display_name varchar(70) NOT NULL CHECK (btrim(display_name) <> ''),
    public_email varchar(254), -- email liên hệ công khai, KHÔNG phải email đăng nhập
    student_code varchar(24) UNIQUE, -- chỉ chủ tài khoản/admin có thẩm quyền
    faculty_id uuid REFERENCES faculties(id) ON DELETE RESTRICT,
    major_id uuid REFERENCES majors(id) ON DELETE RESTRICT,
    cohort varchar(20), -- riêng tư
    bio varchar(280) NOT NULL DEFAULT '',
    student_verified_at timestamptz,
    avatar_preset_id uuid REFERENCES avatar_presets(id) ON DELETE RESTRICT,
    avatar_media_id uuid REFERENCES media_assets(id) ON DELETE RESTRICT,
    avatar_x numeric(5,2) NOT NULL DEFAULT 50 CHECK (avatar_x BETWEEN 0 AND 100),
    avatar_y numeric(5,2) NOT NULL DEFAULT 50 CHECK (avatar_y BETWEEN 0 AND 100),
    cover_media_id uuid REFERENCES media_assets(id) ON DELETE RESTRICT,
    cover_x numeric(5,2) NOT NULL DEFAULT 50 CHECK (cover_x BETWEEN 0 AND 100),
    cover_y numeric(5,2) NOT NULL DEFAULT 50 CHECK (cover_y BETWEEN 0 AND 100),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    -- Chọn ngành => khoa được suy ra từ majors; faculty_id chỉ dùng khi chưa chọn ngành.
    CHECK (major_id IS NULL OR faculty_id IS NULL),
    CHECK (avatar_media_id IS NULL OR avatar_preset_id IS NULL)
);
CREATE TABLE user_preferences (
    user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
    theme campus_theme NOT NULL DEFAULT 'SYSTEM',
    about_sound_enabled boolean NOT NULL DEFAULT true,
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE user_blocks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    blocker_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    blocked_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (blocker_id, blocked_id),
    CHECK (blocker_id <> blocked_id)
);
CREATE INDEX ix_blocks_blocked ON user_blocks(blocked_id);

CREATE TABLE terms_versions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    version_code varchar(40) NOT NULL UNIQUE,
    document_path text NOT NULL,
    published_at timestamptz NOT NULL,
    retired_at timestamptz,
    CHECK (retired_at IS NULL OR retired_at >= published_at)
);
CREATE TABLE user_term_acceptances (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    terms_version_id uuid NOT NULL REFERENCES terms_versions(id) ON DELETE RESTRICT,
    accepted_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, terms_version_id)
);

-- 3. Feed + Marketplace: một danh tính bài đăng, một nguồn dữ liệu
CREATE TABLE categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code varchar(40) NOT NULL UNIQUE,
    name varchar(100) NOT NULL UNIQUE,
    description varchar(300) NOT NULL DEFAULT '',
    icon_path text,
    sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE posts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    kind post_kind NOT NULL DEFAULT 'SHARE',
    title varchar(150),
    body varchar(1500) NOT NULL,
    status visibility_status NOT NULL DEFAULT 'ACTIVE', -- HẬU KIỂM
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (btrim(body) <> ''),
    CHECK (kind <> 'LISTING' OR (title IS NOT NULL AND btrim(title) <> ''))
);
CREATE INDEX ix_posts_feed ON posts(created_at DESC, id) WHERE status = 'ACTIVE';
CREATE INDEX ix_posts_author ON posts(author_id, created_at DESC);
CREATE INDEX ix_posts_search ON posts USING gin
    (to_tsvector('simple'::regconfig, coalesce(title,'') || ' ' || body));

CREATE TABLE listings (
    post_id uuid PRIMARY KEY REFERENCES posts(id) ON DELETE CASCADE,
    category_id uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    kind listing_kind NOT NULL,
    condition item_condition,
    price_vnd bigint,
    wanted_description varchar(300),
    wanted_category_id uuid REFERENCES categories(id) ON DELETE RESTRICT,
    CHECK ((kind = 'SALE' AND price_vnd IS NOT NULL AND price_vnd > 0)
        OR (kind = 'WANTED' AND (price_vnd IS NULL OR price_vnd > 0))
        OR (kind IN ('EXCHANGE','GIVEAWAY') AND price_vnd IS NULL)),
    CHECK (price_vnd IS NULL OR price_vnd <= 1000000000),
    CHECK (kind <> 'EXCHANGE' OR wanted_category_id IS NOT NULL OR nullif(btrim(wanted_description),'') IS NOT NULL),
    CHECK ((kind = 'WANTED' AND condition IS NULL) OR (kind <> 'WANTED' AND condition IS NOT NULL)),
    CHECK (kind IN ('EXCHANGE','WANTED') OR (wanted_description IS NULL AND wanted_category_id IS NULL))
);
CREATE INDEX ix_listings_filter ON listings(category_id, kind, price_vnd);
CREATE INDEX ix_listings_wanted_category ON listings(wanted_category_id) WHERE wanted_category_id IS NOT NULL;

CREATE TABLE post_media (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    media_id uuid NOT NULL REFERENCES media_assets(id) ON DELETE RESTRICT,
    sort_order smallint NOT NULL DEFAULT 0 CHECK (sort_order BETWEEN 0 AND 9),
    UNIQUE (post_id, media_id),
    UNIQUE (post_id, sort_order) DEFERRABLE INITIALLY IMMEDIATE
);
CREATE TABLE post_likes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (post_id, user_id)
);
CREATE TABLE post_bookmarks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, post_id)
);
CREATE INDEX ix_bookmarks_user ON post_bookmarks(user_id, created_at DESC);
CREATE TABLE post_shares (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id uuid REFERENCES users(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_shares_post ON post_shares(post_id);

CREATE TABLE comments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    author_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    parent_comment_id uuid,
    body varchar(600) NOT NULL CHECK (btrim(body) <> ''),
    status visibility_status NOT NULL DEFAULT 'ACTIVE',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (id, post_id),
    FOREIGN KEY (parent_comment_id, post_id) REFERENCES comments(id, post_id) ON DELETE CASCADE,
    CHECK (parent_comment_id IS NULL OR parent_comment_id <> id)
);
CREATE INDEX ix_comments_post ON comments(post_id, created_at);
CREATE INDEX ix_comments_author ON comments(author_id);
CREATE INDEX ix_comments_parent ON comments(parent_comment_id);
CREATE TABLE comment_likes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    comment_id uuid NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (comment_id, user_id)
);
CREATE TABLE listing_views (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    listing_id uuid NOT NULL REFERENCES listings(post_id) ON DELETE CASCADE,
    viewed_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, listing_id)
);
CREATE INDEX ix_listing_views_recent ON listing_views(user_id, viewed_at DESC);
CREATE TABLE search_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    query varchar(300) NOT NULL CHECK (btrim(query) <> ''),
    searched_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_search_history_recent ON search_history(user_id, searched_at DESC);

-- 4. Cộng đồng và tin nhắn: DIRECT hoặc GROUP dùng chung message model
CREATE TABLE community_groups (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    title varchar(70) NOT NULL CHECK (btrim(title) <> ''),
    topic group_topic NOT NULL,
    description varchar(300) NOT NULL CHECK (btrim(description) <> ''),
    avatar_media_id uuid REFERENCES media_assets(id) ON DELETE RESTRICT,
    status visibility_status NOT NULL DEFAULT 'ACTIVE',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_groups_discover ON community_groups(topic, created_at DESC) WHERE status = 'ACTIVE';
CREATE TABLE community_members (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id uuid NOT NULL REFERENCES community_groups(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    joined_at timestamptz NOT NULL DEFAULT now(),
    left_at timestamptz,
    UNIQUE (group_id, user_id),
    CHECK (left_at IS NULL OR left_at >= joined_at)
);
CREATE INDEX ix_members_user ON community_members(user_id, group_id) WHERE left_at IS NULL;

CREATE TABLE conversations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    kind conversation_kind NOT NULL,
    direct_user_a_id uuid REFERENCES users(id) ON DELETE RESTRICT,
    direct_user_b_id uuid REFERENCES users(id) ON DELETE RESTRICT,
    group_id uuid UNIQUE REFERENCES community_groups(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    -- Hai UUID phải sắp tăng dần để không tạo trùng hội thoại A-B và B-A.
    CHECK ((kind = 'DIRECT' AND direct_user_a_id IS NOT NULL AND direct_user_b_id IS NOT NULL
        AND direct_user_a_id < direct_user_b_id AND group_id IS NULL)
        OR (kind = 'GROUP' AND group_id IS NOT NULL AND direct_user_a_id IS NULL AND direct_user_b_id IS NULL)),
    UNIQUE (direct_user_a_id, direct_user_b_id)
);
CREATE INDEX ix_conversation_direct_b ON conversations(direct_user_b_id) WHERE kind = 'DIRECT';
CREATE TABLE messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    kind message_kind NOT NULL DEFAULT 'TEXT',
    body text,
    reply_to_message_id uuid,
    related_post_id uuid REFERENCES posts(id) ON DELETE RESTRICT, -- post context / chia sẻ vật phẩm
    related_post_title_snapshot varchar(150), -- bản chụp tiêu đề tại lúc gửi
    created_at timestamptz NOT NULL DEFAULT now(),
    edited_at timestamptz,
    deleted_at timestamptz,
    UNIQUE (id, conversation_id),
    FOREIGN KEY (reply_to_message_id, conversation_id) REFERENCES messages(id, conversation_id) ON DELETE RESTRICT,
    CHECK (reply_to_message_id IS NULL OR reply_to_message_id <> id),
    CHECK (kind NOT IN ('TEXT','STICKER') OR (body IS NOT NULL AND btrim(body) <> '')),
    CHECK (kind <> 'POST' OR related_post_id IS NOT NULL),
    CHECK (related_post_title_snapshot IS NULL OR related_post_id IS NOT NULL)
);
CREATE INDEX ix_messages_history ON messages(conversation_id, created_at DESC, id);
CREATE INDEX ix_messages_sender ON messages(sender_id);
CREATE TABLE message_media (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    media_id uuid NOT NULL REFERENCES media_assets(id) ON DELETE RESTRICT,
    sort_order smallint NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
    UNIQUE (message_id, media_id),
    UNIQUE (message_id, sort_order)
);
CREATE TABLE message_reactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    emoji varchar(32) NOT NULL CHECK (btrim(emoji) <> ''),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (message_id, user_id)
);
CREATE TABLE conversation_reads (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    last_read_message_id uuid,
    read_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (conversation_id, user_id),
    FOREIGN KEY (last_read_message_id, conversation_id) REFERENCES messages(id, conversation_id) ON DELETE RESTRICT
);
CREATE INDEX ix_conversation_reads_user ON conversation_reads(user_id, read_at DESC);

-- 5. Đề nghị / giao dịch. Không tích hợp thanh toán online.
CREATE TABLE trade_offers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id uuid NOT NULL REFERENCES listings(post_id) ON DELETE RESTRICT,
    proposer_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    offered_listing_id uuid REFERENCES listings(post_id) ON DELETE RESTRICT,
    amount_vnd bigint NOT NULL DEFAULT 0 CHECK (amount_vnd >= 0),
    message varchar(500) NOT NULL CHECK (btrim(message) <> ''),
    status offer_status NOT NULL DEFAULT 'PENDING',
    listing_title_snapshot varchar(150) NOT NULL,
    offered_title_snapshot varchar(150),
    listing_kind_snapshot listing_kind NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    accepted_at timestamptz,
    proposer_confirmed_at timestamptz,
    owner_confirmed_at timestamptz,
    completed_at timestamptz,
    CHECK (offered_listing_id IS NULL OR offered_listing_id <> listing_id),
    CHECK ((offered_listing_id IS NULL) = (offered_title_snapshot IS NULL)),
    CHECK (status NOT IN ('ACCEPTED','COMPLETED') OR accepted_at IS NOT NULL),
    CHECK (status NOT IN ('PENDING','REJECTED') OR accepted_at IS NULL),
    CHECK (proposer_confirmed_at IS NULL OR (accepted_at IS NOT NULL AND proposer_confirmed_at >= accepted_at)),
    CHECK (owner_confirmed_at IS NULL OR (accepted_at IS NOT NULL AND owner_confirmed_at >= accepted_at)),
    CHECK ((status = 'COMPLETED') = (completed_at IS NOT NULL)),
    CHECK (status <> 'COMPLETED' OR (proposer_confirmed_at IS NOT NULL AND owner_confirmed_at IS NOT NULL
        AND completed_at >= greatest(proposer_confirmed_at, owner_confirmed_at))),
    CHECK (accepted_at IS NULL OR accepted_at >= created_at)
);
CREATE INDEX ix_offers_listing ON trade_offers(listing_id, created_at DESC);
CREATE INDEX ix_offers_proposer ON trade_offers(proposer_id, created_at DESC);
CREATE INDEX ix_offers_offered ON trade_offers(offered_listing_id) WHERE offered_listing_id IS NOT NULL;
CREATE UNIQUE INDEX uq_pending_offer ON trade_offers(listing_id, proposer_id) WHERE status = 'PENDING';

-- Một vật phẩm chỉ được giữ chỗ / hoàn tất bởi đúng một giao dịch, kể cả phía vật phẩm đem đổi.
-- Do trigger quản lý, backend KHÔNG INSERT/UPDATE/DELETE trực tiếp bảng này.
CREATE TABLE trade_listing_claims (
    listing_id uuid PRIMARY KEY REFERENCES listings(post_id) ON DELETE RESTRICT,
    offer_id uuid NOT NULL REFERENCES trade_offers(id) ON DELETE RESTRICT,
    claimed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_trade_claims_offer ON trade_listing_claims(offer_id);

CREATE TABLE trade_reviews (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    offer_id uuid NOT NULL REFERENCES trade_offers(id) ON DELETE RESTRICT,
    reviewer_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
    body varchar(500) NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (offer_id, reviewer_id)
);

-- 6. Quản trị hậu kiểm, báo cáo, thông báo
CREATE TABLE reports (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    reason report_reason NOT NULL,
    detail varchar(500) NOT NULL DEFAULT '',
    -- FK thực, không dùng cặp target_type/target_id mất toàn vẹn tham chiếu.
    target_user_id uuid REFERENCES users(id) ON DELETE RESTRICT,
    target_post_id uuid REFERENCES posts(id) ON DELETE RESTRICT,
    target_comment_id uuid REFERENCES comments(id) ON DELETE RESTRICT,
    target_group_id uuid REFERENCES community_groups(id) ON DELETE RESTRICT,
    target_message_id uuid REFERENCES messages(id) ON DELETE RESTRICT,
    status report_status NOT NULL DEFAULT 'OPEN',
    assigned_admin_id uuid REFERENCES users(id) ON DELETE RESTRICT,
    resolution varchar(1000),
    resolved_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (num_nonnulls(target_user_id,target_post_id,target_comment_id,target_group_id,target_message_id) = 1),
    CHECK (target_user_id IS NULL OR target_user_id <> reporter_id),
    CHECK ((status IN ('RESOLVED','DISMISSED')) = (resolved_at IS NOT NULL)),
    CHECK (resolved_at IS NULL OR (assigned_admin_id IS NOT NULL AND resolution IS NOT NULL AND btrim(resolution) <> ''))
);
CREATE INDEX ix_reports_queue ON reports(status, created_at DESC);
CREATE INDEX ix_reports_reporter ON reports(reporter_id, created_at DESC);
CREATE INDEX ix_reports_post ON reports(target_post_id) WHERE target_post_id IS NOT NULL;
CREATE INDEX ix_reports_comment ON reports(target_comment_id) WHERE target_comment_id IS NOT NULL;
CREATE INDEX ix_reports_user ON reports(target_user_id) WHERE target_user_id IS NOT NULL;
CREATE INDEX ix_reports_group ON reports(target_group_id) WHERE target_group_id IS NOT NULL;

CREATE TABLE notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    actor_id uuid REFERENCES users(id) ON DELETE RESTRICT,
    kind notification_kind NOT NULL,
    title varchar(150) NOT NULL CHECK (btrim(title) <> ''),
    body varchar(500) NOT NULL DEFAULT '',
    post_id uuid REFERENCES posts(id) ON DELETE RESTRICT,
    comment_id uuid REFERENCES comments(id) ON DELETE RESTRICT,
    message_id uuid REFERENCES messages(id) ON DELETE RESTRICT,
    offer_id uuid REFERENCES trade_offers(id) ON DELETE RESTRICT,
    group_id uuid REFERENCES community_groups(id) ON DELETE RESTRICT,
    report_id uuid REFERENCES reports(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now(),
    read_at timestamptz,
    CHECK (num_nonnulls(post_id,comment_id,message_id,offer_id,group_id,report_id) <= 1)
);
CREATE INDEX ix_notifications_recipient ON notifications(recipient_id, created_at DESC);
CREATE INDEX ix_notifications_unread ON notifications(recipient_id, created_at DESC) WHERE read_at IS NULL;

CREATE TABLE audit_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    action varchar(80) NOT NULL,
    entity_type varchar(50) NOT NULL,
    entity_id uuid, -- ID lịch sử: có thể còn tồn tại sau khi đối tượng được xóa; cố ý không FK đa hình
    reason text,
    before_data jsonb,
    after_data jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_audit_actor ON audit_logs(actor_id, created_at DESC);
CREATE INDEX ix_audit_target ON audit_logs(entity_type, entity_id, created_at DESC);

CREATE TABLE system_settings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    singleton boolean NOT NULL DEFAULT true UNIQUE CHECK (singleton),
    max_posts_per_day integer NOT NULL DEFAULT 10 CHECK (max_posts_per_day BETWEEN 1 AND 1000),
    reports_enabled boolean NOT NULL DEFAULT true,
    updated_by_id uuid REFERENCES users(id) ON DELETE RESTRICT,
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE moderation_terms (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    term varchar(150) NOT NULL CHECK (btrim(term) <> ''),
    is_active boolean NOT NULL DEFAULT true,
    created_by_id uuid REFERENCES users(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX uq_moderation_terms_ci ON moderation_terms(lower(term));

-- 7. Ràng buộc liên bảng / trigger nghiệp vụ
CREATE FUNCTION touch_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END; $$;
DO $$
DECLARE table_name text;
BEGIN
    FOREACH table_name IN ARRAY ARRAY['users','profiles','user_preferences','categories','posts',
        'comments','community_groups','trade_offers','reports','system_settings']
    LOOP
        EXECUTE format('CREATE TRIGGER trg_touch_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION touch_updated_at()', table_name);
    END LOOP;
END; $$;

-- Không đổi chủ sở hữu/loại gốc của bài đăng. Thay loại vật phẩm trong listings riêng.
CREATE FUNCTION guard_post_identity() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.author_id <> OLD.author_id OR NEW.kind IS DISTINCT FROM OLD.kind THEN
        -- Bài chia sẻ được phép đổi chủ đề SHARE/TEAM/STUDY/FOUND/WANTED,
        -- nhưng không chuyển thành vật phẩm hay ngược lại.
        IF NEW.author_id <> OLD.author_id OR (NEW.kind = 'LISTING') <> (OLD.kind = 'LISTING') THEN
            RAISE EXCEPTION 'Không được đổi chủ sở hữu hoặc chuyển loại bài đăng/vật phẩm';
        END IF;
    END IF;
    IF (NEW.title IS DISTINCT FROM OLD.title OR NEW.body IS DISTINCT FROM OLD.body)
        AND EXISTS (SELECT 1 FROM trade_listing_claims WHERE listing_id = OLD.id) THEN
        RAISE EXCEPTION 'Không được sửa nội dung vật phẩm đang giữ chỗ hoặc đã hoàn thành';
    END IF;
    RETURN NEW;
END; $$;
CREATE TRIGGER trg_post_identity BEFORE UPDATE ON posts FOR EACH ROW EXECUTE FUNCTION guard_post_identity();

CREATE FUNCTION guard_listing_update() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.post_id <> OLD.post_id THEN RAISE EXCEPTION 'Không được đổi ID vật phẩm'; END IF;
    IF NEW IS DISTINCT FROM OLD AND EXISTS (SELECT 1 FROM trade_listing_claims WHERE listing_id = OLD.post_id) THEN
        RAISE EXCEPTION 'Không được sửa vật phẩm đang giữ chỗ hoặc đã hoàn thành';
    END IF;
    RETURN NEW;
END; $$;
CREATE TRIGGER trg_listing_update BEFORE UPDATE ON listings FOR EACH ROW EXECUTE FUNCTION guard_listing_update();

-- Hàm kiểm tra ảnh thuộc đúng chủ thể và có MIME image.
CREATE FUNCTION assert_owned_image(p_media uuid, p_owner uuid) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
    IF p_media IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM media_assets m WHERE m.id = p_media AND m.owner_id = p_owner
            AND m.mime_type IN ('image/jpeg','image/png','image/webp','image/gif')
    ) THEN RAISE EXCEPTION 'Ảnh không hợp lệ hoặc không thuộc người dùng'; END IF;
END; $$;
CREATE FUNCTION guard_profile_images() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.avatar_media_id IS NULL AND NEW.avatar_preset_id IS NULL THEN
        SELECT id INTO NEW.avatar_preset_id FROM avatar_presets
        WHERE sort_order=(get_byte(uuid_send(NEW.user_id),0) % 6)+1;
    END IF;
    PERFORM assert_owned_image(NEW.avatar_media_id, NEW.user_id);
    PERFORM assert_owned_image(NEW.cover_media_id, NEW.user_id);
    RETURN NEW;
END; $$;
CREATE TRIGGER trg_profile_images BEFORE INSERT OR UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION guard_profile_images();

CREATE FUNCTION guard_post_media() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE p_author uuid;
BEGIN
    IF TG_OP='UPDATE' THEN
        IF NEW.post_id <> OLD.post_id THEN RAISE EXCEPTION 'Không chuyển ảnh sang bài đăng khác'; END IF;
    END IF;
    -- Serialize photo changes for the same post; deferred count then sees committed siblings.
    IF TG_OP='DELETE' THEN
        PERFORM id FROM posts WHERE id=OLD.post_id FOR UPDATE;
    ELSE
        PERFORM id FROM posts WHERE id=NEW.post_id FOR UPDATE;
    END IF;
    IF TG_OP <> 'INSERT' AND EXISTS (SELECT 1 FROM trade_listing_claims WHERE listing_id = OLD.post_id) THEN
        RAISE EXCEPTION 'Không được sửa ảnh của vật phẩm đang giữ chỗ hoặc đã hoàn thành';
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    IF EXISTS (SELECT 1 FROM trade_listing_claims WHERE listing_id = NEW.post_id) THEN
        RAISE EXCEPTION 'Không được thêm ảnh của vật phẩm đang giữ chỗ hoặc đã hoàn thành';
    END IF;
    SELECT author_id INTO p_author FROM posts WHERE id = NEW.post_id;
    PERFORM assert_owned_image(NEW.media_id, p_author);
    RETURN NEW;
END; $$;
CREATE TRIGGER trg_post_media_guard BEFORE INSERT OR UPDATE OR DELETE ON post_media
    FOR EACH ROW EXECUTE FUNCTION guard_post_media();

-- Ràng buộc hoãn tới COMMIT để tạo posts + listings + post_media trong cùng transaction.
CREATE FUNCTION assert_post_structure(p_id uuid) RETURNS void LANGUAGE plpgsql AS $$
DECLARE p_kind post_kind; p_status visibility_status; l_kind listing_kind; n_images bigint;
BEGIN
    SELECT kind, status INTO p_kind, p_status FROM posts WHERE id = p_id;
    IF NOT FOUND THEN RETURN; END IF;
    SELECT kind INTO l_kind FROM listings WHERE post_id = p_id;
    IF (p_kind = 'LISTING') <> (l_kind IS NOT NULL) THEN
        RAISE EXCEPTION 'Bài vật phẩm phải có đúng 1 dòng listings và bài chia sẻ không được có listings (ID %)', p_id;
    END IF;
    SELECT count(*) INTO n_images FROM post_media WHERE post_id = p_id;
    IF p_status <> 'DELETED' AND l_kind IN ('SALE','EXCHANGE') AND n_images = 0 THEN
        RAISE EXCEPTION 'Bài mua bán/trao đổi bắt buộc có ít nhất 1 ảnh (ID %)', p_id;
    END IF;
    IF n_images > (CASE WHEN p_kind = 'LISTING' THEN 5 ELSE 3 END) THEN
        RAISE EXCEPTION 'Vượt số ảnh cho phép (vật phẩm 5, chia sẻ 3)';
    END IF;
END; $$;
CREATE FUNCTION check_post_structure_deferred() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_TABLE_NAME = 'posts' THEN
        IF TG_OP <> 'DELETE' THEN PERFORM assert_post_structure(NEW.id); END IF;
        IF TG_OP <> 'INSERT' THEN PERFORM assert_post_structure(OLD.id); END IF;
    ELSE
        IF TG_OP <> 'DELETE' THEN PERFORM assert_post_structure(NEW.post_id); END IF;
        IF TG_OP <> 'INSERT' THEN PERFORM assert_post_structure(OLD.post_id); END IF;
    END IF;
    RETURN NULL;
END; $$;
CREATE CONSTRAINT TRIGGER trg_posts_structure AFTER INSERT OR UPDATE OR DELETE ON posts
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_post_structure_deferred();
CREATE CONSTRAINT TRIGGER trg_listings_structure AFTER INSERT OR UPDATE OR DELETE ON listings
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_post_structure_deferred();
CREATE CONSTRAINT TRIGGER trg_post_media_structure AFTER INSERT OR UPDATE OR DELETE ON post_media
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_post_structure_deferred();

-- Group owner tự động là thành viên; nhóm tự động có hội thoại.
CREATE FUNCTION init_group_chat() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO community_members(group_id,user_id) VALUES (NEW.id,NEW.owner_id);
    INSERT INTO conversations(kind,group_id) VALUES ('GROUP',NEW.id);
    RETURN NEW;
END; $$;
CREATE TRIGGER trg_group_init AFTER INSERT ON community_groups
    FOR EACH ROW EXECUTE FUNCTION init_group_chat();
CREATE FUNCTION guard_group_owner() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP='UPDATE' THEN
        IF NEW.owner_id <> OLD.owner_id THEN RAISE EXCEPTION 'Không được đổi chủ nhóm trong MVP'; END IF;
    END IF;
    PERFORM assert_owned_image(NEW.avatar_media_id,NEW.owner_id);
    RETURN NEW;
END; $$;
CREATE TRIGGER trg_group_owner BEFORE INSERT OR UPDATE ON community_groups FOR EACH ROW EXECUTE FUNCTION guard_group_owner();
CREATE FUNCTION guard_group_member() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        IF NEW.group_id <> OLD.group_id OR NEW.user_id <> OLD.user_id THEN
            RAISE EXCEPTION 'Không đổi khóa thành viên nhóm';
        END IF;
    END IF;
    IF TG_OP = 'DELETE' THEN
        IF EXISTS (SELECT 1 FROM community_groups WHERE id = OLD.group_id AND owner_id = OLD.user_id) THEN
            RAISE EXCEPTION 'Chủ nhóm không thể rời nhóm';
        END IF;
        RETURN OLD;
    END IF;
    IF NEW.left_at IS NOT NULL AND EXISTS (
        SELECT 1 FROM community_groups WHERE id = NEW.group_id AND owner_id = NEW.user_id
    ) THEN RAISE EXCEPTION 'Chủ nhóm không thể rời nhóm'; END IF;
    RETURN NEW;
END; $$;
CREATE TRIGGER trg_group_member BEFORE INSERT OR UPDATE OR DELETE ON community_members
    FOR EACH ROW EXECUTE FUNCTION guard_group_member();

CREATE FUNCTION is_conversation_member(p_conversation uuid,p_user uuid)
RETURNS boolean LANGUAGE sql STABLE AS $$
    SELECT EXISTS (
        SELECT 1 FROM conversations c
        WHERE c.id = p_conversation AND (
            (c.kind = 'DIRECT' AND p_user IN (c.direct_user_a_id,c.direct_user_b_id))
            OR (c.kind = 'GROUP' AND EXISTS (
                SELECT 1 FROM community_members cm JOIN community_groups g ON g.id=cm.group_id
                WHERE cm.group_id=c.group_id AND cm.user_id=p_user AND cm.left_at IS NULL AND g.status='ACTIVE'
            ))
        )
    );
$$;
CREATE FUNCTION guard_message() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NOT is_conversation_member(NEW.conversation_id,NEW.sender_id) THEN
        RAISE EXCEPTION 'Người gửi không thuộc hội thoại đang hoạt động';
    END IF;
    IF EXISTS (
        SELECT 1 FROM conversations c JOIN user_blocks b
          ON (b.blocker_id=c.direct_user_a_id AND b.blocked_id=c.direct_user_b_id)
          OR (b.blocker_id=c.direct_user_b_id AND b.blocked_id=c.direct_user_a_id)
        WHERE c.id=NEW.conversation_id AND c.kind='DIRECT'
    ) THEN RAISE EXCEPTION 'Không gửi được tin nhắn giữa hai người đã chặn nhau'; END IF;
    RETURN NEW;
END; $$;
CREATE TRIGGER trg_message_member BEFORE INSERT ON messages FOR EACH ROW EXECUTE FUNCTION guard_message();
CREATE FUNCTION guard_message_attachment() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM messages msg JOIN media_assets m ON m.id=NEW.media_id
        WHERE msg.id=NEW.message_id AND msg.sender_id=m.owner_id) THEN
        RAISE EXCEPTION 'Tệp tin nhắn phải thuộc người gửi';
    END IF;
    RETURN NEW;
END; $$;
CREATE TRIGGER trg_message_attachment BEFORE INSERT OR UPDATE ON message_media
    FOR EACH ROW EXECUTE FUNCTION guard_message_attachment();
CREATE FUNCTION guard_message_reaction() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE cid uuid;
BEGIN
    SELECT conversation_id INTO cid FROM messages WHERE id=NEW.message_id;
    IF NOT is_conversation_member(cid,NEW.user_id) THEN
        RAISE EXCEPTION 'Không có quyền tương tác tin nhắn';
    END IF;
    RETURN NEW;
END; $$;
CREATE TRIGGER trg_message_reaction BEFORE INSERT OR UPDATE ON message_reactions
    FOR EACH ROW EXECUTE FUNCTION guard_message_reaction();
CREATE FUNCTION guard_conversation_read() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NOT is_conversation_member(NEW.conversation_id,NEW.user_id) THEN
        RAISE EXCEPTION 'Không có quyền cập nhật trạng thái đọc';
    END IF;
    RETURN NEW;
END; $$;
CREATE TRIGGER trg_conversation_read BEFORE INSERT OR UPDATE ON conversation_reads
    FOR EACH ROW EXECUTE FUNCTION guard_conversation_read();

-- Tin ảnh / voice / file phải có đính kèm (hoãn tới COMMIT, tương tự bài đăng).
CREATE FUNCTION assert_message_media(p_id uuid) RETURNS void LANGUAGE plpgsql AS $$
DECLARE k message_kind;
BEGIN
    SELECT kind INTO k FROM messages WHERE id=p_id AND deleted_at IS NULL;
    IF k IN ('IMAGE','VOICE','FILE') AND NOT EXISTS (
        SELECT 1 FROM message_media mm JOIN media_assets a ON a.id=mm.media_id
        WHERE mm.message_id=p_id
          AND (k='FILE' OR (k='IMAGE' AND a.mime_type LIKE 'image/%') OR (k='VOICE' AND a.mime_type LIKE 'audio/%'))
    ) THEN RAISE EXCEPTION 'Tin nhắn phải có tệp đính kèm phù hợp'; END IF;
END; $$;
CREATE FUNCTION check_message_media_deferred() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_TABLE_NAME='messages' THEN
        IF TG_OP <> 'DELETE' THEN PERFORM assert_message_media(NEW.id); END IF;
    ELSE
        IF TG_OP <> 'DELETE' THEN PERFORM assert_message_media(NEW.message_id); END IF;
        IF TG_OP <> 'INSERT' THEN PERFORM assert_message_media(OLD.message_id); END IF;
    END IF;
    RETURN NULL;
END; $$;
CREATE CONSTRAINT TRIGGER trg_message_media_required AFTER INSERT OR UPDATE ON messages
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_message_media_deferred();
CREATE CONSTRAINT TRIGGER trg_message_media_change AFTER INSERT OR UPDATE OR DELETE ON message_media
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_message_media_deferred();

-- Offer: snapshot và kiểm soát trạng thái. Khi chấp nhận, khóa tất cả vật phẩm theo UUID.
CREATE FUNCTION guard_trade_offer() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE target_owner uuid; target_title text; target_kind listing_kind; target_status visibility_status;
        other_owner uuid; other_title text; other_kind listing_kind; other_status visibility_status;
        check_available boolean := false;
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.status <> 'PENDING' OR num_nonnulls(NEW.accepted_at,NEW.proposer_confirmed_at,NEW.owner_confirmed_at,NEW.completed_at) <> 0 THEN
            RAISE EXCEPTION 'Đề nghị mới phải ở trạng thái PENDING';
        END IF;
        check_available := true;
    ELSE
        IF ROW(NEW.listing_id,NEW.proposer_id,NEW.offered_listing_id,NEW.amount_vnd,NEW.message,NEW.listing_title_snapshot,NEW.offered_title_snapshot,NEW.listing_kind_snapshot,NEW.created_at)
           IS DISTINCT FROM ROW(OLD.listing_id,OLD.proposer_id,OLD.offered_listing_id,OLD.amount_vnd,OLD.message,OLD.listing_title_snapshot,OLD.offered_title_snapshot,OLD.listing_kind_snapshot,OLD.created_at) THEN
            RAISE EXCEPTION 'Không sửa thông tin đề nghị đã gửi';
        END IF;
        IF OLD.status IN ('COMPLETED','REJECTED','CANCELLED') THEN
            RAISE EXCEPTION 'Giao dịch đã kết thúc';
        END IF;
        IF (OLD.status='PENDING' AND NEW.status NOT IN ('PENDING','ACCEPTED','REJECTED','CANCELLED'))
            OR (OLD.status='ACCEPTED' AND NEW.status NOT IN ('ACCEPTED','COMPLETED','CANCELLED')) THEN
            RAISE EXCEPTION 'Chuyển trạng thái giao dịch không hợp lệ';
        END IF;
        IF OLD.proposer_confirmed_at IS NOT NULL AND NEW.proposer_confirmed_at IS DISTINCT FROM OLD.proposer_confirmed_at
           OR OLD.owner_confirmed_at IS NOT NULL AND NEW.owner_confirmed_at IS DISTINCT FROM OLD.owner_confirmed_at THEN
            RAISE EXCEPTION 'Không thu hồi xác nhận đã lưu';
        END IF;
        IF OLD.status='PENDING' AND NEW.status='ACCEPTED' THEN
            check_available := true;
            NEW.accepted_at := now();
            IF num_nonnulls(NEW.proposer_confirmed_at,NEW.owner_confirmed_at) <> 0 THEN
                RAISE EXCEPTION 'Chấp nhận trước, xác nhận giao nhận sau';
            END IF;
        ELSE
            NEW.accepted_at := OLD.accepted_at;
        END IF;
        IF NEW.status='ACCEPTED' AND NEW.proposer_confirmed_at IS NOT NULL AND NEW.owner_confirmed_at IS NOT NULL THEN
            NEW.status := 'COMPLETED';
        END IF;
        IF NEW.status='COMPLETED' THEN
            NEW.completed_at := now();
        ELSE NEW.completed_at := NULL;
        END IF;
    END IF;
    IF check_available THEN
        PERFORM l.post_id FROM listings l JOIN posts p ON p.id=l.post_id
            WHERE l.post_id IN (NEW.listing_id,NEW.offered_listing_id)
            ORDER BY l.post_id FOR UPDATE OF l,p;
        SELECT p.author_id,p.title,l.kind,p.status INTO target_owner,target_title,target_kind,target_status
            FROM listings l JOIN posts p ON p.id=l.post_id WHERE l.post_id=NEW.listing_id;
        IF NOT FOUND OR target_status <> 'ACTIVE' OR target_owner=NEW.proposer_id THEN
            RAISE EXCEPTION 'Vật phẩm không khả dụng hoặc là vật phẩm của chính bạn';
        END IF;
        IF EXISTS (SELECT 1 FROM user_blocks WHERE
            (blocker_id=target_owner AND blocked_id=NEW.proposer_id)
            OR (blocker_id=NEW.proposer_id AND blocked_id=target_owner)) THEN
            RAISE EXCEPTION 'Không giao dịch giữa hai người đã chặn nhau';
        END IF;
        IF EXISTS (SELECT 1 FROM trade_listing_claims WHERE listing_id IN (NEW.listing_id,NEW.offered_listing_id)) THEN
            RAISE EXCEPTION 'Một vật phẩm đang giữ chỗ hoặc đã hoàn thành';
        END IF;
        IF target_kind IN ('EXCHANGE','WANTED') THEN
            IF NEW.offered_listing_id IS NULL THEN RAISE EXCEPTION 'Phải chọn vật phẩm của người đề nghị'; END IF;
            SELECT p.author_id,p.title,l.kind,p.status INTO other_owner,other_title,other_kind,other_status
                FROM listings l JOIN posts p ON p.id=l.post_id WHERE l.post_id=NEW.offered_listing_id;
            IF NOT FOUND OR other_owner <> NEW.proposer_id OR other_status <> 'ACTIVE' OR other_kind='WANTED'
                OR (target_kind='WANTED' AND other_kind <> 'SALE') THEN
                RAISE EXCEPTION 'Vật phẩm đem giao dịch không hợp lệ';
            END IF;
        ELSIF NEW.offered_listing_id IS NOT NULL THEN
            RAISE EXCEPTION 'Mua bán/cho tặng trực tiếp không cần vật phẩm đem đổi';
        END IF;
        IF (target_kind IN ('SALE','WANTED') AND NEW.amount_vnd <= 0)
            OR (target_kind='GIVEAWAY' AND NEW.amount_vnd <> 0) THEN
            RAISE EXCEPTION 'Giá đề nghị không hợp lệ';
        END IF;
        IF TG_OP='INSERT' THEN
            NEW.listing_title_snapshot := target_title;
            NEW.offered_title_snapshot := other_title;
            NEW.listing_kind_snapshot := target_kind;
        ELSIF target_kind <> NEW.listing_kind_snapshot THEN
            RAISE EXCEPTION 'Loại giao dịch đã thay đổi; cần gửi đề nghị mới';
        END IF;
    END IF;
    RETURN NEW;
END; $$;
CREATE TRIGGER trg_trade_guard BEFORE INSERT OR UPDATE ON trade_offers
    FOR EACH ROW EXECUTE FUNCTION guard_trade_offer();
CREATE FUNCTION sync_trade_claims() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF OLD.status='PENDING' AND NEW.status='ACCEPTED' THEN
        INSERT INTO trade_listing_claims(listing_id,offer_id)
        SELECT x,NEW.id FROM unnest(ARRAY[NEW.listing_id,NEW.offered_listing_id]) AS u(x)
        WHERE x IS NOT NULL ORDER BY x;
        -- Các đề nghị khác vẫn tồn tại ở PENDING; backend có thể từ chối/hủy
        -- hoặc cho chờ. Không thể chấp nhận nếu vật phẩm đã bị giữ chỗ.
    ELSIF OLD.status='ACCEPTED' AND NEW.status='CANCELLED' THEN
        DELETE FROM trade_listing_claims WHERE offer_id=NEW.id;
    END IF;
    RETURN NULL;
END; $$;
CREATE TRIGGER trg_trade_claims AFTER UPDATE ON trade_offers FOR EACH ROW EXECUTE FUNCTION sync_trade_claims();

CREATE FUNCTION guard_trade_review() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE o_status offer_status; proposer uuid; owner uuid;
BEGIN
    SELECT o.status,o.proposer_id,p.author_id INTO o_status,proposer,owner
        FROM trade_offers o JOIN posts p ON p.id=o.listing_id WHERE o.id=NEW.offer_id;
    IF NOT FOUND OR o_status <> 'COMPLETED' OR NEW.reviewer_id NOT IN (proposer,owner) THEN
        RAISE EXCEPTION 'Chỉ hai bên của giao dịch hoàn thành được đánh giá';
    END IF;
    RETURN NEW;
END; $$;
CREATE TRIGGER trg_review_guard BEFORE INSERT OR UPDATE ON trade_reviews
    FOR EACH ROW EXECUTE FUNCTION guard_trade_review();

CREATE FUNCTION guard_report_admin() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.assigned_admin_id IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM users WHERE id=NEW.assigned_admin_id AND role='ADMIN'
    ) THEN RAISE EXCEPTION 'Chỉ ADMIN được phân công xử lý báo cáo'; END IF;
    RETURN NEW;
END; $$;
CREATE TRIGGER trg_report_admin BEFORE INSERT OR UPDATE ON reports
    FOR EACH ROW EXECUTE FUNCTION guard_report_admin();

-- 8. Views cho API/Sequelize (không lưu trùng dữ liệu thống kê)
-- Không SELECT * từ users hoặc profiles để trả hồ sơ công khai.
CREATE VIEW v_public_profiles AS
SELECT p.user_id, p.display_name, p.public_email, p.bio,
       coalesce(fm.id,f.id) AS faculty_id, coalesce(fm.name,f.name) AS faculty_name,
       m.id AS major_id, m.name AS major_name,
       (p.student_verified_at IS NOT NULL) AS is_student_verified,
       p.avatar_preset_id, ap.asset_path AS avatar_preset_path, p.avatar_media_id, p.avatar_x,p.avatar_y,
       p.cover_media_id,p.cover_x,p.cover_y, p.created_at
FROM profiles p JOIN users u ON u.id=p.user_id
LEFT JOIN faculties f ON f.id=p.faculty_id
LEFT JOIN majors m ON m.id=p.major_id
LEFT JOIN faculties fm ON fm.id=m.faculty_id
LEFT JOIN avatar_presets ap ON ap.id=p.avatar_preset_id
WHERE u.status <> 'DELETED';

CREATE VIEW v_marketplace AS
SELECT p.id, p.author_id, p.title, p.body, p.status AS visibility, p.created_at,p.updated_at,
       l.category_id,c.name AS category_name,l.kind,l.condition,l.price_vnd,
       l.wanted_description,l.wanted_category_id,
       CASE WHEN p.status='DELETED' THEN 'DELETED'
            WHEN p.status='HIDDEN' THEN 'HIDDEN'
            WHEN o.status='COMPLETED' THEN 'COMPLETED'
            WHEN o.status='ACCEPTED' THEN 'RESERVED'
            ELSE 'ACTIVE' END AS status
FROM posts p JOIN listings l ON l.post_id=p.id JOIN categories c ON c.id=l.category_id
LEFT JOIN trade_listing_claims cl ON cl.listing_id=l.post_id
LEFT JOIN trade_offers o ON o.id=cl.offer_id;

CREATE VIEW v_post_engagement AS
SELECT p.id AS post_id,
       (SELECT count(*) FROM post_likes x WHERE x.post_id=p.id) AS like_count,
       (SELECT count(*) FROM comments x WHERE x.post_id=p.id AND x.status='ACTIVE') AS comment_count,
       (SELECT count(*) FROM post_shares x WHERE x.post_id=p.id) AS share_count,
       (SELECT count(*) FROM post_bookmarks x WHERE x.post_id=p.id) AS bookmark_count
FROM posts p;

CREATE VIEW v_trade_receipts AS
SELECT o.id,o.listing_id,p.author_id AS owner_id,o.proposer_id,o.offered_listing_id,
       o.amount_vnd,o.message,o.listing_title_snapshot,o.offered_title_snapshot,o.listing_kind_snapshot,
       o.status AS raw_status,
       CASE WHEN o.status='ACCEPTED' AND num_nonnulls(o.owner_confirmed_at,o.proposer_confirmed_at)=1
            THEN 'CONFIRMING' ELSE o.status::text END AS display_status,
       o.created_at,o.accepted_at,o.proposer_confirmed_at,o.owner_confirmed_at,o.completed_at
FROM trade_offers o JOIN posts p ON p.id=o.listing_id;

CREATE VIEW v_trade_reviews AS
SELECT r.id,r.offer_id,r.reviewer_id,
       CASE WHEN r.reviewer_id=p.author_id THEN o.proposer_id ELSE p.author_id END AS reviewed_user_id,
       r.rating,r.body,r.created_at
FROM trade_reviews r JOIN trade_offers o ON o.id=r.offer_id JOIN posts p ON p.id=o.listing_id;

CREATE VIEW v_user_badges AS
SELECT user_id,'VERIFIED_STUDENT'::text AS badge_code FROM profiles WHERE student_verified_at IS NOT NULL
UNION
SELECT owner_id,'GREEN_STARTER' FROM v_trade_receipts WHERE raw_status='COMPLETED'
UNION
SELECT proposer_id,'GREEN_STARTER' FROM v_trade_receipts WHERE raw_status='COMPLETED'
UNION
SELECT user_id,'CAMPUS_CONNECTOR' FROM community_members cm JOIN community_groups g ON g.id=cm.group_id
WHERE cm.left_at IS NULL AND g.status='ACTIVE';

-- Gợi ý đối ứng có dữ liệu danh mục rõ ràng; đây không phải điểm AI.
-- Không lưu điểm 96% giả lập. Backend có thể bổ sung tìm theo wanted_description.
CREATE VIEW v_matching_candidates AS
SELECT a.id AS source_listing_id,b.id AS candidate_listing_id,
       a.author_id AS source_user_id,b.author_id AS candidate_user_id,
       CASE WHEN a.kind='EXCHANGE' THEN 'RECIPROCAL_CATEGORY' ELSE 'WANTED_SALE_CATEGORY' END AS match_reason
FROM v_marketplace a JOIN v_marketplace b ON a.author_id<>b.author_id AND a.id<>b.id
WHERE a.status='ACTIVE' AND b.status='ACTIVE'
  AND ((a.kind='EXCHANGE' AND b.kind='EXCHANGE'
        AND a.wanted_category_id=b.category_id AND b.wanted_category_id=a.category_id)
    OR (a.kind='WANTED' AND b.kind='SALE' AND coalesce(a.wanted_category_id,a.category_id)=b.category_id
        AND (a.price_vnd IS NULL OR b.price_vnd<=a.price_vnd)))
  AND NOT EXISTS (SELECT 1 FROM user_blocks x WHERE
     (x.blocker_id=a.author_id AND x.blocked_id=b.author_id)
     OR (x.blocker_id=b.author_id AND x.blocked_id=a.author_id));

-- 9. Seed danh mục, 6 avatar và cấu hình hệ thống (không giả lập danh tính thật)
INSERT INTO avatar_presets(code,name,asset_path,sort_order) VALUES
 ('INDIGO','Indigo','assets/avatars/pixel-1.png',1),
 ('MINT','Mint','assets/avatars/pixel-2.png',2),
 ('LAVENDER','Lavender','assets/avatars/pixel-3.png',3),
 ('AMBER','Amber','assets/avatars/pixel-4.png',4),
 ('SKY','Sky','assets/avatars/pixel-5.png',5),
 ('ROSE','Rose','assets/avatars/pixel-6.png',6);
INSERT INTO categories(code,name,sort_order,icon_path) VALUES
 ('TEXTBOOK','Giáo trình',1,'assets/books.png'),
 ('STUDY','Đồ học tập',2,'assets/calc.png'),
 ('TECH','Công nghệ',3,'assets/laptop.png'),
 ('LIVING','Đồ sinh hoạt',4,'assets/bag.png'),
 ('SPORT','Thể thao',5,'assets/racket.png'),
 ('ACCESSORY','Phụ kiện',6,'assets/headphones.png');
INSERT INTO faculties(code,name) VALUES ('IT_DE','CNTT và Kinh tế số');
INSERT INTO majors(faculty_id,code,name)
SELECT id,'IT','Công nghệ thông tin' FROM faculties WHERE code='IT_DE';
INSERT INTO system_settings DEFAULT VALUES;
-- Chỉ seed một khoa/ngành đã dùng trong giao diện. Import danh mục đào tạo chính thức sau.
-- Phiên bản điều khoản và tài khoản ADMIN tạo qua seed/CLI của backend, không tạo mật khẩu mặc định.

COMMIT;
