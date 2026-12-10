import { expect, test, type Page } from '@playwright/test';

/** Alive presence T1. Films stay on this origin. */

const filmRoutes = [
  '/solutions/defense',
  '/solutions/industrial',
  '/solutions/maritime',
  '/how-it-works',
];

test.describe('hero film (T1)', () => {
  for (const path of filmRoutes) {
    test(`${path} plays a same-origin film`, async ({ page }) => {
      const hosts = new Set<string>();
      page.on('request', (request) => {
        hosts.add(new URL(request.url()).host);
      });
      await page.goto(path);
      const source = page.locator('main > section video source');
      await expect(source).toHaveCount(1);
      const src = await source.getAttribute('src');
      expect(src?.startsWith('/videos/')).toBe(true);
      const pageHost = new URL(page.url()).host;
      expect([...hosts].every((host) => host === pageHost)).toBe(true);
    });
  }
});

async function filmStaysPoster(page: Page) {
  await page.goto('/solutions/defense');
  const video = page.locator('main > section video');
  if ((await video.count()) > 0) {
    await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.paused)).toBe(true);
  }
  await expect(page.locator('main > section img.bg-photo')).toBeVisible();
}

test('film heroes fill the screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of [
    '/solutions/defense',
    '/solutions/industrial',
    '/solutions/maritime',
    '/how-it-works',
  ]) {
    await page.goto(path);
    const height = await page
      .locator('main > section')
      .first()
      .evaluate((el) => el.getBoundingClientRect().height);
    expect(height, path).toBeGreaterThanOrEqual(899);
  }
});

test.describe('hero film fallback', () => {
  test('T3: the poster stays when motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await filmStaysPoster(page);
  });

  test('T4: the poster stays when save-data is on', async ({ page }) => {
    await page.addInitScript(() => {
      const connection = { saveData: true };
      const define = (target: object) =>
        Object.defineProperty(target, 'connection', {
          configurable: true,
          get: () => connection,
        });
      try {
        define(navigator);
      } catch {
        define(Navigator.prototype);
      }
    });
    await filmStaysPoster(page);
  });

  test('T5: how-it-works drops the circuit still', async ({ page }) => {
    await page.goto('/how-it-works');
    const src = await page.locator('main > section img.bg-photo').getAttribute('src');
    expect(src ?? '').not.toContain('docs-1920');
    expect(src ?? '').not.toContain('docs-960');
  });
});

function luminance([r, g, b]: number[]) {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

test.describe('film hero contrast (T9)', () => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    for (const path of filmRoutes) {
      test(`${path} @ ${viewport.width} keeps 4.5:1 for the lede on the glass surface`, async ({
        page,
      }) => {
        await page.setViewportSize(viewport);
        await page.goto(path);
        const lede = page.locator('main > section h1 + div, main > section h1 + p').first();
        const [fg, bg] = await lede.evaluate((el) => {
          const parse = (value: string) => value.match(/\d+/g)!.slice(0, 3).map(Number);
          const style = getComputedStyle(el);
          const frost = el.closest('section')?.querySelector('.glass-blur');
          let node: HTMLElement | null = el as HTMLElement;
          let background = frost ? getComputedStyle(frost).backgroundColor : 'rgba(0, 0, 0, 0)';
          if (!frost) {
            while (node) {
              const color = getComputedStyle(node).backgroundColor;
              if (color && color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent') {
                background = color;
                break;
              }
              node = node.parentElement;
            }
          }
          return [parse(style.color), parse(background)];
        });
        const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
        expect((hi + 0.05) / (lo + 0.05)).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});
