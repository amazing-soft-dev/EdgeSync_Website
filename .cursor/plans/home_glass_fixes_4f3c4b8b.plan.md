---
name: Home glass fixes
overview: Fix the blank lockup, move the required pause control out of the hero copy, and match the footer gap and call to action to the rest of the page. Leave the hero glass card at reading width. Frost the film through a glass overlay, in the widget-gallery style. Give the four blog posts their own Unsplash photographs.
todos:
  - id: logo-mask
    content: Point light-scheme icons at the Bright folder and dark-scheme icons at the Dark folder; keep the on-page mark on the Bright alpha mask
    status: completed
  - id: pause-control
    content: Move the pause control onto the film as an icon button and hide it under reduced motion
    status: completed
  - id: glass-overlay
    content: Frost hero films with a blur overlay on the glass, and stop using the full-bleed dark scrim
    status: completed
  - id: footer-gap
    content: Remove footer pt-4 so docs-to-CTA and CTA-to-footer gaps collapse to the same 1rem as other bands
    status: completed
  - id: footer-cta
    content: Remove the footer brand-column Contact us pill and update the liquid-glass test list
    status: completed
  - id: blog-images
    content: Replace the four reused blog photos with credited Unsplash stills, encoded as 960 and 1920 webp
    status: completed
isProject: false
---

# Home lockup, pause control, and footer rhythm

## Decisions

**1 and 4. The swapped folders are used backwards, except the on-page mark.** The folders no longer match the paths in [`BaseLayout.astro`](src/layouts/BaseLayout.astro). Measured from the files now on disk:

- `Bright_EdgeSync_Logo` is a dark glyph, `rgb(13, 12, 17)`, on a transparent field (corner alpha 0). That is the mark for a light surface.
- `Dark_EdgeSync_Logo` is a white glyph, `rgb(254, 254, 254)`, on an opaque near-black field. That is the mark for a dark surface.

Light-scheme favicons still point at the Dark folder, so a light browser gets a white-on-black tile. Dark-scheme favicons still point at the Bright folder, so a dark browser gets a dark glyph. Swap those eight links in [`BaseLayout.astro`](src/layouts/BaseLayout.astro): `prefers-color-scheme: light` uses `Bright_EdgeSync_Logo`, and `prefers-color-scheme: dark` uses `Dark_EdgeSync_Logo`. [`public/favicon.ico`](public/favicon.ico) is already the Bright file, so the fallback stays.

Header and footer both render [`Logo.astro`](src/components/Logo.astro) as `.logo-mark`, tinted with `currentColor`. The mask already points at `Bright_EdgeSync_Logo/android-chrome-192x192.png`. That file is the right one now: its transparent field means the default alpha mask draws the glyph, not a square. Do not add `mask-mode: luminance`, and do not point the mask at the Dark file. Luminance on the Bright file would hide the dark glyph, and an alpha mask of the Dark file is a solid square. One mask serves both header and footer. The color checks in [`tests/e2e/liquid-glass-ios.spec.ts`](tests/e2e/liquid-glass-ios.spec.ts) stay. Flip that file's two favicon hrefs, and keep its mask assertion on `Bright_EdgeSync_Logo`. [`tests/e2e/brand-icons.spec.ts`](tests/e2e/brand-icons.spec.ts) should assert the light and dark media pairings, not only that both folders are linked.

**2. Keep a pause control. Take it out of the copy.** The hero film autoplays, loops, and sits beside the headline, so [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) (Level A) requires a way to pause it. `prefers-reduced-motion` already hides `.bg-film`; that does not cover people who have not set the OS preference. The current text button in [`Hero.astro`](src/components/home/Hero.astro) and [`PageHero.astro`](src/components/PageHero.astro) sits in the reading order under the real actions and stretches the card. Move it to a 44px icon button on the film (bottom end of `.hero-band`), with the same accessible name. Hide it when reduced motion hides the film. [`src/lib/films.ts`](src/lib/films.ts) must stop writing `textContent`, or it will erase the icon.

**3. Do not widen the hero glass.** The film is already full viewport width ([`hero-band`](src/styles/global.css) and the IOS2 test). `.glass-panel.max-w-2xl` is the caption, sized to the headline. Stretching that frost across the background would cover the film and bring back the empty right half noted in [`.design-review/PROFILE.md`](.design-review/PROFILE.md). No width change.

