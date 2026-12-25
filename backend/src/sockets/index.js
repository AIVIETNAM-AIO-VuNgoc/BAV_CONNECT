import { Server } from 'socket.io';
import { authenticateAccessToken } from '../modules/auth/access-token.js';

export function attachSockets(server, config, User) {
  const io = new Server(server, {
    cors: { origin: config.FRONTEND_ORIGIN },
    allowRequest: (request, done) =>
      done(null, !request.headers.origin || request.headers.origin === config.FRONTEND_ORIGIN),
    maxHttpBufferSize: 16_384,
  });
  io.use(async (socket, next) => {
    try {
      const { accessToken } = socket.handshake.auth;
      socket.data.session = await authenticateAccessToken(config, User, accessToken);
      next();
    } catch {
      next(new Error('UNAUTHORIZED'));
    }
  });
  io.on('connection', (socket) => {
    const { userId, expiresAt } = socket.data.session;
    socket.join(`user:${userId}`);
    const timer = setTimeout(
      () => {
        socket.emit('auth:expired', { code: 'UNAUTHORIZED' });
        socket.disconnect(true);
      },
      Math.min(expiresAt - Date.now(), 2_147_483_647),
    );
    socket.once('disconnect', () => clearTimeout(timer));
  });
  return io;
}
