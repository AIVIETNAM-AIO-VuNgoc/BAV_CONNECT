import { z } from 'zod';

const apiBase = z.url({ protocol: /^https?$/ });
const apiError = z.object({
  error: z.object({ code: z.string(), message: z.string(), requestId: z.uuid().optional() }),
});

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly requestId?: string,
  ) {
    super(message);
  }
}

export function apiUrl(
  path: string,
  base = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1',
) {
  const url = new URL(apiBase.parse(base));
  if (url.username || url.password || url.search || url.hash)
    throw new Error('Invalid API base URL');
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\'))
    throw new Error('Invalid API path');
  url.pathname = url.pathname.replace(/\/+$/, '');
  const request = new URL(`.${path}`, `${url}/`);
  if (request.origin !== url.origin || !request.pathname.startsWith(`${url.pathname}/`)) {
    throw new Error('Invalid API path');
  }
  return request.toString();
}

export async function requestApi<T>(
  path: string,
  dto: z.ZodType<T>,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  const timeout = AbortSignal.timeout(5000);
  const response = await fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: init.credentials ?? 'omit',
    cache: 'no-store',
    signal: init.signal ? AbortSignal.any([init.signal, timeout]) : timeout,
  });
  const body: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    const parsed = apiError.safeParse(body);
    throw new ApiError(
      response.status,
      parsed.data?.error.code ?? 'HTTP_ERROR',
      parsed.data?.error.message ?? 'Không thể tải dữ liệu. Vui lòng thử lại.',
      parsed.data?.error.requestId,
    );
  }

  const result = dto.safeParse(body);
  if (!result.success) throw new ApiError(502, 'INVALID_RESPONSE', 'Dữ liệu trả về không hợp lệ.');
  return result.data;
}
