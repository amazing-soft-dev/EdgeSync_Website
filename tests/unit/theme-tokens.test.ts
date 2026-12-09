import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');

function saturation(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  return max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
}

describe('theme tokens (test list R11)', () => {
  it('keeps every color token neutral', () => {
    const colors = [...css.matchAll(/--color-[\w-]+:\s*(#[0-9a-f]{6})/gi)].map((m) => m[1]);
    expect(colors.length).toBeGreaterThan(5);
    for (const hex of colors) expect(saturation(hex), hex).toBeLessThan(0.12);
  });

  it('uses the audited breakpoints: 810px and 1200px', () => {
    expect(css).toContain('--breakpoint-md: 50.625rem;');
    expect(css).toContain('--breakpoint-lg: 75rem;');
  });

  it('loads every font from the self-hosted @fontsource packages', () => {
    for (const pkg of ['inter', 'fragment-mono']) {
      expect(css).toContain(`@import '@fontsource/${pkg}/`);
    }
    expect(css).not.toContain('@fontsource/hedvig-letters-serif');
    expect(css).not.toContain('@fontsource/tasa-orbiter');
    expect(css).not.toContain('@fontsource/quattrocento-sans');
    expect(css).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
  });
});
