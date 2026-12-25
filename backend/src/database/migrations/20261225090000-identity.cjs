// PostgreSQL DDL from docs/04-DATABASE-DESIGN.md.
module.exports = {
  async up({ sequelize }) {
    await sequelize.transaction((transaction) =>
      sequelize.query(
        `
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
`,
        { transaction },
      ),
    );
  },
  async down({ sequelize }) {
    await sequelize.transaction((transaction) =>
      sequelize.query(
        `
DROP TABLE user_blocks;
DROP TABLE student_verifications;
DROP TABLE user_profiles;
DROP TABLE verification_tokens;
DROP TABLE refresh_tokens;
DROP TABLE oauth_accounts;
DROP TABLE role_permissions;
DROP TABLE user_roles;
DROP TABLE permissions;
DROP TABLE roles;
DROP TABLE users;
DROP FUNCTION bav_code(text, regclass);
`,
        { transaction },
      ),
    );
  },
};
