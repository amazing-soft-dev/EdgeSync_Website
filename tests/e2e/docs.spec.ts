import { expect, test } from '@playwright/test';
import { docsPaths } from '../../src/config/docs';
import { federalReferences } from '../../src/config/federal';

test.describe('docs', () => {
  test('overview and every child return 200', async ({ request }) => {
    for (const path of docsPaths()) {
      expect((await request.get(path)).status(), path).toBe(200);
    }
  });

  test('quickstart is marked planned and the sidebar links back to the site', async ({ page }) => {
    await page.goto('/docs/quickstart');
    await expect(page.getByRole('heading', { level: 1, name: 'Quickstart' })).toBeVisible();
    await expect(page.locator('main')).toContainText('Design (planned)');
    await expect(page.getByRole('link', { name: '← Back to site' })).toHaveAttribute('href', '/');
  });

  test('the federal library lists each official reference', async ({ page }) => {
    await page.goto('/docs/federal');
    for (const item of federalReferences) {
      const link = page.getByRole('link', { name: item.title });
      await expect(link).toHaveAttribute('href', item.href);
      expect(new URL(item.href).hostname).toMatch(/\.(gov|mil)$/);
    }
  });
});

test('sitemap, robots, and rss list the public docs and posts', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('/docs/');
  expect(sitemap).toContain('/docs/federal');
  expect(sitemap).toContain('/blog/why-were-building-edgesync');
  expect(sitemap).not.toContain('prototype-v0-1');

  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Allow: /');
  expect(robots).toContain('Sitemap:');

  const rss = await (await request.get('/rss.xml')).text();
  expect(rss).toContain("Why we're building EdgeSync");
  expect(rss).toContain('Exactly-once is a lie');
  expect(rss).not.toContain('Prototype v0.1');
});
