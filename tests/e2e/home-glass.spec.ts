import { expect, test } from '@playwright/test';

test('the film stays sharp and the glass overlay blurs it', async ({ page }) => {
  await page.emulateMedia({ reducedTransparency: 'no-preference' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const media = await page
    .locator('#hero video.bg-film')
    .evaluate((el) => getComputedStyle(el).filter);
  expect(media).toBe('none');
  const blur = await page.evaluate(async () => {
    const read = (selector: string) => {
      const el = document.querySelector(selector);
      if (!el) return '';
      const style = getComputedStyle(el);
      return `${style.backgroundColor} ${style.backdropFilter} ${style.getPropertyValue('-webkit-backdrop-filter')}`;
    };
    const sheets = await Promise.all(
      [...document.querySelectorAll('link[rel="stylesheet"]')].map((link) =>
        fetch((link as HTMLLinkElement).href).then((response) => response.text()),
      ),
    );
    return {
      hero: read('#hero .glass-blur'),
      header: read('#site-header .glass-blur'),
      rule: sheets.some((text) => text.includes('.glass-blur') && text.includes('blur(')),
    };
  });
  expect(blur.hero).toMatch(/rgba?\(/);
  expect(blur.header).toMatch(/rgba?\(/);
  expect(blur.rule).toBe(true);
  await expect(page.locator('#hero [data-scrim]')).toHaveCount(0);
});

test('a content band stays a solid dark glass field', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/docs/');
  const color = await page
    .locator('main .band-light')
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(color).toBe('rgb(44, 44, 49)');
});

test('the footer sits one rem under the section above it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const homeGap = await page.evaluate(() => {
    const cta = document.querySelector('#cta')!.getBoundingClientRect();
    const card = document.querySelector('footer .glass-card')!.getBoundingClientRect();
    return card.top - cta.bottom;
  });
  expect(homeGap).toBeGreaterThanOrEqual(14);
  expect(homeGap).toBeLessThanOrEqual(18);

  await page.goto('/docs/');
  const docsGap = await page.evaluate(() => {
    const band = document.querySelector('main .band-light')!.getBoundingClientRect();
    const cta = document.querySelector('footer section.band-light')!.getBoundingClientRect();
    return cta.top - band.bottom;
  });
  expect(docsGap).toBeGreaterThanOrEqual(14);
  expect(docsGap).toBeLessThanOrEqual(18);
});

test('Contact us is the closing pill, not a second footer brand button', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('footer').getByRole('link', { name: 'Contact us' })).toHaveCount(0);
  await expect(page.locator('#cta').getByRole('link', { name: 'Contact us' })).toHaveAttribute(
    'href',
    '/contact',
  );
  await expect(
    page.locator('footer').getByRole('link', { name: 'Contact', exact: true }),
  ).toHaveAttribute('href', '/contact');

  await page.goto('/docs/');
  await expect(page.locator('footer').getByRole('link', { name: 'Contact us' })).toHaveCount(1);
});
