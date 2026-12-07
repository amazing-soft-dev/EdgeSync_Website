import { expect, test } from '@playwright/test';
import { site } from '../../src/config/site';
import { footerGroups } from '../../src/lib/site';
import { expectNoA11yViolations } from '../support/axe';

test.describe('footer (test list R3)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  // T13, T14
  test('shows the four groups in order with their links', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Footer' });
    await expect(nav.getByRole('heading', { level: 3 })).toHaveText(
      footerGroups(site).map((g) => g.heading),
    );
    for (const group of footerGroups(site)) {
      const item = nav.locator('> ul > li', {
        has: page.getByRole('heading', { name: group.heading }),
      });
      await expect(item.getByRole('link')).toHaveText(group.links.map((l) => l.label));
      const hrefs = await item
        .getByRole('link')
        .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
      expect(hrefs).toEqual(group.links.map((l) => l.href));
    }
  });

  // T15, T16
  test('carries the tagline and the disclaimer word for word', async ({ page }) => {
    await expect(page.getByTestId('footer-tagline')).toHaveText(
      "EdgeSync: offline-first sync for applications that can't count on the network.",
    );
    await expect(page.getByTestId('footer-disclaimer')).toHaveText(
      'EdgeSync is an independent, pre-release product. No government endorsement, contract award, certification, Authority to Operate or production deployment is claimed. Capabilities are subject to development and validation.',
    );
  });

  // T17
  test('shows no identifiers while none are registered', async ({ page }) => {
    const footer = page.locator('footer');
    await expect(page.getByTestId('footer-identifiers')).toHaveCount(0);
    for (const word of ['UEI', 'CAGE', 'NAICS', 'Capability statement']) {
      await expect(footer).not.toContainText(word);
    }
  });

  test('hides the booking link while no booking URL is set (Q7)', async ({ page }) => {
    await expect(page.locator('footer')).not.toContainText('Book a 30-minute technical call');
  });

  // T87 (footer region)
  test('has no axe violations', async ({ page }) => {
    await expectNoA11yViolations(page);
  });
});
