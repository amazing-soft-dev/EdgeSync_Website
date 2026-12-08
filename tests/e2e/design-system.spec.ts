import { expect, test } from '@playwright/test';
import { docsPaths } from '../../src/config/docs';
import { expectNoA11yViolations } from '../support/axe';

/** Every page built so far. Later issues add their routes here. */
const PAGES = [
  '/',
  '/how-it-works',
  '/solutions/defense',
  '/solutions/industrial',
  '/solutions/maritime',
  '/about',
  '/roles',
  '/contact',
  '/security',
  '/legal/privacy',
  '/blog/',
  ...docsPaths(),
  '/thanks',
  '/form-error',
  '/this-page-does-not-exist',
];

test.describe('design system (test list R11, R14)', () => {
  // T68
  test('uses the self-hosted type families', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const family = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => getComputedStyle(el).fontFamily);
    expect(await family('h1')).toMatch(/^"?Hedvig Letters Serif/);
    expect(await family('main p:not(.eyebrow)')).toMatch(/^"?TASA Orbiter/);
    expect(await family('.eyebrow')).toMatch(/^"?Quattrocento Sans/);
    const codeFamily = await page.evaluate(() => {
      const code = document.createElement('code');
      document.querySelector('main')!.append(code);
      return getComputedStyle(code).fontFamily;
    });
    expect(codeFamily).toMatch(/^"?Fragment Mono/);
    const loaded = await page.evaluate(() =>
      ['Hedvig Letters Serif', 'TASA Orbiter', 'Quattrocento Sans', 'Fragment Mono'].map((f) =>
        document.fonts.check(`16px "${f}"`),
      ),
    );
    expect(loaded).toEqual([true, true, true, true]);
  });

  test.describe('in dark mode', () => {
    test.use({ colorScheme: 'dark' });
    // T70
    test('turns light bands dark', async ({ page }) => {
      // The 404 page is a light band on every build.
      await page.goto('/this-page-does-not-exist');
      const bg = await page
        .locator('.band-light')
        .first()
        .evaluate((el) => getComputedStyle(el).backgroundColor);
      expect(bg).toBe('rgb(21, 21, 20)');
    });
  });
});

// T87: light and dark, every built page.
for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`accessibility (${colorScheme})`, () => {
    test.use({ colorScheme });
    for (const path of PAGES) {
      test(`${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
        await page.goto(path);
        await expectNoA11yViolations(page);
      });
    }
  });
}
