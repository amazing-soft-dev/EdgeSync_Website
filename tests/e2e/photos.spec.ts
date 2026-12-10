import { expect, test, type Page } from '@playwright/test';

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
    expect(await imgs.evaluateAll((els) => els.map((el) => el.getAttribute('src')))).toEqual([
      '/images/photos/usecase-defense-960.webp',
      '/images/photos/usecase-industrial-960.webp',
      '/images/photos/usecase-maritime-960.webp',
    ]);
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
      test(`${path} @ ${viewport.width}: the lede keeps 4.5:1 on the glass surface`, async ({
        page,
      }) => {
        await page.setViewportSize(viewport);
        await page.goto(path);
        const lede = heroOf(page).locator('h1 + p, h1 + div').first();
        const [fg, bg] = await lede.evaluate((el) => {
          const parse = (value: string) => value.match(/\d+/g)!.slice(0, 3).map(Number);
          const opaque = (value: string) =>
            value && value !== 'rgba(0, 0, 0, 0)' && value !== 'transparent';
          const frost = el.closest('.glass-panel')?.querySelector('.glass-blur');
          const frostColor = frost ? getComputedStyle(frost).backgroundColor : '';
          if (opaque(frostColor)) return [parse(getComputedStyle(el).color), parse(frostColor)];
          let node: HTMLElement | null = el as HTMLElement;
          let background = 'rgba(0, 0, 0, 0)';
          while (node) {
            const color = getComputedStyle(node).backgroundColor;
            if (opaque(color)) {
              background = color;
              break;
            }
            node = node.parentElement;
          }
          return [parse(getComputedStyle(el).color), parse(background)];
        });
        const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
        expect((hi + 0.05) / (lo + 0.05)).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});
