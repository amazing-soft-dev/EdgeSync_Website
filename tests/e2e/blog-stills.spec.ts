import { expect, test } from '@playwright/test';

const POSTS = [
  ["Why we're building EdgeSync", 'blog-towers'],
  ['Exactly-once is a lie', 'blog-containers'],
  ['How we test sync', 'blog-rack'],
  ['Conflict policies', 'blog-tracks'],
] as const;

test('each blog post uses its own still', async ({ page }) => {
  await page.goto('/blog/');
  for (const [title, stem] of POSTS) {
    const card = page.getByRole('link', { name: new RegExp(title) });
    await expect(card.locator('img')).toHaveAttribute('src', `/images/photos/${stem}-960.webp`);
  }
  await expect(page.getByRole('link', { name: /Gambit/ }).locator('img')).toHaveAttribute(
    'src',
    '/images/photos/defense-960.webp',
  );

  await page.goto('/blog/why-were-building-edgesync/');
  await expect(page.locator('main img')).toHaveAttribute(
    'src',
    '/images/photos/blog-towers-960.webp',
  );
});
