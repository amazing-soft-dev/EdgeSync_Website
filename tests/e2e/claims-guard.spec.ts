import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { expect, test } from '@playwright/test';
import { parse } from 'yaml';

/** Every built HTML page (Playwright runs after `astro build`). */
function htmlFiles(dir = 'dist/client'): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

const text = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');

/** Phrases that would claim something EdgeSync can't back up (test list R6). */
const BANNED = [
  /trusted by/i,
  /\bcertified\b/i,
  /fedramp authorized/i,
  /ato granted/i,
  /il5 certified/i,
  /fips[- ]validated/i,
  /iron bank listed/i,
  /exactly-once delivery guaranteed/i,
];

/** Sentences that use a banned word only to deny it (the B10 FAQ). */
const ALLOWED = ['Is EdgeSync certified (ATO, IL5, FedRAMP, CMMC)?'];

test.describe('claims guard (test list R6)', () => {
  const files = htmlFiles();

  test('finds the built pages', () => {
    expect(files.length).toBeGreaterThan(0);
    expect(files.some((f) => f.endsWith('index.html'))).toBe(true);
  });

  // T27
  test('no page makes a banned claim outside the allowed FAQ denials', () => {
    const hits: string[] = [];
    for (const file of files) {
      let body = text(readFileSync(file, 'utf8'));
      for (const allowed of ALLOWED) body = body.split(allowed).join(' ');
      for (const pattern of BANNED) {
        const match = body.match(pattern);
        if (match) hits.push(`${file}: "${match[0]}"`);
      }
    }
    expect(hits).toEqual([]);
  });

  // Every capability a page shows has a register row that lists that page (spec G1).
  test('backs every data-claim on a page with a register row for that page', () => {
    const rows = parse(readFileSync('src/content/claims.yml', 'utf8')) as {
      id: string;
      pages: string[];
    }[];
    const byId = new Map(rows.map((row) => [row.id, row]));
    const problems: string[] = [];
    for (const file of files) {
      // dist/client/how-it-works/index.html → /how-it-works
      const path = relative('dist/client', file).split(sep).join('/');
      const route = '/' + path.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
      for (const [, id] of readFileSync(file, 'utf8').matchAll(/data-claim="([^"]+)"/g)) {
        const row = byId.get(id);
        if (!row) problems.push(`${route}: ${id} has no register row`);
        else if (!row.pages.includes(route))
          problems.push(`${route}: ${id} doesn't list this page`);
      }
    }
    expect(problems).toEqual([]);
  });

  // T32
  test('no page shows a third-party logo image', () => {
    const hits: string[] = [];
    for (const file of files) {
      for (const img of readFileSync(file, 'utf8').match(/<img\b[^>]*>/gi) ?? []) {
        if (/logo/i.test(img)) hits.push(`${file}: ${img}`);
      }
    }
    expect(hits).toEqual([]);
  });
});

// T20: no founders yet, so no section and no template placeholder in the HTML.
test('leaves the founders section and its placeholder out of the home page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#founders')).toHaveCount(0);
  const html = readFileSync('dist/client/index.html', 'utf8');
  expect(html).not.toContain('[true, specific experience]');
  expect(html).not.toMatch(/\[Name, role/);
});
