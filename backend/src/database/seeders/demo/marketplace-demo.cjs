const { randomBytes } = require('node:crypto');
const bcrypt = require('bcryptjs');
const { QueryTypes } = require('sequelize');
const { databaseTarget } = require('../../../config/database-target.cjs');

const fixture = (number) => `b0020000-0000-4000-8000-${String(number).padStart(12, '0')}`;
const MARKER = fixture(1);
const ACTION = 'DEMO_DATABASE_SEEDED';
const MILLIS_PER_DAY = 86_400_000;
const users = [
  { id: fixture(11), email: 'bav-demo-an@example.test', name: 'An Demo', role: 'STUDENT' },
  { id: fixture(12), email: 'bav-demo-binh@example.test', name: 'Bình Demo', role: 'STUDENT' },
  { id: fixture(13), email: 'bav-demo-chi@example.test', name: 'Chi Demo', role: 'STUDENT' },
  {
    id: fixture(14),
    email: 'bav-demo-moderator@example.test',
    name: 'Điều phối Demo',
    role: 'MODERATOR',
  },
];
const [an, binh, chi, moderator] = users.map(({ id }) => id);

function fixtures({ ids, now, mediaUrl }) {
  const { books, home, community } = ids;
  const later = (days) => new Date(now + days * MILLIS_PER_DAY);
  const published = later(-4);
  const accepted = later(-2);
  const confirmed = later(-1);
  const reviewed = later(-0.5);
  const listing = (number, user_id, category_id, type, title, price, status = 'ACTIVE') => ({
    id: fixture(number),
    user_id,
    category_id,
    type,
    title,
    price,
    status,
    description: `Vật phẩm minh họa BAV Connect: ${title}.`,
    condition: type === 'WANTED' ? null : 'GOOD',
    published_at: published,
    created_at: published,
    updated_at: status === 'COMPLETED' ? confirmed : published,
  });
  const listings = [
    listing(21, an, books, 'SALE', 'Giáo trình Kinh tế vi mô', 85000),
    listing(22, an, books, 'EXCHANGE', 'Giáo trình Toán cao cấp', null),
    listing(23, binh, books, 'EXCHANGE', 'Giáo trình Xác suất thống kê', null),
    listing(24, chi, home, 'GIVEAWAY', 'Đèn học để bàn', 0),
    listing(25, chi, books, 'WANTED', 'Giáo trình Kinh tế vi mô', 100000),
    listing(26, an, books, 'EXCHANGE', 'Giáo trình kế toán', null, 'COMPLETED'),
    listing(27, chi, home, 'SALE', 'Máy tính cầm tay', 150000, 'COMPLETED'),
  ];
  const offer = (
    number,
    target,
    proposer_id,
    type,
    cash_amount,
    cash_direction,
    completed = false,
  ) => ({
    id: fixture(number),
    listing_id: fixture(target),
    proposer_id,
    type,
    cash_amount,
    cash_direction,
    status: completed ? 'ACCEPTED' : 'PENDING',
    created_at: completed ? later(-3) : later(0),
    updated_at: completed ? accepted : later(0),
    expires_at: completed ? later(0) : later(3),
    responded_at: completed ? accepted : null,
    message: 'Đề nghị minh họa cho kịch bản Dev Champion.',
  });
  const transactionId = fixture(41);
  const conversationId = fixture(51);
  const postId = fixture(61);

  return {
    listings,
    listing_images: listings
      .filter(({ type }) => type !== 'WANTED')
      .map(({ id }) => ({
        listing_id: id,
        asset_id: `bav-demo-v1/${id}`,
        url: mediaUrl,
        position: 0,
      })),
    exchange_preferences: [
      { listing_id: fixture(22), category_id: books, keyword: 'Xác suất thống kê' },
      { listing_id: fixture(23), category_id: books, keyword: 'Toán cao cấp' },
      { listing_id: fixture(26), category_id: home, keyword: 'Máy tính cầm tay' },
    ],
    listing_favorites: [{ user_id: chi, listing_id: fixture(21) }],
    offers: [
      offer(31, 21, binh, 'PURCHASE', 85000, 'PROPOSER_PAYS_OWNER'),
      offer(32, 22, binh, 'BARTER', 0, 'NONE'),
      offer(33, 24, an, 'CLAIM', 0, 'NONE'),
      offer(34, 26, chi, 'BARTER', 0, 'NONE', true),
    ],
    offer_items: [
      { offer_id: fixture(32), listing_id: fixture(23) },
      { offer_id: fixture(34), listing_id: fixture(27) },
    ],
    transactions: [
      {
        id: transactionId,
        offer_id: fixture(34),
        status: 'COMPLETED',
        completed_at: confirmed,
        created_at: accepted,
        updated_at: confirmed,
      },
    ],
    transaction_items: [26, 27].map((number) => ({
      transaction_id: transactionId,
      listing_id: fixture(number),
    })),
    transaction_confirmations: [an, chi].map((user_id) => ({
      transaction_id: transactionId,
      user_id,
      created_at: confirmed,
      updated_at: confirmed,
    })),
    transaction_status_histories: [
      {
        transaction_id: transactionId,
        actor_id: an,
        from_status: null,
        to_status: 'ACTIVE',
        created_at: accepted,
        updated_at: accepted,
      },
      {
        transaction_id: transactionId,
        actor_id: chi,
        from_status: 'ACTIVE',
        to_status: 'COMPLETED',
        created_at: confirmed,
        updated_at: confirmed,
      },
    ],
    conversations: [
      {
        id: conversationId,
        user_low_id: an,
        user_high_id: chi,
        created_at: accepted,
        updated_at: accepted,
      },
    ],
    conversation_members: [an, chi].map((user_id) => ({
      conversation_id: conversationId,
      user_id,
      last_read_at: later(-1.25),
      created_at: accepted,
      updated_at: later(-1.25),
    })),
    messages: [
      {
        conversation_id: conversationId,
        sender_id: an,
        client_message_id: fixture(52),
        listing_id: fixture(26),
        content: 'Mình mang giáo trình đến điểm hẹn trong khuôn viên nhé.',
        created_at: later(-1.25),
        updated_at: later(-1.25),
      },
    ],
    notifications: [
      {
        user_id: an,
        event_key: `transaction:${transactionId}:completed`,
        type: 'TRANSACTION_COMPLETED',
        payload: JSON.stringify({ transactionId }),
        created_at: confirmed,
        updated_at: confirmed,
      },
    ],
    community_posts: [
      {
        id: postId,
        user_id: chi,
        category_id: community,
        type: 'STUDY',
        status: 'ACTIVE',
        title: 'Tìm nhóm ôn Xác suất thống kê',
        description: 'Nhóm demo cùng giải đề và trao đổi giáo trình.',
        published_at: published,
        created_at: published,
        updated_at: published,
      },
    ],
    community_requests: [
      { post_id: postId, requester_id: binh, message: 'Mình muốn tham gia buổi ôn tập demo.' },
    ],
    community_favorites: [{ post_id: postId, user_id: an }],
    reviews: [an, chi].map((reviewer_id) => ({
      transaction_id: transactionId,
      reviewer_id,
      rating: 5,
      comment: 'Trao đổi đúng hẹn trong kịch bản demo.',
      created_at: reviewed,
      updated_at: reviewed,
    })),
  };
}

