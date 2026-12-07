import { expect, test } from '@playwright/test';

test.describe('home page as a whole (test list R4, R10, R12, R13)', () => {
  // T19 (B9 Founders is left out until there are verifiable facts)
  test('orders its sections B1 to B11, without B5 (cut by the design review)', async ({ page }) => {
    await page.goto('/');
    const ids = await page.locator('main > section').evaluateAll((els) => els.map((el) => el.id));
    expect(ids).toEqual([
      'hero',
      'problem',
      'how-it-works',
      'capabilities',
      'use-cases',
      'status',
      'design-partners',
      'faq',
      'cta',
    ]);
  });

  // T62
  test('uses the B12 title and meta description', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(
      'EdgeSync | Offline-First Sync Engine for Edge & DDIL Applications',
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      'EdgeSync is an embeddable, offline-first sync engine for apps on disconnected networks. Local SQLite, durable outbox, declared conflict policies, air-gap ready.',
    );
  });

  test('has exactly one h1 and no skipped heading levels', async ({ page }) => {
    await page.goto('/');
    const levels = await page
      .locator('h1, h2, h3, h4')
      .evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
    expect(levels.filter((l) => l === 1)).toHaveLength(1);
    for (let i = 1; i < levels.length; i++)
      expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    // T82
    test('leaves no text invisible outside the inactive hero slides', async ({ page }) => {
      await page.goto('/');
      const hidden = await page.evaluate(() =>
        [...document.querySelectorAll('main :is(h1, h2, h3, p, li, td, th, dt, dd, pre)')]
          .filter((el) => !el.closest('[role="tabpanel"][aria-hidden="true"]'))
          .filter((el) => {
            let node: Element | null = el;
            while (node) {
              const s = getComputedStyle(node);
              if (Number(s.opacity) === 0 || s.visibility === 'hidden' || s.display === 'none') {
                return !node.classList.contains('md:hidden') && !node.matches('.hidden, .sr-only');
              }
              node = node.parentElement;
            }
            return false;
          })
          .map((el) => el.textContent?.trim().slice(0, 40)),
      );
      expect(hidden).toEqual([]);
    });
  });
});

// T72 (home): no sideways scrolling at the audited widths.
for (const width of [320, 390, 810, 1199, 1200, 1440]) {
  test(`does not scroll sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });
}
