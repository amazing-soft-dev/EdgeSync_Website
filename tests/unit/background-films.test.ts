import { readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** GitHub rejects a file over 100 MB. */
const LIMIT = 100 * 1024 * 1024;

describe('background films', () => {
  it('keeps each mp4 under 100 MB', () => {
    const files = readdirSync('public/videos').filter((name) => name.endsWith('.mp4'));
    expect(files).toEqual(
      expect.arrayContaining([
        'hero-light.mp4',
        'hero-dark.mp4',
        'console.mp4',
        'defense.mp4',
        'industrial.mp4',
        'maritime.mp4',
      ]),
    );
    for (const name of files) {
      expect(statSync(`public/videos/${name}`).size, name).toBeLessThan(LIMIT);
    }
  });
});
