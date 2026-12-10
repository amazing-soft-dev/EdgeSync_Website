import { expect, test, type Locator } from '@playwright/test';

const colors = (el: Locator) =>
  el.evaluate((node) => {
    const s = getComputedStyle(node);
    return { bg: s.backgroundColor, fg: s.color, radius: s.borderRadius };
  });

test.describe('button (test list R11, R13)', () => {
  // Header CTA on the dark hero: a light (paper) button.
  const cta = (page: import('@playwright/test').Page) =>
    page.locator('#site-header').getByRole('link', { name: 'See open roles' });

  test('T7: the hero button is a black pill', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/');
    const button = page.locator('#hero').getByRole('link', { name: 'See open roles' });
    const paint = await colors(button);
    expect(paint.fg).toBe('rgb(255, 255, 255)');
    expect(paint.radius).toBe('999px');
  });

  test('T8: the about header button stays paper or ink', async ({ page }) => {
    await page.goto('/about');
    const button = page.locator('#site-header').getByRole('link', { name: 'See open roles' });
    const paint = await colors(button);
    expect(paint.bg).not.toBe('rgb(232, 163, 61)');
  });

  test('T13: the closing button is a black pill to contact', async ({ page }) => {
    await page.goto('/');
    const button = page.locator('#cta').getByRole('link', { name: 'Contact us' });
    await expect(button).toHaveAttribute('href', '/contact');
    const paint = await colors(button);
    expect(paint.fg).toBe('rgb(255, 255, 255)');
    expect(paint.radius).toBe('999px');
  });

  // T69
  test('is a pill', async ({ page }) => {
    await page.goto('/');
    expect((await colors(cta(page))).radius).toBe('999px');
  });

  test('lightens on hover and keeps its label', async ({ page }) => {
    await page.goto('/');
    const button = cta(page);
    const before = await colors(button);
    await button.hover();
    const after = await colors(button);
    expect(after.fg).toBe(before.fg);
    await expect
      .poll(async () => button.evaluate((el) => getComputedStyle(el).filter))
      .toContain('brightness');
    await expect
      .poll(() =>
        button.locator('[data-arrow-copy]').evaluate((el) => getComputedStyle(el).translate),
      )
      .toMatch(/^(none|0px( 0px)?)$/);
  });

  test('lightens on keyboard focus too', async ({ page }) => {
    await page.goto('/');
    const button = cta(page);
    await button.focus();
    await expect
      .poll(async () => button.evaluate((el) => getComputedStyle(el).filter))
      .toContain('brightness');
  });

  test('keeps its arrow out of the accessible name', async ({ page }) => {
    await page.goto('/');
    await expect(cta(page)).toHaveAccessibleName('See open roles');
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    // R13: motion stops under prefers-reduced-motion.
    test('does not animate', async ({ page }) => {
      await page.goto('/');
      const duration = await cta(page).evaluate((el) =>
        parseFloat(getComputedStyle(el).transitionDuration),
      );
      expect(duration).toBeLessThan(0.001);
    });
  });
});
