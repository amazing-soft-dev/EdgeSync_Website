import { expect, test } from '@playwright/test';

test.describe('design partner teaser (spec B8)', () => {
  test('teases the program and links to the application', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#design-partners');
    await expect(section.locator('h2')).toHaveText('Help shape EdgeSync and get it first.');
    await expect(section).toContainText(
      "We're looking for 3–5 engineering teams with a real, near-term disconnected-operations problem.",
    );
    // The full terms moved to /design-partners (design review); the home page keeps a teaser.
    await expect(section.locator('h3')).toHaveCount(0);
    await expect(section).toContainText('About 6 months of early builds.');
    await expect(section.getByRole('link', { name: 'Apply as a design partner' })).toHaveAttribute(
      'href',
      '/design-partners',
    );
  });
});
