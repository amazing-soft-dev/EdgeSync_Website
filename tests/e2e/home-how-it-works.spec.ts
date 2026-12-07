import { expect, test } from '@playwright/test';

test.describe('how it works section (spec B3)', () => {
  test('shows the three condensed steps in order, word for word', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#how-it-works');
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(
      'From local write to verified sync in three steps.',
    );
    await expect(section.locator('ol > li h3')).toHaveText([
      'Write locally.',
      'Sync when a link appears.',
      'Reconcile and audit.',
    ]);
    await expect(section.locator('ol > li p').first()).toHaveText(
      'Your change and its sync event commit in one SQLite transaction.',
    );
    await expect(section.locator('ol > li p').last()).toHaveText(
      'Conflicts follow your declared policy or go to review. Everything is recorded.',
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

// T132
test('shows the code sample in a macOS-style window', async ({ page }) => {
  await page.goto('/');
  const win = page.locator('#how-it-works .mac-window');
  await expect(win.locator('span.rounded-full')).toHaveCount(3);
  await expect(win).toContainText('inventory.go');
});
