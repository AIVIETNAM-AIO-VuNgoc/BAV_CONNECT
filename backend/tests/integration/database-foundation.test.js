import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import { QueryTypes } from 'sequelize';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import grants from '../../src/constants/permissions.cjs';
import { businessTables, defineModels } from '../../src/database/models/index.js';
import { findMessageMembership } from '../../src/database/models/associations.js';
import {
  assertDatabaseIdentity,
  connectTarget,
  databaseTarget,
} from '../../src/database/management/target.js';
import { createAdmin } from '../../src/database/management/admin.js';

const require = createRequire(import.meta.url);
const systemSeed = require('../../src/database/seeders/20261225091000-system-catalog.cjs');
const demoSeed = require('../../src/database/seeders/demo/marketplace-demo.cjs');
const target = databaseTarget('test');
const database = connectTarget(target);
const models = defineModels(database);
const query = (sql, bind = [], transaction) => database.query(sql, { bind, transaction });
const select = (sql, bind = [], transaction) =>
  database.query(sql, {
    bind,
    transaction,
    type: QueryTypes.SELECT,
  });

beforeAll(async () => {
  await assertDatabaseIdentity(database, target);
});
afterAll(async () => {
  await database.close();
});

const rollback = Symbol('rollback fixture transaction');

async function inRollback(work) {
  try {
    await database.transaction(async (transaction) => {
      await work(transaction);
      throw rollback;
    });
  } catch (error) {
    if (error !== rollback) throw error;
  }
}

const catalogChecks = {
  columns: `SELECT c.relname AS object, a.attname AS name,
      format_type(a.atttypid,a.atttypmod) AS type, a.attnotnull AS required,
      pg_get_expr(d.adbin,d.adrelid) AS definition
    FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    JOIN pg_attribute a ON a.attrelid=c.oid
    LEFT JOIN pg_attrdef d ON d.adrelid=c.oid AND d.adnum=a.attnum
    WHERE n.nspname=$1 AND c.relkind='r' AND c.relname<>'SequelizeMeta'
      AND a.attnum>0 AND NOT a.attisdropped ORDER BY c.relname,a.attnum`,
  constraints: `SELECT c.relname AS object, con.conname AS name, con.contype AS type, pg_get_constraintdef(con.oid) AS definition
    FROM pg_constraint con JOIN pg_class c ON c.oid=con.conrelid
    JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname=$1 AND c.relname<>'SequelizeMeta' ORDER BY c.relname,con.conname`,
  indexes: `SELECT tablename AS object, indexname AS name, indexdef AS definition
    FROM pg_indexes WHERE schemaname=$1 AND tablename<>'SequelizeMeta' ORDER BY tablename,indexname`,
  sequences: `SELECT seq.relname AS object, s.seqstart::text AS start, s.seqincrement::text AS step,
      s.seqmin::text AS min, s.seqmax::text AS max, s.seqcache::text AS cache, s.seqcycle AS cycle,
      owner.relname AS table_name, a.attname AS column_name
    FROM pg_sequence s JOIN pg_class seq ON seq.oid=s.seqrelid
    JOIN pg_namespace n ON n.oid=seq.relnamespace
    JOIN pg_depend d ON d.objid=seq.oid AND d.deptype='a' AND d.classid='pg_class'::regclass
    JOIN pg_class owner ON owner.oid=d.refobjid
    JOIN pg_attribute a ON a.attrelid=owner.oid AND a.attnum=d.refobjsubid
    WHERE n.nspname=$1 ORDER BY seq.relname`,
};

function normalize(rows, schema) {
  return rows.map((row) =>
    Object.fromEntries(
      Object.entries(row).map(([key, value]) => [
        key,
        key === 'definition' ? (value?.replaceAll(`${schema}.`, '') ?? null) : value,
      ]),
    ),
  );
}

const modelTypes = {
  UUID: 'uuid',
  TEXT: 'text',
  BOOLEAN: 'boolean',
  BIGINT: 'bigint',
  SMALLINT: 'smallint',
  DATE: 'timestamp with time zone',
  JSONB: 'jsonb',
};

function getType(type) {
  if (type.key === 'STRING') return `character varying(${type._length})`;
  if (type.key === 'CHAR') return `character(${type._length})`;
  if (type.key === 'DECIMAL') return `numeric(${type._precision},${type._scale})`;
  return modelTypes[type.key];
}

function checkModels(columns) {
  expect(Object.keys(models)).toHaveLength(37);
  for (const model of Object.values(models)) {
    const fields = Object.values(model.getAttributes());
    const dbColumns = columns.filter(({ object }) => object === model.tableName);
    expect(new Set(fields.map(({ field }) => field))).toEqual(
      new Set(dbColumns.map(({ name }) => name)),
    );
    for (const column of dbColumns) {
      const attribute = fields.find(({ field }) => field === column.name);
      expect(getType(attribute.type), `${model.tableName}.${column.name}`).toBe(column.type);
      expect(attribute.allowNull, `${model.tableName}.${column.name}`).toBe(!column.required);
      expect(Boolean(attribute.defaultValue), `${model.tableName}.${column.name} default`).toBe(
        Boolean(column.definition),
      );
    }
  }
}

