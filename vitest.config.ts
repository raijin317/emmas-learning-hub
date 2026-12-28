import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['{apps,packages,scripts,tests}/**/*.test.ts'], exclude: ['tests/e2e/**'], testTimeout: 20_000, hookTimeout: 30_000 },
});
