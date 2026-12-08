import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { docsPaths } from '../config/docs';
import { openings } from '../config/roles';

const staticPaths = [
  '/',
  '/how-it-works',
  '/about',
  '/roles',
  ...openings.map((role) => `/roles/${role.id}`),
  '/solutions/defense',
  '/solutions/industrial',
  '/solutions/maritime',
  '/contact',
  '/security',
  '/legal/privacy',
  '/legal/terms',
  '/legal/accessibility',
  '/blog/',
  ...docsPaths(),
];

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.origin ?? 'https://edgesync.example';
  const posts = await getCollection('blog');
  const paths = [...staticPaths, ...posts.map((post) => `/blog/${post.id}`)];
  const urls = [...new Set(paths)].sort();
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
