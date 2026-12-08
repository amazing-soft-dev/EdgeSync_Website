import { expect, test } from '@playwright/test';

/** Alive presence T12. Titles sit on the photographs. */

test.describe('use-case tiles', () => {
  test('T12: use-case titles sit on the photos', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const cards = page.locator('[data-use-cases] li');
    await expect(cards).toHaveCount(3);
    for (const card of await cards.all()) {
      const img = card.locator('img');
      const title = card.locator('h3');
      const imgBox = await img.boundingBox();
      const titleBox = await title.boundingBox();
      expect(imgBox).not.toBeNull();
      expect(titleBox).not.toBeNull();
      const mid = titleBox!.y + titleBox!.height / 2;
      expect(mid).toBeGreaterThanOrEqual(imgBox!.y);
      expect(mid).toBeLessThanOrEqual(imgBox!.y + imgBox!.height);
      expect((await img.getAttribute('alt'))?.trim()).toBeTruthy();
      await expect(card.locator('video')).toHaveCount(0);
    }
  });
});

test.describe('solution hero height', () => {
  for (const path of ['/solutions/defense', '/solutions/industrial', '/solutions/maritime']) {
    test(`T14: ${path} fills most of the first screen`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);
      const box = await page.locator('main > section').first().boundingBox();
      expect(box).not.toBeNull();
      expect(box!.height).toBeGreaterThanOrEqual(630);
    });
  }
});

test.describe('still pages', () => {
  for (const path of ['/about', '/roles']) {
    test(`T12: ${path} has no video`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('video')).toHaveCount(0);
      await expect(page.locator('main > section img.bg-photo')).toBeVisible();
    });
  }
});

test.describe('still photo motion', () => {
  test('T15: still photos drift only when motion is allowed', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/about');
    const allowed = await page
      .locator('main > section img.bg-photo')
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(allowed).toBe('photo-drift');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/about');
    const reduced = await page
      .locator('main > section img.bg-photo')
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(reduced).toBe('none');

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/solutions/defense');
    const filmed = await page
      .locator('main > section img.bg-photo')
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(filmed).toBe('none');
  });
});
