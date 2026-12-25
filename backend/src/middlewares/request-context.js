import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';

export function requestContext(logger) {
  return (req, res, next) => {
    const requestId = randomUUID();
    const start = performance.now();
    res.locals.requestId = requestId;
    res.set('X-Request-Id', requestId);
    res.once('finish', () => {
      logger.info('request', {
        requestId,
        method: req.method,
        status: res.statusCode,
        durationMs: Math.round(performance.now() - start),
        code: res.locals.errorCode,
      });
    });
    next();
  };
}
