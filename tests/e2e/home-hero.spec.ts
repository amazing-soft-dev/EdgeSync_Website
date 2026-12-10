import { expect, test, type Page } from '@playwright/test';

const SUBHEAD =
  'An embeddable sync engine for apps on disconnected networks. Your app writes locally and keeps working; EdgeSync syncs when a link returns.';

const REMOVED = [
  'Pre-release · Built in the U.S. · Runs on-prem, at the edge and air-gapped.',
  'Keep writing offline',
  'Link returns, changes sync',
  'Conflicts resolved or queued',
  'A concurrent edit is resolved by your policy, or queued for review.',
];

const hero = (page: Page) => page.locator('#hero');

test.describe('hero display scale', () => {
  test('T11: the hero heading is between 72px and 100px', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const size = await page
      .locator('#hero-heading')
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size).toBeGreaterThanOrEqual(72);
    expect(size).toBeLessThanOrEqual(100);
    await expect(page.locator('#hero-heading')).toHaveText("Keep data moving when networks don't.");
  });
});

test.describe('hero copy (test list R5)', () => {
  test('shows the B1 eyebrow and headline', async ({ page }) => {
    await page.goto('/');
    await expect(hero(page).locator('.eyebrow')).toHaveText(
      'Offline-first sync engine · Air-gap ready',
    );
    await expect(page.locator('#hero-heading')).toHaveText("Keep data moving when networks don't.");
  });

  test('shows the shortened subhead and leaves the slide lines out', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('hero-subhead')).toHaveText(SUBHEAD);
    const text = await hero(page).innerText();
    for (const line of REMOVED) expect(text).not.toContain(line);
    await expect(hero(page).getByRole('tablist')).toHaveCount(0);
  });

  test('links the architecture CTA to /how-it-works and keeps one roles pill per viewport', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(hero(page).getByRole('link', { name: 'Read the architecture' })).toHaveAttribute(
      'href',
      '/how-it-works',
    );
    await expect(hero(page).getByRole('link', { name: 'See open roles' })).toBeHidden();
    await expect(
      page.locator('#site-header').getByRole('link', { name: 'See open roles' }),
    ).toBeVisible();

    await page.setViewportSize({ width: 390, height: 800 });
    const heroRoles = hero(page).getByRole('link', { name: 'See open roles' });
    await expect(heroRoles).toBeVisible();
    await expect(heroRoles).toHaveAttribute('href', '/roles');
  });
});

test.describe('hero film', () => {
  test('fills the width of the screen and keeps playing while the page scrolls', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const film = hero(page).locator('video.bg-film');
    await expect(film).toHaveAttribute('loop', '');
    await expect(film).toHaveJSProperty('paused', false);
    const widths = await page.evaluate(() => {
      const section = document.querySelector('#hero');
      const video = document.querySelector('#hero video.bg-film');
      return {
        viewport: document.documentElement.clientWidth,
        section: section?.getBoundingClientRect().width ?? 0,
        video: video?.getBoundingClientRect().width ?? 0,
      };
    });
    expect(widths.section).toBeGreaterThanOrEqual(widths.viewport - 1);
    expect(widths.video).toBeGreaterThanOrEqual(widths.section - 2);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(film).toHaveJSProperty('paused', false);
  });

  test('pauses only from the pause control', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const film = hero(page).locator('video.bg-film');
    const toggle = hero(page).getByRole('button', { name: 'Pause background video' });
    const place = await page.evaluate(() => {
      const button = document.querySelector<HTMLElement>('#hero [data-film-toggle]')!;
      const panel = document.querySelector<HTMLElement>('#hero .glass-panel')!;
      const buttonBox = button.getBoundingClientRect();
      const panelBox = panel.getBoundingClientRect();
      const intersects =
        buttonBox.left < panelBox.right &&
        buttonBox.right > panelBox.left &&
        buttonBox.top < panelBox.bottom &&
        buttonBox.bottom > panelBox.top;
      return { inside: button.closest('.glass-panel') !== null, intersects };
    });
    expect(place.inside).toBe(false);
    expect(place.intersects).toBe(false);
    await toggle.click();
    await expect(film).toHaveJSProperty('paused', true);
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect(film).toHaveJSProperty('paused', true);
    await hero(page).getByRole('button', { name: 'Play background video' }).click();
    await expect(film).toHaveJSProperty('paused', false);
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('does not play the background film', async ({ page }) => {
      await page.goto('/');
      await expect(hero(page).locator('video.bg-film')).toBeHidden();
      await expect(hero(page).getByRole('button', { name: 'Pause background video' })).toBeHidden();
    });
  });
});

test('the hero film follows the color scheme', async ({ page }) => {
  const src = () =>
    page.locator('#hero video.bg-film').evaluate((el: HTMLVideoElement) => el.currentSrc);

  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect.poll(src).toMatch(/hero-light\.mp4$/);

  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect.poll(src).toMatch(/hero-dark\.mp4$/);
});

test('the hero fills the screen and the panel matches the header', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const box = await page.evaluate(() => {
    const hero = document.querySelector('#hero')!.getBoundingClientRect();
    const panel = document.querySelector('#hero .glass-panel')!.getBoundingClientRect();
    const header = document.querySelector('#site-header .glass-card')!.getBoundingClientRect();
    return {
      hero: hero.height,
      viewport: document.documentElement.clientHeight,
      panel: panel.width,
      header: header.width,
    };
  });
  expect(box.hero).toBeGreaterThanOrEqual(box.viewport - 1);
  expect(Math.abs(box.panel - box.header)).toBeLessThan(2);
});
