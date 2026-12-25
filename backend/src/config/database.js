import { Sequelize } from 'sequelize';
import configuration from './sequelize.cjs';

export function createDatabase(config) {
  const { url, ...options } = configuration.databaseOptions(
    config.DATABASE_URL,
    config.DATABASE_SSL,
  );
  return new Sequelize(url, options);
}
