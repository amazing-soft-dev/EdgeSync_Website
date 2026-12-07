import { expect, test, type Page } from '@playwright/test';
import { CUI_NOTICE } from '../../src/lib/form';

const ready = async (page: Page) => {
  await page.goto('/design-partners');
  await expect(page.locator('form[data-form="apply"]')).toHaveAttribute('data-form-ready', 'true');
};

async function fillValid(page: Page, description = '') {
  await page.getByLabel('Name', { exact: true }).fill('Ana Ruiz');
  await page.getByLabel('Work email').fill('ana@example.com');
  await page.getByLabel('Organization').fill('Example Integrators');
  if (description) await page.getByLabel(/Short description/).fill(description);
  await page.getByRole('checkbox').check();
}

test.describe('design partners page (spec C2)', () => {
  test('covers the C2 sections in order', async ({ page }) => {
    await page.goto('/design-partners');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Help shape EdgeSync and get it first.',
    );
    await expect(page.locator('main section[id] h2')).toHaveText([
      "Who it's for.",
      'What you get, and what we ask.',
      'About 6 months, ending in a go/no-go decision.',
      'Apply as a design partner',
      'Your data stays yours.',
    ]);
    await expect(page.locator('#data-handling')).toContainText(
      'Partners test against non-sensitive datasets they choose.',
    );
    await expect(page.locator('#apply')).toContainText('we reply within 2 business days');
  });

  // T37
  test('has the C2 fields with the right types and limits', async ({ page }) => {
    await page.goto('/design-partners');
    const form = page.locator('form[data-form="apply"]');
    await expect(form.getByLabel('Name', { exact: true })).toHaveAttribute('type', 'text');
    await expect(form.getByLabel('Name', { exact: true })).toHaveAttribute('required', '');
    await expect(form.getByLabel('Work email')).toHaveAttribute('type', 'email');
    await expect(form.getByLabel('Work email')).toHaveAttribute('required', '');
    await expect(form.getByLabel('Organization')).toHaveAttribute('required', '');
    await expect(form.getByLabel(/Role/)).toHaveJSProperty('tagName', 'SELECT');
    await expect(form.getByLabel(/Environment/)).toHaveJSProperty('tagName', 'SELECT');
    const description = form.getByLabel(/Short description/);
    await expect(description).toHaveJSProperty('tagName', 'TEXTAREA');
    await expect(description).toHaveAttribute('maxlength', '500');
    await expect(description).not.toHaveAttribute('required', '');
  });

  // T47
  test('puts the C2 notice, word for word, before the submit button', async ({ page }) => {
    await page.goto('/design-partners');
    const notice = page.locator('[data-cui-notice]');
    await expect(notice).toHaveText(CUI_NOTICE);
    const before = await notice.evaluate((el) => {
      const button = el.closest('form')!.querySelector('button[type="submit"]')!;
      return !!(el.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(before).toBe(true);
  });

  // T40
  test('blocks an empty submission, flags each required field and focuses the first', async ({
    page,
  }) => {
    await ready(page);
    let requests = 0;
    await page.route('**/api/apply', (route) => {
      requests++;
      return route.fulfill({ json: { ok: true } });
    });
    await page.getByRole('button', { name: 'Apply as a design partner' }).click();
    for (const message of [
      'Enter your name',
      'Enter your work email',
      'Enter your organization',
      'Please confirm you have read the notice',
    ]) {
      await expect(page.getByText(message)).toBeVisible();
    }
    await expect(page.getByLabel('Name', { exact: true })).toBeFocused();
    expect(requests).toBe(0);
  });

  // T48
  test('needs consent before sending', async ({ page }) => {
    await ready(page);
    let requests = 0;
    await page.route('**/api/apply', (route) => {
      requests++;
      return route.fulfill({ json: { ok: true } });
    });
    await fillValid(page);
    await page.getByRole('checkbox').uncheck();
    await page.getByRole('button', { name: 'Apply as a design partner' }).click();
    await expect(page.getByText('Please confirm you have read the notice')).toBeVisible();
    await expect(page.getByRole('checkbox')).toBeFocused();
    expect(requests).toBe(0);
  });

  // T51
  test('swaps the form for the thank-you message and moves focus to it', async ({ page }) => {
    await ready(page);
    await page.route('**/api/apply', (route) => route.fulfill({ json: { ok: true } }));
    await fillValid(page);
    await page.getByRole('button', { name: 'Apply as a design partner' }).click();
    const done = page.getByRole('heading', {
      name: "Thanks. We'll reply within two business days.",
    });
    await expect(done).toBeFocused();
    await expect(page.locator('form[data-form="apply"]')).toHaveCount(0);
  });

  // T52
  test('keeps what was typed and re-enables the button when the server fails', async ({ page }) => {
    await ready(page);
    await page.route('**/api/apply', (route) => route.fulfill({ status: 500, body: '' }));
    await fillValid(page, 'We run maintenance apps on ships.');
    await page.getByRole('button', { name: 'Apply as a design partner' }).click();
    await expect(page.getByRole('alert')).toContainText(
      "Couldn't send. Please try again or email us.",
    );
    await expect(page.getByLabel(/Short description/)).toHaveValue(
      'We run maintenance apps on ships.',
    );
    await expect(page.getByRole('button', { name: 'Apply as a design partner' })).toBeEnabled();
  });

  // T53
  test('sends one request for a double click and shows "Sending…"', async ({ page }) => {
    await ready(page);
    let requests = 0;
    await page.route('**/api/apply', async (route) => {
      requests++;
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await route.fulfill({ json: { ok: true } });
    });
    await fillValid(page);
    const button = page.getByRole('button', { name: 'Apply as a design partner' });
    await button.dblclick();
    await expect(page.getByRole('button', { name: 'Sending…' })).toBeDisabled();
    await expect(page.getByRole('heading', { name: /Thanks\./ })).toBeVisible({ timeout: 5000 });
    expect(requests).toBe(1);
  });

  // T56
  test('never renders submitted markup', async ({ page }) => {
    await ready(page);
    let dialogs = 0;
    page.on('dialog', (dialog) => {
      dialogs++;
      return dialog.dismiss();
    });
    await page.route('**/api/apply', (route) =>
      route.fulfill({ json: { ok: true, echo: route.request().postDataJSON() } }),
    );
    await fillValid(page, '<script>alert(1)</script><img src=x onerror=alert(1)>');
    await page.getByRole('button', { name: 'Apply as a design partner' }).click();
    await expect(page.getByRole('heading', { name: /Thanks\./ })).toBeVisible();
    expect(dialogs).toBe(0);
    await expect(page.locator('main img[src="x"]')).toHaveCount(0);
  });

  // T124 (page side): the real endpoint answers 503 until FORM_WEBHOOK_URL is set.
  test('falls back to an email address as text while the form endpoint is unavailable', async ({
    page,
  }) => {
    await ready(page);
    await fillValid(page);
    await page.getByRole('button', { name: 'Apply as a design partner' }).click();
    const alert = page.getByRole('alert');
    await expect(alert).toContainText("Our form isn't accepting submissions right now.");
    await expect(alert).toContainText('hello@edgesync.example');
    await expect(alert.getByRole('link')).toHaveCount(0);
  });

  // T55
  test('talks to no host but the site itself', async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const hosts = new Set<string>();
    page.on('request', (request) => hosts.add(new URL(request.url()).origin));
    await ready(page);
    await fillValid(page);
    await page.getByRole('button', { name: 'Apply as a design partner' }).click();
    await expect(page.getByRole('alert')).not.toBeEmpty();
    expect([...hosts].filter((h) => h !== origin && !h.startsWith('data:'))).toEqual([]);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    // T54
    test('lets the browser block empty required fields, then posts natively', async ({ page }) => {
      await page.goto('/design-partners');
      const form = page.locator('form[data-form="apply"]');
      await expect(form).toHaveAttribute('method', 'post');
      await expect(form).toHaveAttribute('action', '/api/apply');
      expect(await form.evaluate((el: HTMLFormElement) => el.checkValidity())).toBe(false);

      await fillValid(page);
      const [response] = await Promise.all([
        page.waitForResponse((r) => r.url().endsWith('/api/apply')),
        page.getByRole('button', { name: 'Apply as a design partner' }).click(),
      ]);
      expect(response.request().method()).toBe('POST');
      expect(response.status()).toBe(303);
      // No webhook is configured in tests, so the endpoint reports it on the error page.
      await expect(page).toHaveURL(/\/form-error\/\?status=503$/);
      await expect(page.getByTestId('fallback-email')).toHaveText('hello@edgesync.example');
    });
  });
});

// T72 (design partners): no sideways scrolling at the audited widths.
for (const width of [320, 390, 810, 1199, 1200, 1440]) {
  test(`design partners does not scroll sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/design-partners');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });
}
