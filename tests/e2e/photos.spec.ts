import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';

/** Dark photo backgrounds (test list R27). */

const photoPages = [
  '/',
  '/how-it-works',
  '/solutions/defense',
  '/solutions/industrial',
  '/solutions/maritime',
  '/about',
  '/roles',
];

const heroOf = (page: Page) => page.locator('main > section').first();

function luminance([r, g, b]: number[]) {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

test.describe('photo backgrounds (test list R27)', () => {
  // T133
  for (const path of photoPages) {
    test(`${path} has a loaded, decorative hero photo`, async ({ page }) => {
      await page.goto(path);
      const img = heroOf(page).locator('img.bg-photo');
      await expect(img).toHaveCount(1);
      await expect(img).toHaveAttribute('alt', '');
      await expect(heroOf(page).locator('[aria-hidden="true"]:has(img.bg-photo)')).toHaveCount(1);
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(0);
    });
  }

  // T134
  test('each use-case card opens with a loaded photo that has alt text', async ({ page }) => {
    await page.goto('/');
    const imgs = page.locator('[data-use-cases] li img');
    await expect(imgs).toHaveCount(3);
    for (const img of await imgs.all()) {
      await img.scrollIntoViewIfNeeded();
      expect((await img.getAttribute('alt'))?.trim()).toBeTruthy();
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(0);
    }
  });

  // T135
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    for (const path of photoPages) {
      test(`${path} @ ${viewport.width}: white text keeps 4.5:1 over the photo`, async ({
        page,
      }) => {
        await page.setViewportSize(viewport);
        await page.goto(path);
        const img = heroOf(page).locator('img.bg-photo');
        await expect
          .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
          .toBeGreaterThan(0);
        const lede = heroOf(page).locator('h1 + p, h1 + div').first();
        const box = await lede.boundingBox();
        expect(box).not.toBeNull();
        // Make the text transparent, so only the photo and its overlay are sampled.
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
        const contrast = 1.05 / (bright + 0.05);
        expect(contrast).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});
