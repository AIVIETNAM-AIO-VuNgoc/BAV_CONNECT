// PostgreSQL DDL from docs/04-DATABASE-DESIGN.md.
module.exports = {
  async up({ sequelize }) {
    await sequelize.transaction((transaction) =>
      sequelize.query(
        `
CREATE SEQUENCE reports_code_seq AS bigint START WITH 1;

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
`,
        { transaction },
      ),
    );
  },
  async down({ sequelize }) {
    await sequelize.transaction((transaction) =>
      sequelize.query(
        `
DROP TABLE audit_logs;
DROP TABLE moderation_actions;
DROP TABLE reports;
DROP TABLE matching_results;
DROP TABLE reviews;
`,
        { transaction },
      ),
    );
  },
};
