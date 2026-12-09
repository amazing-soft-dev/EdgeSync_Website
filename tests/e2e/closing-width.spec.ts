import { expect, test } from '@playwright/test';

test('the homepage close matches the width of the other sections', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const widths = await page.evaluate(() => {
    const box = (selector: string) =>
      document.querySelector(selector)?.getBoundingClientRect().width ?? 0;
    const max = (selector: string) => getComputedStyle(document.querySelector(selector)!).maxWidth;
    return {
      problem: box('#problem'),
      faq: box('#faq'),
      cta: box('#cta'),
      problemHeading: max('#problem-heading'),
      ctaHeading: max('#cta-heading'),
    };
  });
  expect(Math.abs(widths.cta - widths.problem)).toBeLessThan(1);
  expect(Math.abs(widths.cta - widths.faq)).toBeLessThan(1);
  expect(widths.ctaHeading).toBe(widths.problemHeading);
});

test('the footer close matches a section band', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/about');
  const widths = await page.evaluate(() => {
    const box = (selector: string) =>
      document.querySelector(selector)?.getBoundingClientRect().width ?? 0;
    const footer = document.querySelector('#footer-cta-heading')?.closest('section');
    return {
      mission: box('#mission'),
      footer: footer?.getBoundingClientRect().width ?? 0,
    };
  });
  expect(Math.abs(widths.footer - widths.mission)).toBeLessThan(1);
});
