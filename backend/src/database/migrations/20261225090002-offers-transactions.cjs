// PostgreSQL DDL from docs/04-DATABASE-DESIGN.md.
module.exports = {
  async up({ sequelize }) {
    await sequelize.transaction((transaction) =>
      sequelize.query(
        `
CREATE SEQUENCE offers_code_seq AS bigint START WITH 1;
CREATE SEQUENCE transactions_code_seq AS bigint START WITH 1;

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
`,
        { transaction },
      ),
    );
  },
  async down({ sequelize }) {
    await sequelize.transaction((transaction) =>
      sequelize.query(
        `
DROP TABLE transaction_status_histories;
DROP TABLE transaction_confirmations;
DROP TABLE transaction_items;
DROP TABLE transactions;
DROP TABLE offer_items;
DROP TABLE offers;
`,
        { transaction },
      ),
    );
  },
};
