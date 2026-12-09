import { expect, test } from '@playwright/test';

const roster = [
  ['Prescott Paulin', 'CEO', 'https://www.linkedin.com/in/prescott/', 'https://x.com/prescott'],
  ['Maria "Masha" Danilova', 'CTO', '', ''],
  ['Majid Ali Khan', 'DevOps engineer', 'https://www.linkedin.com/in/majid-ali-khan-996252298', ''],
  ['Rohit Khose', 'DevOps engineer', 'https://in.linkedin.com/in/rohit-khose-205636118', ''],
  ['Omar Amin', 'Backend engineer', 'https://www.linkedin.com/in/omarami', ''],
  ['Daniel Hall', 'Data and AI engineer', 'https://www.linkedin.com/in/daniel-huang-triton', ''],
  ['Tony Nguyen', 'QA engineer', 'https://www.linkedin.com/in/htonynguyen', ''],
  ['Bill Cohen', 'HR manager', 'https://www.linkedin.com/in/bill-cohen-hr', ''],
] as const;

test('about shows the eight team cards with distinct portraits', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByText('Names and photos are stand-ins')).toHaveCount(0);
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
    const [name, , linkedin, x] = roster[i];
    const card = cards.nth(i);
    const img = images.nth(i);
    await expect(img).toHaveAttribute('alt', name);
    expect(await img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    if (linkedin) {
      await expect(card.getByRole('link', { name: `${name} on LinkedIn` })).toHaveAttribute(
        'href',
        linkedin,
      );
    } else {
      await expect(card.getByRole('link', { name: /LinkedIn/ })).toHaveCount(0);
    }
    if (x) {
      await expect(card.getByRole('link', { name: `${name} on X` })).toHaveAttribute('href', x);
    } else {
      await expect(card.getByRole('link', { name: / on X$/ })).toHaveCount(0);
    }
  }
});
