export interface DocsLink {
  label: string;
  href: string;
  planned?: boolean;
  children?: DocsLink[];
}

/** Docs sidebar. Unshipped guides stay marked planned. */
export const docsNav: DocsLink[] = [
  { label: 'Overview', href: '/docs/' },
  { label: 'Quickstart', href: '/docs/quickstart', planned: true },
  {
    label: 'Concepts',
    href: '/docs/concepts/ddil',
    children: [
      { label: 'DDIL', href: '/docs/concepts/ddil', planned: true },
      { label: 'Durable outbox', href: '/docs/concepts/durable-outbox', planned: true },
      { label: 'Conflict policies', href: '/docs/concepts/conflict-policies', planned: true },
      { label: 'Audit', href: '/docs/concepts/audit', planned: true },
    ],
  },
  { label: 'Deployment topologies', href: '/docs/deployment', planned: true },
  { label: 'Security model', href: '/docs/security-model', planned: true },
  { label: 'Status and roadmap', href: '/docs/status' },
  { label: 'Federal reference library', href: '/docs/federal' },
];

export function docsPaths(): string[] {
  const paths: string[] = [];
  for (const item of docsNav) {
    if (!item.children) paths.push(item.href);
    else for (const child of item.children) paths.push(child.href);
  }
  return paths;
}
