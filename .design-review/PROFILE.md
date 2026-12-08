# Design review profile: EdgeSync website

## Audience lens

- **Industry:** developer infrastructure (embeddable sync engine), pre-release, selling to defense
  integrators and industrial/edge engineering teams.
- **Primary audience:** senior engineers and tech leads evaluating a sync layer for apps on
  disconnected, degraded, intermittent or low-bandwidth (DDIL) networks.
- **Secondary audience:** program managers, accreditors and buyers checking credibility and status.
- **Main path:** home → How it works (or Defense / Industrial) → Apply as a design partner.
- **Lenses:** B2B developer tools + government/defense credibility. Restrained, technical, no hype.

## Brand decisions (deliberate, don't "fix")

- Northridge-derived system: warm neutral dark/light bands, square corners, no shadows, serif
  display (Hedvig Letters Serif) over a geometric sans (TASA Orbiter), one accent (signal amber).
- Imagery: in-house diagrams and terminal captures, plus licensed dark photos (Navy ships, maritime,
  industrial) behind the dark bands. The overlay is a left-to-right gradient, darker under the type
  and lighter toward the subject, and a phone uses that same gradient (owner, 2026-12-08). Four
  heroes play a same-origin film of a finished ship, a turbine field, or people at a console; the
  poster stays when motion is reduced or the connection is saving data. Still no soldiers,
  camouflage, government imagery (DVIDS, navy.mil), circuit-board heroes, or globe-with-lines
  clichés. Sources and licences: `docs/photo-credits.md`.
- Every capability shows a status label from the claims register (`src/content/claims.yml`).
- Motion is quiet and respects `prefers-reduced-motion`; pages must work with JavaScript off.

## Accepted exceptions

- Decorative `⇄` arrows in the architecture diagram are `aria-hidden` and below 3:1 by design.

## Score history

| Date       | Grade   | Notes                                                                                              |
| ---------- | ------- | -------------------------------------------------------------------------------------------------- |
| 2026-12-07 | C+ (74) | Clean basics; pages too long, almost no hover feedback or entrance motion, empty hero right halves |
