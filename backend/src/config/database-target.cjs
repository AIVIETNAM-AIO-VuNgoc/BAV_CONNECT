const environments = new Set(['development', 'test', 'production']);
const loopback = new Set(['localhost', '127.0.0.1', '[::1]']);

function databaseTarget(environment = process.env.NODE_ENV || 'development', env = process.env) {
  if (!environments.has(environment)) throw new Error('NODE_ENV không hợp lệ.');
  const test = environment === 'test';
  const variable = test ? 'TEST_DATABASE_URL' : 'DATABASE_URL';
  const name = test ? 'bav_connect_test' : 'bav_connect';
  const url = URL.parse(env[variable] || '');
  if (
    !url ||
    !['postgres:', 'postgresql:'].includes(url.protocol) ||
    url.pathname !== '/' + name ||
    !url.hostname ||
    url.search ||
    url.hash ||
    (environment !== 'production' && !loopback.has(url.hostname))
  ) {
    throw new Error(`${variable} phải trỏ đúng database ${name} với cấu hình kết nối phù hợp.`);
  }
  if (env.DATABASE_SSL && !['true', 'false'].includes(env.DATABASE_SSL)) {
    throw new Error('DATABASE_SSL phải là true hoặc false.');
  }
  const ssl = env.DATABASE_SSL === 'true';
  if (environment === 'production' && !ssl)
    throw new Error('Production yêu cầu DATABASE_SSL=true.');
  return { environment, name, url: url.href, ssl };
}

module.exports = { databaseTarget };
