import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { QueryTypes } from 'sequelize';
import grants from '../../constants/permissions.cjs';
import { businessTables } from '../models/index.js';
import { assertDatabaseIdentity } from './target.js';

const require = createRequire(import.meta.url);
const { categories, communityCategories } = require('../seeders/20261225091000-system-catalog.cjs');

const seedRows = {
  roles: {
    fields: ['name', 'description'],
    allowed: Object.keys(grants).map((name) => [name, null]),
  },
  permissions: {
    fields: ['name', 'description'],
    allowed: grants.ADMIN.map((name) => [name, null]),
  },
  categories: {
    fields: ['name', 'slug', 'parent_id', 'is_active'],
    allowed: categories.map((entry) => [...entry, null, true]),
  },
  community_categories: {
    fields: ['name', 'slug', 'is_active'],
    allowed: communityCategories.map((entry) => [...entry, true]),
  },
};

async function verifySeedData(database, transaction) {
  const select = (sql) => database.query(sql, { type: QueryTypes.SELECT, transaction });
  for (const table of businessTables) {
    if (table === 'role_permissions') continue;
    const seed = seedRows[table];
    if (!seed) {
      const [row] = await select(`SELECT 1 FROM "public"."${table}" LIMIT 1`);
      if (row) throw new Error(`Dừng rollback: bảng ${table} có dữ liệu nghiệp vụ.`);
      continue;
    }
    const allowed = new Set(seed.allowed.map((row) => JSON.stringify(row)));
    const entries = await select(`SELECT ${seed.fields.join(', ')} FROM "public"."${table}"`);
    if (entries.some((row) => !allowed.has(JSON.stringify(Object.values(row))))) {
      throw new Error(`Dừng rollback: bảng ${table} có dữ liệu ngoài seed hệ thống.`);
    }
  }

  const mappings = await select(`SELECT roles.name AS role, permissions.name AS permission
    FROM public.role_permissions JOIN public.roles ON roles.id=role_id
    JOIN public.permissions ON permissions.id=permission_id`);
  if (mappings.some(({ role, permission }) => !grants[role]?.includes(permission))) {
    throw new Error('Dừng rollback: ánh xạ quyền có thay đổi ngoài seed hệ thống.');
  }
}

export async function undoTestMigrations(database, target, folder, files) {
  if (target.name !== 'bav_connect_test' || target.environment !== 'test' || files.length === 0) {
    throw new Error('Rollback chỉ hỗ trợ bav_connect_test có lịch sử migration đã xác minh.');
  }
  await database.transaction(async (transaction) => {
    await assertDatabaseIdentity(database, target, transaction);
    const expectedTables = [...businessTables, 'SequelizeMeta'].sort();
    const rows = await database.query(
      `SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename`,
      { type: QueryTypes.SELECT, transaction },
    );
    if (
      JSON.stringify(rows.map(({ tablename }) => tablename).sort()) !==
      JSON.stringify(expectedTables)
    ) {
      throw new Error(
        'Dừng rollback: schema public chứa bảng thiếu hoặc ngoài thiết kế đã xác minh.',
      );
    }
    await database.query(
      `LOCK TABLE ${expectedTables.map((table) => `"public"."${table}"`).join(', ')} IN ACCESS EXCLUSIVE MODE`,
      { transaction },
    );
    const metadata = await database.query('SELECT name FROM public."SequelizeMeta" ORDER BY name', {
      type: QueryTypes.SELECT,
      transaction,
    });
    if (JSON.stringify(metadata.map(({ name }) => name)) !== JSON.stringify(files)) {
      throw new Error('Dừng rollback: lịch sử migration không khớp danh sách được kiểm thử.');
    }
    await verifySeedData(database, transaction);

    // Reuse the CLI migrations in one transaction with the verified targets locked.
    const sequelize = {
      transaction: (operation) => operation(transaction),
      query: (sql, options = {}) => database.query(sql, { ...options, transaction }),
    };
    for (const file of files.toReversed()) {
      await require(fileURLToPath(new URL(file, folder))).down({ sequelize });
    }
    await database.query('DELETE FROM public."SequelizeMeta"', { transaction });
  });
}
