import { defineConfig } from '@playwright/test';

const url = process.env.BAV_E2E_URL ?? 'http://127.0.0.1:3101';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 75_000,
  expect: { timeout: 20_000 },
  use: {
    baseURL: url,
    browserName: 'chromium',
    ...(process.env.BAV_CHROMIUM_PATH
      ? { launchOptions: { executablePath: process.env.BAV_CHROMIUM_PATH } }
      : {}),
    trace: 'retain-on-failure',
  },
  webServer: process.env.BAV_E2E_URL
    ? undefined
    : {
        command: 'npm run dev:demo -- --hostname 127.0.0.1 --port 3101',
        url,
        timeout: 120_000,
      },
});
