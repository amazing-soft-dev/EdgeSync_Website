import { expect, test } from '@playwright/test';
import { expectNoA11yViolations } from '../support/axe';

test.describe('404 page (test list R20)', () => {
  // T112
  test('answers an unknown URL with status 404 and the custom page', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist');
    expect(response?.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('404');
    await expect(page.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
    await expect(page.locator('#site-header')).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('navigation', { name: 'Footer' })).toBeVisible();
  });

  test('is kept out of search results', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });

  test('has no axe violations', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');
    await expectNoA11yViolations(page);
  });
});