function checkForeignKeys(constraints) {
  const byTable = Object.fromEntries(
    Object.values(models).map((model) => [model.tableName, model]),
  );
  for (const { object, type, definition } of constraints) {
    if (type !== 'f') continue;
    const match = /^FOREIGN KEY \((\w+)\) REFERENCES (\w+)\(id\)/.exec(definition);
    if (!match) {
      expect(definition).toBe(
        'FOREIGN KEY (conversation_id, sender_id) REFERENCES conversation_members(conversation_id, user_id)',
      );
      continue;
    }
    const [, column, parent] = match;
    const model = byTable[object];
    const attribute = Object.values(model.getAttributes()).find(({ field }) => field === column);
    expect(attribute.references).toEqual({ model: parent, key: 'id' });
    expect(
      Object.values(model.associations).some(
        (association) =>
          association.associationType === 'BelongsTo' &&
          association.target === byTable[parent] &&
          association.identifierField === column,
      ),
      `${object}.${column}`,
    ).toBe(true);
  }
}

describe('PostgreSQL database foundation', () => {
  it('matches the reference DDL across 37 tables, all columns, constraints, indexes and six sequences', async () => {
    const doc = await readFile(
      new URL('../../../docs/04-DATABASE-DESIGN.md', import.meta.url),
      'utf8',
    );
    const ddl = doc.replaceAll('\r\n', '\n').match(/```sql\nBEGIN;\n([\s\S]*?)\nCOMMIT;\n```/)?.[1];
    expect(ddl).toBeTruthy();
    const schema = `reference_${randomUUID().replaceAll('-', '')}`;
    await inRollback(async (transaction) => {
      const tables = await select(
        `SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename<>'SequelizeMeta'`,
        [],
        transaction,
      );
      expect(new Set(tables.map(({ tablename }) => tablename))).toEqual(new Set(businessTables));
      const extensions = await select(
        `SELECT extname FROM pg_extension WHERE extname IN ('pgcrypto','pg_trgm') ORDER BY extname`,
        [],
        transaction,
      );
      expect(extensions.map(({ extname }) => extname)).toEqual(['pg_trgm', 'pgcrypto']);
      await query(
        `CREATE SCHEMA "${schema}"; SET LOCAL search_path TO "${schema}", public`,
        [],
        transaction,
      );
      await database.query(ddl, { transaction });
      for (const [key, sql] of Object.entries(catalogChecks)) {
        const expected = normalize(await select(sql, [schema], transaction), schema);
        const actual = normalize(await select(sql, ['public'], transaction), 'public');
        expect(actual, key).toEqual(expected);
        if (key === 'columns') checkModels(actual);
        if (key === 'constraints') checkForeignKeys(actual);
        if (key === 'sequences') expect(actual).toHaveLength(6);
      }

      for (const [sequence, prefix] of Object.entries({
        users: 'USR',
        listings: 'LST',
        offers: 'OFR',
        transactions: 'TXN',
        community_posts: 'PST',
        reports: 'RPT',
      })) {
        const bind = [prefix, `${schema}.${sequence}_code_seq`];
        const [first] = await select('SELECT bav_code($1,$2::regclass) AS code', bind, transaction);
        const [second] = await select(
          'SELECT bav_code($1,$2::regclass) AS code',
          bind,
          transaction,
        );
        expect(first.code).toBe(`${prefix}-000001`);
        expect(second.code).toBe(`${prefix}-000002`);
      }

      await query(`CREATE SEQUENCE boundary_seq START 1000000`, [], transaction);
      const [boundary] = await select(
        `SELECT bav_code('USR','boundary_seq') AS code`,
        [],
        transaction,
      );
      expect(boundary.code).toBe('USR-1000000');
    });
  }, 25_000);

  it('seeds the fixed permission matrix idempotently and traverses Role–Permission associations', async () => {
    const system = async () => {
      const roles = await models.Role.findAll({
        order: [['name', 'ASC']],
        include: [
          { association: 'permissions', attributes: ['name'], through: { attributes: [] } },
        ],
      });
      const grantsByRole = Object.fromEntries(
        roles.map(({ name, permissions }) => [
          name,
          permissions.map((permission) => permission.name).sort(),
        ]),
      );
      const categories = await models.Category.findAll({
        attributes: ['id', 'slug'],
        order: [['slug', 'ASC']],
      });
      const community = await models.CommunityCategory.findAll({
        attributes: ['id', 'slug'],
        order: [['slug', 'ASC']],
      });
      return {
        grantsByRole,
        categories: categories.map((category) => category.toJSON()),
        community: community.map((category) => category.toJSON()),
      };
    };
    const before = await system();
    await systemSeed.up(database.getQueryInterface());
    await systemSeed.up(database.getQueryInterface());
    expect(await system()).toEqual(before);
    expect(before.grantsByRole).toEqual(
      Object.fromEntries(
        Object.entries(grants).map(([name, permissions]) => [name, [...permissions].sort()]),
      ),
    );
    expect(before.categories.map(({ slug }) => slug)).toHaveLength(5);
    expect(before.community.map(({ slug }) => slug)).toHaveLength(3);
  }, 20_000);

  it('generates distinct UUIDs and business codes through PostgreSQL for ORM creates', async () => {
    await inRollback(async (transaction) => {
      const suffix = randomUUID();
      const [first, second] = await models.User.bulkCreate(
        [{ email: `a-${suffix}@example.test` }, { email: `b-${suffix}@example.test` }],
        { transaction, returning: true },
      );
      expect(first.id).toMatch(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/);
      expect(first.id).not.toBe(second.id);
      expect(first.code).toMatch(/^USR-\d{6,}$/);
      expect(first.code).not.toBe(second.code);
      expect(first.status).toBe('ACTIVE');
    });
  });

  it('enforces FK, unique and check constraints at the database boundary', async () => {
    const email = `rules-${randomUUID()}@example.test`;
    await inRollback(async (parent) => {
      const [user] = await select(
        'INSERT INTO users(email) VALUES ($1) RETURNING id',
        [email],
        parent,
      );
      const [category] = await select('SELECT id FROM categories ORDER BY id LIMIT 1', [], parent);
      const invalid = [
        ['INSERT INTO users(email) VALUES ($1)', [email], '23505'],
        ['INSERT INTO users(email) VALUES ($1)', [email.toUpperCase()], '23514'],
        [
          'INSERT INTO user_profiles(user_id,display_name) VALUES ($1,$2)',
          [randomUUID(), 'Demo'],
          '23503',
        ],
        [
          `INSERT INTO listings(user_id,category_id,type,title,description,price,condition)
          VALUES ($1,$2,'SALE','Sample listing','Fixture description',0,'GOOD')`,
          [user.id, category.id],
          '23514',
        ],
        [
          `INSERT INTO listings(user_id,category_id,type,title,description,price,condition)
          VALUES ($1,$2,'WANTED','Sample wanted','Fixture description',NULL,'GOOD')`,
          [user.id, category.id],
          '23514',
        ],
        ['INSERT INTO user_blocks(blocker_id,blocked_id) VALUES ($1,$1)', [user.id], '23514'],
        [
          'INSERT INTO reports(reporter_id,reason) VALUES ($1,$2)',
          [user.id, 'Missing target'],
          '23514',
        ],
      ];
      for (const [sql, bind, code] of invalid) {
        await expect(
          database.transaction({ transaction: parent }, (transaction) =>
            query(sql, bind, transaction),
          ),
        ).rejects.toMatchObject({ parent: { code } });
      }
    });
  });

  it('creates an administrator atomically with a bcrypt hash and rejects duplicate identity', async () => {
    const email = `Admin-${randomUUID()}@Example.Test`;
    const password = randomUUID();
    await inRollback(async (transaction) => {
      const options = { transaction };
      const admin = await createAdmin(
        database,
        models,
        { email, displayName: 'Admin fixture', password },
        options,
      );
      const loaded = await models.User.findByPk(admin.id, {
        include: ['profile', 'roles'],
        transaction,
      });
      expect(loaded.email).toBe(email.toLowerCase());
      expect(loaded.emailVerifiedAt).toBeNull();
      expect(await bcrypt.compare(password, loaded.passwordHash)).toBe(true);
      expect(loaded.profile.displayName).toBe('Admin fixture');
      expect(loaded.roles.map(({ name }) => name)).toEqual(['ADMIN']);
      await expect(
        createAdmin(database, models, { email, displayName: 'Other fixture', password }, options),
      ).rejects.toThrow(/Email/);
    });
  }, 20_000);

  it.skipIf(process.env.DEMO_MODE !== 'true')(
    'keeps demo seeds idempotent and supports transaction, matching and chat reads',
    async () => {
      expect(await demoSeed.up(database.getQueryInterface())).toBe(false);
      const listingPairs =
        await select(`SELECT count(*)::int AS eligible FROM listings a JOIN listings b ON a.id<>b.id
      AND a.user_id<>b.user_id WHERE a.type='EXCHANGE' AND b.type='EXCHANGE'
      AND a.status='ACTIVE' AND b.status='ACTIVE'`);
      expect(listingPairs[0].eligible).toBeGreaterThanOrEqual(2);
      const transaction = await models.Transaction.findOne({
        where: { status: 'COMPLETED' },
        include: [
          'items',
          'confirmations',
          'reviews',
          { association: 'offer', include: ['target', 'offeredListings'] },
        ],
      });
      expect(transaction.items).toHaveLength(2);
      expect(new Set(transaction.confirmations.map(({ userId }) => userId)).size).toBe(2);
      expect(transaction.reviews).toHaveLength(2);
      expect(transaction.offer.target.type).toBe('EXCHANGE');
      expect(transaction.offer.offeredListings).toHaveLength(1);
      const message = await models.Message.findOne({
        include: [{ association: 'conversation', include: 'members' }, 'sender', 'listing'],
      });
      const membership = await findMessageMembership(models, message);
      expect(membership.userId).toBe(message.sender.id);
      expect(message.conversation.members).toHaveLength(2);
    },
    20_000,
  );
});
