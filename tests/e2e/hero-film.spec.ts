import { expect, test, type Page } from '@playwright/test';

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

async function filmStaysPoster(page: Page) {
  await page.goto('/solutions/defense');
  const video = page.locator('main > section video');
  if ((await video.count()) > 0) {
    await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.paused)).toBe(true);
  }
  await expect(page.locator('main > section img.bg-photo')).toBeVisible();
}

test.describe('hero film fallback', () => {
  test('T3: the poster stays when motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await filmStaysPoster(page);
  });

  test('T4: the poster stays when save-data is on', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'connection', {
        configurable: true,
        value: { saveData: true },
      });
    });
    await filmStaysPoster(page);
  });

  test('T5: how-it-works drops the circuit still', async ({ page }) => {
    await page.goto('/how-it-works');
    const src = await page.locator('main > section img.bg-photo').getAttribute('src');
    expect(src ?? '').not.toContain('docs-1920');
    expect(src ?? '').not.toContain('docs-960');
  });
});
