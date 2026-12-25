import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import jwt from 'jsonwebtoken';
import supertest from 'supertest';
import { io as connect } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { createDatabase } from '../../src/config/database.js';
import { loadConfig } from '../../src/config/env.js';
import { createAppLogger } from '../../src/config/logger.js';
import { defineModels } from '../../src/database/models/index.js';
import { attachSockets } from '../../src/sockets/index.js';

const testUrl = URL.parse(process.env.TEST_DATABASE_URL ?? '');
if (
  !testUrl ||
  !['localhost', '127.0.0.1', '[::1]'].includes(testUrl.hostname) ||
  !testUrl.pathname.endsWith('_test')
) {
  throw new Error(
    'Set TEST_DATABASE_URL to an isolated local *_test database with migrations and seeds.',
  );
}
const config = loadConfig({
  NODE_ENV: 'test',
  DATABASE_URL: testUrl.href,
  JWT_SECRET: 'b'.repeat(64),
});
const database = createDatabase(config);
const models = defineModels(database);
const app = createApp({ config, database, models, logger: createAppLogger(config) });
const request = supertest(app);
const ownerId = randomUUID();
const categoryId = randomUUID();
const activeId = randomUUID();
const hiddenId = randomUUID();
const unique = `catalog-${randomUUID()}`;
const query = (sql, bind = [], transaction) => database.query(sql, { bind, transaction });

beforeAll(async () => {
  await database.transaction(async (transaction) => {
    await query(
      'INSERT INTO categories (id, name, slug) VALUES ($1, $2, $2)',
      [categoryId, unique],
      transaction,
    );
    await query(
      'INSERT INTO users (id, email, email_verified_at) VALUES ($1, $2, now())',
      [ownerId, `${unique}@example.test`],
      transaction,
    );
    await query(
      'INSERT INTO user_profiles (user_id, display_name, phone) VALUES ($1, $2, $3)',
      [ownerId, 'Người đăng thử nghiệm', '000000000'],
      transaction,
    );
    await query(
      `INSERT INTO listings (id, user_id, category_id, type, title, description, price, condition, status, published_at)
       VALUES ($1,$3,$4,'SALE',$5,'Vật phẩm thử nghiệm',125000,'GOOD','ACTIVE',now()),
              ($2,$3,$4,'SALE',$5,'Vật phẩm thử nghiệm',250000,'GOOD','HIDDEN',now())`,
      [activeId, hiddenId, ownerId, categoryId, unique],
      transaction,
    );
  });
});

afterAll(async () => {
  try {
    await database.transaction(async (transaction) => {
      await query('DELETE FROM listings WHERE id IN ($1,$2)', [activeId, hiddenId], transaction);
      await query('DELETE FROM user_profiles WHERE user_id=$1', [ownerId], transaction);
      await query('DELETE FROM users WHERE id=$1', [ownerId], transaction);
      await query('DELETE FROM categories WHERE id=$1', [categoryId], transaction);
    });
  } finally {
    await database.close();
  }
});

describe('public catalog on PostgreSQL', () => {
  it('returns readiness and the active category tree', async () => {
    await request.get('/health/ready').expect(200, { status: 'ok' });
    const { body } = await request.get('/api/v1/categories').expect(200);
    expect(body.data).toContainEqual(expect.objectContaining({ id: categoryId, children: [] }));
  });

  it('returns only public records with numeric prices, redacted owners and pagination', async () => {
    const { body } = await request
      .get('/api/v1/listings')
      .query({ q: unique, type: 'SALE', limit: 1 })
      .expect(200);
    expect(body.meta).toEqual({ page: 1, limit: 1, total: 1, totalPages: 1 });
    expect(body.data[0]).toMatchObject({
      id: activeId,
      price: 125000,
      code: expect.stringMatching(/^LST-\d{6,}$/),
    });
    expect(body.data[0].owner).toEqual({
      id: ownerId,
      displayName: 'Người đăng thử nghiệm',
      avatarUrl: null,
      verified: false,
    });
    await request.get(`/api/v1/listings/${activeId}`).expect(200);
    await request.get(`/api/v1/listings/${hiddenId}`).expect(404);
    const paged = await request
      .get('/api/v1/listings')
      .query({ categoryId, minPrice: 200000, sort: 'price_asc' })
      .expect(200);
    expect(paged.body.data).toEqual([]);
  });

  it('enforces the price check on database writes', async () => {
    await expect(
      query('UPDATE listings SET price = -1 WHERE id=$1', [activeId]),
    ).rejects.toMatchObject({
      parent: { code: '23514' },
    });
  });

  it('authenticates Socket.IO via a bearer JWT and rejects inactive accounts', async () => {
    const server = createServer(app);
    const io = attachSockets(server, config, models.User);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const url = `http://127.0.0.1:${server.address().port}`;
    const token = jwt.sign({}, config.JWT_SECRET, {
      subject: ownerId,
      jwtid: randomUUID(),
      issuer: config.JWT_ISSUER,
      audience: config.JWT_AUDIENCE,
      expiresIn: 60,
    });
    async function result(accessToken) {
      const socket = connect(url, {
        auth: { accessToken },
        reconnection: false,
        forceNew: true,
        timeout: 2500,
      });
      try {
        return await new Promise((resolve) => {
          socket.once('connect', () => resolve('connected'));
          socket.once('connect_error', (error) => resolve(error.message));
        });
      } finally {
        socket.disconnect();
      }
    }
    try {
      expect(await result('invalid')).toBe('UNAUTHORIZED');
      expect(await result(token)).toBe('connected');
      await query("UPDATE users SET status='SUSPENDED' WHERE id=$1", [ownerId]);
      expect(await result(token)).toBe('UNAUTHORIZED');
    } finally {
      await io.close();
    }
  });
});
