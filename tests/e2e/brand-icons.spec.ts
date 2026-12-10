import { expect, test } from '@playwright/test';

test('the head links real icons and the wordmark has a mark', async ({ page }) => {
  await page.goto('/');
  const icons = page.locator('link[rel="icon"], link[rel="apple-touch-icon"]');
  const hrefs = await icons.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
  expect(hrefs).toEqual(
    expect.arrayContaining([
      '/logos/Dark_EdgeSync_Logo/favicon.ico',
      '/logos/Dark_EdgeSync_Logo/favicon-32x32.png',
      '/logos/Dark_EdgeSync_Logo/favicon-16x16.png',
      '/logos/Dark_EdgeSync_Logo/apple-touch-icon.png',
      '/logos/Bright_EdgeSync_Logo/favicon.ico',
      '/logos/Bright_EdgeSync_Logo/favicon-32x32.png',
      '/logos/Bright_EdgeSync_Logo/favicon-16x16.png',
      '/logos/Bright_EdgeSync_Logo/apple-touch-icon.png',
    ]),
  );
  const types = await icons.evaluateAll((els) => els.map((el) => el.getAttribute('type')));
  expect(types).not.toContain('image/svg+xml');
  const paired = await icons.evaluateAll((els) =>
    els.map((el) => ({ media: el.getAttribute('media'), href: el.getAttribute('href') ?? '' })),
  );
  for (const icon of paired) {
    if (icon.media?.includes('light')) expect(icon.href).toContain('/logos/Bright_EdgeSync_Logo/');
    if (icon.media?.includes('dark')) expect(icon.href).toContain('/logos/Dark_EdgeSync_Logo/');
  }
  await expect(page.locator('#site-header .logo-mark')).toBeVisible();
  await expect(page.getByTestId('footer-lockup').locator('.logo-mark')).toBeVisible();
  const order = await page.locator('#site-header a[href="/"]').evaluate((el) => {
    const mark = el.querySelector('.logo-mark');
    const text = el.querySelector('.logo-mark')?.nextSibling;
    return { markFirst: mark === el.firstElementChild, text: text?.textContent?.trim() };
  });
  expect(order.markFirst).toBe(true);
  expect(order.text).toBe('EdgeSync');

  const ratio = await page.evaluate(() => {
    const header = document.querySelector('#site-header .logo-mark')!.getBoundingClientRect().width;
    const footer = document
      .querySelector('[data-testid="footer-lockup"] .logo-mark')!
      .getBoundingClientRect().width;
    return footer / header;
  });
  expect(ratio).toBeCloseTo(1.5, 2);
});