module.exports = {
  async up(queryInterface) {
    if (process.env.NODE_ENV !== 'test' || process.env.DEMO_MODE !== 'true') {
      throw new Error('Demo seed requires NODE_ENV=test and DEMO_MODE=true.');
    }
    const target = databaseTarget('test');
    const { sequelize } = queryInterface;
    const mediaUrl = new URL(
      '/products.png',
      process.env.FRONTEND_ORIGIN || 'http://localhost:3000',
    );
    if (
      !['http:', 'https:'].includes(mediaUrl.protocol) ||
      mediaUrl.username ||
      mediaUrl.password
    ) {
      throw new Error('FRONTEND_ORIGIN không hợp lệ cho ảnh demo.');
    }

    return sequelize.transaction(async (transaction) => {
      const select = (sql, bind) =>
        sequelize.query(sql, { type: QueryTypes.SELECT, bind, transaction });
      const insert = (table, entries) => queryInterface.bulkInsert(table, entries, { transaction });
      const [identity] = await select(
        `SELECT current_database() AS database, current_schema() AS schema, inet_server_addr()::text AS address`,
      );
      if (
        identity.database !== target.name ||
        identity.schema !== 'public' ||
        !['127.0.0.1/32', '::1/128', '127.0.0.1', '::1'].includes(identity.address)
      ) {
        throw new Error('Demo seed chỉ được chạy trên PostgreSQL local bav_connect_test.');
      }
      await select('SELECT pg_advisory_xact_lock(hashtext($1))', ['bav-connect-demo-seed-v1']);
      const [marker] = await select('SELECT action, metadata FROM audit_logs WHERE id=$1', [
        MARKER,
      ]);
      if (marker) {
        if (marker.action !== ACTION || marker.metadata.version !== 1)
          throw new Error('Trùng định danh seed demo.');
        return false;
      }
      const [ids] = await select(`SELECT
        (SELECT id FROM categories WHERE slug='do-hoc-tap' AND is_active) AS books,
        (SELECT id FROM categories WHERE slug='do-sinh-hoat' AND is_active) AS home,
        (SELECT id FROM community_categories WHERE slug='hoc-tap' AND is_active) AS community,
        (SELECT id FROM roles WHERE name='STUDENT') AS student,
        (SELECT id FROM roles WHERE name='MODERATOR') AS moderator`);
      if (Object.values(ids).some((value) => !value))
        throw new Error('Cần nạp seed hệ thống trước demo seed.');
      const now = Date.now();
      const verifiedAt = new Date(now - 5 * MILLIS_PER_DAY);
      const registeredAt = new Date(now - 6 * MILLIS_PER_DAY);
      const passwordHashes = await Promise.all(
        users.map(() => bcrypt.hash(randomBytes(32).toString('hex'), 12)),
      );
      await insert(
        'users',
        users.map(({ id, email }, index) => ({
          id,
          email,
          password_hash: passwordHashes[index],
          email_verified_at: verifiedAt,
          created_at: registeredAt,
          updated_at: verifiedAt,
        })),
      );
      await insert(
        'user_profiles',
        users.map(({ id, name }) => ({
          user_id: id,
          display_name: name,
          created_at: registeredAt,
          updated_at: registeredAt,
        })),
      );
      await insert(
        'user_roles',
        users.map(({ id, role }) => ({
          user_id: id,
          role_id: ids[role.toLowerCase()],
          created_at: registeredAt,
          updated_at: registeredAt,
        })),
      );
      await insert(
        'student_verifications',
        users
          .filter(({ role }) => role === 'STUDENT')
          .map(({ id }, index) => ({
            user_id: id,
            student_code: `BAV-DEMO-00${index + 1}`,
            status: 'APPROVED',
            reviewed_by: moderator,
            reviewed_at: verifiedAt,
            reason: 'Hồ sơ tổng hợp dùng cho hệ thống thử nghiệm.',
            created_at: verifiedAt,
            updated_at: verifiedAt,
          })),
      );
      for (const [table, entries] of Object.entries(
        fixtures({ ids, now, mediaUrl: mediaUrl.href }),
      )) {
        await insert(table, entries);
      }
      await insert('audit_logs', [
        {
          id: MARKER,
          action: ACTION,
          resource_type: 'demo_seed',
          metadata: JSON.stringify({ version: 1 }),
        },
      ]);
      return true;
    });
  },

  async down() {
    throw new Error(
      'Demo seed preserves the test scenarios and does not support automatic deletion.',
    );
  },
};
