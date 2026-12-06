import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const databasePath = resolve(
  tmpdir(),
  "branchatlas-playwright-" + process.pid + ".sqlite",
);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:5173",
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
  },
  webServer: [
    {
      command: "pnpm --filter @branchatlas/api dev",
      url: "http://127.0.0.1:3101/api/health",
      env: {
        HOST: "127.0.0.1",
        PORT: "3101",
        BRANCHATLAS_DB_PATH: databasePath,
      },
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      command: "pnpm --filter @branchatlas/web dev --host 127.0.0.1",
      url: "http://127.0.0.1:5173",
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
