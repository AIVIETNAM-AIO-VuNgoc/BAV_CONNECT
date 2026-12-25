import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { requestContext } from './middlewares/request-context.js';
import { handleError, notFound } from './middlewares/errors.js';
import { apiRoutes } from './routes/index.js';
import { healthRoutes } from './modules/health/health.routes.js';

export function createApp({ config, database, models, logger }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(requestContext(logger), helmet());
  app.use(
    cors({
      origin: (origin, done) => done(null, origin === config.FRONTEND_ORIGIN),
      credentials: true,
      exposedHeaders: ['X-Request-Id'],
    }),
  );
  app.use(express.json({ limit: '64kb' }));
  app.use('/health', healthRoutes(database));
  app.use('/api/v1', apiRoutes(models));
  app.use(notFound, handleError);
  return app;
}
