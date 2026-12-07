import { describe, expect, it } from 'vitest';
import { DIM, wordOpacity } from '../../src/lib/word-reveal';

const VH = 1000;
const LINE = 48;
const MID = VH / 2;

describe('statement word reveal (test list R13)', () => {
  it('is fully lit once its line reaches the middle of the viewport', () => {
    for (const across of [0, 0.5, 1]) expect(wordOpacity(MID, across, VH, LINE)).toBe(1);
    expect(wordOpacity(-200, 1, VH, LINE)).toBe(1);
  });

  // T86 (rule side): when one line is lit, the next line down is still dim.
  it('keeps the next line dim while the line above is fully lit', () => {
    for (const across of [0, 0.5, 1]) {
      expect(wordOpacity(MID + LINE, across, VH, LINE)).toBe(DIM);
    }
  });

  it('fills each line in from left to right', () => {
    const top = MID + LINE * 0.6;
    const left = wordOpacity(top, 0, VH, LINE);
    const middle = wordOpacity(top, 0.5, VH, LINE);
    const right = wordOpacity(top, 1, VH, LINE);
    expect(left).toBeGreaterThan(middle);
    expect(middle).toBeGreaterThanOrEqual(right);
    expect(left).toBeLessThan(1);
  });

  it('never leaves the DIM–1 range, even for positions outside the block', () => {
    for (const top of [-1e6, 0, 520, 2e6]) {
      for (const across of [-1, 0, 2]) {
        const o = wordOpacity(top, across, VH, LINE);
        expect(o).toBeGreaterThanOrEqual(DIM);
        expect(o).toBeLessThanOrEqual(1);
      }
    }
  });
});
