import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../../src/app.js';
import { loadConfig } from '../../src/config/env.js';
import { authenticateAccessToken } from '../../src/modules/auth/access-token.js';
import { listingQuery } from '../../src/modules/listings/listing.validation.js';

const config = loadConfig({
  NODE_ENV: 'test',
  TEST_DATABASE_URL: 'postgresql://localhost/bav_connect_test',
  JWT_SECRET: 'a'.repeat(64),
});
const logger = { info: vi.fn() };
const models = { Category: {}, Listing: {} };
const userId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

describe('API foundation', () => {
  it('separates liveness and readiness without revealing database errors', async () => {
    const database = { authenticate: vi.fn().mockRejectedValue(new Error('private detail')) };
    const app = createApp({ config, database, logger, models });

    await request(app).get('/health/live').expect(200, { status: 'ok' });
    expect(database.authenticate).not.toHaveBeenCalled();
    await request(app).get('/health/ready').expect(503, { status: 'unavailable' });
    database.authenticate.mockResolvedValueOnce(undefined);
    await request(app).get('/health/ready').expect(200, { status: 'ok' });
  });

  it('validates filters and sends the v1 error format', async () => {
    const app = createApp({ config, database: {}, logger, models });
    const response = await request(app).get('/api/v1/listings?limit=101').expect(422);
    expect(response.body.error).toMatchObject({
      code: 'VALIDATION_ERROR',
      requestId: response.headers['x-request-id'],
      details: [expect.objectContaining({ field: 'limit' })],
    });
    expect(listingQuery.safeParse({ minPrice: '2', maxPrice: '1' }).success).toBe(false);
  });

  it('allows exactly the configured browser origin', async () => {
    const app = createApp({ config, database: {}, logger, models });
    await request(app)
      .get('/health/live')
      .set('Origin', config.FRONTEND_ORIGIN)
      .expect('Access-Control-Allow-Origin', config.FRONTEND_ORIGIN);
    const response = await request(app)
      .get('/health/live')
      .set('Origin', 'https://other.example.test');
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('requires verified database TLS and HTTPS in production configuration', () => {
    expect(() =>
      loadConfig({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://localhost/bav_connect',
        JWT_SECRET: config.JWT_SECRET,
        FRONTEND_ORIGIN: 'https://app.example.test',
        API_PUBLIC_URL: 'https://api.example.test',
        COOKIE_SECURE: 'true',
        DATABASE_SSL: 'false',
      }),
    ).toThrow(/DATABASE_SSL/);
  });

  it('accepts an unexpired token for an active account and rejects an expired token', async () => {
    const User = { findOne: vi.fn().mockResolvedValue({ id: userId }) };
    const issue = (expiresIn) =>
      jwt.sign({}, config.JWT_SECRET, {
        jwtid: 'test-access',
        subject: userId,
        issuer: config.JWT_ISSUER,
        audience: config.JWT_AUDIENCE,
        expiresIn,
      });
    await expect(authenticateAccessToken(config, User, issue(60))).resolves.toMatchObject({
      userId,
    });
    expect(User.findOne).toHaveBeenCalledWith({
      where: { id: userId, status: 'ACTIVE' },
      attributes: ['id'],
    });
    await expect(authenticateAccessToken(config, User, issue(-1))).rejects.toMatchObject({
      status: 401,
    });
    User.findOne.mockResolvedValue(null);
    await expect(authenticateAccessToken(config, User, issue(60))).rejects.toMatchObject({
      status: 401,
    });
  });
});
