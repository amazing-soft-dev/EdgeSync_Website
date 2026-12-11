# Design review profile: EdgeSync

Last review: 2026-12-10 · run: runs/2026-12-10

## Audience

Industry / business: embeddable offline-first sync for disconnected networks. Goal: contact conversations and hiring.

Primary audience: engineers evaluating whether the product is real. Secondary: B2B buyers in defense, industrial, and maritime (program, security, and procurement readers).

Context: desk laptops at 1366–1920 after browser chrome and 125% Windows scaling, plus a phone check. One evaluation visit. High technical expertise. Trust needs: claim status, security, and legal pages.

Main paths: engineer → home or docs → how it works → security → contact. Buyer → home or defense → about → contact. Candidate → roles → email.

Lens: engineers and B2B buyers × developer-tool SaaS, with the government readability floor (edge 24/16, paragraph 0.75em, popup edge 16). Dead-space limits stay strict (gap floor 80, band share 0.2, fill 0.6). Source: site copy and README, inferred. Full table: `runs/2026-12-10/lens.json` and `runs/2026-12-10/findings/lens.md`.

## Brand decisions

Do not treat these as defects.

- Liquid glass, not the Northridge square-corner reference. Bands and cards use a 28px radius, frost, and a 1px top rim (`src/styles/global.css`). Dark bands are solid `rgb(44, 44, 49)` (approved case LG3).
- Inter is the display, body, and label face. Fragment Mono is the only code face. Hedvig, Quattrocento Sans, and TASA Orbiter are not loaded.
- Neutrals only. No accent hue. Dark mode follows `prefers-color-scheme`.
- Breakpoints are 810px and 1200px, taken from the audited reference CSS.
- Header is a fixed glass bar (5rem). The top banner and GitHub link stay off until those switches are turned on in `src/config/site.ts`.
- Section rhythm is owned by `.section-pad`, with a short-screen clamp added after an earlier review (SPC-1 comment in `global.css`).

## Accepted exceptions

None yet.

## Score history

| Date | Grade | Notes |
| --- | --- | --- |
| 2026-12-10 | F (55), projected C (73) | Phone menu covered by the hero caps three categories. Report: `runs/2026-12-10/report.md`. |
