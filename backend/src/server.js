import { createServer } from 'node:http';
import { createApp } from './app.js';
import { createDatabase } from './config/database.js';
import { loadConfig } from './config/env.js';
import { createAppLogger } from './config/logger.js';
import { defineModels } from './database/models/index.js';
import { attachSockets } from './sockets/index.js';

try {
  const config = loadConfig();
  const logger = createAppLogger(config);
  const database = createDatabase(config);
  const models = defineModels(database);
  const server = createServer(createApp({ config, database, models, logger }));
  const io = attachSockets(server, config, models.User);
  server.once('error', (error) => {
    logger.error('server_start_failed', { code: error.code });
    process.exitCode = 1;
  });
  server.listen(config.PORT, () => logger.info('server_listening', { port: config.PORT }));

  let stopping = false;
  async function shutdown() {
    if (stopping) return;
    stopping = true;
    try {
      await io.close();
      await database.close();
    } catch {
      logger.error('shutdown_failed');
      process.exitCode = 1;
    }
  }
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  if (error instanceof Error && error.message.startsWith('Cấu hình môi trường')) {
    console.error(error.message);
  } else {
    console.error('Không thể khởi động API. Kiểm tra cấu hình.');
  }
  process.exitCode = 1;
}
