import { expect, test, type Page } from '@playwright/test';
import { DIM } from '../../src/lib/word-reveal';

const opacities = (page: Page) =>
  page.locator('#problem [data-word]').evaluateAll((els) =>
    els.map((el) => ({
      top: Math.round(el.getBoundingClientRect().top),
      opacity: Number(getComputedStyle(el).opacity),
    })),
  );

test.describe('problem section (spec B2)', () => {
  test('shows the B2 headline, a short intro and three failures', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#problem');
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(
      'Your app works at the hub. The mission happens at the edge.',
    );
    await expect(section).toContainText(
      'Ships, vehicles and forward sites lose their links for hours. Home-grown sync fails the same ways:',
    );
    await expect(section.locator('li')).toHaveText([
      "The app stops when it can't reach the central service.",
      'Changes vanish when a node restarts mid-transfer.',
      'Concurrent edits overwrite each other, and nobody can tell which one won.',
    ]);
    await expect(section.locator('[data-word-reveal]')).toHaveText(
      "A message broker moves bytes. It doesn't reconcile data. EdgeSync does.",
    );
  });

  // T86
  test('lights the first line once it reaches mid-viewport while the last line stays dim', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const statement = page.locator('#problem [data-word-reveal]');
    await expect(statement).toHaveAttribute('data-reveal-ready', 'true');
    // Scroll so the statement's first line sits at 50% of the viewport.
    await statement.evaluate((el) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top - window.innerHeight * 0.5);
    });
    await expect
      .poll(async () => {
        const words = await opacities(page);
        const firstTop = words[0].top;
        const lastTop = words.at(-1)!.top;
        return {
          multiLine: lastTop > firstTop,
          firstLineLit: words.filter((w) => w.top === firstTop).every((w) => w.opacity === 1),
          // The statement is two lines since the 2026-12-07 cut, so the last word may have
          // started to light; it must still be much closer to dim than to lit.
          lastWordDim: words.at(-1)!.opacity < (DIM + 1) / 2,
        };
      })
      .toEqual({ multiLine: true, firstLineLit: true, lastWordDim: true });
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    // T81 (statement part)
    test('keeps every word fully opaque', async ({ page }) => {
      await page.goto('/');
      const words = await opacities(page);
      expect(words.length).toBeGreaterThan(10);
      expect(words.every((w) => w.opacity === 1)).toBe(true);
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    // T82 (statement part)
    test('keeps every word fully opaque', async ({ page }) => {
      await page.goto('/');
      const words = await opacities(page);
      expect(words.every((w) => w.opacity === 1)).toBe(true);
    });
  });
});
