// PostgreSQL DDL from docs/04-DATABASE-DESIGN.md.
module.exports = {
  async up({ sequelize }) {
    await sequelize.transaction((transaction) =>
      sequelize.query(
        `
CREATE SEQUENCE listings_code_seq AS bigint START WITH 1;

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
`,
        { transaction },
      ),
    );
  },
  async down({ sequelize }) {
    await sequelize.transaction((transaction) =>
      sequelize.query(
        `
DROP TABLE exchange_preferences;
DROP TABLE listing_favorites;
DROP TABLE listing_images;
DROP TABLE listings;
DROP TABLE categories;
`,
        { transaction },
      ),
    );
  },
};
