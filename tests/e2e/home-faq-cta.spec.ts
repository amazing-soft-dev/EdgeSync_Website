import { expect, test } from '@playwright/test';

const QUESTIONS = [
  'Is EdgeSync available today?',
  'Is it open source?',
  'How is EdgeSync different from a message broker such as Kafka or MQTT?',
  'Is EdgeSync certified (ATO, IL5, FedRAMP, CMMC)?',
];

test('the FAQ closing rule matches the first row rule', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const rules = await page.evaluate(() => {
    const items = [...document.querySelectorAll<HTMLElement>('[data-faq-item]')];
    const first = items[0];
    const last = items[items.length - 1];
    const firstStyle = getComputedStyle(first);
    const lastStyle = getComputedStyle(last);
    return {
      firstWidth: first.getBoundingClientRect().width,
      lastWidth: last.getBoundingClientRect().width,
      firstTop: parseFloat(firstStyle.borderTopWidth),
      lastBottom: parseFloat(lastStyle.borderBottomWidth),
    };
  });
  expect(Math.abs(rules.firstWidth - rules.lastWidth)).toBeLessThan(1);
  expect(rules.firstTop).toBe(rules.lastBottom);
  expect(rules.firstTop).toBe(1);
});

test.describe('FAQ (spec B10)', () => {
  test('lists the four kept B10 questions in order, all closed once the script runs', async ({
    page,
  }) => {
    await page.goto('/');
    const faq = page.locator('[data-faq]');
    await expect(faq).toHaveAttribute('data-faq-ready', 'true');
    await expect(page.locator('#faq h2')).toHaveText('Frequently asked questions');
    await expect(faq.locator('h3 button')).toHaveText(QUESTIONS);
    for (const button of await faq.locator('h3 button').all()) {
      await expect(button).toHaveAttribute('aria-expanded', 'false');
    }
    await expect(page.locator('#faq-a-1')).toBeHidden();
  });

  // T91
  test('opens an answer from the keyboard and leaves the others as they were', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-faq]')).toHaveAttribute('data-faq-ready', 'true');
    await page.locator('#faq-q-2').click();
    await page.locator('#faq-q-3').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#faq-q-3')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#faq-a-3')).toContainText('Brokers move messages.');
    await expect(page.locator('#faq-q-2')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#faq-q-1')).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('Space');
    await expect(page.locator('#faq-q-3')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#faq-q-2')).toHaveAttribute('aria-expanded', 'true');
  });

  test('keeps the short answers word for word', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-faq]')).toHaveAttribute('data-faq-ready', 'true');
    await page.locator('#faq-q-1').click();
    await expect(page.locator('#faq-a-1')).toHaveText(
      "Not yet. We're hiring the team that will build the prototype.",
    );
    await page.locator('#faq-q-4').click();
    await expect(page.locator('#faq-a-4')).toHaveText(
      "No. It's pre-release, designed to deploy inside your accredited boundary.",
    );
  });

  test('lets find-in-page reach a closed answer', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-faq]')).toHaveAttribute('data-faq-ready', 'true');
    await expect(page.locator('#faq-a-3')).toHaveAttribute('hidden', 'until-found');
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('shows every answer', async ({ page }) => {
      await page.goto('/');
      for (let i = 1; i <= QUESTIONS.length; i++) {
        await expect(page.locator(`#faq-a-${i}`)).toBeVisible();
      }
    });
  });
});

test.describe('final CTA (spec B11)', () => {
  test('closes the page with the B11 copy and the open-roles link', async ({ page }) => {
    await page.goto('/');
    const cta = page.locator('#cta');
    await expect(cta.locator('h2')).toHaveText('Have a disconnected-operations problem?');
    await expect(cta).toContainText("Tell us about it. We'll reply within two business days.");
    await expect(cta.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/contact');
    // Q7: the booking link stays hidden until a booking URL is set.
    await expect(cta).not.toContainText('Book a 30-minute technical call');
  });

  test('replaces the footer band on the home page, which other pages keep', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#footer-cta-heading')).toHaveCount(0);
    await page.goto('/this-page-does-not-exist');
    await expect(page.locator('#footer-cta-heading')).toHaveText(
      'Have a disconnected-operations problem?',
    );
  });
});
