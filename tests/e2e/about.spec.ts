import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test.describe('about page (spec C6)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/about');
  });

  test('states the mission and the values', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      "We build sync for software that can't count on the network.",
    );
    await expect(page.locator('main section[id] h2')).toHaveText([
      "Keep data moving when networks don't.",
      'The people building EdgeSync.',
      'What we hold ourselves to.',
    ]);
    await expect(page.locator('#values h3')).toContainText([
      'Honest claims',
      'An open protocol',
      'Explicit semantics',
      'Air-gap native',
      'Boring, inspectable technology',
    ]);
    await expect(page.locator('#values li', { hasText: 'An open protocol' })).toContainText(
      '(planned)',
    );
  });

  // Spec C6: verifiable facts only. Nothing shows until it is confirmed in config.
  test('leaves founders and location out until they are confirmed', async ({ page }) => {
    await expect(page.locator('#founders')).toHaveCount(0);
    await expect(page.getByTestId('location')).toHaveCount(0);
    const html = readFileSync('dist/client/about/index.html', 'utf8');
    expect(html).not.toContain('[true, specific experience]');
    expect(html).not.toMatch(/\[Name, role/);
  });

  test('keeps the footer call to action', async ({ page }) => {
    await expect(page.locator('#footer-cta-heading')).toHaveText(
      'Have a disconnected-operations problem?',
    );
  });
});

// T72 (about): no sideways scrolling at the audited widths.
for (const width of [320, 390, 810, 1199, 1200, 1440]) {
  test(`about does not scroll sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/about');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });
}
