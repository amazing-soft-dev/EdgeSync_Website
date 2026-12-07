import { expect, test } from '@playwright/test';

test.describe('scroll reveal and hover (test list R25)', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  // T128
  test('reveals every pending block by the time the page is scrolled to the end', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-reveal-ready', 'true');
    expect(await page.locator('[data-reveal-state="pending"]').count()).toBeGreaterThan(0);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 500) {
      await page.mouse.wheel(0, 500);
      await page.waitForTimeout(60);
    }
    await expect(page.locator('[data-reveal-state="pending"]')).toHaveCount(0);
    await expect
      .poll(() =>
        page
          .locator('[data-reveal-state="shown"]')
          .evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== '1').length),
      )
      .toBe(0);
  });

  // T129
  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('marks no block for reveal', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('[data-reveal-state]')).toHaveCount(0);
    });
  });

  // T130
  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('marks no block for reveal', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('[data-reveal-state]')).toHaveCount(0);
    });
  });

  // T131
  test('draws the amber rule and tint on a hovered capability row', async ({ page }) => {
    await page.goto('/');
    const row = page.locator('#capabilities [data-claim]').nth(2);
    await row.scrollIntoViewIfNeeded();
    const tint = () => row.evaluate((el) => getComputedStyle(el, '::before').opacity);
    expect(await tint()).toBe('0');
    await row.hover();
    await expect.poll(tint).toBe('1');
  });
});
