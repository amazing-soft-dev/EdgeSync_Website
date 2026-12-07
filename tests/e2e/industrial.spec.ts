import { expect, test } from '@playwright/test';

test.describe('industrial page (spec C4)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/industrial');
  });

  // T102
  test('has the problem, example workflows, integration and deployment sections', async ({
    page,
  }) => {
    await expect(page.locator('main section[id] h2')).toHaveText([
      "The problem: sites that can't count on the WAN.",
      'Example workflows that keep running offline.',
      'Integration: beside your MES, historians and MQTT brokers.',
      'Deployment: on-prem, at the edge gateway, on ARM64.',
      "Have a site that can't count on the WAN?",
    ]);
    await expect(page.locator('#workflows h3')).toHaveText([
      'Work orders',
      'Inspections',
      'Meter readings',
      'Maintenance logs',
    ]);
  });

  test('labels every capability with its status', async ({ page }) => {
    const rows = page.locator('main [data-claim]');
    await expect(rows).toHaveCount(6);
    for (const row of await rows.all()) {
      await expect(row.locator('[data-status]')).toHaveCount(1);
    }
  });

  // T103
  test('ends on a call to action that leads to the design partner page', async ({ page }) => {
    const ctas = page.locator('main').getByRole('link', { name: 'Apply as a design partner' });
    await ctas.last().click();
    await expect(page).toHaveURL(/\/design-partners\/?$/);
  });

  test('leaves out the footer band, since the page has its own call to action', async ({
    page,
  }) => {
    await expect(page.locator('#footer-cta-heading')).toHaveCount(0);
  });
});

// T72 (industrial): no sideways scrolling at the audited widths.
for (const width of [320, 390, 810, 1199, 1200, 1440]) {
  test(`industrial does not scroll sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/industrial');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });
}
