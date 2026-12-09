/**
 * Site-wide content and switches. Copy comes from the website spec
 * (02-website-and-landing-page.md, part A3). Change switches here, not in components.
 */

export interface NavLink {
  label: string;
  href: string;
}

export interface NavItem {
  label: string;
  href?: string;
  children?: NavLink[];
}

export interface SiteConfig {
  name: string;
  tagline: string;
  description: string;
  nav: NavItem[];
  cta: NavLink;
  /** The closing call to action (spec B11), on the home page and in the footer band. */
  closing: { heading: string; body: string; label: string; href: string };
  github: { enabled: boolean; url: string };
  footer: { heading: string; links: NavLink[] }[];
  identifiers: { uei?: string; cage?: string; naics?: string; capabilityStatementUrl?: string };
  banner: { enabled: boolean; text: string; href: string };
  contact: { general: string; security: string; privacy: string };
  bookingUrl: string | null;
  /** Where the company is based (spec C6, about page). Hidden while null. */
  location: string | null;
}

export const site: SiteConfig = {
  name: 'EdgeSync',
  tagline: "EdgeSync: offline-first sync for applications that can't count on the network.",
  description:
    'EdgeSync is an embeddable, offline-first sync engine for apps on disconnected networks. Local SQLite, durable outbox, declared conflict policies, air-gap ready.',
  nav: [
    { label: 'How it works', href: '/how-it-works' },
    {
      label: 'Solutions',
      children: [
        { label: 'Defense', href: '/solutions/defense' },
        { label: 'Industrial', href: '/solutions/industrial' },
        { label: 'Maritime', href: '/solutions/maritime' },
      ],
    },
    { label: 'Docs', href: '/docs/' },
    { label: 'Blog', href: '/blog/' },
  ],
  cta: { label: 'See open roles', href: '/roles' },
  closing: {
    heading: 'Have a disconnected-operations problem?',
    body: "Tell us about it. We'll reply within two business days.",
    label: 'Contact us',
    href: '/contact',
  },
  // Hidden until the GitHub org is public (test list Q3).
  github: { enabled: false, url: 'https://github.com/edgesync' },
  footer: [
    {
      heading: 'Product',
      links: [
        { label: 'How it works', href: '/how-it-works' },
        { label: 'Docs', href: '/docs/' },
        { label: 'GitHub', href: 'https://github.com/edgesync' },
        { label: 'Open roles', href: '/roles' },
      ],
    },
    {
      heading: 'Solutions',
      links: [
        { label: 'Defense', href: '/solutions/defense' },
        { label: 'Industrial', href: '/solutions/industrial' },
        { label: 'Maritime', href: '/solutions/maritime' },
      ],
    },
    {
      heading: 'Company',
      links: [
        { label: 'About', href: '/about' },
        { label: 'Blog', href: '/blog/' },
        { label: 'Contact', href: '/contact' },
        { label: 'Security', href: '/security' },
      ],
    },
    {
      heading: 'Legal',
      links: [
        { label: 'Privacy', href: '/legal/privacy' },
        { label: 'Terms', href: '/legal/terms' },
        { label: 'Accessibility', href: '/legal/accessibility' },
      ],
    },
  ],
  // Filled in once registered (spec A3). Empty means nothing is shown.
  identifiers: {},
  // Off until the prototype exists (spec A3).
  banner: {
    enabled: false,
    text: 'Prototype v0.1 is out: watch two nodes converge after a 6-hour partition',
    href: '/blog/',
  },
  contact: {
    general: 'hello@edgesync.example',
    security: 'security@edgesync.example',
    privacy: 'privacy@edgesync.example',
  },
  bookingUrl: null,
  // A verifiable U.S. city and state, once confirmed (spec C6). Nothing is shown until then.
  location: null,
};
