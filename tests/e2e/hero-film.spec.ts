import { expect, test } from '@playwright/test';

/** Alive presence T1. Films stay on this origin. */

const filmRoutes = [
  '/solutions/defense',
  '/solutions/industrial',
  '/solutions/maritime',
  '/how-it-works',
];

test.describe('hero film (T1)', () => {
  for (const path of filmRoutes) {
    test(`${path} plays a same-origin film`, async ({ page }) => {
      const hosts = new Set<string>();
      page.on('request', (request) => {
        hosts.add(new URL(request.url()).host);
      });
      await page.goto(path);
      const source = page.locator('main > section video source');
      await expect(source).toHaveCount(1);
      const src = await source.getAttribute('src');
      expect(src?.startsWith('/videos/')).toBe(true);
      const pageHost = new URL(page.url()).host;
      expect([...hosts].every((host) => host === pageHost)).toBe(true);
    });
  }
});
