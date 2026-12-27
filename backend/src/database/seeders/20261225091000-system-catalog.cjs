const grants = require('../../constants/permissions.cjs');

const categories = [
  ['Đồ học tập', 'do-hoc-tap'],
  ['Công nghệ', 'cong-nghe'],
  ['Đồ sinh hoạt', 'do-sinh-hoat'],
  ['Thể thao', 'the-thao'],
  ['Khác', 'khac'],
];
const communityCategories = [
  ['Học tập', 'hoc-tap'],
  ['Dự án', 'du-an'],
  ['Tìm đồ thất lạc', 'do-that-lac'],
];

module.exports = {
  categories,
  communityCategories,
  async up({ sequelize }) {
    await sequelize.transaction(async (transaction) => {
      const roles = Object.keys(grants);
      const [insertedRoles] = await sequelize.query(
        'INSERT INTO roles (name) SELECT unnest($1::text[]) ON CONFLICT (name) DO NOTHING RETURNING name',
        { bind: [roles], transaction },
      );
      await sequelize.query(
        'INSERT INTO permissions (name) SELECT unnest($1::text[]) ON CONFLICT (name) DO NOTHING',
        { bind: [grants.ADMIN], transaction },
      );
      for (const { name: role } of insertedRoles) {
        const permissions = grants[role];
        await sequelize.query(
          `INSERT INTO role_permissions (role_id, permission_id)
           SELECT roles.id, permissions.id FROM roles CROSS JOIN permissions
           WHERE roles.name = $1 AND permissions.name = ANY($2::text[])
           ON CONFLICT (role_id, permission_id) DO NOTHING`,
          { bind: [role, permissions], transaction },
        );
      }
      for (const [table, entries] of [
        ['categories', categories],
        ['community_categories', communityCategories],
      ]) {
        await sequelize.query(
          `INSERT INTO ${table} (name, slug) SELECT * FROM unnest($1::text[], $2::text[])
           ON CONFLICT (slug) DO NOTHING`,
          { bind: [entries.map(([name]) => name), entries.map(([, slug]) => slug)], transaction },
        );
      }
    });
  },

  async down() {
    throw new Error(
      'Không hoàn tác danh mục hệ thống bằng seed undo. Dùng database thử nghiệm riêng.',
    );
  },
};
