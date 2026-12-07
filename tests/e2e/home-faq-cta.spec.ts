import { expect, test } from '@playwright/test';

const QUESTIONS = [
  'Is EdgeSync available today?',
  'Is it open source?',
  'Does it need a cloud connection?',
  'How is EdgeSync different from a message broker such as Kafka or MQTT?',
  'Do I need to run any extra infrastructure?',
  'Do you guarantee exactly-once delivery?',
  'Is EdgeSync certified (ATO, IL5, FedRAMP, CMMC)?',
  'Can I send you our requirements?',
];

test.describe('FAQ (spec B10)', () => {
  test('lists the eight B10 questions in order, all closed once the script runs', async ({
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
    await page.locator('#faq-q-4').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#faq-q-4')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#faq-a-4')).toBeVisible();
    await expect(page.locator('#faq-a-4 li')).toHaveText([
      'transactional capture in SQLite;',
      'idempotent apply into SQLite and PostgreSQL;',
      'conflict detection with declared policies;',
      'a review queue and audit trail;',
      'priority scheduling for thin links.',
    ]);
    await expect(page.locator('#faq-q-2')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#faq-q-1')).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('Space');
    await expect(page.locator('#faq-q-4')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#faq-q-2')).toHaveAttribute('aria-expanded', 'true');
  });

  test('keeps the answers word for word', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-faq]')).toHaveAttribute('data-faq-ready', 'true');
    await page.locator('#faq-q-1').click();
    await expect(page.locator('#faq-a-1')).toHaveText(
      "Not yet. We're building the prototype with design partners. See the status table above.",
    );
    await expect(
      page.locator('#faq-a-1').getByRole('link', { name: 'status table' }),
    ).toHaveAttribute('href', '#status');
    await page.locator('#faq-q-6').click();
    await expect(page.locator('#faq-a-6')).toHaveText(
      'No one honestly can across unreliable networks. EdgeSync guarantees at-least-once delivery with idempotent apply, so a duplicate never produces a second effect. We document exactly which failure scenarios are covered.',
    );
    await page.locator('#faq-q-8').click();
    await expect(page.locator('#faq-a-8')).toHaveText(
      "Yes, but not through the web form. Don't submit classified information, CUI or export-controlled data there. We'll set up an appropriate channel on a call.",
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
  test('closes the page with the B11 copy and the apply button', async ({ page }) => {
    await page.goto('/');
    const cta = page.locator('#cta');
    await expect(cta.locator('h2')).toHaveText('Have a disconnected-operations problem?');
    await expect(cta).toContainText("Tell us about it. We'll reply within two business days.");
    await expect(cta.getByRole('link', { name: 'Apply as a design partner' })).toHaveAttribute(
      'href',
      '/design-partners',
    );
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
