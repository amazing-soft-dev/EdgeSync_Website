import { chromium } from '@playwright/test';
const [, , path, out, w = '1440', h = '900'] = process.argv;
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: +w, height: +h },
  reducedMotion: 'reduce',
});
await page.goto('http://localhost:4321' + path);
await page.waitForTimeout(500);
const secs = await page.evaluate(() =>
  [...document.querySelectorAll('main > section')].map(
    (s) =>
      `${s.id || s.getAttribute('aria-labelledby')}:${Math.round(s.getBoundingClientRect().height)}`,
  ),
);
console.log(secs.join('  '));
await page.screenshot({ path: out, fullPage: true });
await browser.close();
