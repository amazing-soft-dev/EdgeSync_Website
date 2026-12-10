import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { CUI_NOTICE } from '../../src/lib/form';

const NEW_PAGES = [
  '/legal/privacy',
  '/legal/terms',
  '/legal/accessibility',
  '/security',
  '/contact',
  '/blog/',
];

const BLOG_TITLES = [
  "Why we're building EdgeSync",
  'Exactly-once is a lie',
  'Conflict policies',
  'How we test sync',
  'Gambit',
];

test.describe('pages that used to 404', () => {
  test('each new route returns 200', async ({ request }) => {
    for (const path of NEW_PAGES) {
      expect((await request.get(path)).status(), path).toBe(200);
    }
  });

  test('footer links to those pages resolve', async ({ page, request }) => {
    await page.goto('/');
    const hrefs = [
      '/legal/privacy',
      '/legal/terms',
      '/legal/accessibility',
      '/contact',
      '/security',
      '/blog/',
    ];
    for (const href of hrefs) {
      await expect(page.locator('footer').locator(`a[href="${href}"]`).first()).toBeVisible();
      expect((await request.get(href)).status()).toBe(200);
    }
  });

  test('each legal page states its subject', async ({ page }) => {
    await page.goto('/legal/privacy');
    await expect(page.locator('main')).toContainText('privacy@edgesync.example');
    await expect(page.locator('main')).toContainText('Controlled Unclassified Information');
    await expect(page.locator('main')).not.toContainText('Draft pending counsel review');

    await page.goto('/legal/terms');
    await expect(page.locator('main')).toContainText('design-partner');
    await expect(page.locator('main')).toContainText('Apache-2.0');

    await page.goto('/legal/accessibility');
    await expect(page.locator('main')).toContainText('WCAG 2.2 AA');
    await expect(page.locator('main')).toContainText('privacy@edgesync.example');
  });

  test('privacy paragraphs share a measure and a left edge with the closing sentence', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/legal/privacy');
    const box = await page.evaluate(() => {
      const article = document
        .querySelector('main article .prose-measure')!
        .getBoundingClientRect();
      const copy = document.querySelector('footer section .prose-measure')!.getBoundingClientRect();
      const heading = document.querySelector('#footer-cta-heading')!.getBoundingClientRect();
      const row = document.querySelector('footer section .container-page')!.getBoundingClientRect();
      return {
        article: article.width,
        copy: copy.width,
        articleLeft: article.left,
        headingLeft: heading.left,
        row: row.width,
      };
    });
    expect(Math.abs(box.article - box.copy)).toBeLessThan(1);
    expect(Math.abs(box.articleLeft - box.headingLeft)).toBeLessThan(1);
    expect(box.article).toBeLessThan(box.row - 1);
  });

  test('security states the disclosure policy and security.txt expires after 2026-12-07', async ({
    page,
    request,
  }) => {
    await page.goto('/security');
    await expect(page.getByRole('heading', { name: 'Vulnerability disclosure' })).toBeVisible();
    await expect(page.locator('main')).toContainText('security@edgesync.example');
    await expect(page.locator('main')).toContainText(
      'We will not pursue legal action against researchers who report vulnerabilities in good faith and follow this policy.',
    );
    const body = await (await request.get('/.well-known/security.txt')).text();
    expect(body).toContain('Contact: mailto:security@edgesync.example');
    const expires = body.match(/^Expires:\s*(.+)$/m)?.[1];
    expect(expires).toBeTruthy();
    expect(Date.parse(expires!)).toBeGreaterThan(Date.parse('2026-12-07T23:59:59Z'));
  });

  test('blog lists the four posts and hides the prototype post', async ({ page, request }) => {
    await page.goto('/blog/');
    await expect(page.locator('main h2')).toHaveText(BLOG_TITLES);
    await expect(page.getByRole('link', { name: 'Gambit' })).toHaveAttribute(
      'href',
      'https://www.diu.mil/work-with-us/submit-solution/PROJ00667',
    );
    await expect(page.locator('main')).not.toContainText('Prototype v0.1');
    expect((await request.get('/blog/prototype-v0-1')).status()).toBe(404);
  });
});

test.describe('contact without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows the notice, the privacy link, and the address as text', async ({ page }) => {
    await page.goto('/contact');
    await expect(page.locator('main')).toContainText(CUI_NOTICE);
    await expect(page.locator('main')).toContainText('hello@edgesync.example');
    await expect(page.getByRole('link', { name: 'privacy policy' })).toHaveAttribute(
      'href',
      '/legal/privacy',
    );
  });

  test('keeps an empty email on the page and posts a complete form', async ({ page }) => {
    await page.goto('/contact');
    const form = page.locator('form[data-form="contact"]');
    expect(await form.evaluate((el: HTMLFormElement) => el.checkValidity())).toBe(false);
    await page.getByLabel('Name', { exact: true }).fill('Ana Ruiz');
    await page.getByLabel('Message').fill('Hello');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(page).toHaveURL(/\/contact\/?$/);

    await page.getByLabel('Email').fill('ana@example.com');
    await page.route('**/api/contact', (route) =>
      route.fulfill({
        status: 303,
        headers: { location: '/thanks/' },
      }),
    );
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(page).toHaveURL(/\/thanks\/?$/);
  });
});

function htmlFiles(dir: string, found: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) htmlFiles(path, found);
    else if (name.endsWith('.html')) found.push(path);
  }
  return found;
}

test('built pages do not contain confidential product terms', () => {
  const banned = ['Bayou', 'PowerSync', 'NATS', 'JetStream', 'HLC', 'SPIFFE'];
  const roots = [
    'dist/client/legal',
    'dist/client/security',
    'dist/client/contact',
    'dist/client/blog',
    'dist/client/about',
    'dist/client/roles',
    'dist/client/solutions',
    'dist/client/docs',
  ];
  const hits: string[] = [];
  for (const root of roots) {
    for (const file of htmlFiles(root)) {
      const html = readFileSync(file, 'utf8');
      for (const word of banned) {
        if (html.includes(word)) hits.push(`${file}: ${word}`);
      }
    }
  }
  expect(hits).toEqual([]);
});
