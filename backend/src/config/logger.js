import { createLogger, format, transports } from 'winston';

export function createAppLogger(config) {
  return createLogger({
    level: config.LOG_LEVEL,
    format: format.combine(format.timestamp(), format.json()),
    transports: [new transports.Console({ silent: config.NODE_ENV === 'test' })],
  });
}
