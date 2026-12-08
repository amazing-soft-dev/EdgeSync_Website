import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';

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

function luminance([r, g, b]: number[]) {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

test.describe('film hero contrast (T9)', () => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    for (const path of filmRoutes) {
      test(`${path} @ ${viewport.width} keeps 4.5:1 over a gradient scrim`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(path);
        const scrim = page.locator('main > section [data-scrim]');
        const image = await scrim.evaluate((el) => getComputedStyle(el).backgroundImage);
        expect(image).toContain('gradient');
        expect(image).not.toContain('0.94');

        const lede = page.locator('main > section h1 + p, main > section h1 + div').first();
        const box = await lede.boundingBox();
        expect(box).not.toBeNull();
        await page.addStyleTag({
          content:
            'main > section:first-child * { color: transparent !important; text-shadow: none !important; } header { visibility: hidden !important; }',
        });
        const png = await page.screenshot({ clip: box! });
        const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
        const lums: number[] = [];
        for (let i = 0; i < data.length; i += info.channels) {
          lums.push(luminance([data[i], data[i + 1], data[i + 2]]));
        }
        lums.sort((a, b) => a - b);
        const bright = lums[Math.floor(lums.length * 0.95)];
        expect(1.05 / (bright + 0.05)).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});
