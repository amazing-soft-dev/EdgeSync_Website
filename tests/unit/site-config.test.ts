import { describe, expect, it } from 'vitest';
import { site, type SiteConfig } from '../../src/config/site';
import { bannerFor, footerGroups, footerIdentifiers, headerLinks } from '../../src/lib/site';

const withConfig = (patch: Partial<SiteConfig>): SiteConfig => ({ ...site, ...patch });

describe('site config (test list R2, R3, R22)', () => {
  it('uses the tagline from the website spec (02, A3)', () => {
    expect(site.tagline).toBe(
      "EdgeSync: offline-first sync for applications that can't count on the network.",
    );
  });

  // T15: disclaimer word for word.
  it('carries the A3 disclaimer word for word', () => {
    expect(site.disclaimer).toBe(
      'EdgeSync is an independent, pre-release product. No government endorsement, contract award, certification, Authority to Operate or production deployment is claimed. Capabilities are subject to development and validation.',
    );
  });

  // T4/T5 (data side): header order and destinations.
  it('lists the header links in spec order, without GitHub while the org is private', () => {
    expect(
      headerLinks(withConfig({ github: { enabled: false, url: 'https://github.com/x' } })),
    ).toEqual([
      { label: 'How it works', href: '/how-it-works' },
      { label: 'Defense', href: '/defense' },
      { label: 'Industrial', href: '/industrial' },
      { label: 'Docs', href: '/docs/' },
      { label: 'Blog', href: '/blog/' },
    ]);
  });

  // T6 (data side): the GitHub link is icon-only with "GitHub" as its accessible name.
  it('adds an icon-only GitHub link last when the org is public', () => {
    const links = headerLinks(
      withConfig({ github: { enabled: true, url: 'https://github.com/x' } }),
    );
    expect(links.at(-1)).toEqual({
      label: 'GitHub',
      href: 'https://github.com/x',
      iconOnly: true,
      external: true,
    });
  });

  // T13/T14 (data side).
  it('groups the footer links as Product, Solutions, Company and Legal', () => {
    const groups = footerGroups(
      withConfig({ github: { enabled: true, url: 'https://github.com/x' } }),
    );
    expect(groups.map((g) => [g.heading, g.links.map((l) => l.label)])).toEqual([
      ['Product', ['How it works', 'Docs', 'GitHub', 'Design partners']],
      ['Solutions', ['Defense', 'Industrial']],
      ['Company', ['About', 'Blog', 'Contact', 'Security']],
      ['Legal', ['Privacy', 'Terms', 'Accessibility']],
    ]);
  });

  it('drops the footer GitHub link while the org is private', () => {
    const product = footerGroups(withConfig({ github: { enabled: false, url: '' } }))[0];
    expect(product.links.map((l) => l.label)).toEqual(['How it works', 'Docs', 'Design partners']);
  });

  // T17
  it('shows no identifier lines when none are registered', () => {
    expect(footerIdentifiers(withConfig({ identifiers: {} }))).toEqual([]);
  });

  // T18
  it('shows only the identifiers that are registered', () => {
    expect(footerIdentifiers(withConfig({ identifiers: { uei: 'ABC123DEF456' } }))).toEqual([
      'UEI ABC123DEF456',
    ]);
  });

  // T116
  it('has no top banner while it is switched off (the default)', () => {
    expect(site.banner.enabled).toBe(false);
    expect(bannerFor(site)).toBeNull();
  });

  // T117
  it('returns the configured banner text and link when switched on', () => {
    const banner = { enabled: true, text: 'Prototype v0.1 is out', href: '/blog/prototype' };
    expect(bannerFor(withConfig({ banner }))).toEqual({
      text: 'Prototype v0.1 is out',
      href: '/blog/prototype',
    });
  });
});
