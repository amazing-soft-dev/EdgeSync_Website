import { test } from '@playwright/test';
import { expectNoA11yViolations } from '../support/axe';

const paths = [
  '/',
  '/about',
  '/how-it-works',
  '/solutions/defense',
  '/solutions/industrial',
  '/solutions/maritime',
  '/contact',
  '/docs/',
  '/blog/',
  '/legal/privacy',
  '/legal/terms',
  '/legal/accessibility',
];

for (const path of paths) {
  test(`${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
    await page.goto(path);
    await expectNoA11yViolations(page);
  });
}
