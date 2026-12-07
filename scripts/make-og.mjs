// Renders the Open Graph images (1200x630 PNG) from inline SVG with sharp.
// Usage: node scripts/make-og.mjs   (writes public/og/*.png)
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const images = {
  default: {
    eyebrow: 'OFFLINE-FIRST SYNC ENGINE · AIR-GAP READY',
    title: ['Keep data moving when', "networks don't."],
  },
};

mkdirSync('public/og', { recursive: true });
for (const [name, { eyebrow, title }] of Object.entries(images)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0d0d0d"/>
  <text x="80" y="110" fill="#fafaf9" font-family="Helvetica, Arial, sans-serif" font-size="26" letter-spacing="6">EDGESYNC</text>
  <text x="80" y="300" fill="#a09c97" font-family="Helvetica, Arial, sans-serif" font-size="20" font-weight="700" letter-spacing="2">${eyebrow}</text>
  ${title.map((line, i) => `<text x="80" y="${380 + i * 76}" fill="#fafaf9" font-family="Georgia, serif" font-size="64">${line.replace(/'/g, '&#8217;')}</text>`).join('\n  ')}
  <line x1="80" y1="540" x2="1120" y2="540" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
  <rect x="80" y="538" width="320" height="4" fill="#e8a33d"/>
</svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(`public/og/${name}.png`);
  console.log(`public/og/${name}.png`);
}
