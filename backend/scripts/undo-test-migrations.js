import 'dotenv/config';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const url = URL.parse(process.env.DATABASE_URL ?? '');
const isolated =
  url &&
  ['postgres:', 'postgresql:'].includes(url.protocol) &&
  ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) &&
  url.pathname.endsWith('_test');

if (process.env.NODE_ENV !== 'test' || process.env.ALLOW_DB_ROLLBACK !== 'true' || !isolated) {
  console.error(
    'Rollback requires an isolated local *_test database, NODE_ENV=test and ALLOW_DB_ROLLBACK=true.',
  );
  process.exitCode = 1;
} else {
  const require = createRequire(import.meta.url);
  const result = spawnSync(
    process.execPath,
    [require.resolve('sequelize-cli/lib/sequelize'), 'db:migrate:undo:all', '--env', 'test'],
    { stdio: 'inherit' },
  );
  process.exitCode = result.status ?? 1;
}
