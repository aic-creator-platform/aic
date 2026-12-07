/* Unit and database tests (`npm run test:unit`). The test database (TEST_DATABASE_URL, local only) is emptied and
   migrated before each run, so tests start from a known state and never touch development data. */
import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname),
      // Next swaps this marker package for its own; outside Next it's a no-op
      'server-only': path.resolve(__dirname, 'tests/unit/support/empty.ts'),
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    globalSetup: ['tests/unit/support/global-setup.ts'],
    setupFiles: ['tests/unit/support/setup.ts'],
    pool: 'forks',
    fileParallelism: false,
    testTimeout: 20_000,
  },
});
