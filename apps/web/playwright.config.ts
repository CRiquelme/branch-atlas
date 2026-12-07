import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';

const apiPort = process.env.API_PORT ?? '3201';
const webPort = process.env.WEB_PORT ?? '5273';
const apiUrl = `http://127.0.0.1:${apiPort}`;
const databasePath = resolve(tmpdir(), 'branchatlas-playwright-' + process.pid + '.sqlite');

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  // Keep the shared Vite/API test servers responsive in constrained CI containers.
  ...(process.env.CI ? { workers: 1 } : {}),
  retries: 0,
  timeout: 90_000,
  reporter: 'list',
  snapshotPathTemplate: '{testDir}/visual-baselines/{arg}{ext}',
  expect: {
    timeout: 15_000,
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
    },
  },
  use: {
    browserName: 'chromium',
    baseURL: `http://127.0.0.1:${webPort}`,
    viewport: { width: 1440, height: 960 },
    deviceScaleFactor: 1,
    locale: 'es-CL',
    timezoneId: 'UTC',
    colorScheme: 'light',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'pnpm --filter @branchatlas/api dev',
      url: `${apiUrl}/api/health`,
      env: {
        HOST: '127.0.0.1',
        API_PORT: apiPort,
        PORT: apiPort,
        BRANCHATLAS_DB_PATH: databasePath,
      },
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      command: `pnpm --filter @branchatlas/web dev --host 127.0.0.1 --port ${webPort} --strictPort --bypass-lock`,
      url: `http://127.0.0.1:${webPort}`,
      env: {
        VITE_API_TARGET: apiUrl,
      },
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
