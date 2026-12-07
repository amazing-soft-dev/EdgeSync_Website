import { expect, test, type Page } from '@playwright/test';

const SUBHEAD =
  'EdgeSync is an embeddable sync engine for apps that run where links are disconnected, degraded or intermittent. Your app writes to local SQLite and keeps working. EdgeSync syncs the changes when a link returns. Every conflict is either resolved by a policy you declare or queued for a human to review.';

const hero = (page: Page) => page.locator('#hero');
const slider = (page: Page) => page.locator('[data-slide]');
const progress = (page: Page, tab: number) =>
  page.locator(`#hero-tab-${tab} [data-progress]`).evaluate((el) => {
    const m = new DOMMatrix(getComputedStyle(el).transform);
    return m.a; // scaleX
  });

async function openWithClock(page: Page) {
  await page.clock.install();
  await page.goto('/');
  await expect(slider(page)).toHaveAttribute('data-hero-ready', 'true');
}

test.describe('hero copy (test list R5)', () => {
  // T22
  test('shows the B1 eyebrow and headline', async ({ page }) => {
    await page.goto('/');
    await expect(hero(page).locator('.eyebrow')).toHaveText(
      'Offline-first sync engine · Air-gap ready',
    );
    await expect(page.locator('h1')).toHaveText("Keep data moving when networks don't.");
  });

  // T23
  test('shows the B1 subhead and small text word for word', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('hero-subhead')).toHaveText(SUBHEAD);
    await expect(page.getByTestId('hero-smallprint')).toHaveText(
      'Pre-release. Built in the U.S. for defense integrators and commercial edge teams. Runs on-prem, at the edge and fully air-gapped.',
    );
  });

  // T24, T25
  test('links the primary CTA to /design-partners and the secondary to /how-it-works', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(
      hero(page).getByRole('link', { name: 'Apply as a design partner' }),
    ).toHaveAttribute('href', '/design-partners');
    await expect(hero(page).getByRole('link', { name: 'Read the architecture' })).toHaveAttribute(
      'href',
      '/how-it-works',
    );
  });
});

test.describe('hero slider (test list R13)', () => {
  // T76
  test('moves to slide 2 after 5 s and restarts the progress bar', async ({ page }) => {
    await openWithClock(page);
    await expect(slider(page)).toHaveAttribute('data-slide', '1');
    await page.clock.runFor(2500);
    expect(await progress(page, 1)).toBeGreaterThan(0.3);
    await page.clock.runFor(2600);
    await expect(slider(page)).toHaveAttribute('data-slide', '2');
    await expect(page.locator('#hero-tab-2')).toHaveAttribute('aria-selected', 'true');
    expect(await progress(page, 2)).toBeLessThan(0.1);
    expect(await progress(page, 1)).toBe(0);
  });

  // T77
  test('wraps from slide 3 back to slide 1', async ({ page }) => {
    await openWithClock(page);
    await page.locator('#hero-tab-3').click();
    await page.mouse.move(0, 0);
    await page.clock.runFor(5100);
    await expect(slider(page)).toHaveAttribute('data-slide', '1');
  });

  // T78
  test('stops on Pause and the control then reads Play', async ({ page }) => {
    await openWithClock(page);
    await hero(page).getByRole('button', { name: 'Pause' }).click();
    await expect(hero(page).getByRole('button', { name: 'Play' })).toBeVisible();
    await page.clock.runFor(10_000);
    await expect(slider(page)).toHaveAttribute('data-slide', '1');
    await hero(page).getByRole('button', { name: 'Play' }).click();
    await page.mouse.move(0, 0);
    await page.clock.runFor(5100);
    await expect(slider(page)).toHaveAttribute('data-slide', '2');
  });

  // T79
  test('pauses while keyboard focus is inside the hero', async ({ page }) => {
    await openWithClock(page);
    await hero(page).getByRole('link', { name: 'Apply as a design partner' }).focus();
    await page.keyboard.press('Tab');
    await page.clock.runFor(8000);
    await expect(slider(page)).toHaveAttribute('data-slide', '1');
  });

  // T80
  test('jumps to a slide when its tab is clicked and restarts its progress', async ({ page }) => {
    await openWithClock(page);
    await page.clock.runFor(2000);
    await page.locator('#hero-tab-3').click();
    await expect(slider(page)).toHaveAttribute('data-slide', '3');
    await expect(page.locator('#hero-slide-3')).toBeVisible();
    expect(await progress(page, 3)).toBeLessThan(0.1);
    expect(await progress(page, 1)).toBe(0);
  });

  test('moves between tabs with the arrow keys', async ({ page }) => {
    await openWithClock(page);
    await page.locator('#hero-tab-1').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#hero-tab-2')).toBeFocused();
    await expect(slider(page)).toHaveAttribute('data-slide', '2');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(slider(page)).toHaveAttribute('data-slide', '3');
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    // T81 (hero part)
    test('does not autoplay, and every slide stays reachable through its tab', async ({ page }) => {
      await openWithClock(page);
      await page.clock.runFor(15_000);
      await expect(slider(page)).toHaveAttribute('data-slide', '1');
      await expect(hero(page).getByRole('button', { name: 'Play' })).toBeVisible();
      for (const tab of [2, 3]) {
        await page.locator(`#hero-tab-${tab}`).click();
        await expect(page.locator(`#hero-slide-${tab}`)).toBeVisible();
      }
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    // T82 (hero part)
    test('shows the copy and slide 1', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.getByTestId('hero-subhead')).toBeVisible();
      await expect(page.locator('#hero-slide-1')).toBeVisible();
      await expect(page.locator('#hero-slide-2')).toBeHidden();
    });
  });
});
