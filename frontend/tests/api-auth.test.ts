import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { apiUrl, requestApi } from '@/lib/api';
import { demoPath, demoRoute } from '@/lib/demo-routes';

afterEach(() => vi.unstubAllGlobals());

describe('API client v1', () => {
  it('resolves relative API paths within the configured prefix', () => {
    expect(apiUrl('/listings?q=sach', 'https://api.example.test/api/v1/')).toBe(
      'https://api.example.test/api/v1/listings?q=sach',
    );
    expect(() => apiUrl('/../../private', 'https://api.example.test/api/v1')).toThrow();
    expect(() => apiUrl('//elsewhere.test')).toThrow();
  });

  it('validates the envelope and omits cookies for public reads', async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ data: ['demo-test'] }));
    vi.stubGlobal('fetch', fetch);
    await expect(
      requestApi('/categories', z.object({ data: z.array(z.string()) })),
    ).resolves.toEqual({ data: ['demo-test'] });
    expect(fetch.mock.calls[0][1]).toMatchObject({ credentials: 'omit' });
  });

  it('preserves error status and rejects legacy success responses', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({ error: { code: 'NOT_FOUND', message: 'Không tìm thấy' } }, { status: 404 }),
      )
      .mockResolvedValueOnce(Response.json({ success: true, products: [] }));
    vi.stubGlobal('fetch', fetch);
    const dto = z.object({ data: z.array(z.string()) });
    await expect(requestApi('/listings/unknown', dto)).rejects.toMatchObject({
      status: 404,
      code: 'NOT_FOUND',
    });
    await expect(requestApi('/listings', dto)).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });
});

describe('demo URLs', () => {
  it('maps prototype detail hashes and serves distinct register and login paths', () => {
    expect(demoPath('product/2')).toBe('/marketplace/2');
    expect(demoRoute('/marketplace/2')).toBe('product/2');
    expect(demoPath('register')).toBe('/register');
    expect(demoRoute('/register')).toBe('login');
    expect(demoPath('constructor')).toBeNull();
  });
});
