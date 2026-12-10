import { expect, test } from '@playwright/test';

const FILMS = [
  '/',
  '/how-it-works',
  '/solutions/defense',
  '/solutions/industrial',
  '/solutions/maritime',
];

async function pointerColor(page: import('@playwright/test').Page, selector: string) {
  return page.locator(selector).evaluate((el) => getComputedStyle(el).backgroundColor);
}

test.describe('liquid glass iOS', () => {
  test('IOS1: the Solutions menu stays open on the way to Defense', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Solutions' });
    const box = await button.boundingBox();
    expect(box).toBeTruthy();
    const x = box!.x + box!.width / 2;
    await page.mouse.move(x, box!.y + box!.height / 2);
    const defense = page.getByTestId('solutions-panel').getByRole('link', { name: 'Defense' });
    await expect(defense).toBeVisible();
    const link = await defense.boundingBox();
    expect(link).toBeTruthy();
    const targetY = link!.y + link!.height / 2;
    for (let y = box!.y + box!.height / 2; y <= targetY; y += 4) {
      await page.mouse.move(x, y);
    }
    await expect(defense).toBeVisible();
    await page.mouse.click(link!.x + 12, targetY);
    await expect(page).toHaveURL(/\/solutions\/defense\/?$/);
  });

  test('IOS2: hero films fill the viewport width', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const path of FILMS) {
      await page.goto(path);
      const width = await page.evaluate(() => document.documentElement.clientWidth);
      const filmWidth = await page
        .locator('main video')
        .first()
        .evaluate((el) => el.getBoundingClientRect().width);
      expect(filmWidth, path).toBeGreaterThanOrEqual(width - 1);
    }
  });

  test('IOS3: the mark follows the surface and leads the footer word', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.locator('link[rel="icon"][sizes="any"][media="(prefers-color-scheme: light)"]'),
    ).toHaveAttribute('href', '/logos/Bright_EdgeSync_Logo/favicon.ico');
    await expect(
      page.locator('link[rel="icon"][sizes="any"][media="(prefers-color-scheme: dark)"]'),
    ).toHaveAttribute('href', '/logos/Dark_EdgeSync_Logo/favicon.ico');

    const overFilm = await pointerColor(page, '#site-header .logo-mark');
    expect(overFilm).toBe('rgb(15, 15, 15)');

    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    const overFilmDark = await pointerColor(page, '#site-header .logo-mark');
    expect(overFilmDark).toBe('rgb(250, 250, 249)');
    await page.emulateMedia({ colorScheme: 'light' });

    const lockup = page.getByTestId('footer-lockup');
    const order = await lockup.evaluate((el) => {
      const mark = el.querySelector('.logo-mark');
      const word = [...el.childNodes].find((node) => node.textContent?.includes('EdgeSync'));
      if (!mark || !word) return false;
      return (mark.compareDocumentPosition(word) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    });
    expect(order).toBe(true);
    const mask = await lockup
      .locator('.logo-mark')
      .evaluate((el) => getComputedStyle(el).webkitMaskImage || getComputedStyle(el).maskImage);
    expect(mask).toContain('Bright_EdgeSync_Logo');
    const maskMode = await lockup
      .locator('.logo-mark')
      .evaluate(
        (el) =>
          getComputedStyle(el).getPropertyValue('mask-mode') ||
          getComputedStyle(el).getPropertyValue('-webkit-mask-mode'),
      );
    expect(maskMode).not.toBe('luminance');

    await page.goto('/docs/');
    const onPaper = await pointerColor(page, '#site-header .logo-mark');
    expect(onPaper).toBe('rgb(15, 15, 15)');
  });

  test('IOS4: public pages state the facts and keep accessibility', async ({ page }) => {
    await page.goto('/docs/');
    await expect(page.locator('main')).toContainText('Write locally');
    await expect(page.locator('main')).toContainText('not a message broker');

    await page.goto('/docs/concepts/ddil');
    await expect(page.locator('main')).toContainText('Low-bandwidth');
    await expect(page.locator('main')).toContainText('Design (planned)');

    await page.goto('/legal/privacy');
    await expect(page.locator('main')).toContainText('third-party analytics');
    await expect(page.locator('main')).toContainText('organization or program office');

    await page.goto('/legal/terms');
    await expect(page.locator('main')).toContainText('phone-home');
    await expect(page.locator('main')).toContainText('Apache-2.0');

    await page.goto('/legal/accessibility');
    await expect(page.locator('main')).toContainText('WCAG 2.2 AA');
    await expect(page.locator('main')).toContainText('prefers-reduced-motion');
    await expect(page.locator('main')).toContainText('JavaScript');
    await expect(page.locator('main')).not.toContainText('Draft pending counsel review');
  });

  test('IOS5: short pages share a 70svh frame', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 900 });
    for (const path of ['/this-page-does-not-exist', '/thanks', '/form-error']) {
      await page.goto(path);
      const min = await page
        .locator('main .band-light')
        .evaluate((el) => parseFloat(getComputedStyle(el).minHeight));
      expect(min, path).toBeGreaterThanOrEqual(900 * 0.7 - 1);
    }
  });
});
