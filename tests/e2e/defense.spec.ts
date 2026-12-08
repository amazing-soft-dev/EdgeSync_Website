import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test.describe('defense page (spec C3)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/solutions/defense');
  });

  test('frames the mission and defines DDIL once, in plain words', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Keep mission applications working through DDIL.',
    );
    await expect(page.locator('main')).toContainText(
      'DDIL means disconnected, degraded, intermittent or low-bandwidth',
    );
    await expect(page.locator('main section[id] h2')).toHaveText([
      "Where EdgeSync fits in your stack, and where it doesn't.",
      'Runs inside your boundary, with honest statuses.',
      'How to work with us.',
    ]);
  });

  // T97
  test('says EdgeSync is not a cross-domain solution and not an orchestrator', async ({ page }) => {
    const fit = page.getByTestId('fit-not');
    await expect(fit).toContainText('Not a cross-domain solution (CDS).');
    await expect(fit).toContainText('Not an orchestrator.');
  });

  test('follows the selected stack layer', async ({ page }) => {
    const fit = page.locator('#fit');
    await expect(fit).toHaveAttribute('data-fit-ready', 'true');
    await fit.getByRole('radio', { name: 'Networks and radios' }).click();
    await expect(fit.getByRole('radio', { name: 'Networks and radios' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await expect(fit.locator('[data-testid="fit-note"]:visible')).toHaveText(
      'MANET, SATCOM, LTE, LAN',
    );
    await fit.getByRole('radio', { name: 'EdgeSync' }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(fit.getByRole('radio', { name: 'Local and hub databases' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await fit.getByRole('radio', { name: 'EdgeSync' }).click();
    await expect(page.getByTestId('fit-not')).toBeVisible();
    await expect(page.getByTestId('fit-not')).toContainText('Not an orchestrator.');
  });

  // T98
  test('shows the security posture with honest statuses', async ({ page }) => {
    const rows = page.locator('#security-posture [data-claim]');
    await expect(rows.locator('h3')).toHaveText([
      'FIPS 140-3 crypto build',
      'SBOM and signed releases',
      'STIG-aligned hardening guide',
      'Iron Bank images',
    ]);
    await expect(rows.locator('[data-status]')).toHaveText([
      'Planned',
      'Planned',
      'Planned',
      'Roadmap',
    ]);
    await expect(page.getByTestId('nist-line')).toContainText(
      'help customers meet NIST SP 800-171 controls',
    );
  });

  test('lists the ways to work with us, linking the open roles', async ({ page }) => {
    const paths = page.locator('#work-with-us h3');
    await expect(paths).toHaveText([
      'Evaluation license',
      'Open roles',
      'SBIR/STTR',
      'OTA through consortia or teaming',
      'CSO marketplaces',
    ]);
    await expect(paths.getByRole('link', { name: 'Open roles' })).toHaveAttribute('href', '/roles');
    await expect(page.locator('#work-with-us')).toContainText('Sep 30, 2031');
  });

  test('leaves the identifiers section out until they are registered', async ({ page }) => {
    await expect(page.locator('#identifiers')).toHaveCount(0);
  });
});

// T99: one name for the department, used consistently.
test('uses "DoD" and neither long-form department name', () => {
  const html = readFileSync('dist/client/solutions/defense/index.html', 'utf8');
  expect(html).not.toMatch(/Department of (War|Defense)/);
  expect(html).toContain('DoD');
});

// T72 (defense): no sideways scrolling at the audited widths.
for (const width of [320, 390, 810, 1199, 1200, 1440]) {
  test(`defense does not scroll sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/solutions/defense');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });
}
