import { defineConfig } from 'vitest/config';

// Plain Vitest config: Astro's getViteConfig() would load the Cloudflare dev plugin,
// which can't start inside the test runner. Unit tests import TS/TSX modules directly.
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.{ts,tsx}'],
  },
});
