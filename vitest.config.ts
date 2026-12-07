import { defineConfig } from 'vitest/config';

// Plain Vitest config: Astro's getViteConfig() would load the Cloudflare dev plugin,
// which can't start inside the test runner. Unit tests import TS/TSX modules directly.
// Component tests opt into the DOM with `// @vitest-environment jsdom`.
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/support/setup.ts'],
  },
});
