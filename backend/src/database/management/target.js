import { QueryTypes } from 'sequelize';
import targetConfig from '../../config/database-target.cjs';
import { createDatabase } from '../../config/database.js';

export const { databaseTarget } = targetConfig;

export function connectTarget(target) {
  return createDatabase({ DATABASE_URL: target.url, DATABASE_SSL: target.ssl });
}

export async function assertDatabaseIdentity(database, target, transaction) {
  const [identity] = await database.query(
    `SELECT current_database() AS database, current_setting('server_version') AS version,
      current_schema() AS schema, pg_is_in_recovery() AS replica`,
    { type: QueryTypes.SELECT, transaction },
  );
  if (identity.database !== target.name || identity.schema !== 'public' || identity.replica) {
    throw new Error('Đích PostgreSQL không khớp database ghi được và schema public đã xác minh.');
  }
  return identity;
}
