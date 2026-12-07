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
  test('shows the B2 headline, intro and the five failures', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#problem');
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(
      'Your app works at the hub. The mission happens at the edge.',
    );
    await expect(section).toContainText(
      'Ships, vehicles, forward sites, substations and plants lose connectivity for minutes or days at a time. Teams that build sync themselves keep running into the same failures:',
    );
    await expect(section.locator('li')).toHaveText([
      "The app stops when it can't reach the central service.",
      'Changes vanish when a node restarts mid-transfer.',
      'Retries duplicate orders, work items and inventory counts.',
      'Concurrent edits overwrite each other, and nobody can tell which one won or why.',
      'Bulk transfers starve mission traffic on a 64 kbps link.',
    ]);
    await expect(section.locator('[data-word-reveal]')).toHaveText(
      "A message broker moves bytes. It doesn't reconcile data. EdgeSync is built for that missing layer.",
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
          lastWordDim: words.at(-1)!.opacity,
        };
      })
      .toEqual({ multiLine: true, firstLineLit: true, lastWordDim: DIM });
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
