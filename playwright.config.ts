import { defineConfig } from '@playwright/test';

/* Uses the Edge that is already on this computer, so no extra browser is downloaded. */
export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  forbidOnly: true,
  retries: 0, // a test that only passes sometimes is a bug, not something to try again
  fullyParallel: true,
  workers: 6,
  reporter: 'line',
  use: { baseURL: 'http://localhost:8788', channel: 'msedge', screenshot: 'only-on-failure', trace: 'retain-on-failure', actionTimeout: 6_000 },
  webServer: { command: 'node tests/e2e/server.ts', url: 'http://localhost:8788/api/health', reuseExistingServer: false, timeout: 60_000 },
});
