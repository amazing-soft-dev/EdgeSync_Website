import { describe, expect, it } from 'vitest';
import { site } from '../../src/config/site';

describe('site config', () => {
  it('uses the tagline from the website spec (02, A3)', () => {
    expect(site.tagline).toBe(
      "EdgeSync: offline-first sync for applications that can't count on the network.",
    );
  });
});
