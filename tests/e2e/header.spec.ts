import { expect, test } from '@playwright/test';
import { site } from '../../src/config/site';
import { headerLinks } from '../../src/lib/site';

const tabNames = ['EdgeSync', ...headerLinks(site).map((l) => l.label), site.cta.label];
const barLinks = headerLinks(site).filter((link) => link.href);
const expectedNames = ['EdgeSync', ...barLinks.map((l) => l.label), site.cta.label];
const expectedHrefs = ['/', ...barLinks.map((l) => l.href), site.cta.href];
const panelCount =
  headerLinks(site).reduce(
    (count, link) => count + (link.children?.length ?? (link.href ? 1 : 0)),
    0,
  ) + 1;

test.describe('header at desktop width', () => {
  // T4, T5
  test('shows the spec links in order with the right destinations', async ({ page }) => {
    await page.goto('/');
    const links = page.locator('#site-header a:visible');
    await expect(links).toHaveCount(expectedNames.length);
    const names = await links.evaluateAll((els) =>
      els.map((el) => el.getAttribute('aria-label') ?? (el as HTMLElement).innerText.trim()),
    );
    expect(names).toEqual(expectedNames);
    const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(hrefs).toEqual(expectedHrefs);
  });

  // T89
  test('Tab visits every header link in order with a visible focus ring', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab'); // skip link
    for (const name of tabNames) {
      await page.keyboard.press('Tab');
      const focused = page.locator(':focus');
      await expect(focused).toHaveAccessibleName(name);
      const outline = await focused.evaluate((el) => {
        const s = getComputedStyle(el);
        return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
      });
      expect(outline.style).not.toBe('none');
      expect(outline.width).toBeGreaterThanOrEqual(2);
    }
  });

  // T90
  test('every header control is at least 24x24 px', async ({ page }) => {
    await page.goto('/');
    const boxes = await page
      .locator('#site-header a:visible, #site-header button:visible')
      .evaluateAll((els) =>
        els.map((el) => el.getBoundingClientRect()).map((r) => [r.width, r.height]),
      );
    for (const [w, h] of boxes) {
      expect(w).toBeGreaterThanOrEqual(24);
      expect(h).toBeGreaterThanOrEqual(24);
    }
  });

  // T83, T84, T85
  test('hides on scroll down, returns solid on scroll up, and is transparent at the top', async ({
    page,
  }) => {
    await page.goto('/');
    const header = page.locator('#site-header');
    await expect(header).toHaveAttribute('data-scroll-ready', 'true');
    await expect(header).toHaveAttribute('data-solid', 'false');
    await page.mouse.wheel(0, 400);
    await expect(header).toHaveAttribute('data-hidden', 'true');
    await page.mouse.wheel(0, -50);
    await expect(header).toHaveAttribute('data-hidden', 'false');
    await expect(header).toHaveAttribute('data-solid', 'true');
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(header).toHaveAttribute('data-solid', 'false');
  });
});

test.describe('header at phone width', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  // T7
  test('shows only the wordmark and a closed Menu button', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#site-header a:visible')).toHaveCount(1);
    await expect(page.locator('#site-header a:visible')).toHaveAccessibleName('EdgeSync');
    await expect(
      page.locator('#site-header').getByRole('button', { name: 'Menu' }),
    ).toHaveAttribute('aria-expanded', 'false');
  });

  // T8, T9 in the real browser
  test('opens the menu and closes it with Escape', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-menu-ready]')).toHaveAttribute('data-menu-ready', 'true');
    const button = page.locator('#site-header').getByRole('button', { name: 'Menu' });
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#mobile-menu-panel a')).toHaveCount(panelCount);
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });
});

for (const [width, mobile] of [
  [809, true],
  [810, false],
] as const) {
  test.describe(`header at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });
    // T11, T12
    test(mobile ? 'uses the mobile header' : 'uses the inline links', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#site-header').getByRole('button', { name: 'Menu' })).toBeVisible({
        visible: mobile,
      });
      await expect(
        page
          .locator('#site-header nav[aria-label="Main"]')
          .getByRole('button', { name: 'Solutions' }),
      ).toBeVisible({
        visible: !mobile,
      });
    });
  });
}

// T116: the top banner stays off until the prototype exists (the default config).
test('shows no top banner while it is switched off', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('top-banner')).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-banner');
});
