import { expect, test } from '@playwright/test';
import { STATUSES } from '../../src/lib/status';

test.describe('how it works (spec C1)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/how-it-works');
  });

  test('opens with the page heading and a contents list for every section', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      "How EdgeSync keeps data moving when networks don't.",
    );
    const links = page.getByRole('navigation', { name: 'On this page' }).getByRole('link');
    await expect(links).toHaveCount(7);
    for (const link of await links.all()) {
      const id = (await link.getAttribute('href'))!.slice(1);
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }
  });

  // T118
  test('shows the seven kept C1 sections, in order (Lifecycle cut by the design review)', async ({
    page,
  }) => {
    await expect(page.locator('main section[id] h2')).toHaveText([
      'Architecture: edge, hub and control plane.',
      "Consistency model: what we guarantee, and what we don't.",
      'Conflict policies you declare, not discover.',
      'Priority and bandwidth on thin links.',
      'Security model: verify every event, cross no domains.',
      'Deployment topologies, from one site to fully air-gapped.',
      'Test methodology: evidence before numbers.',
    ]);
  });

  // T119
  test('gives every capability a status chip with an allowed status', async ({ page }) => {
    const items = page.locator('main [data-claim]');
    expect(await items.count()).toBeGreaterThan(30);
    for (const item of await items.all()) {
      const chips = item.locator('[data-status]');
      await expect(chips, `${await item.getAttribute('data-claim')}`).toHaveCount(1);
      expect(STATUSES).toContain(await chips.textContent().then((t) => t?.trim()));
    }
    // Every section after the hero carries at least one status.
    for (const section of await page.locator('main section[id]').all()) {
      expect(await section.locator('[data-status]').count()).toBeGreaterThan(0);
    }
  });

  // T120
  test('lists what EdgeSync does not guarantee, starting with exactly-once delivery', async ({
    page,
  }) => {
    const section = page.locator('#consistency-model');
    await expect(section.getByRole('heading', { name: "What we don't guarantee" })).toBeVisible();
    const list = section.locator('[data-non-guarantees] li');
    await expect(list).toHaveCount(6);
    await expect(list.first()).toContainText('No exactly-once delivery.');
    await expect(section.locator('[data-claim^="g"]')).toHaveCount(9);
  });

  test('labels the review queue picture as an illustration, not a screenshot', async ({ page }) => {
    const figure = page.locator('figure:has([data-illustration="review-queue"])');
    await expect(figure.locator('figcaption')).toContainText(
      'Illustration, not a product screenshot',
    );
  });
});

test('home page link lands on the consistency model', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Read the consistency model' }).click();
  await expect(page).toHaveURL(/\/how-it-works\/?#consistency-model$/);
  await expect(page.locator('#consistency-model h2')).toBeInViewport();
});

// T72 (how it works): no sideways scrolling at the audited widths.
for (const width of [320, 390, 810, 1199, 1200, 1440]) {
  test(`how it works does not scroll sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/how-it-works');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });
}
