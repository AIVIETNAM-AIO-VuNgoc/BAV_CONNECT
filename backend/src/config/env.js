import './dotenv.cjs';
import { z } from 'zod';

const flag = z.enum(['true', 'false']).transform((value) => value === 'true');
const httpUrl = z.url({ protocol: /^https?$/ });
const origin = httpUrl.refine((value) => new URL(value).origin === value);
const secret = z
  .string()
  .min(32)
  .refine((value) => !value.startsWith('GENERATE_'));

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    DATABASE_SSL: flag.default(false),
    FRONTEND_ORIGIN: origin.default('http://localhost:3000'),
    API_PUBLIC_URL: origin.default('http://localhost:4000'),
    JWT_SECRET: secret,
    JWT_ISSUER: z.string().min(1).default('bav-connect'),
    JWT_AUDIENCE: z.string().min(1).default('bav-connect-web'),
    ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(900),
    COOKIE_SECURE: flag.default(false),
    LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  })
  .superRefine((config, context) => {
    if (config.NODE_ENV !== 'production') return;
    for (const key of ['FRONTEND_ORIGIN', 'API_PUBLIC_URL']) {
      if (!config[key].startsWith('https://')) context.addIssue({ code: 'custom', path: [key] });
    }
    for (const key of ['COOKIE_SECURE', 'DATABASE_SSL']) {
      if (!config[key]) context.addIssue({ code: 'custom', path: [key] });
    }
  });

export function loadConfig(input = process.env) {
  const environment = input.NODE_ENV ?? 'development';
  const selectedUrl = environment === 'test' ? input.TEST_DATABASE_URL : input.DATABASE_URL;
  const result = schema.safeParse({ ...input, DATABASE_URL: selectedUrl });
  if (!result.success) {
    const fields = [
      ...new Set(
        result.error.issues.map((issue) =>
          issue.path[0] === 'DATABASE_URL' && environment === 'test'
            ? 'TEST_DATABASE_URL'
            : issue.path.join('.'),
        ),
      ),
    ];
    throw new Error(`Cấu hình môi trường không hợp lệ: ${fields.join(', ')}`);
  }
  return result.data;
}
