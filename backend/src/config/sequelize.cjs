require('./dotenv.cjs');
const { databaseTarget } = require('./database-target.cjs');

function databaseOptions(url, ssl) {
  const parsed = new URL(url);
  // pg-connection-string can override verified TLS settings through the URL.
  for (const key of parsed.searchParams.keys()) {
    if (key.toLowerCase().startsWith('ssl')) {
      throw new Error('Configure database TLS with DATABASE_SSL and the Node trust store');
    }
  }
  return {
    url,
    dialect: 'postgres',
    logging: false,
    pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
    dialectOptions: {
      ssl: ssl ? { rejectUnauthorized: true } : false,
      connectionTimeoutMillis: 10000,
      statement_timeout: 5000,
    },
  };
}

module.exports = Object.defineProperty({}, 'databaseOptions', { value: databaseOptions });
for (const name of ['development', 'test', 'production']) {
  Object.defineProperty(module.exports, name, {
    get() {
      const { url, ssl } = databaseTarget(name);
      return databaseOptions(url, ssl);
    },
    enumerable: true,
  });
}
