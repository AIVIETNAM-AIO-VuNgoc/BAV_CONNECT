// PostgreSQL DDL from docs/04-DATABASE-DESIGN.md.
module.exports = {
  async up({ sequelize }) {
    await sequelize.transaction((transaction) =>
      sequelize.query(
        `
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
`,
        { transaction },
      ),
    );
  },
  async down({ sequelize }) {
    await sequelize.transaction((transaction) =>
      sequelize.query(
        `
DROP TABLE notifications;
DROP TABLE message_attachments;
DROP TABLE messages;
DROP TABLE conversation_members;
DROP TABLE conversations;
`,
        { transaction },
      ),
    );
  },
};
