import { expect, test } from '@playwright/test';

test.describe('status table and design partner program (spec B7, B8)', () => {
  // T33
  test('shows the eight B7 rows with their statuses, in order', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#status');
    await expect(section.locator('h2')).toHaveText(
      "We're building in the open. Here's exactly where we are.",
    );
    const rows = section.locator('tbody tr');
    await expect(rows.locator('td:first-child')).toHaveText([
      'Protocol & consistency-model spec',
      'Store-and-forward transport and relays',
      'Two-node prototype (outbox, checkpoints, dedupe)',
      'Deterministic simulation & DDIL fault harness',
      'Conflict policies + review queue',
      'mTLS identity, authorization, signed envelopes',
      'Air-gapped control plane',
      'FIPS build, SBOM, signed releases',
    ]);
    await expect(rows.locator('[data-status]')).toHaveText([
      'In development',
      'In development',
      'In development',
      'In development',
      'Planned',
      'Planned',
      'Planned',
      'Planned',
    ]);
  });

  // T28 (rendered side): only the four allowed statuses ever reach the page.
  test('uses only the allowed statuses anywhere on the page', async ({ page }) => {
    await page.goto('/');
    const statuses = await page.locator('[data-status]').allTextContents();
    expect(statuses.length).toBeGreaterThan(0);
    for (const s of statuses)
      expect(['Planned', 'In development', 'Tested', 'Released']).toContain(s);
  });

  test('describes the program word for word and links to the application', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#design-partners');
    await expect(section.locator('h2')).toHaveText('Help shape EdgeSync and get it first.');
    await expect(section).toContainText(
      "We're looking for 3–5 engineering teams with a real, near-term disconnected-operations problem.",
    );
    await expect(section.locator('h3')).toHaveText(['What you get', 'What we ask', 'Length']);
    await expect(section.locator('ul').first().locator('li')).toHaveText([
      'early builds and direct access to the engineers;',
      'a real say in the roadmap and the conflict-policy model;',
      'design-partner pricing locked in for your first commercial term.',
    ]);
    await expect(section.locator('ul').nth(1).locator('li')).toHaveText([
      'a 30-minute call every two weeks;',
      'running a build against a representative, non-sensitive dataset;',
      'honest feedback, and a go/no-go decision at the end.',
    ]);
    await expect(section).toContainText('about 6 months');
    await expect(section.getByRole('link', { name: 'Apply as a design partner' })).toHaveAttribute(
      'href',
      '/design-partners',
    );
  });
});
