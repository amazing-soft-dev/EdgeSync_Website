import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { expect, test } from '@playwright/test';
import { CAPABILITY_IDS } from '../../src/lib/claims';

const register = parse(readFileSync('src/content/claims.yml', 'utf8')) as {
  id: string;
  claim: string;
  status: string;
}[];

test.describe('capabilities and use cases (spec B4, B6)', () => {
  test('lists the seven B4 capabilities in order, each with its register status', async ({
    page,
  }) => {
    await page.goto('/');
    const section = page.locator('#capabilities');
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(
      'Built for the failure cases, not the demo.',
    );
    const rows = section.locator('[data-claim]');
    await expect(rows).toHaveCount(CAPABILITY_IDS.length);
    for (const [i, id] of CAPABILITY_IDS.entries()) {
      const claim = register.find((r) => r.id === id)!;
      await expect(rows.nth(i)).toHaveAttribute('data-claim', id);
      await expect(rows.nth(i).locator('h3')).toHaveText(claim.claim);
      await expect(rows.nth(i).locator('[data-status]')).toHaveText(claim.status);
    }
    await expect(rows.first().locator('p')).toHaveText(
      'Reads and writes hit local SQLite. The hub is optional.',
    );
  });

  test('lines up the capability copy in one column on desktop', async ({ page }) => {
    await page.goto('/');
    const lefts = await page
      .locator('#capabilities [data-claim] p')
      .evaluateAll(
        (els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().left))).size,
      );
    expect(lefts).toBe(1);
  });

  test('shows the three use cases, each linking to its page', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#use-cases');
    await expect(section.locator('h3')).toHaveText([
      'Defense software integrators.',
      'Industrial and energy.',
      'Maritime and transportation.',
    ]);
    await expect(
      section.getByRole('link', { name: 'Defense software integrators.' }),
    ).toHaveAttribute('href', '/solutions/defense');
    await expect(section.getByRole('link', { name: 'Industrial and energy.' })).toHaveAttribute(
      'href',
      '/solutions/industrial',
    );
    await expect(
      section.getByRole('link', { name: 'Maritime and transportation.' }),
    ).toHaveAttribute('href', '/solutions/maritime');
    await expect(section.getByRole('link')).toHaveCount(3);
  });
});

// T73, T74, T75: the use-case grid at the breakpoints.
for (const [width, columns] of [
  [1200, 3],
  [1199, 2],
  [810, 2],
  [809, 1],
] as const) {
  test(`use-case grid has ${columns} column(s) at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const count = await page
      .locator('[data-use-cases]')
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(count).toBe(columns);
  });
}