**3b. Frost the film with an overlay, in the widget-gallery style.** The reference is the [liquid-glass widget gallery](https://liquidglassdesign.com/gallery/liquid-glass-inspired-widgets): a sharp photograph, and rounded panels that frost only the part of the photo behind them. Copy the material, not the phone layout or the blue-purple palette. Neutrals, Inter, and the content-width bands stay.

What happens now is the opposite. The home film in [`Hero.astro`](src/components/home/Hero.astro) is sharp, and the panel fill is `rgb(244 244 246 / 0.86)` (dark: `0.88`), so the `backdrop-filter: blur(24px)` never reads. The header over a film is `rgb(20 20 22 / 0.92)`. Inner heroes go through [`BgPhoto.astro`](src/components/BgPhoto.astro), whose overlay is a dark gradient scrim (`data-scrim`), not a blur. Dark content bands are a solid `#2c2c31` on purpose (LG3).

The film and poster stay unfiltered. Do not set `filter: blur()` on `video.bg-film` or `.bg-photo`. Add a blur layer inside the surfaces that sit on the media: the hero `.glass-panel`, the header bar while `data-over-film` is true, and the same panel on [`PageHero.astro`](src/components/PageHero.astro). That layer is `backdrop-filter: blur(28px) saturate(1.5)`, clipped to the panel radius, with a tint light enough that the blurred film shows through (about 40% white in light, about 40% ink in dark) and a 1px specular rim. Drop the full-bleed scrim on those heroes. The open film around the panel stays sharp.

Content bands, the footer card, and blog cards sit on the flat gray field, so a blur overlay would not change them. They stay solid, and LG3 still reads `rgb(44, 44, 49)` on `.band-light` that is not a hero. `prefers-reduced-transparency` still turns the blur off and uses a solid surface. Text on the frosted panel stays at least 4.5:1. If the 40% tint misses that, raise the tint only until the blur still reads.

**5. The footer’s top padding breaks the 1rem rhythm, and it is worse on docs.** Content bands use `margin: 1rem auto`. Adjacent bands collapse that to one 1rem gap. [`Footer.astro`](src/components/Footer.astro) is `pt-4 pb-10`, and padding does not collapse.

On `/`, the home closing band’s 1rem margin plus the footer’s 1rem padding is about 33px before the footer card. The card itself has no top margin.

On `/docs/`, it stacks three times. The docs band in [`DocsLayout.astro`](src/layouts/DocsLayout.astro) has a 1rem bottom margin, the footer adds `pt-4`, and the footer CTA (`section.band-light.section-pad.mb-4`) has its own 1rem top margin. The selection measures that gap at 48px (`514` to `562`). Sibling bands elsewhere are 16px.

Drop `pt-4`. Keep `pb-10` as the page-end inset. With the padding gone, the last band’s bottom margin and the footer CTA’s top margin collapse through `main` and `footer` to 1rem. Home collapses to the closing band’s 1rem alone, because the footer card has no top margin. `mb-4` stays 1rem, so the CTA-to-card gap matches too.

**6. One Contact us pill per screen.** Home shows it in [`FinalCta.astro`](src/components/home/FinalCta.astro) and again as a pill in the footer brand column, on the same view. Other pages do the same inside the footer: the closing band and the brand-column button. The company column already links to Contact. Remove the brand-column pill. This revises one approved line in [`test-lists/liquid-glass.md`](test-lists/liquid-glass.md) (“tagline, Contact us, four link groups”) to tagline, four link groups, and the existing Contact link. The closing band stays the only pill.

```mermaid
flowchart TD
  film[Full-bleed film]
  card[Reading-width glass card]
  pause[Icon pause on the film]
  cta[Closing band: Contact us]
  footer[Footer card: lockup, tagline, links]
  film --> card
  film --> pause
  cta --> footer
```

## Blog photographs

The four posts reuse site stills, so the index looks like the rest of the marketing page. [`why-were-building-edgesync.md`](src/content/blog/why-were-building-edgesync.md) uses `hero`, [`exactly-once-is-a-lie.md`](src/content/blog/exactly-once-is-a-lie.md) uses `how`, [`how-we-test-sync.md`](src/content/blog/how-we-test-sync.md) uses `industrial`, and [`conflict-policies.md`](src/content/blog/conflict-policies.md) uses `console`. Cards and the post page both load `/images/photos/${image}-960.webp` at 16:9. The Gambit card stays on `defense`. It is a related project, not a post.

Each new still is an Unsplash License photo, at least 1920px on the long side. Download the original, do not hotlink. Encode `blog-<name>-960.webp` and `blog-<name>-1920.webp` in `public/images/photos/` with the same 16:9 cover crop the cards use. Point each post's `image` field at the new stem. Add a row to [`docs/photo-credits.md`](docs/photo-credits.md). Leave the shared hero, how, industrial, and console files in place. They still back the bands.

- **Why we're building EdgeSync** (`blog-towers`). Telecommunication towers at dusk in Giarratana, Mario Caruso, [Unsplash 0C9VmZUqcT8](https://unsplash.com/photos/0C9VmZUqcT8). The post is about the link being gone. The current card is the home cargo ship.
- **Exactly-once is a lie** (`blog-containers`). Red and blue containers at the Port of Los Angeles, 4608×3072, Barrett Ward, [Unsplash 5WQJ_ejZ7y8](https://unsplash.com/photos/5WQJ_ejZ7y8). Identical units, so a repeated delivery is not a second one. The current card is the night bridge.
- **How we test sync** (`blog-rack`). A rack of equipment in low light, Tyler, [Unsplash OnI_TNcIv9U](https://unsplash.com/photos/a-rack-of-electronic-equipment-in-a-dark-room-OnI_TNcIv9U). Repeated bays for "the same partition, every time." The current card is the turbine field. If this file is under 1920px or no longer free, use Matthieu Beaumont's equipment array, [Unsplash iYnpYeyu57k](https://unsplash.com/photos/a-very-large-array-of-electronic-equipment-in-a-room-iYnpYeyu57k).
- **Conflict policies** (`blog-tracks`). Railroad tracks crossing, Gerard Siderius, [Unsplash V0jipasLr80](https://unsplash.com/photos/railroad-tracks-cross-each-other-V0jipasLr80). Two paths, one outcome. The current card is the console crew. If the frame is graffiti or a yard that will not crop cleanly to 16:9, stop and pick another free Unsplash junction rather than shipping it.

## Tests to approve before code

- Light-scheme icons load from `Bright_EdgeSync_Logo`. Dark-scheme icons load from `Dark_EdgeSync_Logo`. The header and footer `.logo-mark` still mask with `Bright_EdgeSync_Logo/android-chrome-192x192.png` and do not set `mask-mode: luminance`. Existing mark color checks stay.
- Pause control remains inside `#hero` and the other film heroes, outside `.glass-panel`, still named “Pause background video” / “Play background video”, and still the only pause path. Reduced motion hides the control with the film.
- The hero video and poster have no CSS blur filter. The hero panel and the header over a film blur through an overlay (`backdrop-filter` contains `blur`). Film heroes have no full-bleed `data-scrim`. A dark-scheme content band that is not a hero is still `rgb(44, 44, 49)`. Reduced transparency removes the blur.
- On `/`, the distance from `#cta` to the footer card is 1rem.
- On `/docs/`, the distance from `main .band-light` to the footer CTA is 1rem, the same as between sibling bands, not the measured 3rem.
- The footer has no “Contact us” link. `#cta` still links Contact us to `/contact`. The company group still has Contact.
- Each blog post image src is its own stem (`blog-towers`, `blog-containers`, `blog-rack`, `blog-tracks`), on the index and on the post. None of the four still uses `hero`, `how`, `industrial`, or `console`. The Gambit card still uses `defense`.

## After approval

Two issues off `origin/dev`, via the issue-branch workflow. Test first, one case at a time. Do not edit version files or `CHANGELOG.md`.

- `feat/<issue>-home-glass-fixes` for the lockup, pause control, film blur overlay, and footer rhythm. Check the home hero and footer in the browser in light and dark, including reduced motion, one inner film page (`/solutions/defense`) to confirm the film is sharp outside the panel and frosted inside it, and `/docs/` for the content-to-CTA gap.
- `feat/<issue>-blog-images` for the four stills. Check `/blog/` and one post at desktop and a narrow viewport, and confirm the new files are the only change under `public/images/photos/`.