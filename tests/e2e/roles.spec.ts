import { expect, test } from '@playwright/test';

test.describe('open roles', () => {
  test('lists the three openings in order', async ({ page }) => {
    await page.goto('/roles');
    const links = page.locator('main a[href^="/roles/"]');
    await expect(links).toHaveCount(3);
    const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(hrefs).toEqual([
      '/roles/devops-engineer',
      '/roles/backend-engineer',
      '/roles/data-ai-engineer',
    ]);
  });

  test('redirects /design-partners to /roles', async ({ page }) => {
    await page.goto('/design-partners');
    await expect(page).toHaveURL(/\/roles\/?$/);
  });

  test('returns 404 for an unknown role', async ({ request }) => {
    const response = await request.get('/roles/team-lead');
    expect(response.status()).toBe(404);
  });
});
