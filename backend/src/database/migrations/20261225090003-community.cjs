// PostgreSQL DDL from docs/04-DATABASE-DESIGN.md.
module.exports = {
  async up({ sequelize }) {
    await sequelize.transaction((transaction) =>
      sequelize.query(
        `
CREATE SEQUENCE community_posts_code_seq AS bigint START WITH 1;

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
`,
        { transaction },
      ),
    );
  },
  async down({ sequelize }) {
    await sequelize.transaction((transaction) =>
      sequelize.query(
        `
DROP TABLE community_favorites;
DROP TABLE community_requests;
DROP TABLE community_post_images;
DROP TABLE community_posts;
DROP TABLE community_categories;
`,
        { transaction },
      ),
    );
  },
};
