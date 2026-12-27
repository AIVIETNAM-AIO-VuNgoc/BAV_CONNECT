import { describe, expect, it } from 'vitest';
import { databaseTarget } from '../../src/database/management/target.js';
import { loadConfig } from '../../src/config/env.js';

const developmentUrl = 'postgresql://localhost/bav_connect';
const testUrl = 'postgresql://localhost/bav_connect_test';
const valid = { DATABASE_URL: developmentUrl, TEST_DATABASE_URL: testUrl };

describe('database target selection', () => {
  it('selects the test URL independently of the development URL', () => {
    expect(databaseTarget('test', valid)).toMatchObject({ name: 'bav_connect_test', url: testUrl });
    expect(databaseTarget('development', valid)).toMatchObject({
      name: 'bav_connect',
      url: developmentUrl,
    });
    expect(
      loadConfig({ NODE_ENV: 'test', JWT_SECRET: 't'.repeat(64), ...valid }).DATABASE_URL,
    ).toBe(testUrl);
    expect(() => databaseTarget('test', { DATABASE_URL: developmentUrl })).toThrow(
      /TEST_DATABASE_URL/,
    );
  });

  it('rejects other databases, remote tests and URL overrides', () => {
    for (const candidate of [
      developmentUrl,
      'postgresql://localhost/another_project_test',
      'postgresql://db.example.test/bav_connect_test',
      testUrl + '?options=-csearch_path=elsewhere',
    ]) {
      expect(() => databaseTarget('test', { ...valid, TEST_DATABASE_URL: candidate })).toThrow(
        /TEST_DATABASE_URL/,
      );
    }
    expect(() => databaseTarget('development', { ...valid, DATABASE_URL: testUrl })).toThrow(
      /DATABASE_URL/,
    );
    expect(() => databaseTarget('production', valid)).toThrow(/DATABASE_SSL/);
  });
});
