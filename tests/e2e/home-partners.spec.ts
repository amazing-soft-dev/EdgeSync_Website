import { expect, test } from '@playwright/test';

test.describe('open roles teaser', () => {
  test('lists the openings and links to /roles', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#roles');
    await expect(section.locator('h2')).toHaveText('See the open roles.');
    await expect(section.locator('h3')).toHaveText([
      'DevOps engineer',
      'Backend engineer',
      'Data and AI engineer',
    ]);
    await expect(section.getByRole('link', { name: 'See open roles' })).toHaveAttribute(
      'href',
      '/roles',
    );
  });
});
