import { expect, test } from '@playwright/test';

test.describe('how it works section (spec B3)', () => {
  test('shows the six steps in order, word for word', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#how-it-works');
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(
      'From local write to verified sync in six steps.',
    );
    await expect(section.locator('ol > li h3')).toHaveText([
      'Write locally.',
      'Hold durably.',
      'Sync when possible.',
      'Verify everything.',
      'Reconcile explicitly.',
      'Audit and resume.',
    ]);
    await expect(section.locator('ol > li p').first()).toHaveText(
      'Your app commits its change and an EdgeSync event in the same SQLite transaction. Either both are saved or neither is.',
    );
    await expect(section.locator('ol > li p').last()).toHaveText(
      'Every apply, rejection and resolution is recorded. An interrupted transfer resumes from the last checkpoint instead of starting over.',
    );
  });

  test('shows the B1 code sample and links to the consistency model', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#how-it-works');
    await expect(section.locator('pre')).toHaveText(
      [
        'tx := db.Begin()',
        'tx.Exec("UPDATE parts SET qty = qty - 1 WHERE id = ?", partID)',
        'edgesync.Record(tx, "inventory.part.adjusted", event) // same transaction',
        'tx.Commit() // durable locally — syncs when a link is available',
      ].join('\n'),
    );
    await expect(section.getByRole('link', { name: 'Read the consistency model' })).toHaveAttribute(
      'href',
      '/how-it-works#consistency-model',
    );
  });

  test('lets keyboard users scroll the code sample', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const pre = page.locator('#how-it-works pre');
    await expect(pre).toHaveAttribute('tabindex', '0');
    expect(await pre.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  });
});

// T72 (home, phone): wide code scrolls inside its card, never the page.
test('never makes the page scroll sideways at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
