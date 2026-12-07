import { describe, expect, it } from 'vitest';
import { founders } from '../../src/config/founders';
import { visibleFounders, type Founder } from '../../src/lib/founders';

const person: Founder = {
  name: 'Ada Example',
  role: 'Co-founder, engineering',
  bio: 'Built offline sync for field maintenance apps.',
  link: 'https://www.linkedin.com/in/example',
};

describe('founders (test list R4, spec B9)', () => {
  // T20 (data side): nothing verifiable yet, so the section is left out.
  it('ships with no founders, so the section stays out', () => {
    expect(visibleFounders(founders)).toEqual([]);
  });

  // T21 (data side): one complete entry is shown.
  it('shows a founder with a name, role, bio and profile link', () => {
    expect(visibleFounders([person])).toEqual([person]);
  });

  it('drops entries that still contain template brackets', () => {
    expect(
      visibleFounders([{ ...person, bio: "Engineers who've [true, specific experience]." }]),
    ).toEqual([]);
  });

  it('drops entries with a missing field', () => {
    for (const key of ['name', 'role', 'bio', 'link'] as const) {
      expect(visibleFounders([{ ...person, [key]: '  ' }])).toEqual([]);
    }
  });

  it('drops a non-https or malformed profile link', () => {
    expect(visibleFounders([{ ...person, link: 'http://example.com' }])).toEqual([]);
    expect(visibleFounders([{ ...person, link: 'not a url' }])).toEqual([]);
  });

  it('drops a bio longer than a couple of lines', () => {
    expect(visibleFounders([{ ...person, bio: 'x'.repeat(281) }])).toEqual([]);
  });
});
