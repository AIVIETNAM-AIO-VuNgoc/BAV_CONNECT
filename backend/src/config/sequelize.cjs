require('dotenv').config({ quiet: true });

function databaseOptions(url, ssl) {
  const parsed = new URL(url);
  // pg-connection-string can override the verified TLS options through the URL.
  for (const key of parsed.searchParams.keys()) {
    if (key.toLowerCase().startsWith('ssl')) {
      throw new Error('Configure database TLS with DATABASE_SSL and the Node trust store');
    }
  }
  return {
    url,
    dialect: 'postgres',
    dialectOptions: {
      ssl: ssl ? { rejectUnauthorized: true } : false,
      connectionTimeoutMillis: 10000,
      statement_timeout: 5000,
    },
    logging: false,
  };
}

function cliOptions(environment) {
  const url = process.env.DATABASE_URL;
  const ssl = process.env.DATABASE_SSL;
  if (!url || (ssl && !['true', 'false'].includes(ssl))) {
    throw new Error('Set DATABASE_URL and a valid DATABASE_SSL');
  }
  if (environment === 'production' && ssl !== 'true') {
    throw new Error('DATABASE_SSL must be true in production');
  }
  return databaseOptions(url, ssl === 'true');
}

module.exports = Object.defineProperty({}, 'databaseOptions', { value: databaseOptions });
for (const name of ['development', 'test', 'production']) {
  Object.defineProperty(module.exports, name, { get: () => cliOptions(name), enumerable: true });
}
