import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { HttpError } from '../../utils/http.js';

const claimsSchema = z.object({ sub: z.uuid(), jti: z.string().min(1), exp: z.number().int() });

export async function authenticateAccessToken(config, User, token) {
  let claims;
  try {
    claims = claimsSchema.parse(
      jwt.verify(token, config.JWT_SECRET, {
        algorithms: ['HS256'],
        maxAge: config.ACCESS_TOKEN_TTL_SECONDS,
        issuer: config.JWT_ISSUER,
        audience: config.JWT_AUDIENCE,
      }),
    );
  } catch {
    throw new HttpError(401, 'UNAUTHORIZED', 'Phiên đăng nhập không hợp lệ.');
  }

  const user = await User.findOne({
    where: { id: claims.sub, status: 'ACTIVE' },
    attributes: ['id'],
  });
  if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Phiên đăng nhập không hợp lệ.');
  return { userId: user.id, expiresAt: claims.exp * 1000 };
}
