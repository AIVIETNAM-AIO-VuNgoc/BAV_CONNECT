import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readdir } from 'node:fs/promises';
import { QueryTypes } from 'sequelize';
import grants from '../src/constants/permissions.cjs';
import { businessTables } from '../src/database/models/index.js';
import {
  assertDatabaseIdentity,
  connectTarget,
  databaseTarget,
} from '../src/database/management/target.js';
import { undoTestMigrations } from '../src/database/management/rollback.js';

const require = createRequire(import.meta.url);
const SYSTEM_SEED = '20261225091000-system-catalog.cjs';
const commands = {
  migrate: ['db:migrate'],
  status: ['db:migrate:status'],
  seed: ['db:seed', '--seed', SYSTEM_SEED],
};

async function check(database, identity) {
  const tables = await database.query(
    `SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename`,
    { type: QueryTypes.SELECT },
  );
  const names = tables.map(({ tablename }) => tablename);
  console.log(`PostgreSQL ${identity.version} · ${identity.database} · schema ${identity.schema}`);
  const missing = businessTables.filter((table) => !names.includes(table));
  console.log(`Bảng nghiệp vụ: ${businessTables.length - missing.length}/${businessTables.length}`);
  if (missing.length > 0) {
    console.log(`Chưa có migration cho các bảng: ${missing.join(', ')}`);
    return;
  }
  const rows = await database.query(
    `SELECT roles.name AS role, permissions.name AS permission
     FROM role_permissions JOIN roles ON roles.id=role_id
     JOIN permissions ON permissions.id=permission_id`,
    { type: QueryTypes.SELECT },
  );
  const missingGrants = Object.entries(grants).flatMap(([role, permissions]) =>
    permissions
      .filter(
        (permission) =>
          !rows.some((entry) => entry.role === role && entry.permission === permission),
      )
      .map((permission) => `${role}/${permission}`),
  );
  console.log(
    `Quyền mặc định hiện có: ${Object.values(grants).flat().length - missingGrants.length}/${Object.values(grants).flat().length}`,
  );
}

async function main() {
  const [action, ...extra] = process.argv.slice(2);
  if (
    extra.length ||
    (!Object.hasOwn(commands, action) && !['check', 'undo', 'demo'].includes(action))
  ) {
    throw new Error('Chỉ dùng các lệnh npm đã khai báo cho thao tác database.');
  }
  const target = databaseTarget();
  if (['undo', 'demo'].includes(action) && target.environment !== 'test') {
    throw new Error('Rollback và dữ liệu demo chỉ được phép trên bav_connect_test.');
  }
  if (action === 'undo' && process.env.ALLOW_DB_ROLLBACK !== 'true') {
    throw new Error('Đặt ALLOW_DB_ROLLBACK=true để xác nhận kiểm thử rollback.');
  }
  if (action === 'demo' && process.env.DEMO_MODE !== 'true') {
    throw new Error('Đặt DEMO_MODE=true để nạp dữ liệu demo vào bav_connect_test.');
  }

  const database = connectTarget(target);
  try {
    const identity = await assertDatabaseIdentity(database, target);
    if (action === 'check') return await check(database, identity);
    if (action === 'undo') {
      const folder = new URL('../src/database/migrations/', import.meta.url);
      const files = (await readdir(folder)).filter((file) => /^\d{14}-.+\.cjs$/.test(file)).sort();
      await undoTestMigrations(database, target, folder, files);
      console.log(`Đã hoàn tác ${files.length} migration trên ${identity.database}.`);
      return;
    }
    if (action === 'demo') {
      const demo = require('../src/database/seeders/demo/marketplace-demo.cjs');
      const seeded = await demo.up(database.getQueryInterface());
      console.log(seeded ? 'Đã nạp dữ liệu demo.' : 'Dữ liệu demo đã được nạp trước đó.');
      return;
    }
  } finally {
    await database.close();
  }
  const result = spawnSync(
    process.execPath,
    [
      require.resolve('sequelize-cli/lib/sequelize'),
      ...commands[action],
      '--env',
      target.environment,
      '--options-path',
      fileURLToPath(new URL('../.sequelizerc.cjs', import.meta.url)),
    ],
    { stdio: 'inherit' },
  );
  process.exitCode = result.status ?? 1;
}

main().catch((error) => {
  const message = error.name.startsWith('Sequelize')
    ? `Thao tác PostgreSQL thất bại (${error.original?.code ?? error.name}).`
    : error.message;
  console.error(message);
  process.exitCode = 1;
});
