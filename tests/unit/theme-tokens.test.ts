import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');

function hue(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 0;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

function saturation(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  return max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
}

describe('theme tokens (test list R11)', () => {
  // T71: exactly one accent hue is defined.
  it('defines its accent tokens in a single hue', () => {
    const accents = [...css.matchAll(/--color-accent[\w-]*:\s*(#[0-9a-f]{6})/gi)].map((m) => m[1]);
    expect(accents.length).toBeGreaterThanOrEqual(1);
    const hues = accents.map(hue);
    expect(Math.max(...hues) - Math.min(...hues)).toBeLessThan(8);
  });

  it('keeps every other color token neutral, so the accent is the only hue', () => {
    const others = [...css.matchAll(/--color-(?!accent)[\w-]+:\s*(#[0-9a-f]{6})/gi)].map(
      (m) => m[1],
    );
    expect(others.length).toBeGreaterThan(5);
    for (const hex of others) expect(saturation(hex), hex).toBeLessThan(0.12);
  });

  it('uses the audited breakpoints: 810px and 1200px', () => {
    expect(css).toContain('--breakpoint-md: 50.625rem;');
    expect(css).toContain('--breakpoint-lg: 75rem;');
  });

  it('loads every font from the self-hosted @fontsource packages', () => {
    for (const pkg of [
      'hedvig-letters-serif',
      'tasa-orbiter',
      'quattrocento-sans',
      'fragment-mono',
    ]) {
      expect(css).toContain(`@import '@fontsource/${pkg}/`);
    }
    expect(css).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
  });
});
