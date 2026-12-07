# Northridge theme audit

**Summary.** Northridge (https://northridge.framer.media/) is a Framer template for consulting firms. It is a monochrome, warm-neutral, editorial design: square corners, no shadows, a serif display face over a geometric sans, and long alternating dark and light full-width sections. Most of the motion is quiet: a 3-slide hero with progress bars, a scroll-linked word-by-word text reveal, a header that hides on scroll, a mega-menu, and an inverting button with a sliding arrow. Smooth scroll comes from Lenis. There are no custom cursors, canvas or WebGL effects, and no page-transition animation (route changes are plain swaps).

## Assumptions

- Root URL: `https://northridge.framer.media/`. No attachments were given.
- **We do not clone this site as-is.** It is a paid template ("Get This Template"), and its photos, copy and logos belong to its authors. Instead, this audit is the design spec for the EdgeSync site: the layout, type, spacing and motion patterns, filled with the EdgeSync copy from `02-website-and-landing-page.md`. So the "clone" (Step 10 of the audit skill) becomes the EdgeSync build, delivered through issues and branches.
- Stack, as set by the project owner: **Astro 7 + React 19 + Tailwind CSS 4, hosted on Cloudflare**, with Starlight for `/docs`. This replaces the audit skill's Next.js default. The tokens below become Tailwind `@theme` variables. Motion is rebuilt with CSS transitions plus small React islands (hero slider, word reveal, header scroll behavior, mobile menu). Islands are server-rendered, so pages still work with JavaScript off.
- Breakpoints come from the site's CSS: phone up to 809.98px, tablet 810–1199.98px, desktop from 1200px.
- Labels: **C** means Confirmed (seen in the live browser), **I** means Inferred.

## Sitemap

```text
/                                   C  home (7 sections)
├── /services                       C  overview
│   ├── /services/m-a-advisory      C  service template
│   ├── /services/performance          (same template)
│   └── /services/growth               (same template)
├── /about                          C  hero, stats, team grid, careers, blog
├── /case-studies                   C  hero, logo marquee, case list
│   └── /case-studies/{4 slugs}        (not visited)
├── /blog                           C  featured post + grid (7 posts)
│   └── /blog/{slug}                C  article template (1 visited)
├── /contact                        C  contact cards, no form
├── /legal/privacy, /legal/terms       (not visited)
└── 404                             C  custom page, HTTP 404
```

Found 24 URLs, visited 10, skipped 14 (more CMS detail pages that use the same templates, plus external links). Details are in `sitemap.json`.

## Design system (`tokens.json`)

| Group | Values |
|---|---|
| Surfaces | dark `#0d0d0d` / `#0f0f0f`, light `#fafaf9`, grey band `#e4e4e3` |
| Text | on light `#0f0f0f` headings and `#33312c` body; on dark `#fafaf9`; muted `#8f8b85` / `#817d78` |
| Display | Hedvig Letters Serif 400: h1 48, h2 62, stats 106 (phone: 40 / 40 / 68) |
| Body | TASA Orbiter 400/500: body 17/1.4, UI 14/500, card title 22/500 |
| Eyebrow | Quattrocento Sans 700, 13px, uppercase, 0.1em tracking |
| Layout | 40px gutters (16px on phone), sections 98px top / 124px bottom, nav 80px |
| Shape | 0 radius, no shadows, 1px hairlines (`#ffffff33` on dark, `#e9e9e8` on light) |

## Component catalog

| Component | Where | How it shows | Notes |
|---|---|---|---|
| Header | fixed, top, 80px | transparent over the hero, hides on scroll down, comes back solid `#0d0d0d` on scroll up (C) | logo left, centered links, button right. A light variant (dark text) is used on light-hero pages (C) |
| Mega-menu | under "What We Do" | on hover (C) | full-width dark panel: serif links on the left with hairlines, a featured image card on the right |
| Mobile menu | under 810px | hamburger (2 lines) turns into an X; full-screen dark panel; 5 large sans links (C) | |
| Button | everywhere | always | 48px tall, square, 14/500 text, ↗ arrow. Dark button inverts to light on hover, light button inverts to dark (C) |
| Hero slider | home | autoplay | 3 slides, each with a full-bleed photo and copy at the bottom left. Tab strip of 3 titles with a 2px progress bar (C) |
| Eyebrow + title block | every section | scroll reveal | eyebrow above a 1px hairline, h2 below, optional button on the right |
| Statement | home About | scroll-linked | serif text about 40px whose words light up line by line |
| Stat trio | home, about | always | 3 columns divided by vertical hairlines; quote mark, big serif number, eyebrow label |
| Service card | Expertise | hover | 4:3 image, h5 title, ↗/→ arrow, caption |
| Accordion list | Approach | click | h6 rows split by hairlines; the open row shows a paragraph. One open at a time (I) |
| Feature card | Approach | always | dark image card with a logo at the top left, metric at the bottom left, label at the bottom right |
| Testimonial | home | always | full-bleed dark media; logo, h4 quote, name, role; 2 metric rows |
| Post card | Insights | hover | eyebrow category, image, date, h5 title, excerpt |
| Footer CTA | every page | always | dark band: h4 on the left, button on the right |
| Footer | every page | always | 3 columns (Menu / Connect / Legal) with eyebrows and vertical hairlines; wordmark at the bottom |
| Service hero | service pages | always | dark band: eyebrow + h1 on the left, one-line description on the right; full-width image below |
| Article | blog post | always | centered meta line, centered serif h1, excerpt, full-width image, 640px body |
| 404 | missing URL | always | centered serif "404", one line, button |

## Responsive behavior

| Element | Desktop ≥1200 | Tablet 810–1199 | Phone <810 |
|---|---|---|---|
| Header | full links + button | full links (I) | wordmark + hamburger |
| Hero title | 48px | 48px (I) | 40px |
| h2 | 62px | about 52px (I) | 40px |
| Stats | 106px, 3 columns | 3 columns (I) | 68px, stacked |
| Cards | 3 columns | 2 columns (I) | 1 column |
| Gutter | 40px | 24–40px (I) | 16px |
| Hero tabs | titles + bars | titles + bars | bars only |

## Motion catalog

| Effect | Trigger | Values | Technique |
|---|---|---|---|
| Hero autoplay | load, loops | 5.0 s per slide; the progress bar fills linearly (about 85px/s over 427px); then the next slide (C) | Framer slideshow |
| Header hide/show | scroll direction | hides on scroll down once past the hero; shows on scroll up with solid bg; transparent at the top (C) | JS + transform |
| Header theme | "Nav Change Trigger" at y=180 | transparent to `#0d0d0d` (C) | scroll trigger |
| Word reveal | scroll-linked | each word goes 0.3 → 1 opacity (with blur 0) as its line passes about 50% of the viewport; plays in reverse when scrolling back up (C) | Framer scroll effect |
| Section reveal | in view | fade/slide-up on blocks (I, not sampled) | IntersectionObserver |
| Button hover | hover | bg and text invert; the arrow slides out up-right while a copy enters from bottom-left (4.5px offset) (C); about 200–300ms ease (I) | CSS transition |
| Mega-menu | hover | panel drops in under the nav (C); fade (I) | |
| Mobile menu | tap | hamburger morphs to X; panel covers the screen (C) | |
| Smooth scroll | wheel | Lenis inertia (C) | Lenis |

Reduced motion: EdgeSync must turn off autoplay, word reveal and smooth scroll under `prefers-reduced-motion: reduce`.

## Hidden states captured

Mega-menu open (desktop), mobile menu open (390px), button hover, header after scrolling, 404 page.

## Coverage and gaps

- Not visited: case-study details, 2 of 3 service pages, 6 of 7 posts, legal pages. They share the templates that were audited.
- Tablet layout values are inferred from the breakpoints, not measured.
- Section reveal timing was not sampled frame by frame.
- No forms exist on the template. EdgeSync's forms (C2/C7) are designed in the same style: square fields with underlines and the same button.

## Mapping to EdgeSync (what the build reuses)

| Northridge pattern | EdgeSync use (02 doc) |
|---|---|
| Hero slider + tabs | B1 hero. The 3 tabs become the partition loop: "Keep writing offline" → "Link returns, changes sync" → "Conflicts resolved or queued". Each slide is an SVG diagram state, not a photo (Part E: no stock imagery) |
| Statement with word reveal | B2 problem headline + intro |
| Accordion list + feature card | B3 six steps (list) + code snippet card |
| Service cards (3) | B6 use cases (Defense, Industrial, Maritime) |
| Stat trio | Not used for metrics (no invented numbers). Reused as a 3-up "what you get / what we ask / length" block in B8 |
| Testimonial band | Not used (no customers yet). The full-bleed dark band holds B5 "Sync you can explain to an accreditor" |
| Insights grid | Blog (C5) |
| Service hero + body | /how-it-works, /defense, /industrial |
| Team grid | /about founders, only once verifiable facts exist |
| Contact cards | /contact + forms |
| Logo marquee | **Dropped.** No logos without written permission (A1) |

## Files

- `tokens.json`: design tokens
- `sitemap.json`: crawl results
- `audit.json`: home page component tree with desktop boxes (feeds the inspector)
- `inspector.html`: Figma-style viewer (layers, wireframe canvas, inspect panel, tokens, motion, sitemap)
