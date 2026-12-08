import { chromium } from '@playwright/test';
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  reducedMotion: 'reduce',
});
await page.goto('http://localhost:4321/');
const row = page.locator('#capabilities [data-claim]').nth(2);
await row.scrollIntoViewIfNeeded();
await row.hover();
await page.waitForTimeout(400);
await page.screenshot({
  path: '.design-review/runs/2026-12-07/hover-row.png',
  clip: await page
    .locator('#capabilities ul')
    .boundingBox()
    .then((b) => ({ x: 0, y: b.y - 20 - 0, width: 1440, height: 420 })),
});
const card = page.locator('#use-cases li').first();
await card.scrollIntoViewIfNeeded();
await card.hover();
await page.waitForTimeout(800);
const b = await page.locator('#use-cases ul').boundingBox();
await page.screenshot({
  path: '.design-review/runs/2026-12-07/hover-card.png',
  clip: { x: 0, y: b.y - 30, width: 1440, height: b.height + 60 },
});
await page.hover('header nav a[href="/defense"]');
await page.waitForTimeout(500);
await page.screenshot({
  path: '.design-review/runs/2026-12-07/hover-nav.png',
  clip: { x: 300, y: 0, width: 840, height: 80 },
});
await browser.close();
