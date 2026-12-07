import { describe, expect, it } from 'vitest';
import { HIDE_AFTER, nextHeaderState } from '../../src/components/HeaderScroll';

const shown = { hidden: false, solid: false };

describe('header scroll rule (test list R13)', () => {
  it('is transparent at the top of a page with a dark hero', () => {
    expect(nextHeaderState(0, 50, true, { hidden: false, solid: true })).toEqual(shown);
  });

  it('is solid at the top of a page without a hero', () => {
    expect(nextHeaderState(0, 50, false, shown)).toEqual({ hidden: false, solid: true });
  });

  // T83
  it('hides when scrolling down past the threshold', () => {
    expect(nextHeaderState(HIDE_AFTER + 1, HIDE_AFTER, true, shown)).toEqual({
      hidden: true,
      solid: true,
    });
  });

  it('stays visible when scrolling down before the threshold', () => {
    expect(nextHeaderState(HIDE_AFTER, 20, true, shown)).toEqual(shown);
  });

  // T84
  it('comes back solid when scrolling up', () => {
    expect(nextHeaderState(400, 450, true, { hidden: true, solid: true })).toEqual({
      hidden: false,
      solid: true,
    });
  });
});
