import type { NavItem, NavLink, SiteConfig } from '../config/site';

export interface HeaderLink extends NavItem {
  /** Icon-only links render an aria-hidden icon and carry the label as their accessible name. */
  iconOnly?: boolean;
  external?: boolean;
  children?: NavLink[];
}

/** Header links: How it works · Solutions · Docs · Blog · GitHub icon. */
export function headerLinks(config: SiteConfig): HeaderLink[] {
  const links: HeaderLink[] = config.nav.map((item) => ({ ...item }));
  if (config.github.enabled) {
    links.push({ label: 'GitHub', href: config.github.url, iconOnly: true, external: true });
  }
  return links;
}

/** Footer groups; the GitHub link is dropped while the org is private. */
export function footerGroups(config: SiteConfig) {
  return config.footer.map((group) => ({
    heading: group.heading,
    links: group.links.filter((l) => config.github.enabled || l.label !== 'GitHub'),
  }));
}

/** Identifier lines for the footer. Only registered identifiers appear (spec A3). */
export function footerIdentifiers(config: SiteConfig): string[] {
  const { uei, cage, naics } = config.identifiers;
  const lines: string[] = [];
  if (uei) lines.push(`UEI ${uei}`);
  if (cage) lines.push(`CAGE ${cage}`);
  if (naics) lines.push(`NAICS ${naics}`);
  return lines;
}

/** The optional top banner, or null when it is switched off. */
export function bannerFor(config: SiteConfig): { text: string; href: string } | null {
  if (!config.banner.enabled || !config.banner.text || !config.banner.href) return null;
  return { text: config.banner.text, href: config.banner.href };
}

export function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}
