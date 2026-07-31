import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      // Match the path alias used by the app so tests can import the same
      // source modules via @/lib/* paths.
      '@': path.resolve(__dirname, '.'),
    },
  },
  test: {
    environment: 'node',
    include: ['**/*.test.ts'],
    // The repo's pure utilities live under lib/ and packages/core/src/. Keep the
    // test runner out of node_modules and .next build output.
    exclude: ['node_modules/**', '.next/**', 'out/**'],
  },
});
