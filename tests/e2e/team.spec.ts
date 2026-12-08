import { expect, test } from '@playwright/test';

const roster = [
  ['Jonathan Ellis', 'CEO'],
  ['Mei Laurent', 'CTO'],
  ['Andre Walsh', 'DevOps engineer'],
  ['Camille Duarte', 'DevOps engineer'],
  ['Omar Farid', 'Backend engineer'],
  ['Lena Voss', 'Data and AI engineer'],
  ['Patrick Nguyen', 'QA engineer'],
  ['Amina Diallo', 'HR manager'],
] as const;

test('about shows the eight team cards with distinct portraits', async ({ page }) => {
  await page.goto('/about');
  const cards = page.locator('[data-team] > li');
  await expect(cards).toHaveCount(8);
  const names = await cards.locator('h3').allTextContents();
  const roles = await cards.locator('h3 + p').allTextContents();
  expect(names).toEqual(roster.map(([name]) => name));
  expect(roles).toEqual(roster.map(([, role]) => role));
  const images = cards.locator('img');
  const srcs = await images.evaluateAll((els) => els.map((el) => (el as HTMLImageElement).src));
  expect(new Set(srcs).size).toBe(8);
  for (let i = 0; i < roster.length; i++) {
    const img = images.nth(i);
    await expect(img).toHaveAttribute('alt', roster[i][0]);
    expect(await img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
});
