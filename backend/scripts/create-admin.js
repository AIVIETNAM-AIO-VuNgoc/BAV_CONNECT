import { createAdmin, validateAdminInput } from '../src/database/management/admin.js';
import {
  assertDatabaseIdentity,
  connectTarget,
  databaseTarget,
} from '../src/database/management/target.js';
import { defineModels } from '../src/database/models/index.js';

async function main() {
  if (process.argv.length !== 2) throw new Error('Cung cấp thông tin admin qua biến môi trường.');
  const input = validateAdminInput({
    email: process.env.BAV_ADMIN_EMAIL,
    displayName: process.env.BAV_ADMIN_DISPLAY_NAME,
    password: process.env.BAV_ADMIN_PASSWORD,
  });
  delete process.env.BAV_ADMIN_PASSWORD;
  const target = databaseTarget();
  const database = connectTarget(target);
  try {
    await assertDatabaseIdentity(database, target);
    const result = await createAdmin(database, defineModels(database), input);
    console.log(`Đã tạo tài khoản ADMIN ${result.code} trên ${target.name}.`);
  } finally {
    await database.close();
  }
}

main().catch((error) => {
  console.error(
    error.name.startsWith('Sequelize')
      ? `Không thể tạo ADMIN (${error.original?.code ?? error.name}).`
      : error.message,
  );
  process.exitCode = 1;
});
