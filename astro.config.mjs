// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

// The production origin is set per environment (Cloudflare Workers Builds build variable SITE_URL).
// Canonical URLs, the sitemap and OG tags are built from it.
const site = process.env.SITE_URL ?? 'http://localhost:4321';

export default defineConfig({
  site,
  output: 'static',
  redirects: {
    '/design-partners': '/roles',
    '/defense': '/solutions/defense',
    '/industrial': '/solutions/industrial',
  },
  // No KV sessions and no Cloudflare Images binding: images are optimized at build time.
  session: false,
  adapter: cloudflare({ imageService: 'compile' }),
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
